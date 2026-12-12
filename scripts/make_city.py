"""Convert the survey to compact local geometry. +z follows 9 de Julio south."""
from pathlib import Path
import math, json, gzip, pickle, zlib, warnings
import shapely as sh
from shapely.geometry import shape, Point, LineString
from shapely.affinity import affine_transform
from collections import Counter

warnings.filterwarnings("ignore",category=RuntimeWarning)
origin=(-58.38157,-34.603734)
a=math.radians(-2.86)
ca,sa=math.cos(a),math.sin(a)
xf=[91720*ca,-110940*sa,-91720*sa,-110940*ca]
xf+=[-xf[0]*origin[0]-xf[1]*origin[1],-xf[2]*origin[0]-xf[3]*origin[1]]
route=LineString([(0,0),(805,521),(1641,642)])
def features(name):
    for rec,geom in pickle.load(open('.geo/'+name+'.pkl','rb')):
        yield rec,affine_transform(shape(geom),xf)
def poly(g,tol=1):
    if g.geom_type=='MultiPolygon':
        for p in g.geoms:yield from poly(p,tol)
        return
    if g.geom_type!='Polygon':return
    p=g.simplify(tol,preserve_topology=False)
    if p.is_empty or p.geom_type!='Polygon':return
    p=sh.orient_polygons(p,exterior_cw=True)
    coords=[(round(x*2),round(z*2)) for x,z in p.exterior.coords[:-1]]
    if len(set(coords))>=3:yield [x for pair in coords for x in pair]
def coords(points):
    return [round(v*2) for point in points for v in point]
data={'buildings':[], 'pavement':[], 'park':[], 'street':[], 'tree':[]}
for r,g in features('blocks'):
    x,z=g.centroid.coords[0]
    if -70<x<60 or x>1980:continue
    data['pavement'].extend(poly(g.buffer(2.6,join_style='mitre'),1.4))
for r,g in features('parks'):
    x,z=g.centroid.coords[0]
    if abs(x)<60 or g.area<90 or x>2200:continue
    if r['nombre'].startswith('Parque Col'):continue
    data['park'].extend(poly(g,1.8))
for r,g in features('streets'):
    x,z=g.centroid.coords[0]
    if abs(x)<63 or g.length<16 or x>2120 or route.distance(g.centroid)>1000:continue
    if 'MUJER' in r['nomoficial']:continue
    if g.geom_type=='LineString':
        wide=1 if 'AV.' in r['nomoficial'] else 0
        data['street'].append([wide,*coords(g.simplify(1.4).coords)])
for r,g in features('trees'):
    x,z=g.coords[0]
    if abs(x)<68 or x>2040 or route.distance(g)>765:continue
    h=r['altura_arb'] or 3
    if h>1:data['tree'].append([round(x),round(z),round(min(24,max(4,h))),int('jacaranda' in r['nombre_cie'].lower())])
# Preserve stepped massing on the route, simplify setbacks in the background.
for r,g in features('tejido'):
    h=r['altura'] or 0
    if h<2.7 or h>247 or g.area<19:continue
    x,z=g.centroid.coords[0]
    if abs(x)<60 or x>2075 or (x>1300 and z<-700):continue
    dist=route.distance(g.centroid)
    if dist>1320 or (dist>805 and (g.area<145 or h<10)) or (dist>545 and g.area<66):continue
    smp=r['smp']
    if smp in ['98-005H-0000','02-062-0000','01-033-005B']:continue
    if 1380<x<1590 and (z-275)*.044+1392<x<(z-275)*.044+1552 and 270<z<960:continue
    seed=zlib.crc32((smp or str(int(x))).encode())
    style=seed%16
    if style in [8,9,10] and h<39:style=seed%5
    if h>=60:style=8+seed%3
    if 1330<x<1415 and -340<z<970:style=12
    if 1565<x<1690 and z<725:style=9
    if smp=='01-041-0000':style=0
    # The stepped curtain wall of Hotel República on Carlos Pellegrini.
    if -64<z<-13 and 65<x<104:style=6
    if h<=4:style=16
    for points in poly(g,0.95 if dist<550 else 2.4):
        data['buildings'].append([round(h*2),style,*points])
print({k:len(v) for k,v in data.items()})
packed=json.dumps(data,separators=(',',':')).encode()
print(len(packed))
Path('public/city.bin').write_bytes(gzip.compress(packed,compresslevel=8,mtime=0))

