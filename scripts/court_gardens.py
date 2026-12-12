"""Trace exposed paving under lightwells and fit mapped pools to open ground or a surveyed terrace.
Requires the lightwell pass, the 2017 aerial grid and the existing sports models.
"""
import argparse, collections, math
from functools import lru_cache
import numpy as np
from PIL import Image
from geo import output, cache, sh, json, gzip, packed, key, wgs
from aerial import pixel, tilecache

atlas=json.load(gzip.open(output/'index.bin'))
cells={f'{i}_{j}' for i,j,*_ in atlas['tiles']}
omit=json.loads((cache/'distant-exclude.json').read_bytes())
stats=collections.Counter()

def cell(x,z):
    return '%d_%d'%key(x,z)

@lru_cache(24)
def sample(i,j):
    with Image.open(tilecache/f'{i}_{j}.png') as im:return np.array(im.convert('RGB'))[::-1]

def colour(x,z):
    u,v=pixel(*wgs(x,z))
    return tuple(map(int,sample(int(u),int(v))[int(v*256)%256,int(u*256)%256]))

def poly(p,scale=.25):
    return sh.Polygon(np.array(p).reshape(-1,2)*scale).buffer(0)

@lru_cache(28)
def pieces(k):
    if k not in cells:return []
    parts=json.load(gzip.open(output/(k+'.bin')))[0]
    out=[]
    wells=atlas['lightwells'].get(k,{})
    for idx,(h,_,_,*p) in enumerate(parts):
        if idx in omit.get(k,[]):continue
        out.append((min(p[::2])*.25,min(p[1::2])*.25,max(p[::2])*.25,max(p[1::2])*.25,
                    p,h,wells.get(str(idx),[])))
    return out

def neighbours(g):
    a,b,c,d=g.bounds
    i,j=key(a-91,b-91)
    u,v=key(c+91,d+91)
    for s in range(i,u+1):
        for t in range(j,v+1):
            for x,z,X,Z,p,h,holes in pieces(f'{s}_{t}'):
                if x>=c or X<=a or z>=d or Z<=b:continue
                q=poly(p)
                for ring in holes:q=q.difference(poly(ring))
                if g.intersects(q):yield q,h,round(4*(x+X)),round(4*(z+Z))

def outline(g):
    return [round(x*4) for pt in g.exterior.coords[:-1] for x in pt]

def pools():
    # Retain the independent geometry and lanes of detailed sports venues.
    existing=[(x,z) for r in json.load(open('src/catalog.json',encoding='utf8'))
              for k,x,z,*_ in r.get('courts',[]) if k=='swimming_pool']
    # Low terraces with pool-coloured water in the orthophoto. Some other
    # mapped pools are indoor or the imagery cannot resolve their height.
    terraces={595,664,666,681,686,1092,1529,1913,1914}
    plans={}; water=[]
    for i,(kind,s,n,*p) in enumerate(atlas['areas']):
        if kind!='swimming_pool':continue
        g=poly(p,.5)
        x,z=g.centroid.coords[0]
        water.append(g.buffer(1.15))
        if any(math.hypot(u-x,v-z)<5 for u,v in existing):
            stats['sports model']+=1
            continue
        buildings=list(neighbours(g))
        h=u=v=0
        if i in terraces:
            q,h,u,v=max(buildings,key=lambda row:row[0].intersection(g).area)
            area=q.buffer(-.38,join_style='mitre').intersection(g)
            if area.area<.84*g.area or h>40:raise ValueError(f'Terrace changed at {i}')
            stats['terraces']+=1
        else:
            area=g.difference(sh.union_all([q for q,*_ in buildings]))
            if area.area<g.area*.78:
                stats['covered or uncertain']+=1
                continue
            stats['outside']+=1
        shape=max(sh.get_parts(sh.set_precision(area,.25)),key=lambda q:q.area)
        if shape.geom_type!='Polygon' or shape.interiors:raise ValueError(f'Bad basin at {i}')
        coords=outline(shape)
        if i==671:
            # Smooth the western arc at the two intermediate survey bends.
            points=list(shape.exterior.coords[:-1])
            arc=[]
            for j,p in enumerate(points):
                if p[0]>=1650:
                    arc.append(p)
                    continue
                a,b=points[j-1],points[(j+1)%len(points)]
                for t in (0,.25,.5,.75,1):
                    arc.append(tuple(p[k]+.47*((1-t)**2*(a[k]-p[k])+t*t*(b[k]-p[k])) for k in (0,1)))
            coords=outline(sh.set_precision(sh.Polygon(arc),.25))
        plans[i]=[h,u,v,*coords]
    atlas['basins']=plans
    return water

def patches(g,water):
    rects=[];count=red=0
    a,b,c,d=g.bounds
    for x in range(math.floor(a)+1,math.ceil(c),2):
        for z in range(math.floor(b)+1,math.ceil(d),2):
            if not sh.contains_xy(g,x,z):continue
            r,v,t=colour(x,z)
            count+=1
            if r>v+18 and r>t+30:red+=1
            if v>r+3 and v>t+5 and v>39:rects.append(sh.box(x-1,z-1,x+1,z+1))
    cover=sh.set_precision(sh.union_all(rects).intersection(g),.25)
    if rects:
        for pool in water:
            if cover.intersects(pool):cover=cover.difference(pool)
    return 1 if red>count*.41 else 0,cover

def gardens(water):
    result=collections.defaultdict(list)
    already=collections.defaultdict(list)
    for k,indices in atlas['lightwells'].items():
        for rings in indices.values():
            for ring in rings:
                g=poly(ring)
                if g.area<5:continue
                g=g.difference(sh.union_all([q for q,*_ in neighbours(g)]),grid_size=.25)
                if g.is_empty:continue
                # Two concentric roof tiers sometimes describe the same patio.
                for q in already[k]:
                    if g.intersects(q):g=g.difference(q)
                if g.area<4:continue
                already[k].append(g)
                for p in sh.get_parts(g):
                    if p.area<4:continue
                    tone,green=patches(p,water) if p.area>=20 else (2,sh.Polygon())
                    result[k].append([tone,*outline(p)])
                    stats['paving']+=1
                    stats['m2']+=round(p.area,1)
                    for lawn in sh.get_parts(green):
                        if lawn.area<10:continue
                        # A two-metre aerial pixel is evidence of planting,
                        # not a square corner on the edge of a garden.
                        shape=sh.set_precision(lawn.buffer(-.8).buffer(.78).simplify(.32),.25)
                        for q in sh.get_parts(shape):
                            if q.area<9:continue
                            result[k].append([3,*outline(q)])
                            stats['lawns']+=1
                            if q.area<20:continue
                            for u in sh.get_parts(q.buffer(-1.6)):
                                if u.area<3:continue
                                x,z=u.representative_point().coords[0]
                                result[k].append([4,round(x*4),round(z*4)])
                                stats['shrubs']+=1
    atlas['courtFloors']=result

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apply',action='store_true')
    args=parser.parse_args()
    gardens(pools())
    print(stats)
    if args.apply:packed(output/'index.bin',atlas)
