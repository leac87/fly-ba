"""Reconcile BA Data boarding points, OSM platform outlines and Fly BA service paths.
Run after sidewalks.py and colectivos.py. Metres in the local Obelisco frame.
"""
from geo import *
import osmium
from collections import defaultdict, Counter
from math import atan2, cos, sin, hypot
from functools import lru_cache

def extract():
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)):
        t=f.tags
        if not ('metrobu' in t.get('name','').lower().replace('ú','u') or
                t.get('highway')=='platform' or t.get('public_transport')=='platform'):continue
        pts=[project(n.lon,n.lat) for n in f.nodes if n.location.valid()]
        if len(pts)>1:yield f.id,dict(t),pts

routes=cache/'recorrido-de-metrobus.geojson'
if not routes.exists():
    urllib.request.urlretrieve('https://cdn.buenosaires.gob.ar/datosabiertos/datasets/transporte-y-obras-publicas/metrobus/'+routes.name,routes)
def corridor(s,x,z):
    if '9 de Julio' in s:return '9 de Julio'
    if 'San Martín' in s:return 'San Martín'
    if 'Alberdi' in s or 'Directorio' in s:return 'Alberdi-Directorio'
    if 'Norte' in s and 'Maip' not in s:return 'Norte' if z<-5780 else 'Norte 2'
    if 'Bajo' in s:return 'del Bajo' if z<1534 else 'del Bajo 2'
    if 'Juan' in s:return 'Juan B. Justo'
    if 'Sur' in s:return 'Sur'
    if '25 de Mayo' in s:return 'AU 25 de Mayo'
    return ''
roads=[];lines=[]
for f in json.loads(routes.read_bytes())['features']:
    name=f['properties']['METROBUS'] or ''
    if not corridor(name,0,0):continue
    roads.append(local(f['geometry']))
    lines.append(name)
lookup=sh.STRtree(roads)
def identify(x,z):
    return corridor(lines[lookup.nearest(sh.Point(x,z))],x,z)

boundary=sh.union_all([g for k,g in districts()]).buffer(1)
platforms=[];ways=[];viaduct=[]
for id,t,p in extract():
    g=sh.LineString(p)
    if not boundary.intersects(g):continue
    if t.get('highway')=='platform' or t.get('public_transport')=='platform':
        if t.get('subway') or t.get('train') or t.get('tram') or t.get('railway') or g.length<7:continue
        platforms.append((id,t.get('name',''),g))
        continue
    n=corridor(t.get('name',''),*p[0])
    if not n or t.get('tunnel') or t.get('highway') not in ('service','busway'):continue
    if n=='AU 25 de Mayo':
        if t.get('oneway')=='reversible':viaduct.append(g)
        continue
    if n=='9 de Julio':
        g=g.difference(sh.box(-80,-1056,80,1780))
    elif t.get('bridge'):continue
    for part in sh.get_parts(g.intersection(boundary)):
        if part.length<3:continue
        count=int(t.get('lanes','1'))
        ways.append([n,count if t.get('oneway')=='yes' else -count,
                     *[round(v*10) for point in part.simplify(.18).coords for v in point]])

atlas=json.load(gzip.open(output/'index.bin'))
markers=[m for a in atlas['civic'].values() for m in a if m[0]==2]
nearest=sh.STRtree([g for _,_,g in platforms])
groups=defaultdict(list)
for k,u,v,t,name,routes in sorted(markers):
    x,z=u/4,v/4
    q=sh.Point(x,z)
    line=identify(x,z)
    if abs(x)<38 and -920<z<1780:line='9 de Julio'
    # The imported points were moved to a roadside before being archived.
    # Match along the platform, accepting lateral displacements to either curb.
    j=nearest.nearest(q)
    pid,label,g=platforms[j]
    if g.distance(q)>23 or g.length>400:
        j=-1
    group=(line,name,j)
    groups[group].append((u,v,t,routes))
# Existing services have priority over an approximate footprint. Check the
# usable rectangle against every passing route, including cross-street turns.
trips=json.load(gzip.open(output/'colectivos.bin'))
tracks=sh.STRtree([sh.LineString([(x/10,z/10) for x,z in zip(p[::2],p[1::2])]) for r in trips for p,d in r[-1]])
@lru_cache(64)
def walls(i,j):
    path=output/f'{i}_{j}.bin'
    if not path.exists():return []
    return [sh.Polygon([(x/4,z/4) for x,z in zip(p[3::2],p[4::2])]).buffer(0)
            for p in json.load(gzip.open(path))[0] if p[0]>6 and len(p)>8]

def shape(x,z,a,length,width):
    c,s=cos(a),sin(a)
    return sh.Polygon([(x+u*c+v*s,z-u*s+v*c) for u,v in
                      [(length*i/2,width*j/2) for i,j in [(-1,-1),(-1,1),(1,1),(1,-1)]]])
