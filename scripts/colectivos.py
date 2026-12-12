"""Directed colectivo paths in the same projection as the game's streets.
Only contiguous street-level portions of the selected routes are modeled.
"""
from geo import *
from collections import defaultdict
import osmium,re,pickle

def collect():
    relations=[]
    ids=set()
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf'),osmium.osm.RELATION):
        if f.tags.get('route')!='bus' or f.tags.get('network') not in ('CABA','Nacional'):continue
        m=re.match(r'^\d+',f.tags.get('ref',''))
        if not m or int(m[0])>=200 or not f.tags.get('to'):continue
        members=[(m.type,m.ref,m.role) for m in f.members if m.role.startswith('stop') or m.role=='' and m.type=='w']
        ids.update(i for t,i,r in members)
        relations.append((f.id,int(m[0]),dict(f.tags),members))
    ways={};nodes={}
    boundary=sh.union_all([g for k,g in districts()]).buffer(5)
    sh.prepare(boundary)
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.IdFilter(ids)):
        if f.is_node():
            x,z=project(f.location.lon,f.location.lat)
            if sh.intersects_xy(boundary,x,z):nodes[f.id]=(x,z,f.tags.get('name',''))
        elif f.is_way():
            coords=[(n.ref,*project(n.lon,n.lat)) for n in f.nodes if n.location.valid()]
            if len(coords)<2:continue
            if not sh.intersects(boundary,sh.LineString([(x,z) for i,x,z in coords])):continue
            ways[f.id]=(coords,dict(f.tags))
    return relations,ways,nodes
def inputs():
    source=cache/'ba.osm.pbf'
    path=cache/'colectivos.pkl'
    if not path.exists() or source.stat().st_mtime>path.stat().st_mtime:
        path.write_bytes(pickle.dumps(collect()))
    return pickle.loads(path.read_bytes())

