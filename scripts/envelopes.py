"""Compare tower sites with the older municipal massing and retain distinct setbacks."""
from catalog import root,shape,sh,output,json,gzip,math
from geo import key
from functools import lru_cache
@lru_cache(165)
def tile(i,j):
    name=output/f'{i}_{j}.bin'
    if not name.exists():return []
    return [(shape(row[3:],4),row) for row in json.load(gzip.open(name))[0]]
sites=json.load(open('src/catalog.json',encoding='utf8'))
def parts(site):
    x,z=site['x'],site['z'];i,j=key(x,z)
    area=shape(site['ring'],4) if site.get('ring') else sh.Point(x,z).buffer(8)
    pieces=[];sh.prepare(area)
    for m in range(i-1,i+2):
        for n in range(j-1,j+2):
            for poly,r in tile(m,n):
                if not area.intersects(poly):continue
                f=area.intersection(poly).area if poly.area>1 else 0
                if f<min(70,poly.area*.45):continue
                pieces.append((poly,r))
    return area,pieces

def former(polys):
    # Count the original panels, roof caps, bands and an upper bound on
    # random outdoor HVAC / antenna placements on the replaced volumes.
    count=0
    for g,p in polys:
        h=p[0]/4;style=p[1]
        x1,z1,x2,z2=g.bounds
        size=(x2-x1)*(z2-z1)
        count+=1
        if size>99 and h>=5:count+=3
        points=list(g.exterior.coords)
        for a,b in zip(points,points[1:]):
            d=math.dist(a,b)
            count+=1 if style==16 or d<1.15 or h<2.8 else math.ceil(d/39)*math.ceil(h/51)
            if h<3.9 or size<34 or d<4.5:continue
            count+=1
            if h>8:
                count+=3+int(style<4 or style==13)
                if style in (4,5,6,12,14) and d>6:count+=max(0,math.floor(h/3.32+.5)-2)*2
    return count
# Height used when no roof elevation is mapped. Includes mechanical crowns.
fallback={1:160,11:103,12:92,26:96,28:92.33,34:78,37:71,38:79,41:56,44:129,45:36,47:22,48:32,49:22,50:20}
def build():
    objects={}
    for n,s in enumerate(sites[50:100],1):
        area,matched=parts(s)
        keep=[(p,r) for p,r in matched if area.intersection(p).area/p.area>.54 or area.buffer(1.1).contains(p.centroid)]
        height=s.get('height',fallback.get(n))
        assert height,n
        bounds=[]
        for g,r in keep:
            a,b,c,d=g.bounds
            bounds.append([int((a+c)*4),int((b+d)*4),r[0]])
        def pack(g):
            g=sh.orient_polygons(g,exterior_cw=True)
            return [round(v*4) for pt in g.exterior.coords[:-1] for v in pt]
        layers=[]
        def layer(h,p):layers.append([round(h,2),*pack(p)])
        if n==9:
            # Three wings of the existing custom building already stand in the world.
            from shapely.affinity import rotate,translate
            g=sh.union_all([sh.box(3,-61,25,61),sh.box(-25,15,3,61),sh.box(-25,-61,3,-15)])
            layer(32,translate(rotate(g,.044,origin=(0,0),use_radians=True),1641,644))
        elif n in (1,4,11,44):
            levels={1:[.88,1],4:[.75,.905,1],11:[.49,.87,1],44:[.1,.57,.9,1]}[n]
            top=max(r[0]/4 for p,r in keep)
            for ratio in levels:
                if ratio==levels[0]:g=area
                else:
                    g=sh.union_all([p for p,r in keep if r[0]/4>top*(levels[levels.index(ratio)-1]+.039)])
                    g=g.buffer(.8).buffer(-.8).simplify(.71).intersection(area)
                    if g.is_empty:continue
                    g=max(sh.get_parts(g),key=lambda p:p.area)
                    if g.area<30:continue
                layer(height*ratio,g)
        elif n in (27,28):
            from shapely.affinity import scale,translate
            for ratio,w,d,dz in ([(.53,1,1,0),(.72,.71,.72,-1),(.84,.51,.49,-2),(.94,.38,.32,-2),(1,.29,.21,-2)]
                        if n==27 else [(.45,1,1,0),(.67,.81,.59,-3),(.76,.69,.5,-3),(.86,.53,.41,-3),(.95,.44,.29,-3),(1,.29,.22,-3)]):
                layer(height*ratio,translate(scale(area,w,d),0,dz))
        elif n==36:
            from shapely.affinity import scale
            for ratio,w,d in [(.21,1,1),(.87,.87,.85),(.95,.78,.79),(1,.64,.72)]:
                layer(height*ratio,scale(area,w,d))
        else: layer(height,area)
        objects[s['id']]=dict(suppress=bounds,layers=layers,previous=former(keep) if n!=9 else 472)
    (root/'src/envelopes.json').write_text(json.dumps(objects,ensure_ascii=False,separators=(',',':')),encoding='utf8')
    for k,e in objects.items():
        if e['previous']>200 or len(e['layers'])>1 or len(e['suppress'])==0:print(k,e['previous'],[l[0] for l in e['layers']])
if __name__=='__main__':build()
