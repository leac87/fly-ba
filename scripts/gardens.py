"""Prepare the landscape collection from OSM features and municipal surveys.

Coordinates stored as metres except polygon and path vertices, which use quarters.
Keep the documented location of each feature. Furniture turns toward the nearest
walkway. Rose beds follow negative spaces between paths and Chacarita rows are
interpretations within mapped blocks, without assigning names to individual vaults.
"""
from catalog import root,shape,rect,json,math,sh,gzip,output
from envelopes import parts,former,sites,tile,key
from geo import cache
from shapely.ops import nearest_points
from shapely.affinity import rotate,translate
import collections,re
ways=json.load(gzip.open(cache/'gardenways.json.gz','rt',encoding='utf8'))
def pack(g):
    return [round(4*v) for pt in g.coords for v in pt]
def line(p):
    return sh.LineString([(u/4,v/4) for u,v in zip(p[::2],p[1::2])])
def metric(p):
    v=re.match(r'^\d+(\.\d+)?',p or '')
    return float(v[0]) if v else 0
def stamp(o,g,r):
    x,z,u,v=g.bounds
    o['suppress'].append([int((x+u)*4),int((z+v)*4),r[0]])
def direction(path,pt):
    w=path.project(pt)
    at=path.interpolate(w)
    if pt.distance(at)<.37:
        a,b=path.interpolate(max(0,w-1)),path.interpolate(w+1)
        return round(math.atan2(a.y-b.y,b.x-a.x),4)
    return round(math.atan2(at.x-pt.x,at.y-pt.y),4)
def rows(o,area,walks,roads):
    # Lots bounded by the mapped service roads and pedestrian axes.
    network=sh.union_all([g.buffer(4.2) for g in roads]+[g.buffer(1.58) for g in walks])
    for q in sh.get_parts(area.buffer(-10).difference(network)):
        if q.area<740 or q.area>19600 or q.centroid.x< -7250:continue
        cx,cz,a,w,d=rect(q)
        if w<14 or q.area<w*d*.47:continue
        for e in [-1,1]:
            normal=sh.LineString([(cx+k*d*.5*math.sin(a),cz+k*d*.5*math.cos(a)) for k in [-1,1]])
            seg=normal.parallel_offset(w*.5-2.33,'left' if e<0 else 'right')
            for section in sh.get_parts(q.buffer(-1.27).intersection(seg)):
                if section.length<9:continue
                u,v=section.centroid.coords[0]
                o['vaults'].append([round(u,2),round(v,2),a,2.39,round(section.length,2),e])
