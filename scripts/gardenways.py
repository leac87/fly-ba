"""Mapped paths, monuments, graves and facilities in the landmark collection."""
from geo import cache,project,math,json,sh
from catalog import root,shape
import osmium,gzip
def collect():
    sites=json.load(open(root/'src/catalog.json',encoding='utf8'))[150:]
    polys=[]
    for site in sites:
        anchor=sh.Point(site['x'],site['z'])
        p=shape(site['ring'],4).buffer(8) if 'ring' in site else anchor.buffer(95)
        if site['id']=='L17':p=anchor.buffer(1280)
        if site['id']=='L28':p=anchor.buffer(425)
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
