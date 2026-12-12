"""Derive lane geometry from the local OSM extract, including both directions.
Treat layers as order, not surveyed metres. Fit heights on a connected network
with slope and crossing constraints. Preserve shared-node elevations exactly.
"""
from geo import *
from collections import defaultdict,Counter
import numpy as np, osqp, re, sys, osmium
import scipy.sparse as sp

def extract():
    clip=sh.union_all([poly for n,poly in districts()]).buffer(620)
    sh.prepare(clip)
    out=[]
    pp=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_filter(osmium.filter.KeyFilter('highway','barrier','man_made'))
    for f in pp:
        if f.is_relation():continue
        h=f.tags.get('highway')
        if f.is_node():
            if h not in ('motorway_junction','toll_gantry') and f.tags.get('barrier')!='toll_booth':continue
            x,z=project(f.location.lon,f.location.lat)
            if sh.intersects_xy(clip,x,z):out.append([0,f.id,dict(f.tags),[[f.id,x,z]]])
            continue
        if h not in ('motorway','motorway_link','trunk','trunk_link','primary','secondary','primary_link','secondary_link') and not f.tags.get('bridge') and not f.tags.get('tunnel') and f.tags.get('man_made')!='bridge':continue
        point=[(n.ref,*project(n.lon,n.lat)) for n in f.nodes if n.location.valid()]
        if len(point)<2:continue
        if not any(sh.intersects_xy(clip,x,z) for _,x,z in point):continue
        out.append([1,f.id,dict(f.tags),point])
    packed(cache/'linkways.bin',out)
    return out

def surface_bridges(t):
    return t.get('bridge') in ('yes','viaduct','movable') and t.get('highway') in ('secondary','primary','tertiary','secondary_link','primary_link','residential') and t.get('name') in {
        'Puente Nicolás Avellaneda','Puente Pueyrredón','Puente Victorino de La Plaza','Puente Ezequiel Demonty',
        'Puente Bosch','Puente Ángel Labruna','Puente Gerónimo Saccardi','Puente Beiró'}

def num(t,key,fallback):
    s=t.get(key,'')
    return int(s) if re.fullmatch('-?[0-9]+',s) else fallback

def segments(ways):
    coords=[];index={};arcs=[];end=defaultdict(list)
    def node(x,z,key):
        if key not in index:
            index[key]=len(coords)
            coords.append((x,z))
        return index[key]
    for is_way,osm,t,pts in ways:
        kind=t.get('highway')
        if kind not in ('motorway','motorway_link') and not surface_bridges(t):continue
        nodes=[]
        for j,(n,x,z) in enumerate(pts):
            if j:
                _,a,b=pts[j-1];length=math.hypot(x-a,z-b)
                if length<.26:continue
                m=math.ceil(length/26)
                for k in range(1,m):nodes.append(node(a+(x-a)*k/m,b+(z-b)*k/m,(osm,j,k)))
            nodes.append(node(x,z,n))
        if len(nodes)<2:continue
        line=sh.LineString([coords[idx] for idx in nodes])
        index_of_way=len(arcs)
        end[nodes[0]].append(index_of_way);end[nodes[-1]].append(index_of_way)
        name=t.get('name','')
        link=kind=='motorway_link'
        road=surface_bridges(t)
        both=road and t.get('oneway')!='yes'
        layer=num(t,'layer',0)
        bridge=t.get('bridge') in ('yes','viaduct','movable')
        tunnel=t.get('tunnel')=='yes'
        cut=t.get('cutting')=='yes' or layer<0
        bank=t.get('embankment')=='yes'
        bajo='Paseo del Bajo' in name
        lanes=max(1,min(7,num(t,'lanes',1 if link else 2 if road else 3)))
        if both:lanes=max(2,lanes)
        width=lanes*(3.16 if road else 3.31)+(.84 if road else 1.31 if link else 1.68)
        flags=link+2*bridge+4*tunnel+8*cut+16*bank+32*bajo+64*road+128*both
        lengths=np.array([math.dist(coords[i],coords[j]) for i,j in zip(nodes,nodes[1:])])
        arcs.append(dict(nodes=nodes,line=line,osm=osm,t=t,name=name,lanes=lanes,width=width,layer=layer,
             lengths=lengths,dist=np.r_[0.,np.cumsum(lengths)],flags=flags,speed=num(t,'maxspeed',42 if link else 56 if road else 82)))
    return coords,arcs,end

