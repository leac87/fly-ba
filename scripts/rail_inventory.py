"""Read the local OSM railway geometry and station fixtures near the playable network."""
from geo import *
import osmium
from collections import Counter

store=cache/'rail-inventory-2.bin'
def inventory():
    if store.exists():return json.load(gzip.open(store))
    features=[]
    routes=json.load(gzip.open(output/'index.bin'))['rail']
    align=sh.MultiLineString([list(zip(r['path'][1::4],r['path'][2::4])) for r in routes])
    near=sh.union_all([align.buffer(230),sh.union_all([p for _,p in districts()]).buffer(110)])
    sh.prepare(near)
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('railway','public_transport','building','building:part','amenity','highway','power','barrier','bridge','shelter_type','man_made')):
        if f.is_relation():continue
        t=f.tags
        k=t.get('railway')
        if t.get('public_transport')=='platform':k='platform'
        if not k:
            b=t.get('building') or t.get('building:part')
            if b in ('roof','train_station','transportation','station','platform','railway','shed'):k=b
            elif t.get('amenity')=='shelter' or t.get('shelter_type'):k='shelter'
            elif t.get('power') in ('catenary_mast','portal'):k='mast'
            elif t.get('highway') in ('platform','steps','elevator'):k=t.get('highway')
            elif t.get('man_made') in ('bridge','footbridge'):k='bridge'
            else:continue
        if k not in ('platform','platform_edge','rail','light_rail','tram','train_station','station','roof','transportation','halt','level_crossing','crossing','buffer_stop','signal_box','shelter','steps','elevator'):continue
        if f.is_node():
            p=[project(f.location.lon,f.location.lat)]
        else:
            p=[project(n.lon,n.lat) for n in f.nodes if n.location.valid()]
        if not p:continue
        if len(p)==1:
            if not sh.intersects_xy(near,*p[0]):continue
        elif not near.intersects(sh.LineString(p)):continue
        features.append([f.id,k,dict(t),[[round(x,2),round(z,2)] for x,z in p]])
    packed(store,features)
    return features
if __name__=='__main__':
    features=inventory()
    print(len(features),Counter(k for _,k,_,_ in features))
