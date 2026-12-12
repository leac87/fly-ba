"""Join school doors, surveyed exterior edges and municipal register entries."""
from geo import cache,output,packed,json,gzip,math
from pathlib import Path
from collections import defaultdict,Counter
from wall_study import canonical
from school_colors import stats
from schools import read
import pickle
import numpy as np
here=Path(__file__).parent

def colour(smp):
    if not smp:return 0
    k=smp.zfill(len(smp)+3-len(smp.split('-')[0]))
    path=stats/(k+'.json')
    if not path.exists():return 0
    data=np.array(json.loads(path.read_bytes()))
    if data.size==0:return 0
    # Combine adjacent plaster hues. Require repeated agreement in distinct
    # horizontal and vertical parts of the frame and reject dark frames.
    a,b,c,d,e,f,g,h,i,j,k=data
    choices=np.stack([a+k*.48,b+k*.33,c,d,e,f,g+k*.43,h,i])
    if choices.sum()<1260:return 0
    rates=choices.mean(axis=1)
    ranking=np.argsort(rates)[::-1]
    best=ranking[0]
    if rates[best]<15 or rates[best]<rates[ranking[1]]*1.17:return 0
    mask=(choices[best].reshape(5,9)>=19)
    if mask.sum()<13 or mask.any(axis=1).sum()<3 or mask.any(axis=0).sum()<6:return 0
    return int(best)+1

def load(k):
    return json.load(gzip.open(output/(k+'.bin')))

def measure(row,lines):
    # Find the surveyed street wall in the local frame of the gate. The
    # school number alone does not determine which side of a corner is used.
    x,z,t,w,*_=row
    c=math.cos(t*.001);s=math.sin(t*.001)
    def point(u,v):return ((u-x)*c-(v-z)*s)/4,((u-x)*s+(v-z)*c)/4
    best=None
    for height,p in lines:
        for j in range(0,len(p),2):
            a,d=point(p[j-2],p[j-1]);b,e=point(p[j],p[j+1])
            if b-a<1.6 or abs(d-e)>(b-a)*.08 or a>-.62 or b<.62:continue
            if min(d,e)<-1.24 or max(d,e)>.7:continue
            error=abs(d)+abs(e)+min(8,abs(row[8]-height))*.046
            if best is None or error<best[0]:best=error,height,min(b,-a)*8
    if not best:return [row[8],w,0]
    return [best[1],min(w,round(best[2])),1]

def programs(records):
    kinds=set(r['tipo'] for r in records)
    if 'Escuelas Normales Superiores' in kinds:return 1
    if 'Escuelas Técnicas' in kinds:return 2
    if 'Escuelas de Comercio' in kinds:return 3
    if 'Liceos' in kinds:return 4
    if any('Jornada' in t for t in kinds):return 5
    if all('inicial' in r['nivel_moda'].lower() for r in records):return 6
    if any('secundario' in r['nivel_moda'].lower() for r in records):return 7
    return 0

def build():
    atlas=load('index')
    # At JII 13 the disconnected address pin faces a second wing only
    # 2.5 m away. Use that wing's street edge and mark the gate approximate.
    tile=load('-20_23')
    door=next(r for r in tile[1] if r[6]==1577)
    listing=atlas['places'][1577]
    assert listing[3:5]==['JII 13 DE 21','Roca, Cnel. Av. 5830']
    u,v=-30667,36714
    dx,dz=-22,20
    assert any([u,v,u+dx,v+dz]==r[j:j+4] for r in tile[0] for j in range(3,len(r),2))
    door[:3]=[u+dx//2-1,v+dz//2-1,round(math.atan2(-dz,dx)*1000)]
    door[8]=16
    listing[6:]=[*door[:4],65,1]
    packed(output/'-20_23.bin',tile)
    sites={int(id) for id in atlas['schools']}
    aliases=json.loads((here/'school-aliases.json').read_bytes())
    watch=sites|{k for k,*_ in aliases}
    rows={}
    for i,j,*_ in atlas['tiles']:
        for row in load(f'{i}_{j}')[1]:
            if row[6] in watch:rows[row[6]]=row
    assert len(rows)==len(watch)
    for old,site,name,address in aliases:
        src=atlas['places'][old];dst=atlas['places'][site]
        assert src[3]==name and dst[4]==address and site in sites and old not in sites
        assert math.dist(src[6:8],dst[6:8])<=64 and math.cos((src[8]-dst[8])*.001)>.95
        assert rows[old][10] and rows[old][10]==rows[site][10]
        assert atlas['redirects'].get(str(old),site)==site
        atlas['redirects'][str(old)]=site
        names=atlas['schools'][str(site)]
        if name not in names[4]:names[4]=(names[4]+' '+name).strip()
    listed=json.loads((cache/'catalog-sites.json').read_bytes())
    raw={rows[k][10] for k in sites if rows[k][10]}
    targets={canonical(smp) for smp in raw}
    sections=defaultdict(list)
    for file in (cache/'survey').glob('*.b2'):
        for lot,height,ring in pickle.loads(file.read_bytes()):
            if lot in raw or ('-000' in lot and canonical(lot) in targets):
                sections[canonical(lot)].append((height,ring))
    reg=read()
    profiles={}
    for site in sorted(sites):
        row=rows[site];p=atlas['places'][site];smp=row[10]
        key=canonical(smp)
        education=atlas['kinds'][row[4]].startswith(('COLEGIO ','JARDIN DE INFANTES','ENSEÑANZA'))
        registered,_=reg[p[0],p[1],p[4]]
        shade=colour(smp) if education else 0
        height,width,match=measure(row,sections[key])
        profiles[site]=[height,width,match,int(key in listed),shade,programs(registered),int(education)]
    print('profiles',len(profiles),'joined duplicate gates',len(aliases))
    for field in range(2,7):print(['','','aligned','listed','colour','program','education'][field],Counter(r[field] for r in profiles.values()))
    atlas['schoolFacades']=profiles
    packed(output/'index.bin',atlas)
if __name__=='__main__':build()