def mix(a,dist):
    k=min(len(a['nodes'])-2,max(0,int(np.searchsorted(a['dist'],dist))-1))
    t=min(1,max(0,(dist-a['dist'][k])/a['lengths'][k]))
    return [(a['nodes'][k],1-t),(a['nodes'][k+1],t)]

def elevation(a,y,d):return sum(y[i]*f for i,f in mix(a,d))
def sparse(rows,n):
    ri=[];ci=[];val=[]
    for i,s in enumerate(rows):
        for j,f in s:ri.append(i);ci.append(j);val.append(f)
    return sp.csc_matrix((val,(ri,ci)),shape=(len(rows),n))

def crossings(arcs,tree):
    for j,a in enumerate(arcs):
        for k in tree.query(a['line'],predicate='crosses'):
            if j>=k:continue
            b=arcs[k]
            if a['layer']==b['layer']:continue
            above,below=(j,int(k)) if a['layer']>b['layer'] else (int(k),j)
            for pt in sh.get_parts(a['line'].intersection(b['line'])):
                if pt.geom_type=='Point':yield above,below,arcs[above]['line'].project(pt),arcs[below]['line'].project(pt)

def grades(coords,arcs,end,cross):
    n=len(coords)
    loss=[];targets=[];limits=[];low=[];high=[]
    def constrain(coeff,lo=-np.inf,hi=np.inf):
        limits.append(coeff);low.append(lo);high.append(hi)
    def want(coeff,v,w):
        loss.append([(j,c*w) for j,c in coeff]);targets.append(v*w)
    def smooth(i,j,k,d1,d2):
        want([(i,1/d1),(j,-1/d1-1/d2),(k,1/d2)],0,154*math.sqrt(28/(d1+d2)))
    for i in range(n):constrain([(i,1)],-7.6,27)
    for a in arcs:
        nodes,dl,f=a['nodes'],a['lengths'],a['flags']
        level=a['layer']
        lift=8.8+7.2*max(0,level-1)
        bridge=bool(f&2)
        target=(lift if bridge else -6.71 if f&4 or f&32 and f&8 else 4.9 if f&16 else -1.7 if f&8 else .31)
        if a['name']=='Puente Nicolás Avellaneda':target=19
        for k,j in enumerate(nodes):
            weight=((dl[k-1] if k else 0)+(dl[k] if k<len(dl) else 0))*.5
            want([(j,1)],target,math.sqrt(weight/20)*(1.24 if f&4 else .62 if f&1 else 1))
            if f&4 and f&32:constrain([(j,1)],-7.6,-5.88)
            if k>0:
                i=nodes[k-1]
                d=dl[k-1]
                slope=.095 if f&1 else .083
                constrain([(j,1),(i,-1)],-slope*d,slope*d)
                want([(j,1),(i,-1)],0,5.7/math.sqrt(d))
                if k>1:smooth(nodes[k-2],i,j,dl[k-2],d)
        for node in [nodes[0],nodes[-1]]:
            if len(end[node])==1:
                x,z=coords[node]
                if not bridge or f&64:want([(node,1)],.31,16)
    for j,chain in end.items():
        for ia in chain:
            a=arcs[ia]
            if a['nodes'][-1]!=j:continue
            for ib in chain:
                b=arcs[ib]
                if b['nodes'][0]==j:smooth(a['nodes'][-2],j,b['nodes'][1],a['lengths'][-1],b['lengths'][0])
    for above,below,da,db in cross:
        a=arcs[above];b=arcs[below]
        coeff=mix(a,da)+[(k,-v) for k,v in mix(b,db)]
        constrain(coeff,7.21)
        if b['layer']==0:want(mix(b,db),.31,6.45)
        if b['layer']<0:want(mix(a,da),.31,6.45)
    matrix=sparse(loss,n);bounds=sparse(limits,n)
    solver=osqp.OSQP()
    solver.setup(P=sp.triu(matrix.T@matrix,format='csc'),q=-matrix.T@np.array(targets),A=bounds,l=np.array(low),u=np.array(high),
        verbose=False,max_iter=12500,eps_abs=.0006,eps_rel=.00004)
    result=solver.solve(raise_error=False)
    print('Grade solution',result.info.status,'iterations',result.info.iter,'nodes',n)
    assert result.info.status.startswith('solved')
    return result.x

