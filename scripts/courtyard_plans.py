"""Fit courtyard surfaces to the 2017 GCBA survey. Read the fitted residential
open spaces in patios.bin. Only small material and geometry records ship.
Use --download to populate missing level-18 tiles, --write to update the
source data, or no arguments to verify it. Requires NumPy, Pillow, SciPy
and Shapely 2. Run after scripts/patio-edges.mjs.
"""
import base64,gzip,json,math,struct,sys,zlib,os
from collections import Counter
from pathlib import Path
from functools import lru_cache
import numpy as np
import shapely as sh
from aerial import pixel, wgs
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree

folder=Path(os.environ.get('FLY_OUTPUT','public/metro'))
tiles=Path('.geo/jardines/tms18')
work=Path('.geo/pulmones')
work.mkdir(parents=True,exist_ok=True)
def read(name):return json.loads(gzip.decompress((folder/(name+'.bin')).read_bytes()))
atlas=read('index')
courts=read('patios')
def decode(cell):
    i,j=map(int,cell.split('_'))
    arr=np.frombuffer(base64.b64decode(courts[cell]),dtype='<i2')
    idx=0
    while idx<len(arr):
        head=int(arr[idx])
        k,n=head>>8,head&255
        idx+=1
        xy=arr[idx:idx+2*n].reshape(-1,2)*.05+[384*i,384*j]
        idx+=2*n
        yield k,xy
def project(x,z):
    u,v=pixel(*wgs(x,z))
    return u*1024,v*1024
def matrix(cell):
    i,j=map(int,cell.split('_'))
    origin=np.array([(i+.5)*384,(j+.5)*384])
    a=np.array(project(*origin))
    basis=np.array([(np.array(project(*(origin+delta)))-a)/16 for delta in [[16,0],[0,16]]])
    return origin,a,basis

def needed():
    result=set()
    for cell in courts:
        origin,a,basis=matrix(cell)
        for k,coords in decode(cell):
            if not 0<k<8:continue
            samples=(coords-origin)@basis+a
            x,y=np.floor((samples.min(axis=0)-1)/256).astype('i')
            X,Y=np.floor((samples.max(axis=0)+1)/256).astype('i')
            result.update((int(i),int(j)) for i in range(x,X+1) for j in range(y,Y+1))
    return result

def acquire():
    import urllib.request, time, io
    from concurrent.futures import ThreadPoolExecutor
    from PIL import Image
    from threading import Event
    tiles.mkdir(exist_ok=True,parents=True)
    todo=[(i,j) for i,j in sorted(needed()) if not (tiles/f'{i}_{j}.png').exists()]
    u,v=project(-11990,-980)
    todo.sort(key=lambda p:(p[0]-u/256)**2+(p[1]-v/256)**2)
    log=work/'tiles.log'
    def logcount(a):
        with log.open('a') as f:
            f.write(str(a)+'\n')
    logcount(('missing',len(todo)))
    stop=Event()
    def get(pair):
        if stop.is_set():return 'stopped'
        i,j=pair
        target=tiles/f'{i}_{j}.png'
        link=f'https://servicios.usig.buenosaires.gob.ar/mapcache/tms/1.0.0/fotografias_aereas_2017_caba_3857@GoogleMapsCompatible/18/{i}/{j}.png'
        try:
            raw=urllib.request.urlopen(link,timeout=15).read()
            with Image.open(io.BytesIO(raw)) as im:
                if im.size!=(256,256) or im.format!='PNG':return 'invalid'
                im.verify()
            target.write_bytes(raw)
            return 'ok'
        except Exception as e:
            if getattr(e,'code',None) in (403,429,503):stop.set()
            return str(e)[:70]
        finally:time.sleep(.46)
    with ThreadPoolExecutor(max_workers=3) as pool:
        for i in range(0,len(todo),36):
            counts=Counter(pool.map(get,todo[i:i+36]))
            logcount((i,dict(counts)))
            if stop.is_set() or not counts['ok']:break
    print(log.read_text()[-224:])

step=.43
@lru_cache(128)
def tile(i,j):
    with Image.open(tiles/f'{i}_{j}.png') as im:
        return np.asarray(im.convert('RGB'))[::-1].copy()

