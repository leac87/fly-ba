"""Extract public-space furniture, play areas and courts outside the curated sites.
OSM features in the same projection as the cadastral tiles. Only public tags
needed for the models pass through this intermediate cache.
"""
from geo import *
import osmium,collections,re
from functools import lru_cache

def source():
    file=cache/'park-furniture.json.gz'
    if file.exists():return json.loads(gzip.decompress(file.read_bytes()))
    keep={'amenity':'bench waste_basket drinking_water fountain bicycle_parking table',
          'leisure':'playground dog_park picnic_table fitness_station park garden pitch skate_park',
          'playground':'slide swing seesaw climbingframe climbing_frame sandpit springy roundabout structure balancebeam playhouse rope_swing zipwire',
          'barrier':'hedge fence gate',
          'highway':'footway pedestrian path cycleway steps street_lamp',
          'tourism':'picnic_site',
          'man_made':'flagpole',
          'natural':'water'}
    choices={k:set(v.split()) for k,v in keep.items()}
    out=[]
    bounds=sh.union_all([g for _,g in districts()])
    sh.prepare(bounds)
    items=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter(*keep))
    for f in items:
        if f.is_way() and len(f.nodes)>1:pt=f.nodes[0].location
        elif f.is_node():pt=f.location
        else:continue
        if not pt.valid() or not bounds.contains(sh.Point(project(pt.lon,pt.lat))):continue
        kind=next((f.tags.get(k) for k in keep if f.tags.get(k) in choices[k]),None)
        if not kind or f.tags.get('access') in ('private','no','customers') or f.tags.get('indoor')=='yes':continue
        if f.tags.get('level','0') not in ('0','') or f.tags.get('tunnel') or f.tags.get('bridge'):continue
        if kind=='footway' and f.tags.get('footway')=='crossing':continue
        if f.is_way():
            line=sh.LineString([project(n.lon,n.lat) for n in f.nodes if n.location.valid()])
            p=[round(v*4) for pt in line.simplify(.175).coords for v in pt]
        else:p=[round(v*4) for v in project(pt.lon,pt.lat)]
        tags={k:v for k,v in f.tags if k in ('sport','surface','material','direction','backrest','seats','width','height','footway','fence_type','playground','access','covered','building','roof:shape')}
        out.append([kind,f.id,p,tags])
    packed(file,out)
    return out

