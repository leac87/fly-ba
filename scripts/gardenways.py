"""Mapped paths, monuments, graves and facilities in the landmark collection."""
from geo import cache,project,math,json,sh
from catalog import root,shape
import osmium,gzip
def boundaries():
    # These parks span several city blocks. The catalog keeps one launch,
    # while the detail loader covers all of the polygons on each side.
    groups={'L47':[19221243,19221240,19221247],'L32':[9967351,9967397,10214856],
            'L39':[10241456,20458526,204832002]}
    ids={ref:k for k,group in groups.items() for ref in group}
    outlines={k:[] for k in groups}
    for w in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.IdFilter(ids.keys())):
        if not w.is_way() or not w.is_closed():continue
        p=sh.LineString([project(n.lon,n.lat) for n in w.nodes if n.location.valid()]).simplify(.21)
        outlines[ids[w.id]].append([round(v*4) for pt in p.coords for v in pt])
    (cache/'compound-parks.json').write_text(json.dumps(outlines))
    print({k:len(v) for k,v in outlines.items()})
    return outlines
def collect():
    outlines=boundaries()
    sites=json.load(open(root/'src/catalog.json',encoding='utf8'))[150:]
    polys=[]
    for site in sites:
        anchor=sh.Point(site['x'],site['z'])
        p=shape(site['ring'],4).buffer(8) if 'ring' in site else anchor.buffer(95)
        if site['id'] in outlines:
            p=sh.union_all([shape(q,4) for q in outlines[site['id']]]).buffer(8)
        if site['id']=='L07':p=anchor.buffer(154)
        if site['id']=='L06':p=anchor.buffer(340)
        polys.append(p)
    tree=sh.STRtree(polys)
    result={s['id']:[] for s in sites}
    tags='highway leisure garden:type amenity natural landuse man_made barrier place tourism historic artwork_type memorial building bridge playground grave cemetery tree genus species railway'.split()
    src=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter(*tags))
    for f in src:
        if f.is_way() and len(f.nodes)>1:pt=f.nodes[0].location
        elif f.is_node():pt=f.location
        else:continue
        if not pt.valid():continue
        x,z=project(pt.lon,pt.lat)
        if not (-12650<x<2730 and -9800<z<8290):continue
        ids=tree.query(sh.Point(x,z),predicate='within')
        if not len(ids):continue
        t={k:f.tags[k] for k in tags+['name','statue','width','material','surface','height','direction','building:levels','roof:shape','colour','covered','water'] if k in f.tags}
        if f.is_way():
            p=[project(n.lon,n.lat) for n in f.nodes if n.location.valid()]
            if len(p)<2:continue
            p=list(sh.LineString(p).simplify(.32).coords)
        else:p=[(x,z)]
        for i in ids:result[sites[i]['id']].append([('w' if f.is_way() else 'n')+str(f.id),t,[round(4*v) for xy in p for v in xy]])
    with gzip.open(cache/'gardenways.json.gz','wt',encoding='utf8') as f:json.dump(result,f,ensure_ascii=False)
    print(sum(map(len,result.values())),'park features')
if __name__=='__main__':collect()
