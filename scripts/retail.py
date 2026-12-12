"""Connect surveyed commercial doors to corroborating public listings.

Do not assume that the parcel's first number is the shop's number. A frontage
can contain a house, several doors and multiple businesses. Use only the
trade on the matching street and keep the original town survey intact.
"""
from geo import cache,output,packed,project
from directory import streetname,norm,grid,near
from collections import defaultdict,Counter
import json,gzip,csv,pickle,re,math,unicodedata
from functools import lru_cache
key=lru_cache(None)(streetname)

def get(id):
    return json.load(gzip.open(output/(id+'.bin')))

def active():
    """Source names, spelling and states come from the matching survey edition."""
    records=defaultdict(set)
    for file in sorted((cache/'survey').glob('*.f')):
        for smp,*_,uses in pickle.loads(file.read_bytes()):
            for st,n,kind,trade,status in uses:
                if not st or not trade or kind not in ('UNICOMERCIAL','MULTICOMERCIAL') or status!='ACTIVO':continue
                num=int(n) if n.isdigit() and 0<int(n)<25000 else 0
                records[smp,key(st),trade].add(num)
    return records

def address(text):
    m=re.fullmatch(r'(.+?)\s+(\d{1,5})',text.strip())
    if not m:return '',0
    return key(m[1]),int(m[2])

def read_csv(file,separator=',',encoding='utf-8-sig'):
    with (cache/file).open(encoding=encoding) as f:
        yield from csv.DictReader(f,delimiter=separator)

def listings():
    for path in ('overture.bin','overture-candidates.bin'):
        for u,v,name,kind,sub,addr,confidence,status,lic in json.load(gzip.open(cache/path)):
            if status in ('temporarily_closed','permanently_closed') or not addr:continue
            road,n=address(addr)
            if road and n:yield u,v,name,kind,sub or kind,road,n,confidence,'places'
    for row in read_csv('farmacias.csv'):
        if row['altura'].isdigit() and row['objeto']:
            x,z=project(float(row['long']),float(row['lat']))
            yield round(x),round(z),row['objeto'],'pharmacy','pharmacy',key(row['calle_nomb']),int(row['altura']),1,'pharmacies'
    for row in read_csv('oferta_gastronomica.csv',';','latin1'):
        if row['calle_altura'].isdigit() and row['nombre'] and row['long'] and row['lat']:
            x,z=project(float(row['long'].replace(',','.')),float(row['lat'].replace(',','.')))
            yield round(x),round(z),row['nombre'],'restaurant',row['categoria'],key(row['calle_nombre']),int(row['calle_altura']),1,'restaurants'
    for row in read_csv('espacios-culturales.csv'):
        if row['ALTURA'].isdigit() and row['ESTABLECIMIENTO'] and row['LONGITUD'] and row['LATITUD']:
            x,z=project(float(row['LONGITUD']),float(row['LATITUD']))
            yield round(x),round(z),row['ESTABLECIMIENTO'],'culture',row['FUNCION_PRINCIPAL'],key(row['CALLE']),int(row['ALTURA']),1,'arts'

def study():
    atlas=get('index')
    names=list(map(key,atlas['names']))
    uses=active()
    print('active trade doors',len(uses))
    by_number=defaultdict(list)
    for q in listings():by_number[q[5],q[6]].append(q)
    print('addresses',len(by_number))
    nearby=defaultdict(list)
    named=defaultdict(list)
    for j,(x,z,category,name,addr,*_) in enumerate(atlas['places']):
        nearby[grid(x,z)].append((j,x,z,norm(name)))
        if addr:named[address(addr)].append(j)
    fronts=[]
    for i,j,*_ in atlas['tiles']:
        cell=f'{i}_{j}'
        for idx,r in enumerate(get(cell)[1]):
            x,z,t,w,k,n,id,road,h,corner,smp=r[:11]
            trade=atlas['kinds'][k]
            if k<7 or id!=-1 or h<12 or w<10 or not smp:continue
            roadname=names[road]
            ns=uses.get((smp,roadname,trade))
            if not ns:continue
            match=[]
            for num in ns:
                if not num or named.get((roadname,num)):continue
                for q in by_number.get((roadname,num),[]):
                    u,v,label=q[:3]
                    dist=math.hypot(x/4-u,z/4-v)
                    if dist>33:continue
                    token=norm(label)
                    if len(token)<3:continue
                    if any(math.hypot(a-u,b-v)<110 and (vname==token or min(len(vname),len(token))>=5 and (vname in token or token in vname)) for _,a,b,vname in near(nearby,u,v,3)):continue
                    match.append((round(dist,2),q))
            fronts.append((cell,idx,r,trade,ns,match))
    print('active fronts',len(fronts),'listing candidates',sum(bool(r[-1]) for r in fronts))
    return fronts

