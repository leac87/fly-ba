"""Fit the city's transit, street furniture and traffic surveys to the local map."""
from geo import *
from directory import streetname
from collections import defaultdict,Counter
from scipy.spatial import cKDTree
import csv, re

transport='transporte-y-obras-publicas/'
sources={
 'subte':'sbase/bocas-subte/bocas-de-subte.csv',
 'buses':transport+'colectivos-paradas/paradas-de-colectivo.csv',
 'metro':transport+'metrobus/estaciones-de-metrobus.csv',
 'furniture':'ministerio-de-espacio-publico-e-higiene-urbana/mobiliario-urbano/mobiliario-urbano.csv',
 'signals':transport+'semaforos/semaforos.csv',
 'bikes':transport+'estaciones-bicicletas-publicas/nuevas-estaciones-bicicletas-publicas.csv',
 'schools':transport+'carteles-escolares-semaforizados/carteles-escolarizados-semaforizados.csv',
}
def rows(name,u='long',v='lat'):
    path=cache/sources[name].split('/')[-1]
    if not path.exists():
        urllib.request.urlretrieve('https://cdn.buenosaires.gob.ar/datosabiertos/datasets/'+sources[name],path)
    with path.open(encoding='utf-8-sig',newline='') as file:
        for r in csv.DictReader(file,delimiter=';' if name=='furniture' else ','):
            try:x,z=project(float(r[u].replace(',','.')),float(r[v].replace(',','.')))
            except (ValueError,TypeError,AttributeError):continue
            if -16200<x<5400 and -12000<z<12000:yield x,z,r

def street(s):
    return streetname(re.sub(r' AV\.?$','',s.upper()))
