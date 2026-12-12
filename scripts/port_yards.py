"""Estimate cargo rows from the city's 2017 aerial palette, then clear
the mapped quay edge, roads, structures and crane tracks. Only aggregate
colour classes, illustrative heights and fitted positions are retained.
"""
from aerial import pixel,tilecache
from geo import *
from PIL import Image
import numpy as np
from functools import lru_cache
from collections import Counter
import zlib

c,s=math.cos(.045),math.sin(.045)
def xy(u,v):return u*c+v*s,v*c-u*s

# South to north, positions measured in the local axes of the parallel
# quay fronts. Gaps between ranges include the principal handling lanes.
zones=[
    (1722,1995,-1934,-1890),(2013,2158,-1934,-1893),
    (1730,1990,-1877,-1796),(2022,2160,-1877,-1801),
    (1395,1631,-2273,-2236),(1650,1803,-2272,-2191),
    (1819,1990,-2273,-2192),(2002,2042,-2272,-2181),
    (1537,1631,-2233,-2190),(1816,2040,-2172,-2131),(1645,1799,-2173,-2131),
    (1230,1502,-2692,-2657),(1374,1518,-2622,-2575),(1331,1597,-2557,-2513),
    (176,505,-2978,-2912),(544,722,-2976,-2924),
    (759,966,-3016,-2934),(982,1157,-3012,-2932),
]

@lru_cache(24)
def read(i,j):
    path=tilecache/f'{i}_{j}.png'
    if not path.exists():return None
    with Image.open(path) as im:return np.asarray(im.convert('RGB'),dtype=int)[::-1]

def classify(u,v):
    group=[]
    for j in [-.72,.72]:
        for k in [-5,-3,-1,1,3,5]:
            a,b=pixel(*wgs(*xy(u+k,v+j)))
            tile=read(int(a),int(b))
            if tile is None:continue
            r,g,b=tile[int(b*256)%256,int(a*256)%256]
            if r>g*1.24 and r>b*1.19 and r>80:t=1 if r>149 else 2
            elif b>r*1.22 and b>g*1.04 and b>68:t=3
            elif g>r*1.19 and g>b*.93 and g>65:t=4
            elif r>190 and g>135 and b<r*.66:t=5
            elif min(r,g,b)>158:t=6
            elif max(r,g,b)<69:t=7
            else:t=0
            group.append(t)
    cnt=Counter(group)
    colour=max(range(1,6),key=lambda k:cnt[k])
    if cnt[colour]>=2:return colour
    if cnt[6]>=6:return 6
    if cnt[7]>=5:return 7
    return 0

def exclusions(data):
    rings=[[(x/10,z/10) for x,z in zip(p[::2],p[1::2])] for p in data['port']['rings']]
    water=sh.Polygon(rings[0],rings[1:])
    fields=[water.buffer(7)]
    for _,t,u,v,a,_ in data['port']['cranes']:
        if v>0:continue
        angle=a/1000
        span=16 if t==2 else 6
        fields.append(sh.Polygon([(u/10+i*math.cos(angle)+j*math.sin(angle),v/10-i*math.sin(angle)+j*math.cos(angle))
            for i,j in [(-span,-span),(span,-span),(span,span),(-span,span)]]))
    for r in data['roads']:
        if 0<r[6]<4900 and -7100<r[7]<-2800:
            fields.append(sh.LineString([(x/2,z/2) for x,z in zip(r[6::2],r[7::2])]).buffer(6))
    for i,j,*_ in data['tiles']:
        if not -1<=i<7 or not -10<=j<-3:continue
        for h,_,_,*r in json.load(gzip.open(output/f'{i}_{j}.bin'))[0]:
            fields.append(sh.Polygon([(x/4,z/4) for x,z in zip(r[::2],r[1::2])]).buffer(1))
    for x,z,w,d,*_ in json.load(gzip.open(output/'fringe.bin'))['buildings']:
        if 0<x<4800 and -6700<z<-3000:
            fields.append(sh.Point(x/2,z/2).buffer(math.hypot(w,d)/4))
    return sh.STRtree(fields)

def yards(data):
    blocked=exclusions(data)
    out=[];colours=Counter();total=0
    for n,(x,right,z,bottom) in enumerate(zones):
        # Four rows between traversable alleys, with a transverse truck
        # aisle between blocks of eight forty-foot bays.
        rows=[]
        for v in range(z+7,bottom,20):
            for j in range(4):
                row=[]
                center=v+j*2.68
                if center>bottom:continue
                for u in range(x+7,right-6,13):
                    t=u+((u-x)//104)*7
                    if t>right-6:break
                    row.append((t,center,classify(t,center)))
                rows.append(row)
        for j,row in enumerate(rows):
            for k,(u,v,tone) in enumerate(row):
                around=[t for r in rows[max(0,j-1):j+2] for x1,v1,t in r[max(0,k-1):k+2] if abs(v1-v)<5]
                evidence=sum(0<t<=5 for t in around)
                if evidence<2 and not 0<tone<=5:continue
                seed=zlib.crc32(f'{n}-{k}-{j}'.encode())
                if tone not in range(1,7) and seed%5==0:continue
                if tone in (0,7):tone=[2,3,4,6,7][seed%5]
                footprint=sh.Polygon([xy(u+i,v+m) for i,m in [(-6.18,-1.28),(6.18,-1.28),(6.18,1.28),(-6.18,1.28)]])
                if len(blocked.query(footprint,predicate='intersects')):continue
                count=1+seed%(4 if evidence>=3 else 3)
                out.extend([round(u*10),round(v*10),tone*8+count])
                colours[tone]+=1
                total+=count
    print('Stacks',len(out)//3,'boxes',total,'palette',dict(colours))
    return out

if __name__=='__main__':
    path=output/'index.bin'
    data=json.load(gzip.open(path))
    data['port']['yards']=yards(data)
    packed(path.with_suffix('.part'),data)
    path.with_suffix('.part').replace(path)
