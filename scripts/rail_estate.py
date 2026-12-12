"""Ground cover and yard assets around the mapped railway network."""
from geo import *
from rail_inventory import inventory
import osmium
from collections import Counter

def ground_cover(lines):
    path=cache/'rail-parcels.bin'
    if path.exists():return json.load(gzip.open(path))
    bound=sh.union_all([g for n,g in districts()]).buffer(100)
    sh.prepare(bound)
    polygons=[]
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)).with_filter(osmium.filter.KeyFilter('landuse','natural','leisure')):
        use=f.tags.get('landuse') or f.tags.get('natural') or f.tags.get('leisure')
        if use not in ('railway','grass','scrub','meadow','grassland','bare_earth','brownfield'):continue
        if len(f.nodes)<4 or not f.is_closed():continue
        p=[project(n.lon,n.lat) for n in f.nodes if n.location.valid()]
        if len(p)<4 or not sh.intersects_xy(bound,*p[0]):continue
        g=sh.Polygon(p).buffer(0)
        if g.area<35:continue
        for q in sh.get_parts(g.simplify(.44)):
            if q.geom_type!='Polygon' or q.area<34:continue
            if use!='railway' and lines.query(q,predicate='dwithin',distance=47).size==0:continue
            code=0 if use=='railway' else 1 if use in ('grass','meadow','grassland') else 2 if use=='scrub' else 3
            polygons.append([code]+[round(coord*2) for pt in q.exterior.coords[:-1] for coord in pt])
    polygons.sort(key=lambda row:row[0])
    packed(path,polygons)
    return polygons

if __name__=='__main__':
    tree=sh.STRtree([sh.LineString(p) for _,k,t,p in inventory() if k=='rail' and len(p)>=2])
    covers=ground_cover(tree)
    print(Counter(p[0] for p in covers))

