from geo import *
from collections import Counter
def get(k):return json.load(gzip.open(output/f'{k}.bin'))
a=get('index')
schools={int(i):meta for i,meta in a['schools'].items()}
places=a['places']
def fronts():
  return {r[6]:(r,f'{i}_{j}') for i,j,*_ in a['tiles'] for r in get(f'{i}_{j}')[1] if r[6] in schools}

if not (cache/'sch-loc.json').exists(): (cache/'sch-loc.json').write_text(json.dumps(fronts()))
f={int(k):v[0] for k,v in json.load((cache/'sch-loc.json').open()).items()}
print(len(f),Counter((bool(r[8]),bool(r[10])) for r in f.values()))
print(Counter(a['kinds'][r[4]] for r in f.values()).most_common(14))
for i,meta in schools.items():
 p=places[i];r=f.get(i)
 if any(w in p[3].upper() for w in ('PRESIDENTE ROCA','NORMAL SUPERIOR','OTTO KRAUSE','LENGUAS VIVAS','FRENCH Y BERUTI','MARTIN FIERRO','MARTÍN FIERRO','REPUBLICA DE MEXICO','REPUBLICA DE TURQU','MARIANO ACOSTA','CARLOS PELLEGRINI')):
    print(i,p[3][:69],p[4][:25],r and [r[10],r[8]/4,r[3]/4],meta[:4])

