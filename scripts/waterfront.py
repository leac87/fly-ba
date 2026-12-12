"""Build one connected water surface and a public quay inventory.
Coordinates are decimetres except for angles, which are milliradians.
"""
from geo import *
import osmium
from collections import Counter
from shapely.ops import nearest_points

docks={2364162,2364163,2364166,2364286}
river=3961476
def collect():
    raw=cache/'port-features.bin'
    if raw.exists():return json.load(gzip.open(raw))
    members=set()
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf'),osmium.osm.RELATION):
        if f.id==3474227:
            members={m.ref for m in f.members if m.type=='w' and m.role=='outer'}
    lines=[];features=[]
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations():
        if f.is_relation():continue
        node=f.is_node()
        coast=not node and f.id in members
        if not coast and not f.tags:continue
        kind=f.tags.get('man_made')
        if f.tags.get('historic')=='ship':kind='ship'
        if not coast and kind not in ('crane','pier','breakwater','ship'):continue
        pts=[project(f.location.lon,f.location.lat)] if node else [project(n.lon,n.lat) for n in f.nodes if n.location.valid()]
        if not pts:continue
        if coast:lines.append(pts)
        if kind:features.append([f.id,kind,dict(f.tags),pts])
    print('Coast ways',len(lines),'port features',len(features),flush=True)
    packed(raw,[lines,features])
    return lines,features


def coast(lines):
    paths=sh.line_merge(sh.MultiLineString(lines))
    pieces=[p for p in sh.get_parts(paths) if p.intersects(sh.box(-4800,-8000,4000,3900))]
    for p in pieces:print('shore',p.length,tuple(round(v) for v in p.bounds),p.coords[0],p.coords[-1])
    return max(pieces,key=lambda p:p.length)

def coords(seq):
    return [round(v*10) for pt in seq for v in pt]

