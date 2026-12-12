"""Bake direction, shape and roof tiers for intermediate and high flight.
The near street layer remains authoritative for individual walls and heights.
"""
from geo import *
from collections import defaultdict, Counter
import pickle,base64

def geometry(p):
    f=sh.Polygon(list(zip(p[::2],p[1::2])))
    if not f.is_valid:f=f.buffer(0)
    return f

def dimensions(p):
    # The nearest perpendicular direction fits in one byte. An axis pair
    # represents the complete orientation of a rectangular block.
    ax,az=max(((p[k]-p[k-2],p[k+1]-p[k-1]) for k in range(0,len(p),2)),key=lambda q:q[0]**2+q[1]**2)
    angle=round((math.atan2(-az,ax)%(math.pi/2))*510/math.pi)
    a=angle*math.pi/510;c=math.cos(a);s=math.sin(a)
    us=[x*c-z*s for x,z in zip(p[::2],p[1::2])]
    vs=[x*s+z*c for x,z in zip(p[::2],p[1::2])]
    return angle,min(232,max(5,round((max(us)-min(us))/2))),min(232,max(5,round((max(vs)-min(vs))/2)))

def ring_of(poly):
    ring=[]
    for x,z in poly.exterior.coords:
        v=round(x),round(z)
        if not ring or v!=ring[-1]:ring.append(v)
    if len(ring)>1 and ring[0]==ring[-1]:ring.pop()
    if len(ring)<3:return
    # Distant meshes extrude the external silhouette. Keep concave corners.
    if sh.is_ccw(poly.exterior):ring.reverse()
    return [c for pair in ring for c in pair]

def masses(parts):
    # One parcel may contain a group of unrelated buildings. Cluster only
    # touching sections. Retain taller roof portions as a separate tier.
    valid=[]
    for h,s,r,p in parts:
        g=geometry(p)
        if g.area>30:valid.append((h,s,r,g))
    if not valid:return
    rings=sh.union_all([g for *_,g in valid],grid_size=1) if len(valid)>1 else valid[0][-1]
    for block in sh.get_parts(rings):
        if block.geom_type!='Polygon' or block.area<260:continue
        if len(valid)>1:
            local=[r for r in valid if block.intersects(r[-1]) and block.intersection(r[-1]).area>18]
        else:local=valid
        if not local:continue
        top=max(h for h,*_ in local)
        if top<100:continue
        histogram=Counter()
        for h,s,r,g in local:histogram[h]+=g.area
        base=histogram.most_common(1)[0][0]
        # Small slivers of tall rooftop plant do not determine the height
        # of the whole parcel. Fit a second silhouette to the upper storeys.
        _,s,r,_=max((z for z in local if z[0]==base),key=lambda q:q[3].area)
        if top-base<=8:base=top
        p=ring_of(block.simplify(4.2,preserve_topology=True))
        if not p:continue
        yield top,base,0,s,r,p
        if top<=base:continue
        cap=[g for h,_,_,g in local if h>base+max(3,(top-base)*.45)]
        for q in sh.get_parts(sh.union_all(cap,grid_size=1)):
            if q.geom_type!='Polygon' or q.area<128:continue
            p=ring_of(q.simplify(3.42,preserve_topology=True))
            if p:yield top,top,base,s,r,p

def pack():
    stats=Counter()
    source=json.load(gzip.open(output/'sky.bin'))
    out={}
    omit=json.loads((cache/'distant-exclude.json').read_bytes())
    for n,(i,j,sky) in enumerate(source):
        cell=f'{i}_{j}'
        raw=json.load(gzip.open(output/f'{cell}.bin'))[0]
        f=cache/'survey'/f'{cell}.b2'
        ids={(h,tuple(p)):k for k,h,p in pickle.loads(f.read_bytes())} if f.exists() else {}
        grouped=defaultdict(list);covered={};ref=bytearray();rows=[]
        skipped=set(omit.get(cell,[]))
        for no,(h,s,r,*p) in enumerate(raw):
            if no in skipped:continue
            x=(min(p[::2])+max(p[::2]))/8;z=(min(p[1::2])+max(p[1::2]))/8
            if h>=100:
                k=ids.get((h,tuple(p)),no)
                grouped[k].append((h,s,r,p))
            else:
                k=(h,round(x),round(z),s,r)
                covered[k]=p
        for t in range(0,len(sky),7):
            h,x,z,w,d,s,r=sky[t:t+7]
            if h>=100:continue
            p=covered.get((h,x,z,s,r))
            if p:
                ref.extend(dimensions(p))
                stats['aligned']+=1
            else:
                # Missing, removed and replaced footprints aren't drawn.
                ref.extend((0,0,0))
                stats['unmatched']+=1
        for vv in grouped.values():rows.extend(masses(vv))
        # Encoding has an explicit ground/elevated tier and heights in
        # quarter metres. Horizontal coordinates are relative to the sector.
        chunks=[]
        for peak,h,base,s,r,p in sorted(rows,reverse=True):
            stats['corners']+=len(p)//2;stats['upper' if base else 'base']+=1
            if h>=160:stats['high']+=1
            chunks.extend([peak,h,base,s,r,len(p)//2])
            chunks.extend(v-1536*(i if t%2==0 else j) for t,v in enumerate(p))
        out[cell]=[base64.b64encode(ref).decode('ascii'),base64.b64encode(struct.pack('<%dh'%len(chunks),*chunks)).decode('ascii')]
        if n%300==50:print(n,stats,flush=True)
    packed(output/'horizon.bin',out)
    print('District sectors',len(out),stats,'MB',(output/'horizon.bin').stat().st_size/1e6)
if __name__=='__main__':pack()
