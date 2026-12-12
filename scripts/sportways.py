"""OpenStreetMap track alignments and buildings in the selected clubs."""
from geo import cache,project,math,json,sh
from catalog import root,shape
import osmium
def collect():
    sites=json.load(open(root/'src/catalog.json',encoding='utf8'))[120:150]
    polys=[shape(site['ring'],4).buffer(3) for site in sites]
    tree=sh.STRtree(polys)
    result={s['id']:[] for s in sites}
    types=['highway','leisure','sport','building','man_made','barrier','landuse','natural','amenity','aeroway']
    src=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter(*types))
    for f in src:
        if not f.is_way() or len(f.nodes)<2 or not f.nodes[0].location.valid(): continue
        pt=sh.Point(*project(f.nodes[0].lon,f.nodes[0].lat))
        ids=tree.query(pt,predicate='within')
        if not len(ids):continue
        tags={k:f.tags[k] for k in types+['name','width','surface','height','building:levels','roof:shape','roof:colour'] if k in f.tags}
        p=[project(n.lon,n.lat) for n in f.nodes if n.location.valid()]
        if len(p)<2:continue
        for i in ids:
            line=sh.LineString(p).simplify(.41)
            if line.length<6 or not polys[i].contains(line.centroid):continue
            result[sites[i]['id']].append([f.id,tags,[round(4*v) for xy in line.coords for v in xy]])
    (cache/'sports.json').write_text(json.dumps(result,ensure_ascii=False),encoding='utf8')
if __name__=='__main__':collect()
