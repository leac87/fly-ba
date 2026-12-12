from geo import *
from collections import Counter
import osmium
from sidewalks import rows
d=json.load(gzip.open(output/'index.bin'))
c=[p for g in d['civic'].values() for p in g if p[0]<=1]
r=list(rows('subte'))
class Entrances(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.pins={};self.stairs=[]
    def node(self,n):
        if n.tags.get('railway')!='subway_entrance' and n.tags.get('highway')!='elevator':return
        self.pins[n.id]=[*project(n.location.lon,n.location.lat),dict(n.tags)]
    def way(self,w):
        if w.tags.get('highway')!='steps':return
        ns=[n.ref for n in w.nodes if n.location.valid()]
        if len(ns)<2 or (ns[0] not in self.pins and ns[-1] not in self.pins):return
        pts=[[*project(n.location.lon,n.location.lat),n.ref] for n in w.nodes if n.location.valid()]
        if ns[0] not in self.pins:pts.reverse()
        self.stairs.append([w.id,pts,dict(w.tags)])
h=Entrances()
h.apply_file(str(cache/'ba.osm.pbf'),locations=True)
print(len(h.pins),len(h.stairs))
json.dump([h.pins,h.stairs],open(cache/'subte-geometry.json','w'))
print(h.stairs[:1])
