"""OSM athletics relations, golf courses and the outer sand course at Palermo.
Run after lake_islands.py and court_gardens.py. Requires the source PBF,
the 2017 aerial grid and the current atlas. --apply writes the atlas.
"""
import argparse,math,random
from collections import defaultdict,Counter
import numpy as np
from geo import key
from court_gardens import colour,neighbours,poly
import osmium
from geo import cache, output, gzip, json, packed, sh, project
def raw():
    path=cache/'field-ref.bin'
    if not path.exists():
        f=str(cache/'ba.osm.pbf')
        def need(o):
            return 'golf' in o.tags or o.tags.get('leisure') in ('golf_course','track','golf_range','miniature_golf','disc_golf_course') or o.tags.get('sport') in ('athletics','golf','running','horse_racing')
        relations=[]
        for obj in osmium.FileProcessor(f,osmium.osm.RELATION):
            if need(obj):
                relations.append([obj.id,dict(obj.tags),[[m.ref,m.role] for m in obj.members if m.type=='w']])
        wanted={i for _,_,refs in relations for i,_ in refs}
        ways={};pts={}
        for obj in osmium.FileProcessor(f).with_locations():
            if obj.is_way() and (obj.id in wanted or need(obj)):
                ways[obj.id]=[dict(obj.tags),[[round(v,2) for v in project(n.lon,n.lat)] for n in obj.nodes if n.location.valid()]]
            if obj.is_node() and 'golf' in obj.tags:
                pts[obj.id]=[dict(obj.tags),project(obj.location.lon,obj.location.lat)]
        packed(path,[relations,ways,pts])
    return json.load(gzip.open(path))

# Field finish, number of painted lanes (0 means unlined), infield treatment.
# 0 brick, 1 faded red, 2 cyan, 3 blue, 4 dirt, 5 green, 6 weathered,
# 7 outside sand course, 8 turf, 9 training oval. Keep the latter pair
# in the separately modelled S25 venue at low altitude as well.
profiles={
    8778113:(0,8,1),8786750:(4,0,0),9144115:(1,6,1),9144116:(5,0,0),
    9994983:(4,0,0),9995995:(6,0,0),13999686:(3,8,0),
    13999704:(2,3,0),13999705:(2,4,1),14021758:(4,0,0),
    15538167:(1,0,0),15671424:(6,0,0),15696769:(4,0,0),
    16473845:(6,0,0),16694153:(4,0,0),16694224:(1,8,2),
    12858869:(7,0,0),12858871:(9,0,0),
}

def shape(g):
    # Outer and inner rings always use quarter metres.
    return [round(v*4) for xy in g.exterior.coords[:-1] for v in xy]

def snap(g):
    return sh.set_precision(g,.25)

def frame(g):
    p=np.array(g.minimum_rotated_rectangle.exterior.coords)
    uv=p[1:3]-p[:2]
    length=np.linalg.norm(uv,axis=1)
    a,b=np.argsort(length)
    return (p[0]+p[2])/2,uv[a]/length[a],uv[b]/length[b],length[a],length[b]

def rect(c,u,v,w,d):
    return sh.Polygon([c+u*x*w/2+v*z*d/2 for x,z in ((1,1),(-1,1),(-1,-1),(1,-1))])

def athletics(atlas,rel,ways):
    events={}
    routes={}
    rings=[]
    for rid,t,refs in rel:
        if rid not in profiles:continue
        kind,lanes,ends=profiles[rid]
        def loop(role):
            lines=[ways[str(m)][1] for m,r in refs if r==role]
            path=sh.line_merge(sh.MultiLineString(lines))
            assert path.is_ring
            return snap(sh.Polygon(path))
        outer,inner=loop('outer'),loop('inner')
        assert outer.contains_properly(inner)
        routes[rid]=(outer,inner)
        # The extended straight is often significantly wider than the turns.
        # Use the actual inner loop as the datum for the lane markings.
        width=inner.distance(outer.exterior)
        if lanes:width=min(lanes*1.22,width-.17)
        rows=[kind,lanes,round(width*100),shape(outer),shape(inner)]
        if ends==1:
            c,u,v,w,d=frame(inner)
            centre=snap(inner.buffer(-.3).intersection(rect(c,u,v,w-3,d-49)))
            rows.append(shape(centre))
        rings.append(rows)
    assert len(routes)==len(profiles)
    outside,training=routes[12858869][1],routes[12858871][0]
    assert outside.covers(training.buffer(24))
    rings.append([8,0,2000,shape(snap(training.buffer(23))),shape(snap(training.buffer(3)))])
    # Do not repaint existing pitches, or the single-way athletics loop.
    field=[(sh.Polygon(w).centroid,t) for t,w in ways.values()
           if t.get('sport')=='athletics' and len(w)>2]
    for j,(kind,sport,name,*p) in enumerate(atlas['areas']):
        if sport!='athletics':continue
        g=poly(p,.5)
        if g.area>2500:continue
        c=g.centroid
        rid=min(routes,key=lambda k:routes[k][0].centroid.distance(c))
        tone=profiles[rid][0] if routes[rid][0].distance(c)<90 else 1
        t=min(field,key=lambda q:q[0].distance(c))
        typ=t[1].get('athletics','') if t[0].distance(c)<2 else ''
        if kind=='track':code=6 if typ=='sprint' else 1
        elif typ=='pole_vault':code=2
        elif typ.startswith('long_jump'):code=3
        elif typ=='high_jump':code=4
        elif t[1].get('surface')=='grass':code=5
        else:code=0
        events[j]=[tone,code]
    print('Athletics and turf',len(routes),'relations,',sum(r[1] for r in rings),'lanes,',
          len(events),'field events')
    return {'tracks':rings,'events':events},routes

