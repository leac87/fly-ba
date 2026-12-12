"""Cache OSM platform footprints and dedicated lanes from Fly BA's local extract."""
from pathlib import Path
import math, json, urllib.request
cache=Path('.geo')
cache.mkdir(exist_ok=True)
source=cache/'ba.osm.pbf'
if not source.exists():source=Path('recovery/metrobus/.geo/ba.osm.pbf')
if not source.exists():
    source=cache/'ba.osm.pbf'
    urllib.request.urlretrieve('https://download.bbbike.org/osm/bbbike/BuenosAires/BuenosAires.osm.pbf',source)
def project(lon,lat):
    x,z=(lon+58.38157)*91720,-(lat+34.603734)*110940
    a=math.radians(-2.86)
    return x*math.cos(a)+z*math.sin(a),z*math.cos(a)-x*math.sin(a)
import osmium

def extract():
    ways=osmium.FileProcessor(str(source)).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
    for f in ways:
        t=f.tags
        if not (t.get('highway')=='platform' or t.get('public_transport')=='platform'
                or 'metrobu' in t.get('name','').lower().replace('ú','u')):continue
        pts=[(round(x,2),round(z,2)) for n in f.nodes if n.location.valid()
             for x,z in [project(n.lon,n.lat)]]
        if len(pts)>1:yield [f.id,dict(t),pts]

(cache/'mb-osm.json').write_text(json.dumps(list(extract()),separators=(',',':')),encoding='utf8')
