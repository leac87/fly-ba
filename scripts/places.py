"""Create the independent OSM points, transit and recreation layer."""
import osmium, collections, math
from geo import *

def main():
    boundary=sh.union_all([p for n,p in districts()]).buffer(100)
    sh.prepare(boundary)
    data={'places':[],'ways':[],'areas':[]}
    selected=['shop','amenity','tourism','leisure','railway','aeroway','waterway','water','natural','station','historic','public_transport','sport','building','bridge','highway','name']
    counts=collections.Counter()
    pp=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter(*selected))
    for f in pp:
        if f.is_relation():continue
        t=f.tags
        node=f.is_node()
        kind=None
        shop=t.get('shop')
        amenity=t.get('amenity')
        leisure=t.get('leisure')
        tourism=t.get('tourism')
        name=t.get('name') or t.get('brand')
        if name:
            if shop and shop not in ('vacant','no','closed'):kind=shop
            elif amenity in ('restaurant','fast_food','cafe','bar','pub','ice_cream','food_court','pharmacy','bank','hospital','clinic','university','college','school','kindergarten','theatre','cinema','library','fuel','arts_centre','marketplace','place_of_worship','townhall','social_centre','police','post_office','fire_station','bus_station'):kind=amenity
            elif tourism in ('attraction','museum','gallery','hotel','hostel','zoo','aquarium','theme_park'):kind=tourism
            elif leisure in ('stadium','sports_centre','park','garden','fitness_centre'):kind=leisure
            elif t.get('railway') in ('station','halt','subway_entrance'):kind=t.get('station','train') if t.get('railway')!='subway_entrance' else 'subte'
            elif t.get('historic') in ('monument','memorial','castle','building'):kind='historic'
            elif t.get('aeroway')=='aerodrome':kind='airport'
        special=''
        area=''
        if not node:
            rail=t.get('railway');road=t.get('highway');air=t.get('aeroway')
            if rail in ('rail','light_rail','tram') and t.get('tunnel')!='yes':special='rail'
            elif air in ('runway','taxiway'):special=air
            elif t.get('waterway') in ('river','canal','stream') and t.get('tunnel')!='yes':special='river'
            elif t.get('bridge') in ('yes','viaduct') and road and road not in ('footway','cycleway','steps','path'):special='bridge'
            elif road in ('cycleway','pedestrian'):special=road
            elif road=='footway' and t.get('footway') not in ('sidewalk','crossing') and not t.get('indoor'):special='path'
            if t.get('natural')=='water' or t.get('waterway')=='riverbank':area='water'
            elif leisure in ('pitch','swimming_pool','track','golf_course','stadium'):area=leisure
            elif t.get('natural')=='wood':area='wood'
        if not kind and not area and not special:continue
        if node:
            x,z=project(f.location.lon,f.location.lat)
        else:
            points=[project(p.lon,p.lat) for p in f.nodes if p.location.valid()]
            if len(points)<2:continue
            x,z=sh.LineString(points).centroid.coords[0]
        if not sh.intersects_xy(boundary,x,z):continue
        if kind and len(name)<130:
            address=' '.join(s for s in (t.get('addr:street'),t.get('addr:housenumber')) if s)
            data['places'].append([round(x),round(z),kind,name,address])
            counts[kind]+=1
        if not node and (area or special):
            line=sh.LineString(points).simplify(.65)
            if line.length<4:continue
            pts=[round(2*v) for pt in line.coords for v in pt]
            if area and len(pts)>=6 and points[0]==points[-1]:
                data['areas'].append([area,t.get('sport',''),name or '',*pts[:-2]])
            elif special:data['ways'].append([special,*pts])
    # Multi-way grounds, lakes, wetlands and river bends.
    wanted={}
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf'),osmium.osm.RELATION):
        tags=f.tags
        kind='stadium' if tags.get('leisure')=='stadium' else 'water' if tags.get('natural')=='water' else ''
        if kind:wanted[f.id]=(kind,tags.get('name',''),[m.ref for m in f.members if m.type=='w' and m.role=='outer'])
    ways={}
    ids=set(n for category,title,ls in wanted.values() for n in ls)
    for w in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.IdFilter(ids)):
        if w.is_way():
            points=[project(n.lon,n.lat) for n in w.nodes if n.location.valid()]
            if len(points)>=2:ways[w.id]=sh.LineString(points)
    for relation,(kind,title,ls) in wanted.items():
        segments=[ways[i] for i in ls if i in ways]
        if not segments:continue
        merged=sh.line_merge(sh.MultiLineString(segments))
        for path in sh.get_parts(merged):
            if not path.intersects(boundary):continue
            if title=='Río de la Plata' and path.length>2000:
                for part in sh.get_parts(path.intersection(boundary.buffer(180))):
                    if part.length>300:data['ways'].append(['shore',*[round(v*2) for p in part.simplify(2).coords for v in p]])
                continue
            if not path.is_closed:continue
            polygon=sh.Polygon(path)
            if polygon.area<60:continue
            data['areas'].append([kind,'',title,*[round(v*2) for p in path.simplify(.6).coords[:-1] for v in p]])
            if kind=='stadium' and title:
                x,z=polygon.centroid.coords[0]
                data['places'].append([round(x),round(z),kind,title,''])
    print({k:len(v) for k,v in data.items()},counts.most_common(10))
    packed(cache/'osm.bin',data)
if __name__=='__main__':main()

