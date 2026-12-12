"""Build one connected water surface and a public quay inventory.
Coordinates are decimetres except for angles, which are milliradians.
"""
from geo import *
import osmium
from collections import Counter
from shapely.ops import nearest_points

docks={2364162,2364163,2364166,2364286}
river=3961476
def collect():
    raw=cache/'port-features.bin'
    if raw.exists():return json.load(gzip.open(raw))
    members=set()
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf'),osmium.osm.RELATION):
        if f.id==3474227:
            members={m.ref for m in f.members if m.type=='w' and m.role=='outer'}
    lines=[];features=[]
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations():
        if f.is_relation():continue
        node=f.is_node()
        coast=not node and f.id in members
        if not coast and not f.tags:continue
        kind=f.tags.get('man_made')
        if f.tags.get('historic')=='ship':kind='ship'
        if not coast and kind not in ('crane','pier','breakwater','ship'):continue
        pts=[project(f.location.lon,f.location.lat)] if node else [project(n.lon,n.lat) for n in f.nodes if n.location.valid()]
        if not pts:continue
        if coast:lines.append(pts)
        if kind:features.append([f.id,kind,dict(f.tags),pts])
    print('Coast ways',len(lines),'port features',len(features),flush=True)
    packed(raw,[lines,features])
    return lines,features


def coast(lines):
    paths=sh.line_merge(sh.MultiLineString(lines))
    pieces=[p for p in sh.get_parts(paths) if p.intersects(sh.box(-4800,-8000,4000,3900))]
    for p in pieces:print('shore',p.length,tuple(round(v) for v in p.bounds),p.coords[0],p.coords[-1])
    return max(pieces,key=lambda p:p.length)

