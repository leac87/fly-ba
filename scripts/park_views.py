"""Point street cameras at a mapped feature inside a named public park."""
from park_furniture import source,poly
from geo import *
import collections,re,osmium
from functools import lru_cache
from scipy.spatial import cKDTree

def park_names(rows):
    ids=set(r[1] for r in rows if r[0]=='park')
    result={}
    for w in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_filter(osmium.filter.IdFilter(ids)):
        if w.is_way() and w.tags.get('name') and w.tags.get('leisure')=='park':
            result[w.id]=w.tags['name']
    return result

def entries():
    rows=source()
    feature_name=park_names(rows)
    # Prefer the OSM park polygon. Some GCBA sites consist of separate
    # planted islands with paths, courts and plazas in the gaps between them.
    parks=[(poly(p),feature_name[ref]) for k,ref,p,t in rows
           if k=='park' and len(p)>6 and ref in feature_name]
    hi=len(parks)
    blocks=collections.defaultdict(list)
    for (id,name,kind),pts in survey('parks',['id','nombre','clasificac']):
        if not name or len(pts)<4 or kind not in ('PLAZA','PLAZOLETA','PARQUE'):continue
        if re.match(r'^(?:s/?n|sin nombre|espacio verde sin|plazoleta sin|plaza sin|cantero)\b',name,re.I):continue
        blocks[name].append(sh.Polygon(pts).buffer(0))
    for name,areas in blocks.items():
        # Close narrow interruptions at the paths, retaining concave edges.
        g=sh.union_all(areas).buffer(4).buffer(-3.7)
        parks.append((g,name.replace('Pque. Depvo.','Parque Deportivo').replace('Tte. Gral.','Teniente General')))
    ix=sh.STRtree([g for g,n in parks])
    items=sum(json.loads(gzip.decompress((output/'plazas.bin').read_bytes())).values(),[])
    district=districts()
    groups=collections.defaultdict(lambda:collections.defaultdict(list))
    types={'swing':'Hamacas','tower':'Tobogán','slide':'Tobogán','futbol':'Fútbol','basket':'Básquet',
           'climbingframe':'Trepador','fitness_station':'Gimnasio','fountain':'Fuente','seesaw':'Subibaja',
           'roundabout':'Calesita de patio','bench':'Bancos','picnic_table':'Mesas','voley':'Vóley','tenis':'Tenis','ping':'Ping pong'}
    for i,(k,u,v,a,*attrs) in enumerate(items):
        if k not in types:continue
        pt=sh.Point(u/4,v/4)
        inside=ix.query(pt,predicate='within')
        if not len(inside):continue
        j=min(inside,key=lambda j:(j>=hi,parks[j][0].area))
        name=parks[j][1]
        if not name or ' ' not in name:continue
        barrio=next((n for n,g in district if g.covers(pt)),None)
        if not barrio:continue
        kind='Ajedrez' if k=='picnic_table' and attrs and attrs[0] else types[k]
        groups[(name,barrio)][kind].append(i)
    return items,groups

@lru_cache(110)
def cell(i,j):
    path=output/f'{i}_{j}.bin'
    if not path.exists():return [],[]
    tile=json.loads(gzip.decompress(path.read_bytes()))
    return [sh.Polygon([(u/4,v/4) for u,v in zip(row[3::2],row[4::2])])
            for row in tile[0] if len(row)>=9],tile[2]+(tile[4] if len(tile)>4 and tile[4] else [])

