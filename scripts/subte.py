"""Join the GCBA access survey to the fitted civic layer and OSM stair axes."""
from geo import *
import numpy as np
from scipy.optimize import linear_sum_assignment
from collections import Counter
from sidewalks import rows
import osmium,unicodedata,re

class Entrances(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.pins={};self.stairs=[]
    def node(self,n):
        if n.tags.get('railway')!='subway_entrance' and n.tags.get('highway')!='elevator':return
        self.pins[n.id]=[*project(n.location.lon,n.location.lat),dict(n.tags)]
    def way(self,w):
        if w.tags.get('highway')!='steps':return
        ns=[n.ref for n in w.nodes if n.location.valid()]
        if len(ns)<2 or (ns[0] not in self.pins and ns[-1] not in self.pins):return
        pts=[[*project(n.location.lon,n.location.lat),n.ref] for n in w.nodes if n.location.valid()]
        if ns[0] not in self.pins:pts.reverse()
        self.stairs.append([w.id,pts,dict(w.tags)])

def geometry():
    src=cache/'subte-geometry.json'
    if not src.exists():
        h=Entrances()
        h.apply_file(str(cache/'ba.osm.pbf'),locations=True)
        json.dump([h.pins,h.stairs],open(src,'w'))
    return json.load(open(src))

def clean(t):return ''.join(ch for ch in unicodedata.normalize('NFD',t.lower()) if not unicodedata.combining(ch))

def direction(p):
    desc=p['destino_bo']
    if 'salida' in clean(desc+' '+p['observacio']):return 'Sólo salida'
    desc=re.sub(r'^(Andén )?a ','',desc)
    # The data predates the northward extension of H.
    return desc.replace('Las Heras','Facultad de Derecho').replace('Hopitales','Hospitales').replace('Pza. de Mayo','Plaza de Mayo').replace(' - Eva Perón','')

def main():
    data=json.load(gzip.open(output/'index.bin'))
    c=sorted(p for g in data['civic'].values() for p in g if p[0]<=1)
    r=list(rows('subte'))
    pins,ways=geometry()
    # One-to-one assignment prevents two fitted entrances on the same corner
    # inheriting an escalator or a destination from the same record.
    cost=np.array([[math.hypot(u/4-x,v/4-z) if name==p['estacion'] and more[0]==p['linea'] and kind==int(p['ascensor']=='True') else 1e6 for x,z,p in r] for kind,u,v,theta,name,more in c])
    a,b=linear_sum_assignment(cost)
    assert len(a)==len(c) and np.max(cost[a,b])<16
    omitted=sorted(int(r[j][2]['id']) for j in set(range(len(r)))-set(b))
    print('Unplaced records',omitted)
    assert omitted==[150,172,175,195,380]
    # Prefer at-grade nodes connected to a stair that is aligned with the
    # pavement. Paired entrances often face opposite ways.
    matches=[]
    for i,j in zip(a,b):
        k,u,v,ang,_,_=c[i]
        if k:continue
        x,z,p=r[j]
        for wid,points,tags in ways:
            g=points[0]
            if pins[str(g[2])][2].get('railway')!='subway_entrance':continue
            dist=math.hypot(x-g[0],z-g[1])
            if dist>14:continue
            q=points[-1]
            angle=math.atan2(g[1]-q[1],q[0]-g[0])
            dot=math.cos(angle-ang*.001)
            if abs(dot)<.80:continue
            matches.append((dist+3*(1-abs(dot)),i,wid,1 if dot>0 else -1))
    refs={};used=set()
    for _,i,wid,sign in sorted(matches):
        if i in refs or wid in used:continue
        used.add(wid);refs[i]=(sign,wid)
    paths=np.array([(p[m]*.5,p[m+1]*.5) for p in data['roads'] if p[1]<=2 for m in (6,-2)])
    obstacles={}
    def tile(i,j):
        key=(i,j)
        if key not in obstacles:
            path=output/f'{i}_{j}.bin'
            volumes=[]
            if path.exists():
                for p in json.load(gzip.open(path))[0]:
                    if p[0]>=6:
                        volumes.append(sh.Polygon(list(zip(np.array(p[3::2])*.25,np.array(p[4::2])*.25))).buffer(0))
            obstacles[key]=sh.STRtree(volumes)
        return obstacles[key]
    def opening(x,z,angle,side,lift):
        # Centre a launch on a free sight line to the stair top. If the
        # corner is tight prefer the road-facing side of the access.
        u,v=math.cos(angle),-math.sin(angle)
        def point(a,b):return (x+a*u-b*v,z+a*v+b*u)
        trees=[tile(i,j) for i in range(math.floor((x-30)/384),math.floor((x+30)/384)+1) for j in range(math.floor((z-30)/384),math.floor((z+30)/384)+1)]
        goal=point(0 if lift else -2.45*side,1 if lift else 0)
        candidates=[(-2.18,5.9),(2.18,5.9),(0,5.7),(-2,4),(2,4)] if lift else [
            (-7.42*side,4.38),(-7.82*side,3.24),(-7.55*side,2.01),(-8.51*side,1.05),
            (-8.33*side,-.52),(-6.61*side,5.52),(-5.48*side,6.37),(-3.42*side,7.43)]
        for a,b in candidates:
            ray=sh.LineString([point(a,b),goal])
            if all(not len(t.query(ray,predicate='dwithin',distance=.34)) for t in trees):
                return [round(k,2) for k in point(a,b)]
        return [round(k,2) for k in point(-4*side,5)]
    from scipy.spatial import cKDTree
    corners=cKDTree(paths)
    info={}
    for i,j in zip(a,b):
        k,u,v,a0,name,line=c[i]
        x,z=u/4,v/4
        _,_,p=r[j]
        # Where there is no surveyed axis put the entrance near the
        # intersection. The direction remains inferred for those records.
        dx,dz=math.cos(a0*.001),-math.sin(a0*.001)
        nearest=corners.query([(x+dx*d,z+dz*d) for d in (-3.2,3.2)])[0]
        side,wid=refs.get(i,(1 if nearest[0]<=nearest[1] else -1,0))
        flags=sum(1<<n for n,attr in enumerate(('escalera_p','escalera_m','ascensor','rampa','salvaescal')) if p[attr]=='True')
        addr=p['dom_orig'].strip() or p['calle']+' '+p['altura']
        info[f'{u}/{v}']=[int(p['id']),int(p['numero_de_']),flags,direction(p),side,wid,addr.strip(),*opening(x,z,a0*.001,side,k)]
    print('OSM stairs',len(refs),'reversed',sum(q[4]<0 for q in info.values()))
    print('Equipment',Counter(q[2] for q in info.values()))
    print('exit-only',sum(q[3]=='Sólo salida' for q in info.values()))
    assert len(info)==len(c)
    Path('src/subte-access.json').write_text(json.dumps(info,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
if __name__=='__main__':main()
