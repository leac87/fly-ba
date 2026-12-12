"""Shared, metre-based map coordinates and public data sources for CABA."""
import os, math, json, gzip, zipfile, struct, urllib.request, shutil
from pathlib import Path
import shapely as sh
from shapely.affinity import affine_transform

cache=Path('.geo')
output=Path(os.environ.get('FLY_OUTPUT','public/metro'))
output.mkdir(parents=True,exist_ok=True)
cache.mkdir(exist_ok=True)
size=384
origin=(-58.38157,-34.603734)
a=math.radians(-2.86)
ca,sa=math.cos(a),math.sin(a)
xf=[91720*ca,-110940*sa,-91720*sa,-110940*ca]
xf+=[-xf[0]*origin[0]-xf[1]*origin[1],-xf[2]*origin[0]-xf[3]*origin[1]]
def project(lon,lat):
    return xf[0]*lon+xf[1]*lat+xf[4],xf[2]*lon+xf[3]*lat+xf[5]
def wgs(x,z):
    return origin[0]+(ca*x-sa*z)/91720,origin[1]-(sa*x+ca*z)/110940
def local(g):
    return affine_transform(sh.geometry.shape(g),xf)
def key(x,z):
    return (math.floor(x/size),math.floor(z/size))
def packed(file,data):
    text=json.dumps(data,separators=(',',':'),ensure_ascii=False).encode()
    file.write_bytes(gzip.compress(text,compresslevel=5,mtime=0))
def datasets():
    from fetch_city import layers
    extra={
      'barrios.geojson':'innovacion-transformacion-digital/barrios/barrios.geojson',
      'establecimientos_educativos.geojson':'ministerio-de-educacion/establecimientos-educativos/establecimientos_educativos.geojson',
      'relevamiento-usos-del-suelo-2022-2024.csv':'secretaria-de-desarrollo-urbano/relevamiento-usos-suelo/relevamiento-usos-del-suelo-2022-2024.csv',
      'parcelas_catastrales.zip':'secretaria-de-desarrollo-urbano/parcelas/parcelas_catastrales.zip',
      'frentes-parcelas.zip':'secretaria-de-desarrollo-urbano/parcelas/frentes-parcelas.zip',
      'parktrees.csv':'ministerio-de-espacio-publico-e-higiene-urbana/arbolado-espacios-verdes/arbolado-en-espacios-verdes.csv',
      'oferta_gastronomica.csv':'ente-de-turismo/oferta-establecimientos-gastronomicos/oferta_gastronomica.csv',
      'curvas-de-nivel-zip.zip':'secretaria-de-desarrollo-urbano/elevacion-terreno/curvas-de-nivel-zip.zip',
      'ba.osm.pbf':'https://download.bbbike.org/osm/bbbike/BuenosAires/BuenosAires.osm.pbf',
    }
    for name,url in {**{k+'.zip':v+'.zip' for k,v in layers.items()},**extra}.items():
        path=cache/name
        if not path.exists():
            print('Getting',name,flush=True)
            part=cache/(name+'.part')
            urllib.request.urlretrieve(url if url.startswith('https:') else 'https://cdn.buenosaires.gob.ar/datosabiertos/datasets/'+url,part)
            part.replace(path)

def districts():
    return [(f['properties']['nombre'],local(f['geometry'])) for f in json.loads((cache/'barrios.geojson').read_bytes())['features']]

# The original DBF files include more than 3 GB of mostly empty columns.
# Read only the fields we render, streaming records in the same order as shapes.
def survey(name,fields):
    with zipfile.ZipFile(cache/(name+'.zip')) as z:
        def member(ext):return z.open(next(p for p in z.namelist() if p.lower().endswith(ext)))
        with member('.shp') as shp,member('.dbf') as dbf:
            start=dbf.read(32)
            count,h,w=struct.unpack_from('<IHH',start,4)
            header=dbf.read(h-32)
            attrs={}
            p=1
            for i in range(0,h-33,32):
                k=header[i:i+11].strip(b'\0').decode()
                length=header[i+16]
                attrs[k]=slice(p,p+length);p+=length
            select=[attrs[k] for k in fields]
            shp.read(100)
            for i in range(count):
                length=struct.unpack('>ii',shp.read(8))[1]*2
                data=shp.read(length)
                row=dbf.read(w)
                if data[:4]==bytes(4) or row[0]==42:continue
                attr=tuple(row[f].strip().decode('utf-8','replace') for f in select)
                if data[0]==1:
                    yield attr,[project(*struct.unpack_from('<dd',data,4))]
                else:
                    rings,n=struct.unpack_from('<II',data,36)
                    offset=44+4*rings
                    points=[project(x,y) for x,y in struct.iter_unpack('<dd',data[offset:offset+n*16])]
                    if rings==1:yield attr,points
                    else:
                        ix=(*struct.unpack_from('<%di'%rings,data,44),n)
                        for j in range(rings):
                            path=points[ix[j]:ix[j+1]]
                            if len(path)>1:yield attr,path
if __name__=='__main__':datasets()

