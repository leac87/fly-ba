"""Regional backdrop visible across the city boundary. The OSM lines define
streets and parks, and mapped buildings take priority over imagery estimates.
"""
from geo import *
import csv
def outlines():
    path=cache/'mslinks.csv'
    if not path.exists():urllib.request.urlretrieve('https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv',path)
    with path.open(encoding='utf-8-sig') as stream:
        for row in csv.DictReader(stream):
            if row['Location']!='Argentina' or row['QuadKey'] not in ('210321300','210321301'):continue
            dest=cache/('msbuildings'+row['QuadKey']+'.jsonl.gz')
            if not dest.exists():
                tmp=dest.with_suffix('.part')
                urllib.request.urlretrieve(row['Url'],tmp)
                tmp.replace(dest)
            yield dest

from collections import Counter
import re,osmium,sys
import numpy as np

def extent():
    city=sh.union_all([g for _,g in districts()])
    return city.buffer(1460).difference(city.buffer(2))

def extract(clip):
    path=cache/'fringeWays.bin'
    if path.exists() and '--extract' not in sys.argv:return json.load(gzip.open(path))
    catch=clip.buffer(85)
    sh.prepare(catch)
    paths=[]
    proc=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(
        osmium.filter.KeyFilter('highway','building','natural','landuse','leisure','railway'))
    for way in proc:
        if not way.is_way() or len(way.nodes)<2:continue
        first=way.nodes[0]
        if not first.location.valid():continue
        x,z=project(first.lon,first.lat)
        if not (-16500<x<7200 and -11500<z<13700):continue
        if not sh.intersects_xy(catch,x,z):
            if len(way.nodes)<5:continue
            mid=way.nodes[len(way.nodes)//2]
            last=way.nodes[-1]
            if not any(n.location.valid() and sh.intersects_xy(catch,*project(n.lon,n.lat)) for n in (mid,last)):continue
        tags=way.tags
        kind=tags.get('highway')
        if tags.get('building') and way.is_closed():typ='block'
        elif kind in ('trunk','trunk_link','primary','secondary','primary_link','secondary_link','tertiary','tertiary_link','residential','living_street','unclassified','service','motorway','motorway_link'):
            typ='road'
        elif tags.get('railway') in ('rail','light_rail'):typ='rail'
        elif not way.is_closed():continue
        elif tags.get('natural')=='water':typ='water'
        elif tags.get('leisure') in ('park','garden','pitch','golf_course','recreation_ground') or tags.get('landuse') in ('grass','forest','cemetery','recreation_ground') or tags.get('natural') in ('wood','scrub','grassland'):typ='park'
        elif tags.get('landuse') in ('industrial','port','commercial','residential','retail'):typ='land'
        else:continue
        pts=[project(n.lon,n.lat) for n in way.nodes if n.location.valid()]
        saved={k:v for k,v in tags if k in ('building','height','building:levels','landuse','highway','lanes','leisure','bridge','tunnel')}
        if len(pts)>1:paths.append([typ,way.id,saved,pts])
    packed(path,paths)
    return paths

def raster_roofs(clip):
    # Early point-in-band filter before parsing the regional building files.
    path=cache/'fringeRoofs.bin'
    if path.exists() and '--extract' not in sys.argv:return json.load(gzip.open(path))
    catch=clip.buffer(40)
    sh.prepare(catch)
    roofs=[]
    for file in outlines():
        with gzip.open(file) as stream:
            for line in stream:
                pos=line.partition(b'[[[')[2]
                if not pos:continue
                coords=pos.partition(b']')[0].split(b',')
                lon=float(coords[0])
                if lon< -58.557 or lon> -58.311:continue
                lat=float(coords[1])
                if lat< -34.727 or lat> -34.502:continue
                if not sh.intersects_xy(catch,*project(lon,lat)):continue
                feature=json.loads(line)
                meta=feature['properties']
                if 0<meta.get('confidence',-1)<.69:continue
                for ring in feature['geometry']['coordinates'][:1]:
                    roofs.append([meta.get('height',-1),[project(*xy[:2]) for xy in ring]])
    packed(path,roofs)
    return roofs

def metres(text):
    n=re.match('[0-9]+(?:[.,][0-9]+)?',str(text))
    return float(n.group().replace(',','.')) if n else 0

def quant(pts):
    return [round(c*2) for xy in pts for c in xy]

def context(areas,buildings,parks,roads,widths,water,clip):
    rng=np.random.default_rng(1207)
    def shape(p):
        return sh.Polygon([(x*.5,z*.5) for x,z in zip(p[::2],p[1::2])])
    # Some satellite footprints span an entire residential manzana. Mark
    # these to break up the roof colour without subdividing surveyed lots.
    urban=sh.STRtree([shape(p) for k,*p in areas if k==0])
    sheds=sh.STRtree([shape(p) for k,*p in areas if k==3])
    centers=sh.points([[x*.5,z*.5] for x,z,*_ in buildings])
    housing=set(urban.query(centers,predicate='intersects')[0])
    housing.difference_update(sheds.query(centers,predicate='intersects')[0])
    groups=[i for i in sorted(housing) if buildings[i][-1]==0 and buildings[i][2]*buildings[i][3]>2480]
    candidates=[]
    for park in parks:
        x,z,u,v=park.bounds
        n=min(1800,int((u-x)*(v-z)/355))
        if n<1:continue
        pts=rng.uniform([x,z],[u,v],(n,2))
        use=sh.contains_xy(park,pts[:,0],pts[:,1])
        candidates.extend(pts[use])
    for line,w in zip(roads,widths):
        if w<2.45 or w>5.8:continue
        for d in np.arange(rng.uniform(11,49),line.length-9,48):
            p=line.interpolate(d);q=line.interpolate(d+1)
            off=(w*1.22+1.28)*rng.choice([-1,1])
            candidates.append((p.x-off*(q.y-p.y),p.y+off*(q.x-p.x)))
    polys=[]
    for x,z,w,d,a,h,k in buildings:
        c=math.cos(a*.001);s=math.sin(a*.001)
        polys.append(sh.Polygon([(x*.5+u*c+v*s,z*.5-u*s+v*c) for u in [-w*.25,w*.25]
                        for v in ([-d*.25,d*.25] if u<0 else [d*.25,-d*.25])]))
    # Clearance from walls, roads, river and previously placed crowns.
    pt=sh.points(candidates)
    rejected=set(sh.STRtree(polys+water).query(pt,predicate='dwithin',distance=.97)[0])
    ix,jx=sh.STRtree(roads).query(pt,predicate='dwithin',distance=14)
    ds=sh.distance(pt[ix],np.array(roads)[jx])
    rejected.update(ix[ds<np.array(widths)[jx]*1.14+.74])
    rejected.update(np.where(~sh.contains(clip,pt))[0])
    seen=set();trees=[]
    for i,(x,z) in enumerate(candidates):
        if i in rejected:continue
        k=(int(x/5.7),int(z/5.7))
        if k in seen:continue
        seen.add(k)
        trees.append([round(x*2),round(z*2),int(rng.integers(5,13))])
    print('Residential groups',len(groups),'illustrative crowns',len(trees))
    return trees,[int(i) for i in groups]

def prepare():
    clip=extent()
    areas=[];paths=[]
    surveyed=[];estimated=[];buildings=[]
    bands=[];roads=[];groves=[]
    sh.prepare(clip)
    for kind,i,t,pts in extract(clip):
        if kind in ('road','rail'):
            if t.get('tunnel')=='yes':continue
            h=t.get('highway','')
            width=3.6 if kind=='rail' else min(23,max(4.5,metres(t.get('lanes'))*3.3,
                11.3 if h in ('motorway','trunk','primary') else 8.6 if h in ('secondary','tertiary') else 4.65 if h=='service' else 6.4))
            line=sh.LineString(pts)
            if not clip.intersects(line):continue
            for path in sh.get_parts(line.intersection(clip)):
                if path.geom_type!='LineString' or path.length<2:continue
                path=path.simplify(.73)
                roads.append(path)
                bands.append(width*.42)
                paths.append([round(width*10),*quant(path.coords)])
            continue
        if len(pts)<4 or i in (1339371433,1339371434):continue
        poly=sh.Polygon(pts)
        if poly.area<15 or not clip.intersects(poly):continue
        if kind=='block':
            if not clip.contains(poly.centroid):continue
            if t.get('building') in ('roof','ruins','construction','no','carport'):continue
            h=metres(t.get('height')) or metres(t.get('building:levels'))*3.02
            surveyed.append((poly,h))
            continue
        code=1 if kind=='park' else 2 if kind=='water' else 3 if t.get('landuse') in ('industrial','port','commercial') else 0
        if poly.area<96:continue
        for p in sh.get_parts(poly.buffer(0).intersection(clip)):
            if p.geom_type!='Polygon' or p.area<52:continue
            if code==1 and t.get('leisure')!='pitch':groves.append(p)
            # Split regions with holes to avoid painting across the city.
            parts=sh.constrained_delaunay_triangles(p).geoms if p.interiors else [p]
            for g in parts:
                v=g.simplify(1.18)
                if not v.is_empty:areas.append([code,*quant(list(v.exterior.coords)[:-1])])
    for h,pts in raster_roofs(clip):
        if len(pts)<4:continue
        p=sh.Polygon(pts)
        if 24<p.area<40000 and clip.contains(p.centroid):estimated.append((p,h))
    # Ignore inferred polygons sharing the area of a mapped building or
    # crossing a road. Density outside the surveyed city varies by district.
    mapped=sh.STRtree([p for p,h in surveyed])
    center=sh.centroid([p for p,h in estimated])
    hits=set(mapped.query([p for p,h in estimated],predicate='intersects')[0])
    ix,jx=sh.STRtree(roads).query(center,predicate='dwithin',distance=12)
    ds=sh.distance(center[ix],np.array(roads)[jx])
    hits.update(ix[ds<np.array(bands)[jx]])
    water=[sh.Polygon(pts).buffer(0) for i,t,pts in json.load(gzip.open(cache/'riverbank.bin')) if i==3961476]
    forbidden=sh.STRtree(water+[sh.Point(-3541,6128).buffer(18),sh.Point(-3509,5931).buffer(18)])
    hits.update(forbidden.query(center,predicate='intersects')[0])
    clean=surveyed+[row for i,row in enumerate(estimated) if i not in hits]
    bounds=sh.oriented_envelope([p for p,_ in clean])
    heights=0
    for idx,((poly,h),box) in enumerate(zip(clean,bounds)):
        if box.geom_type!='Polygon':continue
        a,b,c=list(box.exterior.coords)[:3]
        w=math.dist(a,b);d=math.dist(b,c)
        if min(w,d)<1.9 or max(w,d)>260:continue
        x,z=(a[0]+c[0])/2,(a[1]+c[1])/2
        if any(abs(x-u)+abs(z-v)<23 for u,v in [(-3541,6128),(-3509,5931)]):continue
        factor=math.sqrt(min(.99,poly.area/(w*d)))
        angle=math.atan2(a[1]-b[1],b[0]-a[0])
        if h>1:heights+=1
        else:
            h=8.5 if poly.area>725 else 6.42 if int(x+z*5)%5==0 or poly.area>238 else 3.67
        buildings.append([round(x*2),round(z*2),round(w*factor*2),round(d*factor*2),
                          round(angle*1000),round(min(160,h)*4),int(idx<len(surveyed))])
    print('Mapped and inferred',Counter(b[-1] for b in buildings),'source heights',heights)
    print('Roads and rails',len(paths),'zones',Counter(p[0] for p in areas))
    trees,housing=context(areas,buildings,groves,roads,bands,water,clip)
    packed(output/'fringe.bin',dict(buildings=buildings,paths=paths,areas=areas,trees=trees,housing=housing))
if __name__=='__main__':prepare()

