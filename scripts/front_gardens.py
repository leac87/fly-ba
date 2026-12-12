"""Fit the original cadastral street line to the reconciled building plane.
Run after home_returns.py. Only save a depth for a numbered main facade with
a unique parallel match and an unobstructed route to the pavement.
"""
from geo import cache, output, sh, json, gzip, math
from pathlib import Path
from functools import lru_cache
import collections
import pickle


def unpack(key):
    with gzip.open(output/(key+'.bin')) as fd:
        return json.load(fd)

data=unpack('index')
fronts=collections.defaultdict(list)
for file in (cache/'survey').glob('*.front'):
    for u,v,t,width,k,n,site,road,corner,smp in pickle.loads(file.read_bytes()):
        if k==1 and site<0 and not corner and smp:fronts[smp,road].append((u,v,t,width,n))

def candidate(row,offset):
    x,z,a,w,kind,num,site,road,h,corner,smp=row[:11]
    if kind!=1 or site>=0 or not h or corner or w<16 or w>96 or not smp:return
    c,s=math.cos(a*.001),math.sin(a*.001)
    hits=[]
    for u,v,t,width,n in fronts.get((smp,road),()):
        b=(t-a)*.001
        if abs(math.sin(b))>.12 or math.cos(b)<0 or n and num and n!=num:continue
        i=((u-x)*c-(v-z)*s)*.25
        q=((u-x)*s+(v-z)*c)*.25-offset
        start,end=max(-w/8,i-width/8*math.cos(b)),min(w/8,i+width/8*math.cos(b))
        depth=q+i*math.tan(b)-max(abs(start),abs(end))*abs(math.tan(b))
        if end-start<.86*w/4 or depth<1.21 or depth>9.4:continue
        hits.append(depth)
    if len(hits)==1:return hits[0]

def survey():
    for i,j,*_ in sorted(data['tiles']):
        cell=f'{i}_{j}'
        tile=unpack(cell)
        lifts=data['homeLifts'].get(cell,[])
        shift={k:v/100 for k,v in zip(lifts[::2],lifts[1::2])}
        hints=data['homeHints'].get(cell)
        for k,row in enumerate(tile[1]):
            if hints and int(hints[k],36)>>3 or not row[5]:continue
            offset=shift.get(k,0)
            result=candidate(row,offset)
            if result:yield cell,k,row,offset,result


@lru_cache(36)
def obstacles(i,j):
    path=output/f'{i}_{j}.bin'
    if not path.exists():return
    tile=unpack(f'{i}_{j}')
    polygons=[]
    for p in tile[0]:
        if p[0]>=5 and len(p)>=9:
            polygons.append(sh.Polygon([(u*.25,v*.25) for u,v in zip(p[3::2],p[4::2])]))
    trees=[sh.Point(t[0]/2,t[1]/2) for group in [tile[2],tile[4] if len(tile)>4 else []] for t in group]
    return sh.STRtree(polygons+trees)


def space(row,offset,distance):
    x,z,a,w=row[:4]
    c,s=math.cos(a*.001),math.sin(a*.001)
    half=w/8-.17
    def point(u,v):
        return (x*.25+u*c+(v+offset)*s,z*.25-u*s+(v+offset)*c)
    garden=sh.Polygon([point(-half,.43),point(-half,distance),point(half,distance),point(half,.43)])
    i,j=x//1536,z//1536
    for u in range(i-1,i+2):
        for v in range(j-1,j+2):
            tree=obstacles(u,v)
            if tree is not None and len(tree.query(garden,predicate='intersects')):return False
    return True

if __name__=='__main__':
    result=collections.defaultdict(list)
    cells=collections.Counter()
    for cell,k,row,offset,depth in survey():
        cells['aligned']+=1
        q=math.floor((depth-.086)*10)
        if q<12 or not space(row,offset,q/10+.09):continue
        # Keep this index stable across runtime bay fitting and return merges.
        result[cell].append(k*128+q)
        cells['clear']+=1
        cells['metres']+=q/10
        if len(row)>11 and row[11]&28:cells['garage']+=1
        if cells['clear']%2000==0:print(cells,flush=True)
    if cells['clear']<10000:raise ValueError('Check the survey cache and fitted tile files')
    Path('src/front-gardens.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
    print(cells)
