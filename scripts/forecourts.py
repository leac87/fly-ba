"""Fit service bays into cadastral lots independently classified as fuel stations."""
import csv,collections
from geo import *
from survey import parcel

def lots():
    active={parcel(r['SMP']) for r in csv.DictReader((cache/'relevamiento-usos-del-suelo-2022-2024.csv').open(encoding='utf-8-sig'))
        if r['TIPO1']=='ESTACION DE SERVICIO' and r['ESTADO']=='ACTIVO'}
    for (smp,),points in survey('parcelas_catastrales',['smp']):
        k=parcel(smp.replace(' ',''))
        if k in active:yield k,sh.Polygon(points).buffer(0)

def fit(lot,r,site,obstacles):
    x,z,a=r[0]/4,r[1]/4,r[2]/1000
    ux,uz=math.cos(a),-math.sin(a)
    def local_frame(p):
        return affine_transform(p,[ux,uz,uz,-ux,-ux*x-uz*z,ux*z-uz*x])
    free=local_frame(lot).buffer(-.32)
    if obstacles:free=free.difference(local_frame(sh.union_all(obstacles)).buffer(.23))
    if free.is_empty:return None
    sh.prepare(free)
    options=[]
    for front in [.5,1.75,3.5,6.5]:
        for u in [0,-2,2,-4,4,-6,6,-9,9,-12,12]:
            for depth in [18,14,10,7,5]:
                distance=math.hypot(u,front)
                if distance>10 and site>=0:continue
                if not free.covers(sh.box(u-2.75,front,u+2.75,front+depth)):continue
                low,high=5.5,27.5
                for _ in range(6):
                    w=(low+high)*.5
                    if free.covers(sh.box(u-w*.5,front,u+w*.5,front+depth)):low=w
                    else:high=w
                score=math.sqrt(low*depth)+low*.241-front*.8-abs(u)*.69
                options.append((score,u,front,low,depth))
    if not options:return None
    score,u,v,w,d=max(options)
    return score,[round(x+ux*u+uz*(v+d/2),2),round(z+uz*u-ux*(v+d/2),2),r[2],round(w,2),d]

def main():
    shapes=dict(lots())
    data=json.load(gzip.open(output/'index.bin'))
    fronts=collections.defaultdict(list);buildings=collections.defaultdict(list)
    cells=collections.defaultdict(list)
    for k,lot in shapes.items():
        x,z,u,v=lot.bounds
        if lot.area>8500 or lot.area<72:continue
        i,j=key(x-80,z-80);i1,j1=key(u+80,v+80)
        for m in range(i,i1+1):
            for n in range(j,j1+1):cells[m,n].append(k)
    for i,j,*_ in data['tiles']:
        if (i,j) not in cells:continue
        blocks,rows,*_=json.load(gzip.open(output/f'{i}_{j}.bin'))
        for row in rows:
            if row[10] in shapes:fronts[row[10]].append(row)
        for p in blocks:
            xs=p[3::2];zs=p[4::2]
            x,z=(min(xs)+max(xs))/8,(min(zs)+max(zs))/8
            for k in cells[i,j]:
                box=shapes[k].bounds
                if not (box[0]-26<x<box[2]+26 and box[1]-26<z<box[3]+26):continue
                poly=sh.Polygon(list(zip([v/4 for v in xs],[v/4 for v in zs]))).buffer(0)
                if not poly.is_empty and shapes[k].intersects(poly):
                    buildings[k].append((p,poly,round(x*8),round(z*8)))
    results=[];stats=collections.Counter()
    for smp,rows in fronts.items():
        fuel=[r for r in rows if r[6]>=0 and data['places'][r[6]][2]=='fuel']
        if any('cerrado' in data['places'][r[6]][3].lower() for r in fuel):continue
        site=fuel[0][6] if fuel else -1
        lot=shapes[smp]
        if lot.area>8500 or lot.area<72:continue
        removable=[];obstacles=[]
        for p,poly,x,z in buildings[smp]:
            if p[0]<=32 and poly.area<1300 and lot.intersection(poly).area>=.8*poly.area:
                removable.append((p,poly,x,z))
            else:obstacles.append(poly)
        candidates=fuel or [r for r in rows if r[6]<0]
        options=[]
        for r in candidates:
            if lot.distance(sh.Point(r[0]/4,r[1]/4))>3.5:continue
            plan=fit(lot,r,site,obstacles)
            if plan:options.append(plan)
        if not options:stats['no fit']+=1;continue
        _,layout=max(options)
        x,z,theta,w,d=layout
        a=theta*.001;c,s=math.cos(a),math.sin(a)
        roof=affine_transform(sh.box(-w/2,-d/2,w/2,d/2),[c,s,-s,c,x,z])
        assert lot.covers(roof) and all(not b.intersects(roof) for b in obstacles)
        replace=[[i,j,p[0]] for p,b,i,j in removable if roof.intersection(b).area>.08]
        results.append(dict(lot=smp,id=site,rect=layout,omit=replace))
        stats['named' if site>=0 else 'survey only']+=1
    path=Path('src/forecourts.json')
    path.write_text(json.dumps(sorted(results,key=lambda r:r['lot']),separators=(',',':')),encoding='utf-8')
    print('forecourts',stats,'volumes replaced',sum(len(r['omit']) for r in results))

if __name__=='__main__':main()