# Local axes follow the longest party wall, including the diagonal blocks
# west of the railway. Use pixel centres, allowing the garden to cross
# any of the four tile edges and retaining the holes of concave outlines.
def grid(q,trans):
    edge=np.roll(q,1,axis=0)-q
    dx,dz=edge[np.argmax((edge*edge).sum(axis=1))]
    a=round(math.atan2(-dz,dx)%math.pi,3)
    origin,source,basis=trans
    rotation=np.array([[math.cos(a),-math.sin(a)],[math.sin(a),math.cos(a)]])
    local=(q-origin)@rotation.T
    lo,hi=local.min(axis=0),local.max(axis=0)
    y,x=np.mgrid[lo[1]+step/2:hi[1]:step,lo[0]+step/2:hi[0]:step]
    poly=sh.Polygon(local)
    inside=sh.contains_xy(poly,x,y)
    xy=np.stack([x,y],axis=-1)@rotation
    u,v=np.floor(xy[inside]@basis+source).astype(int).T
    pix=np.zeros((*x.shape,3),dtype=np.int16)
    values=np.zeros((len(u),3),dtype=np.uint8)
    for i in range(u.min()//256,u.max()//256+1):
        for j in range(v.min()//256,v.max()//256+1):
            take=(u//256==i)&(v//256==j)
            if take.any():values[take]=tile(i,j)[v[take]%256,u[take]%256]
    pix[inside]=values
    return inside,xy+origin,pix,a


def corners(row):
    k,x,z,a,w,d=row
    c,s=math.cos(a),math.sin(a)
    return sh.Polygon([[x+c*u+s*v,z-s*u+c*v] for u in [-w/2,w/2]
                      for v in ([-d/2,d/2] if u<0 else [d/2,-d/2])])


def rectangle(mask,points,poly,code,theta,minimum,ratio):
    # Shrink first, then recheck the actual decimetre-aligned surface
    # and its corners against the original 5 cm parcel coordinates.
    y,x=np.where(mask)
    if len(x)<minimum/step**2:return
    x0,x1=x.min(),x.max()
    z0,z1=y.min(),y.max()
    if len(x)<ratio*(x1-x0+1)*(z1-z0+1):return
    w=(x1-x0+1)*step
    d=(z1-z0+1)*step
    if code<4 and not (min(w,d)>=1.99 and max(w,d)<=15.4 and max(w,d)>=3.38 and max(w,d)<min(w,d)*4.05):return
    a,b=(points[z0,x0]+points[z1,x1])*.5
    a,b=round(float(a),1),round(float(b),1)
    for loss in [.04,.26,.52,.83,1.17]:
        width,depth=round(w-loss,1),round(d-loss,1)
        if min(width,depth)<(1.96 if code<4 else 1.12) or width*depth<minimum or max(width,depth)>25.4:return
        row=(code,a,b,theta,width,depth)
        if poly.contains(corners(row)):return row


def largest(mask):
    # Maximal rectangle fully within the plant or paving evidence.
    height=np.zeros(mask.shape[1]+1,dtype=int)
    area=0
    best=None
    for i,row in enumerate(mask):
        height[:-1]=(height[:-1]+1)*row
        stack=[]
        for j,h in enumerate(height):
            k=j
            while stack and stack[-1][1]>h:
                k,prior=stack.pop()
                score=min(prior,58)*min(j-k,58)
                if prior>=3 and j-k>=3 and score>area:
                    area=score
                    best=(slice(i+1-min(prior,58),i+1),slice(k,min(k+58,j)))
            if h and (not stack or stack[-1][1]<h):stack.append((k,h))
    return best

def fit(q,trans,near,barriers):
    poly=sh.Polygon(q)
    inside,points,rgb,theta=grid(q,trans)
    red,g,b=rgb.transpose(2,0,1)
    cool=(g-red>20)&(b-red>19)&(g>49)&(g<220)&(b>53)&(b-g>=-19)&(b-g<35)
    good=inside&(g>24)&(g<230)
    n=inside.sum()
    green=good&(g>=red+5)&(g-b>=5)&(2*g-red-b>=15)&(g<185)&~cool
    burn=good&(red-g>=19)&(red-b>=15)&(red>83)&(g-b>=-3)
    pale=good&(red>139)&(g>129)&(b>109)&(np.abs(g-b)<32)&~green
    gray=good&(b>=g-4)&(b-red<=18)&(b>82)
    ratio=green.sum()/n
    if good.sum()<.29*n and ratio<.1:return 0,[]
    if ratio>.46:base=7 if ratio>.71 else 6
    elif burn.sum()>.35*good.sum():base=4 if red[burn].mean()>138 else 8
    elif pale.sum()>.48*good.sum():base=9
    elif gray.sum()>.25*good.sum():base=10
    elif ratio>.29:base=5
    elif np.mean(red[good])>125:base=1
    else:base=2 if np.mean(red[good])<102 else 3
    extras=[]
    # A strong cyan core on a single coherent patch with a moderately
    # rectangular perimeter. Reject roof-blue, speckle and very pale covers.
    if cool.sum()>=40:
        labels,count=nd.label(cool)
        for k in np.argsort(np.bincount(labels.ravel())[1:])[::-1][:2]:
            mask=labels==k+1
            if mask.sum()<40:continue
            r0,g0,b0=np.median(rgb[mask],axis=0)
            if g0-r0<31 or b0-r0<25 or g0<61 or g0>198:continue
            if (b0<g0-8 and (g0<87 or g0-r0<43)) or (b0>g0+23 and g0-r0<43):continue
            code=0 if g0<100 else 1 if g0<142 else 2
            if b0<g0-4:code=3
            pool=rectangle(mask,points,poly,code,theta,7.2,.68)
            if not pool:continue
            shape=corners(pool)
            if shape.distance(poly.boundary)<.05 or len(barriers.query(shape,predicate='intersects')):continue
            extras.append(pool)
            break
    openarea=inside&~cool
    if extras:
        pad=corners(extras[0]).buffer(.43)
        openarea &= ~sh.contains_xy(pad,points[:,:,0],points[:,:,1])
    lawn=base>=5 and base<=7
    # A smaller patch (grass next to paving, a tiled terrace by the grass)
    # is only added if a large contiguous rectangle is supported.
    if not lawn and green.sum()>=22:
        part,tint=green,7 if g[green].mean()<79 else 6
    elif base not in (4,8) and burn.sum()>=23:
        part,tint=burn,4
    elif lawn and pale.sum()>=24:
        part,tint=pale,9
    elif lawn and ((~green)&good).sum()>=37:
        part,tint=(~green)&good,1
    else:part=None
    if part is not None:
        high=nd.uniform_filter(part.astype(float),size=3,mode='nearest')>.555
        patch=largest(high&openarea)
        if patch:
            m=np.zeros_like(inside)
            m[patch]=True
            row=rectangle(m,points,poly,4+tint,theta,4.18,.99)
            if row:
                extras.append(row)
                if tint<5 or tint>7:openarea&=~m
    if green.sum()<15:return base,extras
    # Keep trees inside the garden, also clear of existing crowns, new
    # paving, the pool, and other trees in this same courtyard.
    pad=np.pad(openarea,1,constant_values=False)
    clear=nd.distance_transform_edt(pad)[1:-1,1:-1]*step-.33
    coverage=nd.uniform_filter(green.astype(float),size=7,mode='constant')
    foliage=green&(coverage>.425)&(clear>.81)
    if not foliage.any():return base,extras
    if near is not None:
        close=near.query(points[foliage],k=1,distance_upper_bound=6)[0]
        clear[foliage]=np.minimum(clear[foliage],close-1.82)
    # Coarse green texture can be lawn rather than canopy. Prefer a shrub
    # over a tall tree on a small patch or low-contrast, sunlit grass.
    gs=g.astype(float)
    contrast=nd.uniform_filter(gs**2,size=5)-nd.uniform_filter(gs,size=5)**2
    merit=coverage*(.93+np.minimum(contrast,640)*.00042)
    for _ in range(min(4,1+int(green.sum()*step**2/31))):
        score=merit*np.minimum(clear,2.54)*foliage
        i,j=np.unravel_index(np.argmax(score),score.shape)
        if clear[i,j]<.81 or score[i,j]<.65:break
        x,z=np.round(points[i,j],1)
        x,z=float(x),float(z)
        extent=min(clear[i,j],poly.boundary.distance(sh.Point(x,z))-.12)
        if extent<.73:break
        tree=extent>1.43 and coverage[i,j]>.6 and (contrast[i,j]>48 or g[i,j]<73)
        code=(18 if tree else 14)+(0 if g[i,j]<62 else 1 if g[i,j]<82 else 2 if g[i,j]<108 else 3)
        radius=math.floor(min(extent,2.92 if tree else 1.31)*10)/10
        height=round(min(8.6,radius*2.1+coverage[i,j]*1.1) if tree else radius*(.93+coverage[i,j]*.54),1)
        extras.append((code,x,z,theta,radius,height))
        distance=np.hypot(points[:,:,0]-x,points[:,:,1]-z)
        clear=np.minimum(clear,distance-radius-.48)
    return base,extras

@lru_cache(38)
def local(cell):
    file=folder/(cell+'.bin')
    if not file.exists():return [],[]
    rows=read(cell)
    trees=[[x*.5,z*.5] for row in [rows[2],rows[4] if len(rows)>4 else [],atlas['fields']['crowns'].get(cell,[]),atlas['islandTrees'].get(cell,[])] for x,z,*_ in row]
    for source in ('treeRows','treeCurbs'):
        trees.extend([[u,v] for _,u,v in np.array(atlas[source].get(cell,[])).reshape(-1,3)*.1])
    trees.extend([[r[2]*.5,r[3]*.5] for r in atlas['treeBanks'].get(cell,[]) if len(r)==4])
    for x,z,a,*_ in rows[1]:
        for d in (0,1.5,3.1):
            trees.append([x*.25+d*math.sin(a*.001),z*.25+d*math.cos(a*.001)])
    buildings=[sh.Polygon(np.array(r[3:]).reshape(-1,2)*.25) for r in rows[0]]
    return trees,buildings

registered=[sh.Polygon(np.array(p[3:]).reshape(-1,2)*.25).buffer(1.6) for p in atlas['basins'].values()]
def sector(cell):
    i,j=map(int,cell.split('_'))
    trees=[]
    obstacles=[]
    for a in range(i-1,i+2):
        for b in range(j-1,j+2):
            t,volumes=local(f'{a}_{b}')
            trees.extend(t)
            obstacles.extend(volumes)
    near=cKDTree(trees) if trees else None
    barriers=sh.STRtree(registered+obstacles)
    trans=matrix(cell)
    yards=[]
    for k,points in decode(cell):
        if not 0<k<8:continue
        tone,items=fit(points,trans,near,barriers)
        safe=[]
        for r in items:
            kind,x,z,a,w,d=r
            shape=corners(r) if kind<14 else sh.Point(x,z).buffer(w+.04)
            if len(barriers.query(shape,predicate='intersects')):continue
            if kind<4 and near and any(near.query(p,distance_upper_bound=1.37)[0]<1.37 for p in shape.exterior.coords):continue
            safe.append(r)
        yards.append([tone,safe])
    return yards

def pack(cell,yards,counts):
    i,j=map(int,cell.split('_'))
    block=bytearray()
    for tone,items in yards:
        counts['courts']+=1
        counts['sampled']+=bool(tone)
        block.append(tone+(len(items)<<4))
        for kind,x,z,theta,w,d in items:
            block.extend(struct.pack('<BhhHBB',kind,round((x-384*i)*10),round((z-384*j)*10),
                                     round(theta*1000),round(w*10),round(d*10)))
            counts['pools' if kind<4 else 'beds' if kind<14 else 'shrubs' if kind<18 else 'trees']+=1
    # Link the compact record order to the geometry it was sampled from.
    return [zlib.adler32(courts[cell].encode('ascii')),base64.b64encode(block).decode('ascii')]


def bake():
    counts=Counter()
    out={}
    for n,cell in enumerate(sorted(courts)):
        rows=sector(cell)
        if '--inspect' in sys.argv:
            (work/(cell+'.json')).write_text(json.dumps(rows))
        out[cell]=pack(cell,rows,counts)
        if n%100==99:print(n+1,dict(counts),flush=True)
    text=',\n'.join('  '+json.dumps(k)+':'+json.dumps(v,separators=(',',':')) for k,v in out.items())
    data=('{\n'+text+'\n}\n').encode('ascii')
    target=Path('src/courtyard-plans.json')
    if '--write' in sys.argv:target.write_bytes(data)
    elif target.read_bytes().replace(b'\r\n',b'\n')!=data:raise ValueError('Rebuild the courtyard plans with --write')
    print(dict(counts),len(data))


if __name__=='__main__':
    if '--download' in sys.argv:acquire()
    bake()
