"""Project public 2016 GCBA terrestrial laser surveys into local metres."""
from geo import *
import numpy as np,subprocess,sys
root=cache/'lidar'
root.mkdir(exist_ok=True)
base='https://cdn.buenosaires.gob.ar/datosabiertos/datasets/secretaria-de-desarrollo-urbano/edificios-publicos-3d/'
files={'cabildo':'cabildo','catedral':'catedral-metropolitana-de-buenos-aires-zip','casa':'casa-rosada-zip',
       'congreso':'congreso-de-la-nacion-argentina-zip','colon':'teatro-colon-zip','cck':'centro-cultural-nestor-kirchner-cck',
       'legislatura':'legislatura-portena-zip','tribunal':'tribunal-superior-de-justicia-zip','dique':'dique-3-puerto-madero'}

def fetch(name):
    file=root/(files[name]+'.zip')
    if not file.is_file():
        part=file.with_suffix('.partial')
        print('Downloading',name,flush=True)
        urllib.request.urlretrieve(base+file.name,part)
        part.replace(file)
    return file

def read(name):
    file=fetch(name)
    # libarchive supports both zip and rar as used by different GCBA surveys.
    entries=subprocess.check_output(['tar','-tf',str(file)]).decode('utf-8','replace').splitlines()
    for path in entries:
        if not path.lower().endswith('.las') or 'utm' in path.lower():continue
        proc=subprocess.Popen(['tar','-xOf',str(file),path],stdout=subprocess.PIPE)
        h=proc.stdout.read(227)
        if not h.startswith(b'LASF'):raise ValueError('Invalid LAS file')
        fmt,stride,n=struct.unpack_from('<BHL',h,104)
        sx,sy,sz,bx,by,bz=struct.unpack_from('<6d',h,131)
        proc.stdout.read(struct.unpack_from('<L',h,96)[0]-227)
        if fmt not in [2,3]:raise ValueError('LAS colour format',fmt)
        layout=np.dtype({'names':['x','y','z','rgb'],'formats':['i','i','i','3H'],'offsets':[0,4,8,20 if fmt==2 else 28],'itemsize':stride})
        while n>0:
            chunk=min(n,500000)
            d=np.frombuffer(proc.stdout.read(stride*chunk),dtype=layout,count=chunk)
            lon=d['x'].astype(float)*sx+bx;lat=d['y'].astype(float)*sy+by
            x,z=project(lon,lat)
            y=d['z'].astype(float)*sz+bz
            # Some archives include companion tiles in other reference
            # frames despite a 4326 suffix. Never fold them into a facade.
            valid=(np.abs(x)<24000)&(np.abs(z)<24000)&(y>-15)&(y<500)
            if valid.any():yield x[valid],z[valid],y[valid],(d['rgb'][valid]//256).astype('uint8')
            n-=chunk
        proc.stdout.close()
        if proc.wait():raise ValueError('Cannot read '+path)

def stats(name):
    counts=[]
    for x,z,y,c in read(name):
        counts.append(np.column_stack((x[::17],z[::17],y[::17])))
    a=np.concatenate(counts)
    print(name,len(a)*17,'returns, x z h percentiles')
    print(np.round(np.percentile(a,[.1,5,25,50,75,95,99.9],axis=0),1))
    for t in a.T:
        v,n=np.unique(np.round(t*2)/2,return_counts=True)
        print(v[np.argsort(-n)[:11]])
if __name__=='__main__':
    for name in sys.argv[1:]:stats(name)