placed=[]
def fit(x,z,a,length,width):
    i,j=key(x,z)
    buildings=sh.STRtree([p for h in range(i-1,i+2) for k in range(j-1,j+2)
                          if sh.box(384*h,384*k,384*h+384,384*k+384).distance(sh.Point(x,z))<100 for p in walls(h,k)])
    near=[p for p in placed if p.distance(sh.Point(x,z))<90]
    c,s=cos(a),sin(a)
    # Prefer a small lateral correction to shortening a real platform.
    trials=sorted((abs(off)+abs(shift)*.66+(length-l)*.13+(width-w)*2,l,w,shift,off)
        for l in set([length,max(12,length*.76),min(18,length),12,8])
        for w in set([width,min(width,2.45),1.72])
        for shift in [0,-3,3,-7,7] for off in [0]+[q*k*.5 for k in range(1,19) for q in [-1,1]] if l<=length)
    for cost,l,w,shift,off in trials:
        h=x+shift*c+off*s;k=z-shift*s+off*c
        p=shape(h,k,a,l,w)
        if len(tracks.query(p,predicate='dwithin',distance=1.56)):continue
        if len(buildings.query(p,predicate='dwithin',distance=.21)):continue
        if any(p.distance(g)<.25 for g in near):continue
        placed.append(p)
        return h,k,a,l,w
    raise ValueError((x,z,a,length,width))

def rectangle(g):
    if g.is_ring:
        p=list(g.minimum_rotated_rectangle.exterior.coords)
        a,b=max(zip(p,p[1:]),key=lambda ab:math.dist(*ab))
        x,z=g.minimum_rotated_rectangle.centroid.coords[0]
        return x,z,atan2(a[1]-b[1],b[0]-a[0]),math.dist(a,b),g.minimum_rotated_rectangle.area/math.dist(a,b)
    a,b=g.coords[0],g.coords[-1]
    return (a[0]+b[0])/2,(a[1]+b[1])/2,atan2(a[1]-b[1],b[0]-a[0]),math.dist(a,b),3.3

def clusters(markers,j):
    if j>=0:yield markers;return
    while markers:
        p,*markers=markers
        near=[m for m in markers if math.dist(p[:2],m[:2])<180 and cos((m[2]-p[2])/1000)>.9]
        markers=[m for m in markers if m not in near]
        yield [p]+near

stops=[]
for (line,name,j),rows in sorted(groups.items()):
    for members in clusters(rows,j):
        ax=sum(m[0] for m in members)/4/len(members)
        az=sum(m[1] for m in members)/4/len(members)
        angle=members[0][2]*.001
        id=0
        if j>=0:
            id,label,g=platforms[j]
            x,z,a,l,w=rectangle(g)
            if cos(angle-a)<0:a+=math.pi
        else:
            x,z,a,l,w=ax,az,angle,29+max(math.dist(m[:2],u[:2]) for m in members for u in members)/4,3.25
        if line=='9 de Julio':
            # Align to the same custom centre as the traffic around Plaza de
            # la República. Retain the north and south limits of the survey.
            if j<0:raise ValueError(name)
            x,z,a,l,w=0,(g.bounds[1]+g.bounds[3])/2,math.pi/2,g.bounds[3]-g.bounds[1],7.12
        else:
            w=max(2.85,min(w,4.1))
            if abs(cos(angle-a))<.65 or l<10 or l>125 and len(members)==1:
                x,z,a,l,w=ax,az,angle,29,3.25
                id=0
            x,z,a,l,w=fit(x,z,a,min(l,111),w)
        stops.append([line,name,id,round(x,2),round(z,2),round(a,5),round(l,2),round(w,2),members])

# The shared reversible lane follows the height of the elevated motorway,
# including the bridge over the rail yards. Both data sets use local metres.
motor=json.load(gzip.open(output/'motor.bin'))
spans=[];levels=[]
for osm,n,lanes,width,flags,speed,*p in motor['links']:
    if motor['names'][n]!='Autopista 25 de Mayo' or flags&1:continue
    pts=[(x/10,z/10,h) for x,z,h in zip(p[::3],p[1::3],p[2::3])]
    for a,b in zip(pts,pts[1:]):
        spans.append(sh.LineString([a[:2],b[:2]]));levels.append((a[2],b[2]))
deck=sh.STRtree(spans)
def height(x,z):
    q=sh.Point(x,z)
    i=deck.nearest(q);a,b=levels[i]
    return round(a+(b-a)*spans[i].project(q,normalized=True))
au=[]
for g in sh.get_parts(sh.line_merge(sh.union_all(viaduct))):
    au.append([v for x,z in g.simplify(.13).segmentize(15).coords for v in (round(x*10),round(z*10),height(x,z))])
print('platforms',len(stops),Counter(row[0] for row in stops),'fitted without outline',sum(not row[2] for row in stops))
print('tracks',Counter(row[0] for row in ways),'motorway spans',len(au))
print('shortest',sorted((r[6],r[1]) for r in stops)[:10])
assert sum(len(row[-1]) for row in stops)==len(markers)
Path('src/metrobus-plan.json').write_text(json.dumps(dict(stops=stops,ways=ways,au=au),ensure_ascii=False,separators=(',',':')),encoding='utf8')
