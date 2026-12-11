"""Get public GCBA layers and cache our small WGS84 cutout for make_city.py."""
import pickle, urllib.request, shapefile, zipfile, io, struct
from pathlib import Path

layers={
  "blocks": "secretaria-de-desarrollo-urbano/manzanas/manzanas_catastrales",
  "parks": "secretaria-de-desarrollo-urbano/espacios-verdes/espacio_verde_publico",
  "streets": "jefatura-de-gabinete-de-ministros/calles/callejero",
  "trees": "atencion-ciudadana/arbolado-publico-lineal/arbolado-publico-lineal-2017-2018",
  "tejido": "secretaria-de-desarrollo-urbano/tejido-urbano/tejido"
}
cache=Path('.geo')
cache.mkdir(exist_ok=True)
bounds=(-58.398,-34.622,-58.347,-34.590)
def main():
    for name,path in layers.items():
        archive=cache/(name+'.zip')
        if not archive.exists():
            urllib.request.urlretrieve("https://cdn.buenosaires.gob.ar/datosabiertos/datasets/"+path+".zip",archive)
        if (cache/(name+'.pkl')).exists():continue
        features=[]
        with zipfile.ZipFile(archive) as z:
            # Only decode records with an intersecting bounding box.
            files={Path(f).suffix[1:]:io.BytesIO(z.read(f)) for f in z.namelist() if f.endswith(('.shp','.shx','.dbf'))}
            reader=shapefile.Reader(**files,encoding='utf-8',encodingErrors='replace')
            shp=files['shp'].getbuffer()
            idx=files['shx'].getbuffer()
            for i in range(len(reader)):
                offset=struct.unpack_from('>I',idx,100+8*i)[0]*2+8
                if struct.unpack_from('<I',shp,offset)[0]==0:continue
                if name=='trees':
                    x1,y1=x2,y2=struct.unpack_from('<dd',shp,offset+4)
                else:
                    x1,y1,x2,y2=struct.unpack_from('<dddd',shp,offset+4)
                if x2<bounds[0] or x1>bounds[2] or y2<bounds[1] or y1>bounds[3]:continue
                feature=reader.shape(i)
                if not feature.points: continue
                features.append((reader.record(i).as_dict(),feature.__geo_interface__))
            del idx,shp
        print(name,len(features),flush=True)
        with (cache/(name+'.pkl')).open('wb') as out:pickle.dump(features,out)

if __name__=='__main__':main()

