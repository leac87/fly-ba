"""Club boundary, stands, race lines and arena envelopes for the sports collection."""
from envelopes import parts,former,sites,root,shape,sh,math,json
from catalog import rect
from geo import cache
from shapely.ops import nearest_points

def line(p):
    return sh.LineString([(a/4,b/4) for a,b in zip(p[::2],p[1::2])])
def compile_sports():
    ways=json.load(open(cache/'sports.json',encoding='utf8'))
    collection={}
    for s in sites[120:150]:
        id=s['id']
        ring=s['ring']
        area=shape(ring,4)
        obj=dict(stands=[],rails=[],paths=[],suppress=[],roof=[],previous=0,access=[],grass=[],stable=[])
        if id in ['S21','S22','S23','S35','S36','S38']:
            _,matches=parts(s)
            keep=[(p,r) for p,r in matches if area.intersection(p).area/p.area>.56]
            if id=='S38':
                keep=[max(keep,key=lambda it:it[0].area)]
                area=keep[0][0]
            for g,r in keep:
                a,b,c,d=g.bounds
                obj['suppress'].append([int((a+c)*4),int((b+d)*4),r[0]])
            obj['previous']=former(keep)
            obj['roof']=[round(4*v) for pt in sh.orient_polygons(area,exterior_cw=True).exterior.coords[:-1] for v in pt]
            obj['box']=rect(area)
        traces=[]
        for key,t,p in ways[id]:
            g=line(p)
            if id in ('S24','S25','S26','S27','S33','S37','S49'):
                if t.get('highway')=='service':obj['access'].append(p)
                if t.get('landuse')=='grass' and g.is_ring:obj['grass'].append(p[:-2])
                if t.get('building')=='stable' and g.is_ring and len(p)>7:
                    obj['stable'].append(p[:-2])
            if id=='S25' and key in (377020370,121154007):
                traces.append(g)
                obj['paths'].append(['race',p])
            if id=='S26':
                if t.get('highway')=='raceway':
                    traces.append(g)
                    obj['paths'].append(['pit' if 'Boxes' in t.get('name','') else 'motor',p])
                if t.get('barrier') in ('tyres','guard_rail','wall'):obj['rails'].append(p)
                if t.get('man_made')=='gantry':obj['paths'].append(['gantry',p])
            if id=='S33' and t.get('leisure')=='track' and g.length>250:
                obj['paths'].append(['cycle',p])
        if id=='S25':
            # The two mapped rails enclose the main track.
            outer,inner=sorted([sh.Polygon(g.coords) for g in traces],key=lambda e:-e.area)
            middle=outer.buffer(-10.9).simplify(.81)
            obj['paths']=[['turf',[round(v*4) for point in middle.exterior.coords for v in point]]]
            obj['paths'].append(['outer',[round(v*4) for pt in outer.buffer(18).simplify(.91).exterior.coords for v in pt]])
            obj['rails']=[[round(v*4) for point in g.exterior.coords for v in point] for g in (inner,outer)]
        if id=='S24':
            traces=[sh.Point(s['x'],s['z'])]
        if traces:
            path=sh.union_all(traces)
            for key,t,p in ways[id]:
                if t.get('building')!='grandstand' and t.get('leisure')!='bleachers':continue
                if len(p)<8 or not line(p).is_ring:continue
                g=shape(p,4)
                if g.area<28:continue
                x,z,a,w,l=rect(g)
                eye=nearest_points(g.centroid,path)[1]
                # Local X along the stand, positive Z away from the field.
                a+=math.pi/2
                if (eye.x-x)*math.sin(a)+(eye.y-z)*math.cos(a)>0:a+=math.pi
                obj['stands'].append([x,z,round(a,5),w,l,int(t.get('height','0'))])
                proxy=dict(x=x,z=z,ring=p)
                _,pieces=parts(proxy)
                for geom,record in pieces:
                    if geom.intersection(g).area<.55*geom.area:continue
                    x1,z1,x2,z2=geom.bounds
                    bounds=[int((x1+x2)*4),int((z1+z2)*4),record[0]]
                    if bounds not in obj['suppress']:
                        obj['suppress'].append(bounds)
                        obj['previous']+=former([(geom,record)])
        print(id,len(obj['stands']),len(obj['paths']),len(obj['suppress']),obj['previous']) if obj['stands'] or obj['roof'] else None
        collection[id]=obj
    (root/'src/grounds.json').write_text(json.dumps(collection,separators=(',',':')),encoding='utf8')
if __name__=='__main__':compile_sports()
