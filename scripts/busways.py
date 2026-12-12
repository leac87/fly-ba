"""Fill gaps between mapped bus carriageways and the street survey.
Class 1 lies below the rendered road layer. Class 2 crosses park turf.
"""
from geo import *
import numpy as np
def strips(records):
    data=json.loads(gzip.decompress((output/'index.bin').read_bytes()))
    skip=set(json.loads(gzip.decompress((output/'motor.bin').read_bytes()))['skip'])
    roads=[]
    for idx,rec in enumerate(data['roads']):
        if idx in skip or rec[1] not in (1,2):continue
        fields=data['profiles'][idx]
        p=rec[6:]
        for i in range(2,len(p),2):
            x,z,u,v=[q/2 for q in p[i-2:i+2]]
            size=math.hypot(u-x,v-z)
            if size<.5:continue
            dx=(u-x)/size;dz=(v-z)/size
            right,left,surface,lanes=fields[(i-2)*2:(i-2)*2+4]
            right/=10;left/=10
            fixed=14.2 if rec[1]==2 else 7.25
            broad=32 if rec[1]==2 else 18
            inferred=min(broad,max(4.7,lanes*3.12)) if lanes else fixed
            other=lambda d:max(2,min(d*1.64,max(d*.56,inferred-d)))
            a=right or other(left);b=left or other(right)
            if not right+left or a+b>broad or a+b<3.8:a=b=fixed/2
            roads.append([(x-dx-dz*a,z-dz+dx*a),(x-dx+dz*b,z-dz-dx*b),(u+dx+dz*b,v+dz-dx*b),(u+dx-dz*a,v+dz+dx*a)])
    blocks=sh.polygons(roads)
    parks=[sh.Polygon([(x/2,z/2) for x,z in zip(p[::2],p[1::2])]) for p in data['parks'] if len(p)>=6]
    ways=set()
    for row in records:
        for p,d in row[-1]:
            q=list(zip(p[::2],p[1::2]))
            for a,b in zip(q,q[1:]):
                x,z=(a[0]+b[0])/20,(a[1]+b[1])/20
                if abs(x)<66 and abs(z)<1150:continue
                ways.add((min(a,b),max(a,b)))
    keys=sorted(ways)
    segments=sh.linestrings(np.array(keys)/10)
    density=sh.get_coordinates(sh.segmentize(segments,8),return_index=True)
    probes=sh.points(density[0])
    asphalt=np.zeros(len(probes),dtype=bool)
    turf=asphalt.copy()
    asphalt[sh.STRtree(blocks).query(probes,predicate="intersects")[0]]=True
    turf[sh.STRtree(parks).query(probes,predicate="intersects")[0]]=True
    print('missing and park',np.mean(~asphalt),np.mean(turf))
    labels=np.zeros(len(segments),dtype=int)
    labels[density[1][~asphalt]]=1
    labels[density[1][turf]]=2
    print('patches',np.bincount(labels),np.bincount(labels,weights=sh.length(segments))/1000)
    fixes=[]
    for flag,(a,b) in zip(labels,keys):
        if flag:fixes.append([int(flag),*a,*b])
    return fixes

if __name__=='__main__':
    records=json.loads(gzip.decompress((output/'colectivos.bin').read_bytes()))
    packed(output/'busways.bin',strips(records))