def viewpoints():
    items,groups=entries()
    tree=cKDTree([(p[1]/4,p[2]/4) for p in items])
    rides=json.loads(Path('src/calesitas.json').read_bytes())
    views=[]
    def candidate(idx):
        kind,u,v,theta,*extra=items[idx]
        x,z=u/4,v/4
        a=theta/1000
        h=1.14
        if kind in ('futbol','basket'):
            gap=min(15,extra[1]/16)
            # Aim at the backboard or the goal from just inside a sideline.
            x+=math.sin(a)*extra[1]*.05
            z+=math.cos(a)*extra[1]*.05
            a+=math.pi+.29
            h=2.24 if kind=='basket' else 1.21
        elif kind in ('ping','tenis','voley'):
            gap=3.41 if kind=='ping' else 9.46
            a+=.571
        elif kind=='picnic_table':
            gap=2.58 if extra and extra[0] else 4.29
            h=.872
            a+=.347
        elif kind=='bench':gap,h=4.19,.93
        elif kind=='fountain':gap,h=4.15+extra[0]/10,1
        else:
            gap=5.65 if kind in ('tower','swing','climbingframe') else 4.53
            h=1.61 if kind=='tower' else 1.31 if kind=='swing' else 1.127
        nearby=[]
        shapes=[]
        reach=gap+5
        for i in range(key(x-reach,z)[0],key(x+reach,z)[0]+1):
            for j in range(key(x,z-reach)[1],key(x,z+reach)[1]+1):
                polys,trunks=cell(i,j)
                shapes.extend(g for g in polys if g.distance(sh.Point(x,z))<reach)
                nearby.extend((u*.5-x,v*.5-z,.47) for u,v,*_ in trunks if abs(u*.5-x)<reach and abs(v*.5-z)<reach)
        for j in tree.query_ball_point((x,z),reach):
            if idx==j:continue
            k,xx,zz,*_=items[j]
            if k in ('rubber','canil','futbol','basket','tenis','voley','padel'):continue
            radius=.22 if k in ('flagpole','street_lamp','drinking_water','waste_basket') else .83 if k=='bench' else 1.24
            nearby.append((xx*.25-x,zz*.25-z,radius))
        for _,xx,zz,r,*_ in rides:
            if math.hypot(x-xx,z-zz)<reach+r:nearby.append((xx-x,zz-z,r+.78))
        preferred=None
        for n in [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8]:
            angle=a+n*math.pi/8
            s,c=math.sin(angle),math.cos(angle)
            X,Z=x+gap*s,z+gap*c
            cost=abs(n)*.345
            for dx,dz,r in nearby:
                along=dx*s+dz*c
                if along<.026 or along>gap+r+1:continue
                dist=abs(dx*c-dz*s)
                cost+=28*max(0,r+.47-math.hypot(dx-gap*s,dz-gap*c))**2
                if along<gap:cost+=8*max(0,r+.152+(gap-along)*.14-dist)**2
            if preferred and cost>=preferred[0]:continue
            ray=sh.LineString([(x,z),(X,Z)])
            if any(ray.distance(g)<.413 for g in shapes):continue
            preferred=(cost,[round(x,2),round(z,2),round(X,2),round(Z,2),round(math.atan2(-s,c),4),round(math.atan2(h-1.75,gap),4)])
            if cost<.335:break
        return preferred
    for (name,barrio),facilities in groups.items():
        options=[]
        for k,refs in facilities.items():
            best=min((plan for i in refs[:4] if (plan:=candidate(i)) is not None),default=None)
            if best and best[0]<6.5:options.append([k,*best[1]])
        if not options:continue
        options.sort(key=lambda p:['Básquet','Ajedrez','Tenis','Vóley','Fútbol','Tobogán','Hamacas','Fuente','Ping pong','Trepador','Subibaja','Calesita de patio','Gimnasio','Mesas','Bancos'].index(p[0]))
        views.append([name,barrio,options])
    views.sort(key=lambda r:(r[1],r[0]))
    print(len(views),'named grounds',sum(len(r[2]) for r in views),'views',collections.Counter(o[0] for r in views for o in r[2]))
    text='[\n'+',\n'.join('  '+json.dumps(v,ensure_ascii=False,separators=(',',':')) for v in views)+'\n]\n'
    Path('src/plaza-views.json').write_text(text,encoding='utf8')
if __name__=='__main__':viewpoints()