def golf(atlas,ways,pts):
    from shapely.ops import substring
    courses={}
    planting=[]
    keepClear=[]
    counts=Counter()
    for j,(tag,s,n,*p) in enumerate(atlas['areas']):
        if tag!='golf_course':continue
        lot=poly(p,.5)
        features=[(t['golf'],w) for t,w in ways.values() if 'golf' in t and w and lot.covers(sh.Point(w[0]))]
        holes=[w for name,w in features if name=='hole']
        if not holes:continue
        short=len(holes)<10
        treeFree=[]
        shapes=defaultdict(list)
        pins=[]
        for name,w in features:
            if len(w)<3 or w[0]!=w[-1]:continue
            if name.startswith('green'):shapes[1].append(sh.Polygon(w))
            if name.startswith('tee'):shapes[2].append(sh.Polygon(w))
            if name=='bunker':shapes[3].append(sh.Polygon(w))
            if name=='fairway':shapes[0].append(sh.Polygon(w))
        for w in holes:
            pin=sh.Point(w[-1])
            tee=sh.Point(w[0])
            assert any(t.get('golf')=='pin' and pin.distance(sh.Point(pos))<.1 for t,pos in pts.values())
            # Palermo hole 1 (way 953045250) ends on its named tee.
            # The opposite end is inside green 1561770976, by the second tee.
            if (j==1109 and any(g.contains(tee) for g in shapes[1])
                    and any(g.distance(pin)<2 for g in shapes[2])):
                w=w[::-1]
                pin,tee=tee,pin
                counts['reoriented']+=1
            pins.append([round(v*4) for v in w[-1]])
            u=np.array(w[-1])-np.array(w[-2]);u/=np.linalg.norm(u)
            v=np.array([-u[1],u[0]])
            if not any(g.distance(pin)<1 for g in shapes[1]):
                # Two overlapping lobes fit the approach angle at the pin.
                r=4.15 if short else 8.66
                g=sh.union_all([pin.buffer(r),sh.Point(w[-1]-u*r*.69+v*r*.2).buffer(r*.75)])
                shapes[1].append(g.buffer(r*.62).buffer(-r*.62))
                counts['estimated greens']+=1
            if not any(g.distance(tee)<2 for g in shapes[2]):
                a=np.array(w[1])-np.array(w[0]);a/=np.linalg.norm(a)
                shapes[2].append(rect(np.array(w[0]),a,np.array([-a[1],a[0]]),
                                      4.1 if short else 11.8,3.2 if short else 7.8))
            line=sh.LineString(w)
            if not any(g.intersection(line).length>.34*line.length for g in shapes[0]):
                start=min(line.length*.22,64)
                arc=substring(line,start,line.length)
                treeFree.append(arc.buffer(4 if short else 9.1))
                # Stagger the cross-sections along the mapped dogleg.
                r=min(line.length*.058,15.8) if not short else 5.7
                widths=[arc.interpolate(s,normalized=True).buffer(r*(.92+.21*math.sin(s*8+.7)))
                        for s in np.linspace(0,1,max(6,round(arc.length/(r*.66))))]
                g=sh.union_all(widths).buffer(r*.72).buffer(-r*.72).simplify(.48)
                shapes[0].append(g)
        # Leave the surveyed footprint of ponds, buildings and cart paths clear.
        water=[poly(p,.5) for t,s,n,*p in atlas['areas'] if t=='water' and len(p)>=6 and lot.intersects(poly(p,.5))]
        built=[q for q,*_ in neighbours(lot)]
        safe=lot.buffer(-.41).difference(sh.union_all(water+built).buffer(.94))
        teeRoom=safe.difference(sh.union_all(shapes[1]).buffer(.8))
        surfaces=[]
        for kind,rows in sorted(shapes.items()):
            for g in rows:
                limit=teeRoom if kind==2 else safe
                for piece in sh.get_parts(snap(g.buffer(0).intersection(limit).simplify(.21))):
                    if piece.geom_type!='Polygon' or piece.area<2:continue
                    counts[kind]+=1
                    surfaces.append([kind,shape(piece),*[shape(h) for h in [sh.Polygon(r) for r in piece.interiors]]])
                    if kind:treeFree.append(piece)
        # Position a tree only where several samples suggest a crown.
        avoid=sh.union_all(treeFree)
        planting.append(safe.buffer(-2.55).difference(avoid.buffer(1.35)))
        keepClear.extend(treeFree)
        counts['pins']+=len(pins)
        courses[j]=[pins,surfaces]
    print('Golf',counts)
    assert counts['pins']==54
    return courses,sh.union_all(planting),keepClear