def parks(s):
    code=s['id']
    area=shape(s['ring'],4)
    extra=json.load(open(cache/'compound-parks.json'))
    if code in extra:
        area=sh.union_all([area]+[shape(p,4) for p in extra[code]])
    near=area.buffer(.7)
    rows0=ways[code]
    o=dict(previous=0,suppress=[],paths=[],plots=[],benches=[],lights=[],bins=[],fountains=[],art=[],play=[],
           fitness=[],tables=[],rails=[],bridges=[],canopies=[],vaults=[],roses=[],water=[],gates=[],hedges=[])
    walks=[];roads=[];ponds=[]
    buffered=area.buffer(4.7)
    for ref,t,p in rows0:
        if len(p)<4:continue
        g=line(p)
        if g.is_empty or g.length<.47:continue
        if not buffered.covers(g.centroid) and not (code=='L20' and t.get('bridge')):continue
        k=t.get('highway')
        if t.get('bridge') and k and code in ['L18','L20']:
            o['bridges'].append([ref=='w122871573' or ref=='w463188319',p])
            continue
        if k in ('footway','steps','pedestrian','path','service','cycleway') and t.get('footway')!='crossing':
            if k=='service' and code not in ['L17','L33','L35']:continue
            kind='steps' if k=='steps' else 'bike' if k=='cycleway' else 'road' if k=='service' else 'earth' if t.get('surface') in ('dirt','ground','unpaved','fine_gravel','compacted','gravel','sand') else 'walk'
            width=min(9,metric(t.get('width')) or (5 if k=='pedestrian' else 4.9 if k=='service' else 2.35 if k=='cycleway' else 1.46 if code=='L16' else 1.83 if code in ('L18','L19','L20') else 2.27))
            for sub in sh.get_parts(g.intersection(near).simplify(.45)):
                if sub.length<1:continue
                if k=='service':roads.append(sub)
                else:walks.append(sub)
                o['paths'].append([kind,width,pack(sub)])
                if k in ('footway','cycleway','pedestrian'):o['previous']+=len(sub.coords)-1
            continue
        if t.get('barrier') in ('fence','wall','hedge') and g.length>3.5:
            if code!='L08' and t['barrier']=='hedge':o['hedges'].append(p)
            elif g.length<300 and code not in ('L16','L17'):o['rails'].append([t['barrier']=='wall',p])
        if not g.is_ring or len(p)<8:continue
        q=shape(p,4)
        if q.is_empty or q.area<.5:continue
        cx,cz,a,w,d=rect(q)
        if t.get('natural')=='water':
            ponds.append(q)
            if code not in ('L08','L19'):o['water'].append(p[:-2])
        elif t.get('landuse') in ('grass','flowerbed') or t.get('leisure')=='garden' and q.area<area.area*.47:
            o['plots'].append(p[:-2])
        elif t.get('leisure') in ('playground','fitness_station'):
            if t['leisure']=='playground':
                o['play'].append([cx,cz,a,min(w,26),min(d,42),p[:-2]])
            else:o['fitness'].append([cx,cz,a])
        elif t.get('building')=='greenhouse':
            o['canopies'].append([cx,cz,a,w,d])
        elif t.get('amenity')=='fountain':
            o['fountains'].append([cx,cz,round(min(9,w/2),2)])
        elif t.get('historic') in ('monument','memorial','tomb') and code not in ('L08','L46','L45','L37'):
            o['art'].append([cx,cz,a,min(4,w/2)])
    tree=sh.STRtree(walks)
    for ref,t,p in rows0:
        if len(p)!=2:continue
        x,z=p[0]/4,p[1]/4
        point=sh.Point(x,z)
        if not near.covers(point):continue
        a=direction(walks[tree.nearest(point)],point) if walks else 0
        what=t.get('amenity')
        if what=='bench':o['benches'].append([x,z,a])
        elif what=='waste_basket':o['bins'].append([x,z])
        elif what=='fountain':o['fountains'].append([x,z,4.34 if code=='L08' else 1.92])
        elif what=='drinking_water':o['fountains'].append([x,z,.23])
        elif t.get('highway')=='street_lamp':o['lights'].append([x,z])
        elif t.get('leisure')=='picnic_table' or t.get('tourism')=='picnic_site':o['tables'].append([x,z,a])
        elif t.get('leisure')=='fitness_station':o['fitness'].append([x,z,a])
        elif t.get('leisure')=='playground':o['play'].append([x,z,a,10,12,[]])
        elif t.get('barrier')=='gate':o['gates'].append([x,z,a])
        elif (t.get('tourism')=='artwork' or t.get('historic') in ('monument','memorial','ruins')) and code not in ('L08','L18','L36','L38'):
            if any(math.hypot(x-u,z-v)<8 for u,v,*_ in o['art']):continue
            if code=='L37' and math.hypot(x-457,z+950)<22:continue
            o['art'].append([x,z,a,1.03 if t.get('historic')=='monument' else .79])
    if code in ('L16','L19'):
        _,volumes=parts(s)
        selected=[]
        for q,r in volumes:
            if not area.contains(q.centroid):continue
            if code=='L16':
                if r[0]!=24 or q.area<4:continue
                if q.distance(sh.Point(-864,-1893))<1.2:
                    selected.append((q,r));stamp(o,q,r);continue
                x,z,a,w,d=rect(q)
                if q.area<w*d*.58 or w<1.18:continue
                o['vaults'].append([x,z,a,w,d,0])
            else:
                if not any(math.hypot(q.centroid.x-x,q.centroid.y-z)<d/2+1 and q.area<d*w*1.69 for x,z,a,w,d in o['canopies']):continue
            selected.append((q,r));stamp(o,q,r)
        o['previous']+=former(selected)
    if code=='L17':rows(o,area,walks,roads)
    if code=='L20':
        # Rose beds occupy the islands between gravel paths.
        plots=area.buffer(-6).difference(sh.union_all([g.buffer(2) for g in walks]))
        for q in sh.get_parts(plots):
            if q.area<20 or q.area>1420:continue
            h=q.simplify(.76)
            if h.area>8:o['roses'].append(pack(h.exterior)[:-2])
    # No exact positions are implied for extra furniture along unmapped paths.
    # Store candidate walk lengths for selecting a pedestrian start in the park.
    candidates=[]
    for g in walks:
        if g.length<12 or g.is_ring:continue
        at=g.interpolate(.49,normalized=True)
        target=g.interpolate(.73,normalized=True)
        if any(at.distance(q)<1 for q in ponds):continue
        score=at.distance(area.centroid)-min(35,g.length)*.38
        candidates.append((score,[round(at.x,2),round(at.y,2),round(math.atan2(target.x-at.x,at.y-target.y),4),.052]))
    if candidates:o['view']=min(candidates)[1]
    if code=='L08':o['previous']+=1+4*(2+7*9)
    return o

