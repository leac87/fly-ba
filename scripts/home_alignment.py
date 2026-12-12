"""Correct broad residential entrances hidden behind a shallower roof section.
Keep the surveyed address plane, collision volumes and street identities intact.
"""
from geo import cache, output, packed, json, gzip, math
from collections import Counter, defaultdict
from functools import lru_cache
import pickle


@lru_cache(64)
def edges(cell):
    source = cache/f'survey/{cell}.b2'
    result = defaultdict(list)
    if not source.exists():
        return result
    actual = {(p[0],tuple(p[3:])) for p in json.load(gzip.open(output/(cell+'.bin')))[0]}
    for smp,h,p in pickle.loads(source.read_bytes()):
        if h<9 or not smp or (h,tuple(p)) not in actual:
            continue
        for k in range(0,len(p),2):
            x,z,u,v = p[k-2],p[k-1],p[k],p[k+1]
            if abs(u-x)+abs(v-z)<3:
                continue
            result[smp].append((x/4,z/4,(u-x)/4,(v-z)/4,h))
    return result


def fit(row,available):
    x,z,theta,w = row[:4]
    x,z=x/4,z/4
    nx,nz=math.sin(theta*.001),math.cos(theta*.001)
    width=min(26,w/4-.23)
    depth=[0]*5
    for i in range(math.floor((x-width/2-5)/384),math.floor((x+width/2+5)/384)+1):
        for j in range(math.floor((z-width/2-5)/384),math.floor((z+width/2+5)/384)+1):
            key=f'{i}_{j}'
            if key not in available:
                continue
            for px,pz,dx,dz,h in edges(key).get(row[10],()):
                start=(px-x)*nz-(pz-z)*nx
                along=dx*nz-dz*nx
                if along<.46 or start>width*.5 or start+along< -width*.5:
                    continue
                near=(px-x)*nx+(pz-z)*nz
                change=dx*nx+dz*nz
                if abs(change)>.26*along or min(near,near+change)>2.6 or max(near,near+change)<.09:
                    continue
                for k,u in enumerate((-.41,-.21,0,.21,.41)):
                    t=(u*width-start)/along
                    if -.035<t<1.035:
                        depth[k]=max(depth[k],near+change*t)
    # Avoid stretching a partial bay or a projecting porch across an
    # adjoining setback. Only translate broad, near-parallel surfaces.
    # The backing slab already covers the first 13.45 cm, including
    # most of the survey's quarter-metre point rounding.
    if min(depth)<.09 or max(depth)<.14 or max(depth)>2.6 or max(depth)-min(depth)>.48:
        return 0
    return round((max(depth)+.036)*100)


def main():
    data=json.load(gzip.open(output/'index.bin'))
    cells={f'{i}_{j}' for i,j,*_ in data['tiles']}
    fixes={}
    shifts=Counter()
    for cell in sorted(cells):
        rec=[]
        for n,row in enumerate(json.load(gzip.open(output/(cell+'.bin')))[1]):
            if row[4]!=1 or row[6]>=0 or not row[8] or row[9] or row[3]<10 or not row[10]:
                continue
            amount=fit(row,cells)
            if amount:
                rec.extend([n,amount])
                shifts[amount//25]+=1
        if rec:
            fixes[cell]=rec
    data['homeLifts']=fixes
    path=output/'index.bin'
    packed(path.with_suffix('.part'),data)
    path.with_suffix('.part').replace(path)
    print('Shifted',sum(shifts.values()),'in',len(fixes),'sectors. Quarter metres',dict(shifts))


if __name__=='__main__':
    main()
