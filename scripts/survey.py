"""Build local spatial caches, avoiding repeated reads of the large source files."""
from geo import *
import csv, collections, pickle, zlib, time
work=cache/'survey'
work.mkdir(exist_ok=True)
def parcel(s):
    return s.strip().upper().lstrip('0')
def tilepack(name,rows):
    bins=collections.defaultdict(list)
    for x,z,item in rows:bins[key(x,z)].append(item)
    for (i,j),v in bins.items():
        (work/f'{i}_{j}.{name}').write_bytes(pickle.dumps(v,5))
    print(name,len(bins),sum(map(len,bins.values())),flush=True)

def buildings():
    for n,((s,h,kind),points) in enumerate(survey('tejido',['smp','altura','tipo'])):
        if n%250000==0: print('structures',n,flush=True)
        height=float(h or 0)
        if height<1.6 or height>270 or len(points)<4:continue
        # SHP records are counterclockwise after the latitude flip. Exclude holes.
        area=sum(x*b-z*a for (x,z),(a,b) in zip(points,points[1:]))
        if area<8:continue
        xs,zs=zip(*points)
        x=(min(xs)+max(xs))*.5;z=(min(zs)+max(zs))*.5
        if x>5400 or x< -16100 or abs(z)>12000:continue
        xy=[(round(x*4),round(z*4)) for x,z in points[-2::-1]]
        # Discard collinear points closer than 15 cm to their shared edge.
        clean=[]
        for i,(ax,az) in enumerate(xy):
            bx,bz=xy[i-1]
            cx,cz=xy[(i+1)%len(xy)]
            if abs((ax-bx)*(cz-bz)-(az-bz)*(cx-bx))<max(1,.60*math.hypot(cx-bx,cz-bz)):continue
            clean.append((ax,az))
        if len(clean)<3:continue
        yield x,z,(parcel(s),round(height*4),[v for p in clean for v in p])
def trees():
    def tree(x,z,h,name):
        name=name.lower()
        ty=1 if 'jacaranda' in name else 2 if 'tipuana' in name else 3 if 'platanus' in name else 4 if any(n in name for n in ['phoenix','washingtonia','syagrus','palmera']) else 0
        return x,z,(round(x*2),round(z*2),round(min(35,max(2,h))),ty)
    for (h,name),points in survey('trees',['altura_arb','nombre_cie']):
        if '*' not in h and float(h or 0)>0:yield tree(*points[0],float(h),name)
    for r in csv.DictReader((cache/'parktrees.csv').open(encoding='utf-8-sig')):
        if not r['long'] or not r['lat']:continue
        x,z=project(float(r['long']),float(r['lat']))
        yield tree(x,z,float(r['altura_tot'] or 0),r['nombre_cie'])
def fronts():
    uses=collections.defaultdict(list)
    for r in csv.DictReader((cache/'relevamiento-usos-del-suelo-2022-2024.csv').open(encoding='utf-8-sig')):
        def fix(text):
            try:return text.encode('cp437').decode()
            except UnicodeError:return text
        k=parcel(r['SMP'])
        uses[k].append((fix(r['CALLE']),r['PUERTA'],r['TIPO1'],fix(r['TIPO2']),r['ESTADO']))
    print('parcels with land use',len(uses),flush=True)
    for (k,a,street,lindero),path in survey('frentes-parcelas',['smp','ochava','frente','lindero']):
        if lindero!='CALLE' and a!='S':continue
        (x,z),(u,v)=path[0],path[-1]
        # Some sections use A → B → A rather than A → B even for a
        # straight shop front. Restore the far end of those doubled lines.
        if len(path)>2 and math.hypot(x-u,z-v)<.25:
            u,v=max(path,key=lambda p:(p[0]-x)**2+(p[1]-z)**2)
        if math.hypot(x-u,z-v)<1.3:continue
        k=parcel(k)
        yield (x+u)/2,(z+v)/2,(k,round(x*4),round(z*4),round(u*4),round(v*4),a=='S',street,uses.get(k,[]))
if __name__=='__main__':
    for name,fn in [('b',buildings),('f',fronts),('t',trees)]:
        tilepack(name,fn())

