"""Index public descriptions, names and footprints of distinctive CABA buildings."""
from geo import cache,districts,project,sh,packed,json,gzip
import osmium,collections
fields='name name:es short_name alt_name old_name operator brand building building:levels building:material building:colour roof:shape roof:colour roof:material height amenity leisure sport historic tourism office addr:street addr:housenumber'.split()
def collect():
    source=str(cache/'ba.osm.pbf')
    bound=sh.union_all([p for name,p in districts()])
    sh.prepare(bound)
    entries={}
    def add(ref,t,coords):
        if not coords:return
        if len(coords)>3 and coords[0]==coords[-1]:
            footprint=sh.Polygon(coords)
            if footprint.area<6:return
            point=footprint.centroid
            outline=[round(n*4) for pt in footprint.simplify(.44).exterior.coords[:-1] for n in pt]
            area=round(footprint.area)
        else:
            point=sh.Point(coords[0]) if len(coords)==1 else sh.LineString(coords).centroid
            area=0
            outline=[]
        if not bound.intersects(point):return
        if not (t.get('name') or t.get('name:es') or t.get('operator') or t.get('brand')):return
        entries[ref]=[round(point.x*4)/4,round(point.y*4)/4,area,{k:t[k] for k in fields if k in t},outline]
    tags=['name','name:es','operator']
    for f in osmium.FileProcessor(source).with_locations().with_filter(osmium.filter.KeyFilter(*tags)):
        if f.is_relation():continue
        t=f.tags
        if not any(k in t for k in ['building','office','historic','tourism','sport','leisure','amenity','man_made','landuse']):continue
        if f.is_node():
            coords=[project(f.location.lon,f.location.lat)]
        else:
            coords=[project(n.lon,n.lat) for n in f.nodes if n.location.valid()]
        if coords and sh.intersects_xy(bound,*coords[0]):add(('n' if f.is_node() else 'w')+str(f.id),t,coords)
    wanted={}
    for f in osmium.FileProcessor(source,osmium.osm.RELATION).with_filter(osmium.filter.KeyFilter('name')):
        if f.tags.get('type')!='multipolygon':continue
        if not any(k in f.tags for k in ['building','leisure','tourism','amenity','historic','office','sport']):continue
        wanted[f.id]=(dict(f.tags),[m.ref for m in f.members if m.type=='w' and m.role=='outer'])
    ids={r for t,links in wanted.values() for r in links}
    paths={}
    for w in osmium.FileProcessor(source).with_locations().with_filter(osmium.filter.IdFilter(ids)):
        if not w.is_way():continue
        p=[project(n.lon,n.lat) for n in w.nodes if n.location.valid()]
        if len(p)>1:paths[w.id]=p
    for id,(tags,parts) in wanted.items():
        ways=[paths[k] for k in parts if k in paths]
        if not ways:continue
        line=sh.line_merge(sh.MultiLineString(ways))
        rings=[g for g in sh.get_parts(line) if g.is_closed]
        if rings:add('r'+str(id),tags,list(max(rings,key=lambda r:r.length).coords))
    print('City points',len(entries),'Building polygons',sum(1 for x,z,a,t,p in entries.values() if a>0 and t.get('building')))
    packed(cache/'architecture.bin',entries)
if __name__=='__main__':collect()
