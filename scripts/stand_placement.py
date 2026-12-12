"""Place the two types of vendor stalls on dry pavement around junctions."""
from geo import output,key,cache,sh
from curbside import rect,sizes
from functools import lru_cache
from collections import Counter
from pathlib import Path
import math,json,gzip
import numpy as np

data=json.load(gzip.open(output/'index.bin'))
bands=json.loads((cache/'road-bands.json').read_text())
# Ground.ts extends strips by 85 cm at each junction. Streets.ts draws
# the two separate service roads on 9 de Julio outside the GIS layer.
bands.extend([(side*60,0,math.pi/2,2300,12) for side in [-1,1]])
roads=sh.STRtree([rect(x,z,a,l+1.7,w+.18) for x,z,a,l,w in bands])
routes=json.load(gzip.open(output/'colectivos.bin'))
paths=sh.STRtree([sh.LineString(np.array(p).reshape(-1,2)/10) for r in routes for p,d in r[-1]])
stands=json.loads(Path('scripts/stand-pins.json').read_text())
offsets=json.loads(Path('src/bay-offsets.json').read_text())
stationary=[]
for group in data['civic'].values():
    for k,u,v,t,*_ in group:
        if k in (3,4):continue
        shift=offsets.get(f'{k}/{u}/{v}',[u/4,v/4])
        if not shift:continue
        stationary.append(rect(*shift[:2],t*.001,*sizes[6 if len(shift)>2 else k]))
objects=sh.STRtree(stationary)
doors=[]
for p in data['places']:
    if len(p)<10:continue
    x,z,a=p[6]/4,p[7]/4,p[8]*.001
    d=p[10]/10 if len(p)>10 and p[10] else min(13,max(6,p[9]*.2125))
    doors.append(sh.LineString([(x,z),(x+math.sin(a)*d,z+math.cos(a)*d)]))
sights=sh.STRtree(doors)

@lru_cache(64)
def sector(i,j):
    path=output/f'{i}_{j}.bin'
    if not path.exists():return []
    blocks,_,trees,walks,*more=json.load(gzip.open(path))
    walls=[sh.Polygon(np.array(p[3:]).reshape(-1,2)/4) for p in blocks if p[0]>=6 and len(p)>8]
    pavement=[sh.Polygon(np.array(p).reshape(-1,2)/10) for p in walks if len(p)>4]
    grove=[sh.Point(x/2,z/2) for x,z,*_ in trees+(more[0] if more else [])]
    return [sh.STRtree(g) for g in [walls,pavement,grove]]

def around(x,z):
    near=[]
    for i in range(math.floor((x-39)/384),math.floor((x+39)/384)+1):
        for j in range(math.floor((z-39)/384),math.floor((z+39)/384)+1):
            trees=sector(i,j)
            if trees:near.append(trees)
    return near

def bounds(k,x,z,t):
    # Ground-level footprint including the extended sales counter.
    return rect(x,z,t,3.47 if k==3 else 3.84,1.72)
old=[bounds(k,u/4,v/4,t*.001) for k,u,v,t,*_ in stands]
fixed=sh.STRtree(old)
placed=[]
def conflict(g):
    if roads.query(g,predicate='intersects').size:return 'street'
    if paths.query(g,predicate='dwithin',distance=1.57).size:return 'bus'
    if objects.query(g,predicate='intersects').size:return 'street furniture'
    return ''

def coverage(near,shape):
    # Inset probes tolerate narrow kerb seams in adjacent survey strips.
    coords=np.array(shape.exterior.coords[:-1])
    pts=sh.points(.94*coords+.06*coords.mean(axis=0))
    return len({int(i) for _,walk,_ in near for i in walk.query(pts,predicate='intersects')[0]})

def relocate(idx,row,near):
    k,u,v,t,*_=row
    x,z,theta=u/4,v/4,t*.001
    origin=sh.Point(x,z)
    options=set()
    for n in roads.query(origin,predicate='dwithin',distance=14):
        cx,cz,a,l,w=bands[n]
        c,s=math.cos(a),math.sin(a)
        depth=(x-cx)*s+(z-cz)*c
        mid=(x-cx)*c-(z-cz)*s
        if l<2:continue
        for side in [-1,1]:
            face=a if side<0 else a+math.pi
            turn=round(math.atan2(math.sin(face),math.cos(face))*1000)
            for along in [0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6,7,-7,8,-8,10,-10,12,-12,14,-14,16,-16]:
                m=max(-l/2,min(l/2,mid+along))
                for gap in [1.12,1.48,2.05,2.7,3.3]:
                    d=side*(w/2+gap)
                    X=round((cx+c*m+s*d)*4);Z=round((cz-s*m+c*d)*4)
                    dist=math.hypot(X-u,Z-v)/4
                    if dist>17:continue
                    cost=dist+(1-abs(math.cos(a-theta)))*3+gap*.36+(3 if side*depth<0 else 0)
                    options.add((round(cost,4),X,Z,turn))
    best=1e6;pick=None
    for cost,X,Z,T in sorted(options):
        if cost>=best:break
        px,pz=X/4,Z/4
        p=sh.Point(px,pz)
        shape=bounds(k,px,pz,T*.001)
        if conflict(shape):continue
        if any(i!=idx for i in fixed.query(shape,predicate='intersects')):continue
        if any(g.intersects(shape) for g in placed):continue
        if any(walls.query(shape,predicate='dwithin',distance=.27).size for walls,_,_ in near):continue
        if any(trees.query(shape,predicate='dwithin',distance=.16).size for _,_,trees in near):continue
        if not any(walk.query(p,predicate='intersects').size for _,walk,_ in near):cost+=6
        cost+=(4-coverage(near,shape))*2.7
        if sights.query(shape,predicate='dwithin',distance=.25).size:cost+=10
        if cost<best:
            best=cost
            pick=[k,X,Z,T,'','']
    if pick:placed.append(bounds(k,pick[1]/4,pick[2]/4,pick[3]*.001))
    return pick

results=[]
stats=Counter()
for i,r in enumerate(stands):
    k,u,v,a,*_=r
    g=old[i]
    reason=conflict(g)
    near=around(u/4,v/4)
    if not reason and coverage(near,g)<3:reason='curb'
    if not reason and any(trees.query(g,predicate='dwithin',distance=.23).size for _,_,trees in near):reason='tree'
    if not reason and sights.query(g,predicate='intersects').size:reason='sight'
    dest=relocate(i,r,near) if reason else None
    if reason:stats[reason,'moved' if dest else 'unchanged']+=1
    results.append(dest or r)
print(stats,flush=True)
print('Supported corners',Counter(coverage(around(u/4,v/4),bounds(k,u/4,v/4,a*.001)) for k,u,v,a,*_ in results))
print('Remaining',Counter(conflict(bounds(k,u/4,v/4,a*.001)) for k,u,v,a,*_ in results))
(cache/'stall-positions.json').write_text(json.dumps(results,separators=(',',':')))
