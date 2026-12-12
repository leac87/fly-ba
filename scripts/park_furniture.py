"""Extract public-space furniture, play areas and courts outside the curated sites.
OSM features in the same projection as the cadastral tiles. Only public tags
needed for the models pass through this intermediate cache.
"""
from geo import *
import osmium,collections,re
from functools import lru_cache

def source():
    file=cache/'park-furniture.json.gz'
    if file.exists():return json.loads(gzip.decompress(file.read_bytes()))
    keep={'amenity':'bench waste_basket drinking_water fountain bicycle_parking table',
          'leisure':'playground dog_park picnic_table fitness_station park garden pitch skate_park',
          'playground':'slide swing seesaw climbingframe climbing_frame sandpit springy roundabout structure balancebeam playhouse rope_swing zipwire',
          'barrier':'hedge fence gate',
          'highway':'footway pedestrian path cycleway steps street_lamp',
          'tourism':'picnic_site',
          'man_made':'flagpole',
          'natural':'water'}
    choices={k:set(v.split()) for k,v in keep.items()}
    out=[]
    bounds=sh.union_all([g for _,g in districts()])
    sh.prepare(bounds)
    items=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter(*keep))
    for f in items:
        if f.is_way() and len(f.nodes)>1:pt=f.nodes[0].location
        elif f.is_node():pt=f.location
        else:continue
        if not pt.valid() or not bounds.contains(sh.Point(project(pt.lon,pt.lat))):continue
        kind=next((f.tags.get(k) for k in keep if f.tags.get(k) in choices[k]),None)
        if not kind or f.tags.get('access') in ('private','no','customers') or f.tags.get('indoor')=='yes':continue
        if f.tags.get('level','0') not in ('0','') or f.tags.get('tunnel') or f.tags.get('bridge'):continue
        if kind=='footway' and f.tags.get('footway')=='crossing':continue
        if f.is_way():
            line=sh.LineString([project(n.lon,n.lat) for n in f.nodes if n.location.valid()])
            p=[round(v*4) for pt in line.simplify(.175).coords for v in pt]
        else:p=[round(v*4) for v in project(pt.lon,pt.lat)]
        tags={k:v for k,v in f.tags if k in ('sport','surface','material','direction','backrest','seats','width','height','footway','fence_type','playground','access','covered','building','roof:shape')}
        out.append([kind,f.id,p,tags])
    packed(file,out)
    return out

def pairs(path,scale=4):
    return [(x/scale,z/scale) for x,z in zip(path[::2],path[1::2])]

def poly(path,scale=4):
    return sh.Polygon(pairs(path,scale)).buffer(0)

def axis(g):
    box=g.minimum_rotated_rectangle
    a,b,c,*_=box.exterior.coords
    if math.dist(a,b)<math.dist(b,c):a,b,c=c,b,a
    return math.atan2(a[0]-b[0],a[1]-b[1])%math.pi,math.dist(b,c),math.dist(a,b)

def load_json(name):
    return json.loads(Path('src',name+'.json').read_bytes())

