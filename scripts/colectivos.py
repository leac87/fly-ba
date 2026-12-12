"""Directed colectivo paths in the same projection as the game's streets.
Only contiguous street-level portions of the selected routes are modeled.
"""
from geo import *
from collections import defaultdict
import osmium,re,pickle

def collect():
    relations=[]
    ids=set()
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf'),osmium.osm.RELATION):
        if f.tags.get('route')!='bus' or f.tags.get('network') not in ('CABA','Nacional'):continue
        m=re.match(r'^\d+',f.tags.get('ref',''))
        if not m or int(m[0])>=200 or not f.tags.get('to'):continue
        members=[(m.type,m.ref,m.role) for m in f.members if m.role.startswith('stop') or m.role=='' and m.type=='w']
        ids.update(i for t,i,r in members)
        relations.append((f.id,int(m[0]),dict(f.tags),members))
    ways={};nodes={}
    boundary=sh.union_all([g for k,g in districts()]).buffer(5)
    sh.prepare(boundary)
    for f in osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.IdFilter(ids)):
        if f.is_node():
            x,z=project(f.location.lon,f.location.lat)
            if sh.intersects_xy(boundary,x,z):nodes[f.id]=(x,z,f.tags.get('name',''))
        elif f.is_way():
            coords=[(n.ref,*project(n.lon,n.lat)) for n in f.nodes if n.location.valid()]
            if len(coords)<2:continue
            if not sh.intersects(boundary,sh.LineString([(x,z) for i,x,z in coords])):continue
            ways[f.id]=(coords,dict(f.tags))
    return relations,ways,nodes
def inputs():
    source=cache/'ba.osm.pbf'
    path=cache/'colectivos.pkl'
    if not path.exists() or source.stat().st_mtime>path.stat().st_mtime:
        path.write_bytes(pickle.dumps(collect()))
    return pickle.loads(path.read_bytes())

def pieces(members,ways):
    refs=[i for t,i,r in members if t=='w']
    path=[]
    for j,i in enumerate(refs):
        data=ways.get(i)
        if not data or data[1].get('highway') in ('motorway','motorway_link','trunk','trunk_link','construction') or data[1].get('tunnel') or data[1].get('bridge'):
            if path:yield path
            path=[]
            continue
        pts,meta=data
        after=ways.get(refs[j+1]) if j+1<len(refs) else None
        if path and path[-1][0] not in (pts[0][0],pts[-1][0]):
            yield path
            path=[]
        if (path and path[-1][0]==pts[-1][0]) or (not path and after and pts[0][0] in (after[0][0][0],after[0][-1][0])):
            pts=pts[::-1]
        name=meta.get('name','')
        # These are existing dedicated carriageways. Ordinary two-way
        # roads instead share a surveyed centreline between directions.
        special='Metrobús' in name or meta.get('highway') in ('busway','service')
        lanes=int(meta['lanes']) if meta.get('lanes','').isdigit() else 0
        side=0 if special else (min(2.55,max(0,(lanes-1)*1.19)) if meta.get('oneway')=='yes' else (3.53 if lanes>=4 else 1.85))
        if path:path.pop()
        path.extend((i,x,z,side,name) for i,x,z in pts)
    if path:yield path

def align(path,stops,boundary):
    coords=[]
    calls=[]
    for j,(i,x,z,off,name) in enumerate(path):
        if not sh.intersects_xy(boundary,x,z):continue
        _,a,b,*_=path[max(0,j-1)]
        _,c,d,*_=path[min(j+1,len(path)-1)]
        length=math.hypot(c-a,d-b) or 1
        dx=(c-a)/length;dz=(d-b)/length
        if 'Metrobús 9 de Julio (' in name and abs(z)<1140:
            # The game's plaza has symmetric paths and a centre platform.
            # Fit the two tracks around its *modeled* lawns and pedestals.
            sign=1 if 'Sur' in name else -1
            if coords and abs(coords[-1][1])<177 and abs(z)<177:
                prev=coords[-1][1]
                for k in range(1,math.ceil(abs(z-prev)/6)):
                    v=prev+k*6*(1 if z>prev else -1)
                    coords.append((sign*median(v),v))
            x=sign*median(z)
        elif 'Metrobús Norte' in name and abs(x+6651)<153 and abs(z+4964)<160:
            u,v=math.cos(.566),math.sin(.566)
            along=v*(x+6651)+u*(z+4964)
            lateral=-1.87 if dz>0 else 1.87
            x=-6651+u*lateral+v*along
            z=-4964-v*lateral+u*along
        elif abs(x)<25 and abs(z)<23 and dx>.7:
            z=min(13,max(9.9,z+dx*off))
        else:
            x-=dz*off;z+=dx*off
        if coords and math.dist(coords[-1],(x,z))>850:return
        if i in stops:calls.append((x,z))
        if not coords or math.dist(coords[-1],(x,z))>.25:coords.append((x,z))
    if len(coords)<4 or len(calls)<2:return
    g=sh.LineString(coords).simplify(.31)
    if g.length<635:return
    # Round the corners in metres, independently of road vertex density.
    p=list(g.coords)
    points=[p[0]]
    for a,b,c in zip(p,p[1:],p[2:]):
        before=math.dist(a,b);after=math.dist(b,c)
        r=min(9.6,before*.45,after*.45)
        if r<.38:points.append(b);continue
        u=[b[k]+(a[k]-b[k])*r/before for k in (0,1)]
        v=[b[k]+(c[k]-b[k])*r/after for k in (0,1)]
        for t in (0,.25,.5,.75,1):
            points.append(tuple(u[k]*(1-t)**2+2*b[k]*(1-t)*t+v[k]*t*t for k in (0,1)))
    g=sh.LineString([*points,p[-1]]).simplify(.15).segmentize(148)
    rounded=[(round(u*10),round(v*10)) for u,v in g.coords]
    g=sh.LineString([(x/10,z/10) for x,z in rounded])
    distances=[]
    for d in g.project(sh.points(calls)):
        if 9<d<g.length-9 and (not distances or d>=distances[-1]/10+46):distances.append(round(d*10))
    if len(distances)<2:return
    return ([k for p in rounded for k in p],distances)

