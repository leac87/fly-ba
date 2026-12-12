"""Classify broad historical colour hints for documented school frontages.
Read a single small USIG reference per eligible parcel. Retain just regional
colour statistics locally, never images. The game uses a discrete artist palette.
"""
from geo import cache,output,json,gzip
from pathlib import Path
from io import BytesIO
import time,urllib.request,urllib.error,urllib.parse
import numpy as np
from PIL import Image

stats=cache/'school-colour-stats'
def parcels():
    atlas=json.load(gzip.open(output/'index.bin'))
    keys={}
    for i,j,*_ in atlas['tiles']:
        for row in json.load(gzip.open(output/f'{i}_{j}.bin'))[1]:
            site=row[6]
            if not row[10] or str(site) not in atlas['schools']:continue
            if not atlas['kinds'][row[4]].startswith(('COLEGIO ','JARDIN DE INFANTES','ENSEÑANZA')):continue
            smp=row[10].zfill(len(row[10])+3-len(row[10].split('-')[0]))
            keys[smp]=min(keys.get(smp,site),site)
    return sorted(keys,key=lambda k:keys[k])

def classify(blob):
    # The central two-thirds avoid most sky, pavement and street traffic.
    # Count reliable pixels by hue and saturation across a grid, so a tiny
    # patch of saturated colour (a car, flag, shirt) cannot tint a school.
    image=Image.open(BytesIO(blob))
    if min(image.size)<72 or max(image.size)>1200:return []
    pixels=np.asarray(image.convert('RGB'),dtype=np.float32)
    h,w=pixels.shape[:2]
    h0,w0=int(h*.196),int(w*.093)
    ch,cw=int(h*.566)//5,int(w*.814)//9
    data=pixels[h0:h0+ch*5,w0:w0+cw*9].reshape(5,ch,9,cw,3).transpose(0,2,1,3,4).reshape(45,-1,3)
    r,g,b=data.transpose(2,0,1)
    lo=data.min(axis=2);hi=data.max(axis=2)
    diff=hi-lo
    lum=.299*r+.587*g+.114*b
    good=(lum>60)&(lum<240)&(diff<.76*hi)&(lo>23)
    # Suppress foliage, sky and blue shadows. A near-neutral stone / plaster
    # sample cannot determine an exact paint colour.
    good&=~((g>r+3)&(g>b+6))&~((b>r+18)&(b>=g)&(lum>181))
    warm=(r>=g)&(r>=b)
    classes=np.select([
        (diff<.096*hi)&(lum>162),diff<.096*hi,
        warm&(r-g>.2*hi)&(r-b>.28*hi)&(lum<157)&(g>b+4),
        warm&(r-g>.125*hi)&(g<b+8),
        warm&(r-g>.116*hi)&(r-b>.213*hi),
        warm&(r-b>.245*hi),warm&(r-b>.139*hi),
        (g>=r)&(b>=r)&(abs(g-b)<.073*hi)&(g-r>.14*hi),
        (b>r+.185*hi)&(b>g+.048*hi)&(r+4<g),
        b>r+.095*hi,warm
    ],[0,1,2,3,4,5,6,7,8,9,10],default=1)
    return np.stack([np.round(((classes==k)&good).mean(axis=1)*100) for k in range(11)]).astype(int).tolist()

def run():
    stats.mkdir(exist_ok=True)
    candidates=parcels()
    print(len(candidates),'school parcels',flush=True)
    next_request=0
    errors=0
    for i,smp in enumerate(candidates):
        path=stats/(smp+'.json')
        if path.exists():continue
        time.sleep(max(0,next_request-time.monotonic()))
        next_request=time.monotonic()+.86
        try:
            with urllib.request.urlopen('https://fotos.usig.buenosaires.gob.ar/getFoto?smp='+urllib.parse.quote(smp,safe='')+'&i=0&w=288&h=256',timeout=12) as res:
                blob=res.read(512*1024)
            values=classify(blob) if blob.startswith((b'\xff\xd8',b'\x89PNG')) else []
        except urllib.error.HTTPError as err:
            if err.code==404:values=[]
            elif err.code in (401,403,429):raise
            else:
                errors+=1
                if errors>5:raise
                continue
        except (TimeoutError,urllib.error.URLError,OSError) as err:
            errors+=1
            if errors>5:raise
            continue
        errors=0
        path.write_text(json.dumps(values,separators=(',',':')))
        if i%50==0:print(i,smp,len(values),flush=True)
    print('Available parcels',len(list(stats.glob('*.json'))),flush=True)
if __name__=='__main__':run()
