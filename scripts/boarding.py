"""Resolve roadside furniture against the rendered colectivo routes."""
from geo import *
import numpy as np
routes=json.loads(gzip.decompress((output/'colectivos.bin').read_bytes()))
data=json.loads(gzip.decompress((output/'index.bin').read_bytes()))
routes_index=sh.STRtree([sh.LineString([a,b]) for r in routes for p,d in r[-1] for q in [np.array(p).reshape(-1,2)/10] for a,b in zip(q,q[1:])])
def rect(k,x,z,a):
    w,d={2:(7.28,1.58),5:(2.14,1),6:(.72,.14)}[k]
    c,s=math.cos(a),math.sin(a)
    return sh.Polygon([(x+u*c+v*s,z-u*s+v*c) for u,v in [(-w,-d),(w,-d),(w,d),(-w,d)]])
records=[r for rows in data['civic'].values() for r in rows if r[0] in (2,5,6) and not (r[0]==2 and abs(r[1])<144 and abs(r[2])<4600)]
shapes=[rect(k,x/4,z/4,a/1000) for k,x,z,a,*extra in records]
blocked=set(routes_index.query(shapes,predicate="dwithin",distance=1.65)[0])

from collections import Counter
from functools import lru_cache
@lru_cache(50)
def envelopes(i,j):
    path=output/f'{i}_{j}.bin'
    if not path.exists():return sh.STRtree([])
    polys=json.loads(gzip.decompress(path.read_bytes()))[0]
    rings=[p[3:] for p in polys if p[0]>5 and len(p)>8]
    if not rings:return sh.STRtree([])
    coords=np.array([v for p in rings for v in p]).reshape(-1,2)/4
    index=np.repeat(np.arange(len(rings)),[len(p)//2 for p in rings])
    return sh.STRtree(sh.polygons(sh.linearrings(coords,indices=index)))

def buildings(u,v):
    i,j=key(u,v)
    for a in range(math.floor((u-40)/384),math.floor((u+40)/384)+1):
        for b in range(math.floor((v-40)/384),math.floor((v+40)/384)+1):
            yield envelopes(a,b)

fixed=sh.STRtree([g for j,g in enumerate(shapes) if j not in blocked])
replaced=[]
shifts={}
def move(row):
    k,u,v,t,name,more=row
    a=t*.001
    around=list(buildings(u/4,v/4))
    ca=math.cos(a);sa=math.sin(a)
    along=[0,-1.5,1.5,-3.5,3.5]
    # Step away from the carriageway. In an island configuration
    # the nearest available position may face the opposite direction.
    options=sorted([(l,-.25*i) for i in range(-14,23) for l in along if i or l],
                 key=lambda p:abs(p[0])*1.5+abs(p[1])+(2.2 if p[1]>0 else 0))
    for l,d in options:
        x=round(u/4+ca*l+sa*d,2)
        z=round(v/4-sa*l+ca*d,2)
        shape=rect(k,x,z,a)
        if len(routes_index.query(shape,predicate="dwithin",distance=1.65)):continue
        if len(fixed.query(shape,predicate="intersects")):continue
        if any(len(tree.query(shape,predicate="dwithin",distance=.19)) for tree in around):continue
        if any(shape.intersects(p) for h,b,p in replaced if abs(h-x)+abs(b-z)<23):continue
        replaced.append((x,z,shape))
        return [x,z]
    return []
for index in sorted(blocked,key=lambda i:records[i][:3]):
    row=records[index]
    pos=move(row)
    # In tight locations keep a narrow pole carrying the name or numbers.
    if not pos and (row[0]==2 or row[4]):
        pole=move([6,*row[1:]])
        if pole:pos=[*pole,1]
    shifts['/'.join(map(str,row[:3]))]=pos
print('Moved or omitted',Counter((k[0],bool(v)) for k,v in shifts.items()))
print('Pole substitutes',sum(len(v)==3 for v in shifts.values()))
print('Omitted metrobus', [r for r in records if r[0]==2 and shifts.get('/'.join(map(str,r[:3])))==[]])
Path('src/bay-offsets.json').write_text(json.dumps(shifts,separators=(',',':')))