def main():
    data=json.load(gzip.open(output/'index.bin'))
    active={tuple(p[:2]) for p in data['tiles']}
    cells=defaultdict(list)
    network=[];attrs=[];junctions=set()
    for i,(id,kind,lo,hi,dr,cyc,*p) in enumerate(data['roads']):
        if kind>2:continue
        junctions.update([(p[0]/2,p[1]/2),(p[-2]/2,p[-1]/2)])
        for j in range(2,len(p),2):
            x,z,u,v=[q/2 for q in p[j-2:j+2]]
            if math.hypot(x-u,z-v)<.6:continue
            network.append(sh.LineString([(x,z),(u,v)]))
            attrs.append((street(data['names'][id]),kind))
    tree=sh.STRtree(network)
    corners=sorted(junctions);junction=cKDTree(corners)
    signals=set()
    for x,z,_ in rows('signals'):
        d,i=junction.query((x,z))
        if d<18:signals.add(tuple(round(t*2) for t in corners[i]))
    data['signals']=sorted(signals)
    def orient(x,z,name):
        q=sh.Point(x,z);st=street(name)
        best=1e9;choice=None
        for i in tree.query(q,predicate='dwithin',distance=45):
            g=network[i];road,kind=attrs[i]
            length=g.length
            d=g.distance(q)
            a,b=g.coords
            ux,uz=(b[0]-a[0])/length,(b[1]-a[1])/length
            t=(x-a[0])*ux+(z-a[1])*uz
            score=abs(d-(9.7 if kind==2 else 5))+(0 if st and (st in road or road in st) else 13 if st else 0)+max(-t,t-length,0)+min(6,18/length)
            if score>=best:continue
            side=(x-a[0])*uz-(z-a[1])*ux
            sign=1 if side>0 else -1
            choice=(-sign*uz,sign*ux,abs(side),kind)
            best=score
        return choice
    exposures=[]
    for p in data['places']:
        if len(p)<10:continue
        x,z,a=p[6]/4,p[7]/4,p[8]*.001
        d=p[10]/10 if len(p)>10 and p[10] else min(13,max(6,p[9]*.2125))
        exposures.append(sh.LineString([(x,z),(x+math.sin(a)*d,z+math.cos(a)*d)]))
    sight=sh.STRtree(exposures)
    # Fit furniture against physical walls, using the same polygons the
    # browser draws. Load them one neighbourhood at a time to bound memory.
    pending=defaultdict(list)
    def queue(x,z,kind,street,label='',more=''):
        if key(x,z) in active:pending[key(x,z)].append((kind,x,z,street,label,more))
    shelters=[]
    for x,z,r in rows('furniture','X','Y'):
        k=r['ELEMENTO']
        if k=='REFUGIO':shelters.append((x,z,r['calle']))
        if k in ('PUESTO DE FLORES','PUESTO DE DIARIOS'):
            queue(x,z,3 if k.endswith('FLORES') else 4,r['calle'])
    stops=defaultdict(list)
    def lines(row):
        return list(dict.fromkeys(r for i in range(1,7) for r in row['L'+str(i)].split('|') if r))
    for x,z,r in rows('buses','Coord_X','Coord_Y'):
        stops[round(x,1),round(z,1),r['CALLE']].extend(lines(r))
    joined=set()
    canopy=cKDTree([p[:2] for p in shelters])
    for (x,z,st),routes in stops.items():
        routes=' '.join(dict.fromkeys(routes))
        if not routes:continue
        d,i=canopy.query((x,z))
        if d<9 and i not in joined:
            joined.add(i);queue(x,z,5,st,routes)
        else:queue(x,z,6,st,routes)
    for i,(x,z,st) in enumerate(shelters):
        if i not in joined:queue(x,z,5,st)
    for x,z,r in rows('subte'):
        line=r['linea']+r['lineas_de_'].replace('-','')
        queue(x,z,1 if r['ascensor']=='True' else 0,r['calle'],r['estacion'],line)
    for x,z,r in rows('schools'):queue(x,z,7,r['calle_nombre'])
    for x,z,r in rows('bikes','longitud','latitud'):queue(x,z,8,'',r['nombre'],r['numero_de_estacion'])
    # Successive Metrobus stop markers can refer to bays of a single platform.
    collected=defaultdict(list)
    for x,z,r in rows('metro','X','Y'):
        name=r['NOMBRE PAR'].strip().replace('OBELSCO','OBELISCO')
        if not name:continue
        collected[name,r['CALLE']].append((x,z,lines(r)))
    for (name,st),group in collected.items():
        remaining=group[:]
        while remaining:
            x,z,r=remaining.pop()
            near=[p for p in remaining if math.hypot(x-p[0],z-p[1])<21]
            remaining=[p for p in remaining if p not in near]
            near.append((x,z,r))
            queue(sum(p[0] for p in near)/len(near),sum(p[1] for p in near)/len(near),2,st,name,' '.join(dict.fromkeys(t for _,_,a in near for t in a)))
    print('sources',Counter(p[0] for arr in pending.values() for p in arr))
    built=defaultdict(list)
    cachepolys={}
    def polygons(i,j):
        if (i,j) not in active:return []
        if (i,j) in cachepolys:return cachepolys[i,j]
        if len(cachepolys)>112:cachepolys.pop(next(iter(cachepolys)))
        items=[]
        for p in json.load(gzip.open(output/f'{i}_{j}.bin'))[0]:
            if p[0]<7:continue
            items.append(sh.Polygon([(p[k]/4,p[k+1]/4) for k in range(3,len(p),2)]))
        cachepolys[i,j]=items
        return items
    dropped=Counter()
    for i,j in sorted(pending):
        obstacles=sh.STRtree([g for ci in range(i-1,i+2) for cj in range(j-1,j+2) for g in polygons(ci,cj)])
        for kind,x,z,st,label,more in sorted(pending[i,j]):
            direction=orient(x,z,st)
            if not direction:continue
            nx,nz,d,rtype=direction
            angle=round(math.atan2(nx,nz)*1000)
            width,depth=[(6.4,1.85),(2.18,1.94),(14,2.78),(3.51,1.7),(3.87,1.7),(4.22,1.54),(.56,.24),(.68,.28),(7.2,1.8)][kind]
            def footprint(px,pz):
                return sh.Polygon([(px+u*width*nz+v*depth*nx,pz-u*width*nx+v*depth*nz) for u,v in ((-.5,-.5),(-.5,.5),(.5,.5),(.5,-.5))])
            # The normal points from the pavement back toward the street.
            # Some stop pins lie on a bus trajectory instead of on the curb.
            curb=[2.9,4.22,7.72][rtype]
            if kind!=2 and abs(x)<75 and abs(z)<1150:
                # The hand-built dual carriageways run past the service road.
                if abs(x)>50 and abs(nx)>.8:
                    curb=64.44;d=abs(x)
                    nx,nz=-math.copysign(1,x),0
                    angle=round(math.atan2(nx,nz)*1000)
            if kind!=2 and abs(x+6651)<100 and abs(z+4964)<116 and .78<abs(nx)<.89:
                curb=13.02
            suggested=0 if kind==2 else min(12 if kind<2 else 3.75,max(-9,d-curb-depth*.45))
            best=None;cost=1e5
            for along in ([0,-1,1,-2.25,2.25,-3.5,3.5] if kind!=2 else [0,-2,2]):
                for off in [0,-.77,-1.58,.77,1.58,2.39,3.2,4.0]:
                    shift=suggested+off
                    penalty=abs(along)*1.1+abs(off)
                    if penalty>=cost:continue
                    a=round((x+shift*nx+along*nz)*4)/4
                    b=round((z+shift*nz-along*nx)*4)/4
                    if key(a,b) not in active:continue
                    rect=footprint(a,b)
                    if len(obstacles.query(rect,predicate='intersects')):continue
                    if kind not in (0,1,2,6,7) and len(sight.query(rect,predicate='dwithin',distance=.33)):penalty+=6
                    k=(math.floor(a/12),math.floor(b/12))
                    if any(rect.intersects(other) for u in range(k[0]-1,k[0]+2) for v in range(k[1]-1,k[1]+2) for other in built.get((u,v),())):continue
                    if penalty<cost:best=(a,b,k,rect);cost=penalty
                    if cost==0:break
                if cost==0:break
            if not best:
                dropped[kind]+=1
                continue
            a,b,k,rect=best
            built[k].append(rect)
            cells['_'.join(map(str,key(a,b)))].append([kind,round(a*4),round(b*4),angle,label,more])
    data['civic']=cells
    print('signals',len(signals),'placed',Counter(p[0] for arr in cells.values() for p in arr),'skipped',dropped)
    print('Subte stations',len(set((r[4],r[5][:1]) for v in cells.values() for r in v if r[0]<=1)))
    packed(output/'index.bin',data)
if __name__=='__main__':main()