def median(z):
    return 5.28+19.47*(1+math.cos(math.pi*min(1,max(0,abs(z)-38)/96)))/2

def termini(t):
    end=t['name'].split('→')[-1].strip() if '→' in t['name'] else t['to']
    return end.replace('Estación ','Est. ').replace('Terminal de Ómnibus ','').replace('Puente ','Pte. ').replace('Ciudad Universitaria','Ciudad Univ.').replace('Cementerio de Flores','Cem. Flores').replace('Plaza ','Pza. ').strip()

def choose():
    relations,ways,nodes=inputs()
    boundary=sh.union_all([g for k,g in districts()]).buffer(4)
    sh.prepare(boundary)
    choices=defaultdict(list)
    for i,line,t,m in relations:
        stop={j for kind,j,r in m if kind=='n' and j in nodes}
        if not stop:continue
        runs=[]
        for path in pieces(m,ways):
            start=None
            for j,(_,x,z,off,name) in enumerate(path):
                if sh.intersects_xy(boundary,x,z):
                    if start is None:start=j
                    if j!=len(path)-1:continue
                if start is None:continue
                segment=path[start:j+1]
                if len(segment)>5:
                    result=align(segment,stop,boundary)
                    if result:runs.append(result)
                start=None
        if not runs:continue
        calls=sum(len(c) for _,c in runs)
        if calls<3:continue
        edges=set((a[0],b[0]) for q in pieces(m,ways) for a,b in zip(q,q[1:]))
        score=calls+max(len(c) for _,c in runs)*.6
        record=[i,line,termini(t),t['colour'],int(t['network']=='CABA'),runs]
        choices[line].append((score,edges,record))
    result=[]
    for line,options in sorted(choices.items()):
        seen=set()
        count=0
        for s,edges,item in sorted(options,key=lambda p:-p[0]):
            if count and len(edges-seen)<.67*len(edges):continue
            result.append(item)
            count+=1
            seen.update(edges)
            if count==2:break
    return result

def clear_routes(routes):
    """Cut out conflicts with building shells instead of driving through them."""
    import numpy as np
    by_sector=defaultdict(dict)
    for i,l,t,c,g,r in routes:
        for k,(p,d) in enumerate(r):
            q=list(zip(p[::2],p[1::2]))
            for h,(a,b) in enumerate(zip(q,q[1:])):
                x=(a[0]+b[0])/20;z=(a[1]+b[1])/20
                radius=math.dist(a,b)/20+60
                for u in range(math.floor((x-radius)/384),math.floor((x+radius)/384)+1):
                    for v in range(math.floor((z-radius)/384),math.floor((z+radius)/384)+1):
                        by_sector[(u,v)][(i,k,h)]=(a,b)
    bad=defaultdict(set)
    for (x,z),lines in by_sector.items():
        file=output/f'{x}_{z}.bin'
        if not file.exists():continue
        shells=[p for p in json.loads(gzip.decompress(file.read_bytes()))[0] if p[0]>=6 and len(p)>=9]
        if not shells:continue
        parts=np.array([len(p[3:])//2 for p in shells])
        coords=np.array([n for p in shells for n in p[3:]]).reshape(-1,2)/4.
        rings=sh.linearrings(coords,indices=np.repeat(np.arange(len(shells)),parts))
        tree=sh.STRtree(sh.polygons(rings))
        records=list(lines)
        segments=sh.linestrings(np.array(list(lines.values()))/10)
        ids=tree.query(segments,predicate='dwithin',distance=1.72)[0]
        for j in ids:
            i,k,h=records[j]
            bad[(i,k)].add(h)
    print('Conflicting segments',sum(map(len,bad.values())))
    for item in routes:
        runs=[]
        for k,(p,d) in enumerate(item[-1]):
            skip=bad.get((item[0],k))
            if not skip:
                runs.append((p,d))
                continue
            points=list(zip(p[::2],p[1::2]))
            station=[0.]
            for a,b in zip(points,points[1:]):station.append(station[-1]+math.dist(a,b))
            start=0
            for h in sorted(skip)+[len(points)-1]:
                calls=[round(j-station[start]) for j in d if station[start]+90<j<station[h]-90]
                if station[h]-station[start]>=4400 and calls:
                    runs.append((p[start*2:2*h+2],calls))
                start=h+1
        item[-1]=runs
    return [r for r in routes if r[-1]]

if __name__=='__main__':
    data=clear_routes(choose())
    packed(output/'colectivos.bin',data)
    print('Lines',len(set(l for i,l,*_ in data)),'relations',len(data),'legs',sum(len(r[-1]) for r in data),'calls',sum(len(d) for r in data for p,d in r[-1]))
    print('Size',(output/'colectivos.bin').stat().st_size)


