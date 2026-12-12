"""Ground cover and yard assets around the mapped railway network."""
from geo import *
from rail_inventory import inventory
import osmium
from collections import Counter

def ground_cover(lines):
    path=cache/'rail-parcels.bin'
    if path.exists():return json.load(gzip.open(path))
    bound=sh.union_all([g for n,g in districts()]).buffer(100)
    sh.prepare(bound)
    polygons=[]
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)).with_filter(osmium.filter.KeyFilter('landuse','natural','leisure')):
        use=f.tags.get('landuse') or f.tags.get('natural') or f.tags.get('leisure')
        if use not in ('railway','grass','scrub','meadow','grassland','bare_earth','brownfield'):continue
        if len(f.nodes)<4 or not f.is_closed():continue
        p=[project(n.lon,n.lat) for n in f.nodes if n.location.valid()]
        if len(p)<4 or not sh.intersects_xy(bound,*p[0]):continue
        g=sh.Polygon(p).buffer(0)
        if g.area<35:continue
        for q in sh.get_parts(g.simplify(.44)):
            if q.geom_type!='Polygon' or q.area<34:continue
            if use!='railway' and lines.query(q,predicate='dwithin',distance=47).size==0:continue
            code=0 if use=='railway' else 1 if use in ('grass','meadow','grassland') else 2 if use=='scrub' else 3
            polygons.append([code]+[round(coord*2) for pt in q.exterior.coords[:-1] for coord in pt])
    polygons.sort(key=lambda row:row[0])
    packed(path,polygons)
    return polygons


def rail_estate(data,features,tracks):
    from shapely.ops import substring
    import random
    rails=[];survey={}
    for i,k,t,p in features:
        if k!='rail' or len(p)<2 or t.get('tunnel')=='yes':continue
        g=sh.LineString(p)
        rails.append(g)
        survey[tuple(round(x*2) for x in [*p[0],*p[-1]])]=(i,g,t)
    tree=sh.STRtree(rails)
    routes=sh.STRtree([sh.LineString(list(zip(r['path'][1::4],r['path'][2::4]))) for r in data['rail']])
    roads=sh.STRtree([sh.LineString([(x*.5,z*.5) for x,z in zip(p[6::2],p[7::2])]) for p in data['roads'] if len(p)>=10 and p[1]<3])
    platforms=sh.STRtree([sh.LineString(p) for i,k,t,p in features if k=='platform' and t.get('railway')=='platform' and len(p)>1])
    bound=sh.union_all([p for _,p in districts()]).buffer(15)
    sh.prepare(bound)
    cover=ground_cover(tree)
    print('rail parcels',Counter(q[0] for q in cover))
    wire=[];wagons=[];buffer=[];cross=[]
    occupied=[]
    for idx,gauge,*xyz in tracks:
        if idx<0:continue
        kind,*p=data['ways'][idx]
        match=survey.get(tuple(p[:2]+p[-2:]))
        if not match:continue
        i,g,t=match
        if t.get('electrified')=='contact_line':wire.append(idx)
        if t.get('service')!='yard' or g.length<79 or max(xyz[2::3])>45:continue
        r=random.Random(i)
        if r.random()>.52:continue
        # Parked cars are illustrative. Use only sections marked as yard
        # tracks. Keep clear of switches, active routes, roads and stations.
        style=3 if gauge==1435 else 2 if t.get('electrified')=='rail' else r.choice([0,0,1,1,4])
        size=18.75 if style in (2,3) else 14.8
        count=min(int((g.length-36)/size),r.randrange(3,10))
        if count<2:continue
        for _ in range(7):
            start=r.uniform(18,g.length-count*size-18)
            run=substring(g,start,start+count*size)
            if not bound.contains(run):continue
            if routes.query(run,predicate='dwithin',distance=5.4).size:continue
            if roads.query(run,predicate='dwithin',distance=8.4).size:continue
            if platforms.query(run,predicate='dwithin',distance=7).size:continue
            if any(g0!=g and g0.distance(run)<3.16 for g0 in [rails[j] for j in tree.query(run.buffer(4))]):continue
            if any(g0.distance(run)<8.2 for g0 in occupied):continue
            row=[idx,style]
            for j in range(count):
                at=start+(j+.5)*size
                a=g.interpolate(at-6);b=g.interpolate(at+6);q=g.interpolate(at)
                row.extend([round(q.x*10),round(q.y*10),round(1000*math.atan2(b.x-a.x,b.y-a.y))])
            wagons.append(row)
            occupied.append(run)
            break
    for i,k,t,p in features:
        if k not in ('buffer_stop','level_crossing') or len(p)!=1:continue
        x,z=p[0]
        q=sh.Point(x,z)
        if not bound.contains(q):continue
        g=rails[tree.nearest(q)]
        if g.distance(q)>1.1:continue
        d=g.project(q)
        a=g.interpolate(max(0,d-2));b=g.interpolate(d+2)
        angle=round(1000*math.atan2(b.x-a.x,b.y-a.y))
        point=[round(10*x),round(10*z),angle]
        if k=='buffer_stop':
            if routes.query(q,predicate='dwithin',distance=13).size:continue
            buffer.append(point)
        elif roads.query(q,predicate='dwithin',distance=6.4).size:
            cross.append(point+[int(t.get('crossing:barrier','no')!='no')])
    print(len(wire),'catenary sections',len(wagons),'sidings',sum((len(row)-2)//3 for row in wagons),'cars',len(buffer),'buffers',len(cross),'crossings')
    return dict(cover=cover,wire=wire,parked=wagons,buffers=buffer,cross=cross)

if __name__=='__main__':
    tree=sh.STRtree([sh.LineString(p) for _,k,t,p in inventory() if k=='rail' and len(p)>=2])
    covers=ground_cover(tree)
    print(Counter(p[0] for p in covers))