def trees(atlas,routes,planting,keepClear):
    path=sh.STRtree([sh.LineString(np.array(p).reshape(-1,2)*.5) for kind,*p in atlas['ways']
                     if kind in ('path','pedestrian','cycleway') and len(p)>=4])
    keepClear.extend(o.difference(i) for o,i in routes.values())
    # Retain existing trees in the leisure pools in the Club de Amigos oval.
    avoid=sh.STRtree(keepClear)
    exclude=defaultdict(list)
    crowns=defaultdict(list)
    surveyed=[]
    for i,j,*_ in atlas['tiles']:
        bounds=sh.box(i*384-10,j*384-10,i*384+394,j*384+394)
        if not len(avoid.query(bounds,predicate='intersects')) and not planting.intersects(bounds):continue
        cell=f'{i}_{j}'
        tile=json.load(gzip.open(output/(cell+'.bin')))
        for tag in [2,4]:
            if len(tile)<=tag:continue
            for x,z,*_ in tile[tag]:
                q=sh.Point(x*.5,z*.5)
                if len(avoid.query(q,predicate='within')):exclude[cell].append([x,z])
                else:surveyed.append(q)
    nearby=sh.STRtree(surveyed)
    rng=random.Random(34904)
    occupied=defaultdict(list)
    for g in sh.get_parts(planting):
        if g.area<9:continue
        sh.prepare(g)
        x,z,u,v=g.bounds
        for m in range(round(x),round(u),3):
            for n in range(round(z),round(v),3):
                a,b=m+rng.randint(-2,2)*.5,n+rng.randint(-2,2)*.5
                if not sh.contains_xy(g,a,b):continue
                r,h,k=colour(a,b)
                if h>85 or h<17 or r>h or k>h+1:continue
                i,j=math.floor(a/8),math.floor(b/8)
                if any((a-c)**2+(b-d)**2<39 for I in range(i-1,i+2) for J in range(j-1,j+2)
                       for c,d in occupied.get((I,J),[])):continue
                samples=[colour(a+t,b+l) for t,l in ((2,0),(0,2),(-2,0),(0,-2))]
                if sum(h<=93 and h>=r and h+1>=k for r,h,k in samples)<3:continue
                q=sh.Point(a,b)
                if len(nearby.query(q,predicate='dwithin',distance=5.5)):continue
                if len(path.query(q,predicate='dwithin',distance=2)):continue
                occupied[i,j].append((a,b))
                cell='%d_%d'%key(a,b)
                crowns[cell].append([round(a*2),round(b*2),rng.randrange(7,14),rng.choice([0,0,3,2])])
    print(sum(map(len,crowns.values())),'estimated crowns,',sum(map(len,exclude.values())),'points on courses omitted')
    return crowns,exclude

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--apply',action='store_true')
    args=ap.parse_args()
    atlas=json.load(gzip.open(output/'index.bin'))
    rel,ways,pts=raw()
    fields,routes=athletics(atlas,rel,ways)
    fields['golf'],planting,clear=golf(atlas,ways,pts)
    fields['crowns'],fields['exclude']=trees(atlas,routes,planting,clear)
    atlas['fields']=fields
    if args.apply:packed(output/'index.bin',atlas)
