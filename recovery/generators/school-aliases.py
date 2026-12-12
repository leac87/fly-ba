from geo import *
from collections import Counter
def get(k):return json.load(gzip.open(output/f'{k}.bin'))
a=get('index')
schools={int(i):meta for i,meta in a['schools'].items()}
places=a['places']
def fronts():
  return {r[6]:(r,f'{i}_{j}') for i,j,*_ in a['tiles'] for r in get(f'{i}_{j}')[1] if r[6] in schools}
rows={int(k):v[0] for k,v in json.load((cache/'sch-loc.json').open()).items()}
def matrix(site):
 r=rows[site]
 x,z,t=r[0]/4,r[1]/4,r[2]*.001
 c,s=math.cos(t),math.sin(t)
 def local(u,v):
  return round((u-x)*c-(v-z)*s,2),round((u-x)*s+(v-z)*c,2)
 return local
def local_rows(site):
 r=rows[site];smp=r[10]
 local=matrix(site)
 x,z=r[0]/4,r[1]/4
 fs=[];bs=[]
 for i,j,*_ in a["tiles"]:
  if abs((i+.5)*384-x)>399 or abs((j+.5)*384-z)>399:continue
  b,f,*_=get(f'{i}_{j}')
  fs.extend((local(q[0]/4,q[1]/4),round((q[2]-r[2])*.001,2),q[3]/4,q[5],a['kinds'][q[4]],q[6],a['names'][q[7]],q[8]/4) for q in f if q[10]==smp)
  import pickle
  source=cache/f'survey/{i}_{j}.b2'
  if source.exists():
   for k,h,poly in pickle.loads(source.read_bytes()):
    if k!=smp:continue
    p=[local(u/4,v/4) for u,v in zip(poly[::2],poly[1::2])]
    minU=min(u for u,v in p);maxU=max(u for u,v in p);minV=min(v for u,v in p);maxV=max(v for u,v in p)
    bs.append(((round(minU,1),round(maxU,1),round(minV,1),round(maxV,1)),h/4,p))
 return fs,bs

other=json.loads((cache/'sch-other.json').read_bytes())
pairs=[]
for old in [33497,36058,32306,39198,35275,30471,29214,25415,39928,35282,38029,25490,33280,42190,38005,25496,32272,36075,25370,33033,29721,25574,33180,29297,34218,41242,33284,29698,39304,38914,33362,35815,29202,29706,26077,39259,29604,25145,31973,29253,25580,42115,29149,39063,25560,25648,33308,29175,39026,30753,25455,32333]:
 n,d=other[str(old)]
 p=places[old];q=places[n]
 pairs.append([old,n,p[3],q[4]])
print(len(pairs))
from pathlib import Path
Path('scripts/school-aliases.json').write_text('[\n'+',\n'.join(' '+json.dumps(row,ensure_ascii=False) for row in pairs)+'\n]\n',encoding='utf8')
for old,n,*_ in pairs:
 p=places[old];q=places[n]
 if math.cos((p[8]-q[8])*.001)<.95:print(old,n,'other side')