def scenery():
    atlas=json.loads(gzip.decompress((output/'index.bin').read_bytes()))
    cells={(i,j) for i,j,*_ in atlas['tiles']}
    osm=source()
    groups=collections.defaultdict(list)
    counts=collections.Counter()
    park_edges=[poly(p) for k,ref,p,t in osm if k in ('park','garden') and len(p)>6 and p[:2]==p[-2:]]
    park_edges.extend(poly(p,2) for p in atlas['parks'] if len(p)>=6)
    parks=sh.STRtree(park_edges)
    paths=[sh.LineString(pairs(p)) for k,ref,p,t in osm if k in ('footway','pedestrian','path','steps','cycleway') and len(p)>2]
    path_index=sh.STRtree(paths)
    # Custom architecture and greenspaces already provide their own props.
    extra=json.loads((cache/'compound-parks.json').read_bytes())
    keep_clear=[sh.box(-79,-1169,79,1180)]
    for s in load_json('catalog'):
        if 'ring' in s:keep_clear.append(poly(s['ring']).buffer(2))
        else:keep_clear.append(sh.Point(s['x'],s['z']).buffer(16))
        keep_clear.extend(poly(p).buffer(2) for p in extra.get(s['id'],[]))
    keep_clear.extend(poly(p,2) for k,_,_,*p in atlas['areas'] if k in ('water','swimming_pool','stadium') and len(p)>=6)
    keep_clear.extend(sh.Point(x,z).buffer(r+1.06) for ref,x,z,r,*_ in load_json('calesitas'))
    keep_clear.extend(sh.Point(x+math.sin(1.18-math.radians(end[-1]))*(r+2),z+math.cos(1.18-math.radians(end[-1]))*(r+2)).buffer(1.09)
                      for ref,x,z,r,*end in load_json('calesitas'))
    mapped=sh.STRtree(keep_clear)
    # Avoid a bench on the asphalt or a swingset on a through road.
    roads=[sh.LineString(pairs(r[6:],2)).buffer([2.1,3.13,5.1,6,6.7][min(4,r[1])],cap_style='flat')
           for r in atlas['roads'] if len(r)>8 and r[1]<4]
    carriage=sh.STRtree(roads)
    @lru_cache(180)
    def sector(i,j):
        if (i,j) not in cells:return sh.STRtree([])
        tile=json.loads(gzip.decompress((output/f'{i}_{j}.bin').read_bytes()))
        return sh.STRtree([sh.Polygon(pairs(p[3:])) for p in tile[0] if len(p)>=9])
    def blocked(g):
        if len(mapped.query(g,predicate='intersects')) or len(carriage.query(g,predicate='intersects')):return True
        x,z,u,v=g.bounds
        i,j=key(x-14,z-14)
        m,n=key(u+14,v+14)
        return any(len(sector(a,b).query(g,predicate='intersects')) for a in range(i,m+1) for b in range(j,n+1))
    def public(pt,r=1):
        return len(parks.query(pt,predicate='dwithin',distance=r))>0
    def emit(kind,pt,a,*etc):
        i,j=key(pt.x,pt.y)
        if (i,j) not in cells:return False
        groups[f'{i}_{j}'].append([kind,round(pt.x*4),round(pt.y*4),round(a*1000),*etc])
        counts[kind]+=1
        return True
    def face(pt,t):
        direction=t.get('direction','')
        if re.fullmatch(r'\d{1,3}',direction):return math.pi-math.radians(int(direction)+2.86)
        line=paths[path_index.nearest(pt)]
        u=line.project(pt)
        p=line.interpolate(u)
        if pt.distance(p)<.39:
            m,n=line.interpolate(max(0,u-1)),line.interpolate(u+1)
            return math.atan2(m.y-n.y,n.x-m.x)
        return math.atan2(p.x-pt.x,p.y-pt.y)
    # Court axes and sizes come from the same shapes as the base paint.
    sport={'soccer':'futbol','futsal':'futbol','basketball':'basket','tennis':'tenis',
           'padel':'padel','volleyball':'voley','beachvolleyball':'voley','table_tennis':'ping'}
    games=[]
    for kind,k,_,*p in sorted(atlas['areas'],key=lambda r:key(r[3]/2,r[4]/2)):
        if kind!='pitch' or k not in sport or len(p)<8:continue
        g=poly(p,2)
        if g.is_empty or g.area<2.1:continue
        box=g.minimum_rotated_rectangle
        a,w,d=axis(g)
        if g.area<.8*w*d or w<1.2 or d<2.2 or d>140 or w>91:continue
        if k=='tennis' and (w<7 or w>21 or d<15 or d>44):continue
        if k=='padel' and (w<7 or w>13 or d<15 or d>25):continue
        if k in ('soccer','futsal') and (w<7 or d<13):continue
        if k=='basketball' and (w<6 or d<9):continue
        if k=='table_tennis' and w>4:continue
        if 'volleyball' in k and not (7<=w<=18 and 13<=d<=28):continue
        if blocked(g.buffer(-.43)):continue
        if emit(sport[k],box.centroid,a,round(w*10),round(d*10)):games.append(g)
    court=sh.STRtree(games)
    # Sort by tile to keep the survey volume cache bounded.
    ordered=sorted(osm,key=lambda row:key(row[2][0]/4,row[2][1]/4))
    playgrounds=[]
    items=[]
    playground={'swing','seesaw','slide','climbingframe','climbing_frame','playhouse','structure','roundabout','springy','sandpit','balancebeam'}
    translate={'structure':'tower','climbing_frame':'climbingframe','playhouse':'tower','balancebeam':'seesaw','picnic_site':'picnic_table'}
    waits=[]
    for k,ref,p,t in ordered:
        if k not in playground and k not in ('bench','street_lamp','drinking_water','picnic_table','picnic_site','fountain','waste_basket','flagpole','fitness_station','dog_park','playground','bicycle_parking'):continue
        if t.get('building') or t.get('covered')=='yes':continue
        g=poly(p) if len(p)>=8 and p[0:2]==p[-2:] else sh.Point(p[0]/4,p[1]/4) if len(p)==2 else sh.LineString(pairs(p))
        if g.is_empty:continue
        pt=g.centroid
        if g.area and not g.covers(pt):pt=g.representative_point()
        if not public(pt,4 if k in playground or k=='playground' else 1.05):continue
        if len(court.query(pt,predicate='within')):continue
        if k in ('playground','dog_park'):
            if k=='playground':playgrounds.append((pt,g,ref))
            if g.area>14 and g.area<4300 and g.geom_type=='Polygon' and not blocked(g.buffer(-.15)):
                path=[round(v*4) for uv in list(g.simplify(.24).exterior.coords)[:-1] for v in uv]
                if len(path)>=6:emit('canil' if k=='dog_park' else 'rubber',pt,0,*path)
            continue
        kind=translate.get(k,k)
        r={'bench':.58,'picnic_table':1.17,'tower':1.67,'springy':.52,'fitness_station':.9,'swing':1.43,'slide':1.7,'seesaw':1.31,'climbingframe':1.36,'roundabout':1.45,'fountain':1.38}.get(kind,.29)
        if blocked(pt.buffer(r)):continue
        a=face(pt,t)
        if g.area>1 and g.geom_type=='Polygon':a=axis(g)[0]
        elif g.geom_type=='LineString':
            m,n=g.coords[0],g.coords[-1]
            a=math.atan2(m[1]-n[1],n[0]-m[0])
        extra=[]
        if k=='bench':
            style={'metal':1,'concrete':2,'stone':2}.get(t.get('material'),0)
            extra=[style+3*(t.get('backrest')=='no')]
        if k=='picnic_table':extra=[int(t.get('sport')=='chess')]
        if k=='fountain':
            rad=max(.65,min(6,math.sqrt(g.area/math.pi))) if g.area else 1.52
            if blocked(pt.buffer(rad)):continue
            extra=[round(rad*10)]
        if kind in playground or kind=='tower':items.append(pt)
        if kind=='fitness_station' and g.area>25:
            waits.append((kind,pt,a,extra))
            continue
        emit(kind,pt,a,*extra)
    points=sh.STRtree(items)
    for k,pt,a,extra in waits:
        if not len(points.query(pt,predicate='dwithin',distance=3.8)):emit(k,pt,a,*extra)
    # When only a playground outline is known, place a small representative
    # feature in its clearest interior. Prefer individually mapped equipment.
    for pt,g,ref in playgrounds:
        if len(points.query(g,predicate='dwithin',distance=3)):continue
        if g.area:
            if g.area<31 or g.area>5500:continue
            space=g.buffer(-2.38)
            if space.is_empty:continue
            if not space.covers(pt):pt=space.representative_point()
        if blocked(pt.buffer(2.36)) or len(court.query(pt,predicate='dwithin',distance=2.36)):continue
        kind=['tower','swing','climbingframe','slide'][ref%4]
        emit(kind,pt,face(pt,{}),1)
    packed(output/'plazas.bin',groups)
    print(len(groups),'cells',sum(counts.values()),'entries',counts)
    print('park dataset bytes',(output/'plazas.bin').stat().st_size)
if __name__=='__main__':scenery()

