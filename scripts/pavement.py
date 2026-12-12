"""Build walkable sidewalk ribbons, curb measurements and street finishes."""
from collections import Counter,defaultdict
from pathlib import Path
import pickle
import numpy as np
import osmium
from geo import cache,output,packed,survey,json,gzip,project,math,key,sh,urllib
from directory import streetname

def cached(name,build):
    target=cache/(name+'.pkl')
    if not target.exists():
        data=build()
        part=target.with_suffix('.part')
        part.write_bytes(pickle.dumps(data,5))
        part.replace(target)
        return data
    return pickle.loads(target.read_bytes())

def mapping():
    streets=[]
    boundary=sh.union_all([p for name,p in __import__('geo').districts()]).buffer(70)
    sh.prepare(boundary)
    codes={'asphalt':1,'sett':2,'unhewn_cobblestone':2,'cobblestone':2,'cobblestone:flattened':2,
           'concrete':3,'concrete:plates':3,'paving_stones':4,'bricks':4}
    classes=('residential','tertiary','secondary','primary','living_street','pedestrian','trunk','motorway','unclassified')
    lines=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('highway'))
    for w in lines:
        if not w.is_way():continue
        tags=w.tags
        if tags.get('highway') not in classes or tags.get('tunnel')=='yes':continue
        surface=codes.get(tags.get('surface'),0)
        lanes=tags.get('lanes','')
        lanes=int(lanes) if lanes.isdigit() and 0<int(lanes)<=12 else 0
        if not surface and not lanes:continue
        path=[project(n.lon,n.lat) for n in w.nodes if n.location.valid()]
        if len(path)<2 or not sh.intersects_xy(boundary,*path[len(path)//2]):continue
        streets.append((surface,lanes,streetname(tags.get('name','')),path))
    print('Road surveys',len(streets),Counter(p[0] for p in streets),flush=True)
    return streets

def paving():
    f=cache/'veredas-2019.zip'
    if not f.exists():
        urllib.request.urlretrieve('https://cdn.buenosaires.gob.ar/datosabiertos/datasets/ministerio-de-espacio-publico-e-higiene-urbana/veredas/veredas-2019.zip',f)
    # Register each part of the city against coincident parcel endpoints.
    # The official datasets use different releases of the cadastral network.
    refs={}
    for path in sorted((cache/'survey').glob('*.f')):
        for smp,x,z,a,b,corner,*_ in pickle.loads(path.read_bytes()):
            if not corner and math.hypot(x-a,z-b)>22:
                refs[smp]=[(x/4-52.75,z/4-51.75),(a/4-52.75,b/4-51.75)]
    offsets=defaultdict(list)
    raw=[]
    for (smp,corner),ring in survey('veredas-2019',['SMP','ESQUINA']):
        if len(ring)<4:continue
        x,z=ring[0]
        grid=math.floor(x/768),math.floor(z/768)
        if corner=='N':
            for u,v in refs.get(smp.lstrip('0'),[]):
                a,b=min(((a-u,b-v) for a,b in ring),key=lambda d:d[0]**2+d[1]**2)
                if math.hypot(a-.28,b+.5)<.9:offsets[grid].append((a,b))
        raw.append((grid,ring))
    corrections={k:np.median(p,axis=0) for k,p in offsets.items() if len(p)>26}
    print('Survey matches',sum(map(len,offsets.values())),'grids',len(corrections),flush=True)
    del refs,offsets
    out=[]
    for grid,ring in raw:
        dx,dz=corrections.get(grid,(.28,-.505))
        poly=sh.Polygon(ring)
        if poly.area<.65 or poly.area>3600:continue
        if not poly.is_valid:poly=poly.buffer(0)
        for g in sh.get_parts(poly.simplify(.105)):
            if g.geom_type!='Polygon' or g.area<.65 or len(g.interiors):continue
            # Use decimetres. Preserve shared corners after simplification.
            coords=np.rint((sh.get_coordinates(g.exterior)[:-1]-[dx,dz])*10).astype('int32')
            coords=coords[np.any(coords!=np.roll(coords,1,axis=0),axis=1)]
            if len(coords)<3:continue
            out.append(coords.reshape(-1).tolist())
    print('Sidewalks',len(out),flush=True)
    return out

if __name__=='__main__':
    cached('road-material',mapping)
    cached('vereda-mesh',paving)