def build(data):
    lines,features=collect()
    boundary=coast(lines)
    limit=sh.box(-14600,-12700,7800,8400)
    path=max(sh.get_parts(boundary.intersection(limit)),key=lambda g:g.length)
    line=list(path.coords)
    if line[0][0]<line[-1][0]:line.reverse()
    sea=sh.Polygon([*line,(-16000,-35000),(34000,-35000),(34000,23900)])
    assert sea.is_valid and sea.contains(sh.Point(5800,-3800)) and not sea.contains(sh.Point(0,0))
    ids={p[0] for p in json.load(gzip.open(output/'motor.bin'))['water']}|docks
    polys={i:sh.Polygon(p).buffer(0) for i,t,p in json.load(gzip.open(cache/'riverbank.bin')) if i in ids}
    assert ids==polys.keys()
    central=sh.union_all([polys[k] for k in docks])
    # Remove the original shared boundaries BEFORE simplification. In
    # particular there must be no quay across the mouth of the Riachuelo.
    merged=sh.union_all([sea,*polys.values()])
    assert merged.geom_type=='Polygon'
    water=sh.orient_polygons(sh.set_precision(merged.simplify(.38),.1))
    assert water.is_valid and water.geom_type=='Polygon'
    rings=[coords(list(r.coords)[:-1]) for r in [water.exterior,*water.interiors]]
    for id,p in polys.items():
        assert p.difference(water).area<p.area*.009,id
    sh.prepare(water)
    ways=[];areas=[]
    for i,(kind,*p) in enumerate(data['ways']):
        if kind=='river' and len(p)>3:
            line=sh.LineString([(x*.5,z*.5) for x,z in zip(p[::2],p[1::2])])
            if water.intersection(line).length>line.length*.72:ways.append(i)
    for i,(kind,_,name,*p) in enumerate(data['areas']):
        if kind!='water' or len(p)<6:continue
        item=sh.Polygon([(x*.5,z*.5) for x,z in zip(p[::2],p[1::2])]).buffer(0)
        if water.intersection(item).area>item.area*.81:areas.append(i)
    cranes=[];ships=[];piers=[];moles=[]
    edge=water.boundary
    for i,k,t,p in features:
        if len(p)==1:centre=sh.Point(p[0])
        elif len(p)>3 and p[0]==p[-1]:centre=sh.Polygon(p).centroid
        else:centre=sh.LineString(p).centroid
        if not (-8040<centre.x<4100 and -8790<centre.y<4900):continue
        if k=='crane':
            # Nearest water determines the direction perpendicular to the
            # quay, common to the wheel tracks and portal frames.
            foot=nearest_points(centre,edge)[1]
            if centre.distance(foot)>30 or water.contains(centre) or centre.y>4000:continue
            style=0 if central.distance(centre)<22 else 1 if t.get('crane:type')=='portal_crane' else 2
            if t.get('crane:type')=='travel_lift':style=3
            yaw=math.atan2(foot.x-centre.x,foot.y-centre.y)
            cranes.append([i,style,*coords([centre.coords[0]]),round(1000*yaw),round(centre.distance(foot)*10)])
        elif k=='ship' and i in (173065616,173065810,294910340,294910341):
            shape=sh.Polygon(p).minimum_rotated_rectangle
            line=shape.exterior.coords
            vx,vz=max(((c-a,d-b) for (a,b),(c,d) in zip(line,line[1:])),key=lambda t:math.hypot(*t))
            yaw=math.atan2(vx,vz)%math.pi
            if yaw>math.pi*.5:yaw-=math.pi
            ships.append([i,*coords([shape.centroid.coords[0]]),round(yaw*1000),round(math.hypot(vx,vz)*10),round(shape.area/math.hypot(vx,vz)*10)])
        elif k in ('pier','breakwater') and len(p)>1:
            closed=len(p)>3 and p[0]==p[-1]
            geometry=sh.Polygon(p).buffer(0) if closed else sh.LineString(p)
            if water.distance(geometry)>3:continue
            if closed and geometry.geom_type!='Polygon':continue
            if closed:
                geometry=geometry.minimum_rotated_rectangle
                line=geometry.exterior.coords
                vx,vz=max(((c-a,d-b) for (a,b),(c,d) in zip(line,line[1:])),key=lambda t:math.hypot(*t))
                length=math.hypot(vx,vz)
                if length<2:continue
                width=min(8,geometry.area/length)
                p=[(centre.x+f*vx,centre.y+f*vz) for f in [-.5,.5]]
            else:
                width=5 if k=='breakwater' else 1.45 if t.get('floating')=='yes' else 2.35
                p=list(geometry.simplify(.24).coords)
            target=moles if k=='breakwater' else piers
            if any(abs(x)>13000 or abs(z)>14600 for x,z in p):continue
            if width>.33:target.append([i,round(width*10),*coords(p)])
    # The separate metropolitan backdrop extrudes floating museums and
    # some low-confidence segmentation over open water into buildings.
    # Retain real pier buildings. Suppress the same entries in collisions.
    fringe=json.load(gzip.open(output/'fringe.bin'))['buildings']
    skip=[]
    for idx,(u,v,w,d,a,h,src) in enumerate(fringe):
        point=sh.Point(u/2,v/2)
        if not water.contains(point):continue
        if not src or any(math.hypot(u/2-x/10,v/2-z/10)<1 for _,x,z,*_ in ships):
            skip.append(idx)
    assert sum(bool(fringe[n][6]) for n in skip)==len(ships)
    result=dict(rings=rings,ways=ways,areas=areas,cranes=cranes,piers=piers,moles=moles,ships=ships,skip=skip,yards=[])
    print('features',{k:len(v) for k,v in result.items()},Counter(v[1] for v in cranes))
    print('coast vertices',sum(len(v)//2 for v in rings),'ships',ships)
    return result

if __name__=='__main__':
    path=output/'index.bin'
    data=json.load(gzip.open(path))
    data['port']=build(data)
    packed(path.with_suffix('.part'),data)
    path.with_suffix('.part').replace(path)

