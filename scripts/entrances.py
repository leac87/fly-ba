"""Reconcile residential frontages across cadastral vintages and add the land-use details."""
from geo import *
import collections,csv,pickle
from survey import parcel
from functools import lru_cache

@lru_cache(64)
def structures(i,j):
    file=output/f'{i}_{j}.bin'
    if not file.exists():return {}
    edges=collections.defaultdict(list)
    for p in json.load(gzip.open(file))[0]:
        if p[0]<9:continue
        for k in range(3,len(p),2):
            u,v=p[k:k+2]
            x,z=p[k-2:k] if k>3 else p[-2:]
            dx,dz=u-x,v-z
            length=math.hypot(dx,dz)
            if length<8:continue
            edge=(x,z,dx/length,dz/length,length,p[0])
            n=math.ceil(length/40)
            for cell in set(((x+dx*t/n)//48,(z+dz*t/n)//48) for t in range(n+1)):
                edges[cell].append(edge)
    return edges

def walls(row):
    # An unmatched survey line may sit against a building with a newer
    # parcel number. Accept only an aligned exterior wall within 1.5 m.
    x,z,theta,w=row[:4]
    a=theta/1000
    nx,nz=math.sin(a),math.cos(a)
    i,j=key(x/4,z/4)
    best=None;score=100
    for ci in range((x-9)//1536,(x+9)//1536+1):
        for cj in range((z-9)//1536,(z+9)//1536+1):
            edges=structures(ci,cj)
            for u in range(x//48-1,x//48+2):
                for v in range(z//48-1,z//48+2):
                    for ax,az,dx,dz,length,h in edges.get((u,v),()):
                        if dx*nz-dz*nx<.965:continue
                        normal=(x-ax)*-dz+(z-az)*dx
                        if abs(normal)>6:continue
                        t=(x-ax)*dx+(z-az)*dz
                        if t<-.85 or t>length+.85:continue
                        span=min(w,length)
                        k=min(length-span/2,max(span/2,t))
                        loss=abs(normal)+abs(k-t)+.14*(w-span)
                        if loss<score:
                            best=round(ax+dx*k),round(az+dz*k),round(math.atan2(-dz,dx)*1000),round(span),min(h,255)
                            score=loss
    if best:
        row[:4]=best[:4];row[8]=best[4]
    return bool(best)

def main():
    data=json.load(gzip.open(output/'index.bin'))
    info={};counts=collections.Counter()
    for r in csv.DictReader((cache/'relevamiento-usos-del-suelo-2022-2024.csv').open(encoding='utf-8-sig')):
        if r['TIPO1']!='RESIDENCIAL' or r['ESTADO']!='ACTIVO':continue
        floors=min(26,int((r['PISOS'] or '0').replace('>25','26')))
        garage=min(5,int((r['GP_Q'] or '0').replace('>4','5')))
        flags=1+(2 if r['TIPO2'].startswith('MULTIFAMILIAR') else 0)+4*garage+32*floors
        k=parcel(r['SMP'])
        info[k]=max(info.get(k,0),flags)
    print('residential parcels',len(info))
    for i,j,nb,nf,nt in data['tiles']:
        path=output/f'{i}_{j}.bin'
        tile=json.load(gzip.open(path))
        fronts=tile[1]
        changed=False
        prior=collections.Counter((f[10],f[7],f[9]) for f in fronts if f[4]==1 and f[6]<0)
        file=cache/'survey'/f'{i}_{j}.front'
        raw=pickle.loads(file.read_bytes()) if file.exists() else []
        for x,z,a,w,k,n,site,road,corner,smp in raw:
            if k!=1 or site>=0:continue
            label=(smp,road,int(corner))
            if prior[label]:
                prior[label]-=1;continue
            if w<9 or w>140 or smp not in info:continue
            if any(f[10]==smp and math.hypot(f[0]-x,f[1]-z)<8 for f in fronts):continue
            fronts.append([x,z,a,w,k,n,site,road,0,int(corner),smp])
            counts['restored']+=1;changed=True
        for f in fronts:
            if f[6]>=0:continue
            if not f[8] and walls(f):
                counts['newly seated']+=1;changed=True
            if f[4]!=1 or f[10] not in info:continue
            flags=info[f[10]]
            if len(f)<12 or f[11]!=flags:
                f[11:]=[flags];changed=True
            counts['surveyed walls' if f[8] else 'setbacks']+=1
            if (flags>>2)&7:counts['garage']+=1
        if changed:packed(path,tile)
    for e in data['tiles']:
        i,j=e[:2];e[3]=len(json.load(gzip.open(output/f'{i}_{j}.bin'))[1])
    packed(output/'index.bin',data)
    print(counts)
if __name__=='__main__':main()

