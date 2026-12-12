"""Acquire the city's open 2017 aerial survey using its documented TMS grid."""
import math, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from geo import cache, districts, sh, wgs, project

tilecache=cache/'aerial'
tilecache.mkdir(exist_ok=True)
zoom=16
n=2**zoom
def pixel(lon,lat):
    return (lon+180)*n/360,(1+math.asinh(math.tan(math.radians(lat)))/math.pi)*n/2
def pt(u,v):
    return project(u*360/n-180,math.degrees(math.atan(math.sinh(math.pi*(2*v/n-1)))))
def tiles():
    city=sh.union_all([g for name,g in districts()]).buffer(220)
    a,b,c,d=city.bounds
    extent=[pixel(*wgs(x,z)) for x in (a,c) for z in (b,d)]
    for i in range(math.floor(min(p[0] for p in extent)),math.ceil(max(p[0] for p in extent))):
        for j in range(math.floor(min(p[1] for p in extent)),math.ceil(max(p[1] for p in extent))):
            if city.intersects(sh.Polygon([pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)])):
                yield i,j

def acquire(k):
    i,j=k
    path=tilecache/f'{i}_{j}.png'
    if path.is_file():return True
    url=f'https://servicios.usig.buenosaires.gob.ar/mapcache/tms/1.0.0/fotografias_aereas_2017_caba_3857@GoogleMapsCompatible/{zoom}/{i}/{j}.png'
    for attempt in range(3):
        try:
            with urllib.request.urlopen(url,timeout=20) as r:blob=r.read()
            if blob.startswith(b'\x89PNG'):
                path.write_bytes(blob)
                time.sleep(.3)
                return True
        except Exception as e:
            if getattr(e,'code',0) in (403,404):break
            time.sleep(3+attempt*10)
    return False
if __name__=='__main__':
    cells=list(tiles())
    print('Aerial survey grid',len(cells))
    with ThreadPoolExecutor(3) as pool:
        good=0
        for i,result in enumerate(pool.map(acquire,cells)):
            good+=result
            if i%100==99:print(i+1,'processed',good,'received',flush=True)
    print(good,len(cells))

