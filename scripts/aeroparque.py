"""Aeroparque. Work in a local frame with +U along the runway toward
the southeast, +V toward the maintenance hangars. Projection lengths
in the game differ slightly from surveyed physical distances.
"""
from geo import *
import osmium,sys

def survey_airport():
    file=cache/'aep.bin'
    if file.exists() and '--extract' not in sys.argv:return json.load(gzip.open(file))
    paths=[]
    def near(x,z):
        u=x+2930;v=z+5096
        return abs(.791*u+.612*v)<1620 and abs(.612*u-.791*v)<530
    reader=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter(
        'aeroway','aerodrome','man_made','building','tower:type','airmark','amenity','tourism','building:part','highway'))
    for row in reader:
        if row.is_relation():continue
        if row.tags.get('highway') and row.tags.get('highway')!='service' and not row.tags.get('aeroway'):continue
        if row.is_node():
            q=project(row.location.lon,row.location.lat)
            if not near(*q):continue
            pts=[q]
        else:
            if len(row.nodes)<2 or not row.nodes[0].location.valid():continue
            if not near(*project(row.nodes[0].lon,row.nodes[0].lat)):continue
            pts=[project(n.lon,n.lat) for n in row.nodes if n.location.valid()]
        paths.append([row.id,dict(row.tags),pts])
    packed(file,paths)
    return paths
rows=survey_airport()
x0,z0=next(p[0] for i,t,p in rows if i==515334283)
xe,ze=next(p[0] for i,t,p in rows if i==515334276)
length=math.hypot(xe-x0,ze-z0)
c,s=(xe-x0)/length,(ze-z0)/length
angle=-math.atan2(s,c)
def uv(x,z):return (round((x-x0)*c+(z-z0)*s,2),round((z-z0)*c-(x-x0)*s,2))

def compile_airfield():
    data=json.load(gzip.open(output/'index.bin'))
    buildings=[];skip=[];hangar_heights=[]
    for i,j,*_ in data['tiles']:
        u,v=uv((i+.5)*384,(j+.5)*384)
        if not (550<u<2900 and -720<v<680):continue
        for row in json.load(gzip.open(output/f'{i}_{j}.bin'))[0]:
            h,w,r,*p=row
            shape=sh.Polygon([uv(x/4,z/4) for x,z in zip(p[::2],p[1::2])]).buffer(0)
            if shape.is_empty:continue
            u,v=shape.centroid.coords[0]
            if 1617<u<2430 and 233<v<305:
                skip.append(row)
                hangar_heights.append((shape,h*.25))
            elif 1129<u<1870 and -385<v< -272:
                skip.append(row)
                # Replace the old control cabin and the 10 bridge heads.
                if h>142 or 1220<u<1650 and v> -303 and h<=32:continue
                if shape.area>=4:
                    for part in sh.get_parts(shape):
                        if part.geom_type=='Polygon':buildings.append((sh.orient_polygons(part.simplify(.23)),h*.25))
    shell=[]
    for j,(poly,h) in enumerate(buildings):
        coords=list(poly.exterior.coords)
        exposure=[]
        for start,end in zip(coords,coords[1:]):
            du,dv=end[0]-start[0],end[1]-start[1]
            edge_length=math.hypot(du,dv)
            mid=sh.Point((start[0]+end[0])*.5+dv*.5/edge_length,(start[1]+end[1])*.5-du*.5/edge_length)
            exposure.append(max([height for k,(p,height) in enumerate(buildings) if k!=j and p.contains(mid)]+[0]))
        shell.append([h,[list(q) for q in coords[:-1]],exposure])
    service=[]
    apron=[];taxi=[];stands=[];gates=[];hangars=[];terminal=[];bridges=[]
    for i,t,p in rows:
        kind=t.get('aeroway')
        pts=[uv(*q) for q in p]
        if t.get('highway')=='service' and len(pts)>=2:
            g=sh.LineString(pts)
            if g.intersects(sh.box(1160,-409,1640,-355)) and g.length>10:
                service.append([int(t.get('lanes','1')),pts])
        if not kind:continue
        ref=t.get('ref','')
        if kind=='apron':apron.append(pts[:-1])
        if kind=='taxiway':taxi.append(pts)
        if kind=='gate':gates.append([int(ref),*pts[0]])
        if kind=='jet_bridge':bridges.append(pts)
        if kind=='terminal' and i==324844042:terminal=pts[:-1]
        if kind=='parking_position' and len(pts)>1:stands.append([ref,pts])
        if kind=='tower':tower=list(sh.Polygon(pts).centroid.coords[0])
        if kind=='windsock':sock=pts[0]
        if kind=='hangar':
            poly=sh.Polygon(pts)
            h=max([(g.intersection(poly).area,y) for g,y in hangar_heights])[1]
            hangars.append([round(h,2),list(poly.bounds),t.get('name',''),ref])
    assert 2600<length<2750 and len(bridges)==10 and len(gates)==20
    result=dict(origin=[x0,z0],angle=angle,length=length,shell=shell,skip=skip,hangars=hangars,terminal=terminal,
                tower=tower,sock=sock,service=service,apron=apron,taxi=taxi,gates=sorted(gates),bridges=bridges,stands=stands)
    dest=Path('src/aep.json')
    dest.write_text(json.dumps(result,separators=(',',':'),ensure_ascii=False),encoding='utf-8')
    print('Aeroparque',dest.stat().st_size,'bytes')
    print({k:len(v) for k,v in result.items() if isinstance(v,list)})
if __name__=='__main__':compile_airfield()