def main():
    out={s['id']:parks(s) for s in sites[150:] if s['id']=='L08' or s['id']>'L15' and s['id']!='L34'}
    for i,n in [(3,10),(4,22)]:
        # Prior custom shells overlap the city survey at both locations.
        site=sites[149+i]
        _,volumes=parts(site)
        o=out[site['id']]=dict(previous=n+former(volumes),suppress=[])
        for q,r in volumes:stamp(o,q,r)
    spatial=sites[183];_,buildings=parts(spatial)
    previous=[(g,r) for g,r in buildings if r[0]>380]
    out['L34']=dict(previous=former(previous),suppress=[],cables=[p for ref,t,p in ways['L34'] if t.get('barrier')=='cable_barrier'])
    for g,r in previous:stamp(out['L34'],g,r)
    for ref,t,p in ways['L06']:
        if ref=='w256715723':out['L06']=dict(box=rect(shape(p,4)),suppress=[],previous=0)
    route=next(p for ref,t,p in ways['L07'] if ref=='w144844726')
    path=line(route)
    area=path.buffer(16)
    _,volumes=parts(dict(x=1544,z=4031,ring=pack(area.exterior)))
    edges=[];selected=[]
    for poly,r in volumes:
        if r[0]<9 or poly.distance(path)>13:continue
        p=list(sh.orient_polygons(poly,exterior_cw=True).simplify(.31).exterior.coords)
        used=False
        for start,end in zip(p,p[1:]):
            length=math.dist(start,end)
            if length<2.91:continue
            x,z=(start[0]+end[0])*.5,(start[1]+end[1])*.5
            pt=sh.Point(x,z);target=nearest_points(pt,path)[1]
            d=pt.distance(target)
            if d>14 or d<.7:continue
            a=math.atan2(start[1]-end[1],end[0]-start[0])
            if (target.x-x)*math.sin(a)+(target.y-z)*math.cos(a)<d*.35:continue
            ray=sh.LineString([(x+.44*math.sin(a),z+.44*math.cos(a)),target])
            if any(v!=poly and row[0]>=11 and v.intersects(ray) for v,row in volumes):continue
            used=True
            edges.append([round(x,2),round(z,2),round(a,5),round(length,2),r[0]/4,d<4.3])
        if used:selected.append((poly,r))
    out['L07']=dict(previous=former(selected),suppress=[],route=route,edges=edges)
    for id,v in sorted(out.items()):
        print(id,v['previous'],len(v.get('paths',[])),len(v.get('vaults',[])),len(v.get('roses',[])),len(v.get('edges',[])))
    (root/'src/gardens.json').write_text(json.dumps(out,separators=(',',':')),encoding='utf8')
if __name__=='__main__':main()

