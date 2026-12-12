"""Extract residential open spaces from GCBA parcels and surveyed volumes.

Only shared cadastral edges away from the public frontage are eligible
for low dividing walls. Colours and garden cover use the 2017 survey.
"""
import sys
import pickle
from collections import Counter,defaultdict
from functools import lru_cache
import numpy as np
from geo import cache, output, packed, math, json, gzip, key, size, survey, sh
from wall_study import canonical
from roof_survey import pixels,read

work=cache/'courts'
work.mkdir(exist_ok=True)


def register():
    # Use housing records with a known street face. Preserve every face of
    # a corner property to keep the approach clear on both streets.
    street=defaultdict(list)
    for src in sorted((cache/'survey').glob('*.f')):
        for smp,x,z,u,v,_,_,uses in pickle.loads(src.read_bytes()):
            if any(r[2]=='RESIDENCIAL' for r in uses):
                street[canonical(smp)].append((x,z,u,v))
    print('Housing records',len(street),flush=True)
    valid={(i,j) for i,j,*_ in read('index')['tiles']}
    lots=defaultdict(list)
    for (smp,),pts in survey('parcelas_catastrales',['smp']):
        code=canonical(smp)
        if code not in street or not 4<=len(pts)<=86:continue
        area=sum(x*v-z*u for (x,z),(u,v) in zip(pts,pts[1:]))*.5
        if area<61 or area>1860:continue
        xs,zs=zip(*pts)
        x,z=(min(xs)+max(xs))/2,(min(zs)+max(zs))/2
        if max(max(xs)-min(xs),max(zs)-min(zs))>86 or key(x,z) not in valid:continue
        lots[key(x,z)].append((code,pts,street[code]))
    print('Eligible parcels',sum(map(len,lots.values())),flush=True)
    if not lots:raise ValueError('Cannot match parcels to housing register')
    for i,j in valid:
        (work/f'{i}_{j}.pkl').write_bytes(pickle.dumps(lots[i,j],5))


if __name__=='__main__':
    if '--register' in sys.argv:register()
