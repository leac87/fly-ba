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

def shore():
    path=cache/'riverbank.bin'
    if path.exists() and '--extract' not in sys.argv:return json.load(gzip.open(path))
    pp=osmium.FileProcessor(str(cache/'ba.osm.pbf')).with_locations().with_areas().with_filter(osmium.filter.KeyFilter('natural','water','waterway'))
    clip=sh.union_all([geom for name,geom in districts()]).buffer(270)
    sh.prepare(clip)
    out=[]
    for f in pp:
        if not f.is_area():continue
        t=f.tags
        if not(t.get('natural')=='water' or t.get('waterway')=='riverbank'):continue
        for ring in f.outer_rings():
            pt=[project(n.lon,n.lat) for n in ring if n.location.valid()]
            if len(pt)<3:continue
            poly=sh.Polygon(pt).buffer(0)
            if poly.area<7800 or not clip.intersects(poly):continue
            out.append([f.orig_id(),dict(t),pt])
    packed(path,out)
    return out

def shoreline():
    # Multipolygon relations supply the actual width of the bends and dock
    # basins. The four central diques already have their own quay models.
    ids={3961476,2364201,11742314,2364196,11742312,2364193,2364194,2364195,2364161,
         8472129,11815345,11815346,2364206,2364169,3329354,2364192}
    clip=sh.union_all([geom for name,geom in districts()]).buffer(640)
    result=[]
    for i,t,points in shore():
        if i not in ids:continue
        for p in sh.get_parts(sh.Polygon(points).buffer(0).intersection(clip)):
            if p.geom_type!='Polygon' or p.area<350:continue
            p=p.simplify(.71)
            result.append([i,*[round(a*4) for pair in list(p.exterior.coords)[:-1] for a in pair]])
    return result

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

def street_crossings(data,skip,arcs,tree):
    # Grade order on municipal streets, excluding parallel service lanes
    # and slip roads that meet the surface street at their terminal node.
    removed=set(skip)
    for ri,r in enumerate(data['roads']):
        if ri in removed or r[1] not in (1,2):continue
        line=traced(r,6)
        for idx in tree.query(line,predicate='crosses'):
            a=arcs[idx];f=a['flags']
            if not f&(2|8) or f&(4|64):continue
            g=a['line']
            for pt in sh.get_parts(line.intersection(g)):
                if pt.geom_type!='Point':continue
                d=g.project(pt);m=line.project(pt)
                p,q=g.interpolate(max(0,d-4)),g.interpolate(d+4)
                u,v=line.interpolate(max(0,m-4)),line.interpolate(m+4)
                if abs((u.x-v.x)*(p.x-q.x)+(u.y-v.y)*(p.y-q.y))>.718*u.distance(v)*p.distance(q):continue
                if f&1 and min(d,g.length-d)<4 and min(m,line.length-m)<6:continue
                yield int(idx),d,ri,m

def grades(coords,arcs,end,cross,streets=()):
    n=len(coords)
    loss=[];targets=[];limits=[];low=[];high=[]
    def constrain(coeff,lo=-np.inf,hi=np.inf):
        limits.append(coeff);low.append(lo);high.append(hi)
    def want(coeff,v,w):
        loss.append([(j,c*w) for j,c in coeff]);targets.append(v*w)
    def smooth(i,j,k,d1,d2):
        want([(i,1/d1),(j,-1/d1-1/d2),(k,1/d2)],0,154*math.sqrt(28/(d1+d2)))
    depress=set()
    for a in arcs:
        if a['flags']&(32|8|4):depress.update(a['nodes'])
    # Allow a short vertical transition on the connecting ways at tunnel mouths.
    portals=set(depress)
    for a in arcs:
        if a['nodes'][0] in portals or a['nodes'][-1] in portals:
            depress.update(a['nodes'])
    for i in range(n):constrain([(i,1)],-7.6 if i in depress else .36,27)
    for a in arcs:
        nodes,dl,f=a['nodes'],a['lengths'],a['flags']
        level=a['layer']
        lift=8.8+7.2*max(0,level-1)
        bridge=bool(f&2)
        target=(lift if bridge else -6.71 if f&4 or f&32 and f&8 else 4.9 if f&16 else -1.7 if f&8 else .31)
        if a['name']=='Puente Nicolás Avellaneda':target=25.25
        for k,j in enumerate(nodes):
            weight=((dl[k-1] if k else 0)+(dl[k] if k<len(dl) else 0))*.5
            if a['name']=='Puente Ezequiel Demonty':
                # Both ornamental gates sit on shore, 199 m apart. The
                # OSM road way continues a further block past the south one.
                dist=a['dist'][k] if a['osm']==262962972 else a['dist'][-1]-a['dist'][k]
                target=.43+5.72*max(0,1-((dist-102)/100)**2)**1.5
                want([(j,1)],target,7)
            else:want([(j,1)],target,math.sqrt(weight/20)*(1.24 if f&4 else .62 if f&1 else 1))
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
    # Keep the ordering at highway interchanges mandatory. For surface
    # crossings a nonnegative slack lets the grade ease back to ground
    # where a short entrance ramp also crosses a municipal street.
    for j,(ia,d,ri,m) in enumerate(streets):
        a=arcs[ia]
        sign=-1 if a['flags']&8 else 1
        slack=n+j
        constrain([(slack,1)],0)
        want([(slack,1)],0,18 if a['flags']&1 else 36)
        at_grade=[(k,v*sign) for k,v in mix(a,d)]
        constrain(at_grade,6.27)
        constrain(at_grade+[(slack,1)],6.39 if sign<0 else 6.75)
    matrix=sparse(loss,n+len(streets));bounds=sparse(limits,n+len(streets))
    solver=osqp.OSQP()
    solver.setup(P=sp.triu(matrix.T@matrix,format='csc'),q=-matrix.T@np.array(targets),A=bounds,l=np.array(low),u=np.array(high),
        verbose=False,max_iter=12500,eps_abs=.0006,eps_rel=.00004)
    result=solver.solve(raise_error=False)
    print('Grade solution',result.info.status,'iterations',result.info.iter,'nodes',n)
    assert result.info.status.startswith('solved')
    return result.x[:n]

def traced(points,offset):
    return sh.LineString(list(zip([v*.5 for v in points[offset::2]],[v*.5 for v in points[offset+1::2]])))

def align_survey(data,arcs,tree):
    # Replace the highway centreline only. General Paz also has service roads
    # with the same cadastral name. Keep a parallel service street if distinct.
    def nearby(line):
        length=line.length
        center=line.interpolate(.5,normalized=True)
        p,q=[line.interpolate(k,normalized=True) for k in [.37,.63]]
        if p.distance(q)<.05:return False
        for idx in tree.query(center.buffer(14)):
            a=arcs[idx];g=a['line'];d=g.project(center)
            if center.distance(g)>a['width']*.5+3.05:continue
            u,v=g.interpolate(max(0,d-4)),g.interpolate(d+4)
            if abs((u.x-v.x)*(p.x-q.x)+(u.y-v.y)*(p.y-q.y))>.858*u.distance(v)*p.distance(q):return True
        return False
    skip=[];minor=[];ground=[]
    for ri,r in enumerate(data['roads']):
        name=data['names'][r[0]]
        line=traced(r,6)
        hide=r[1]==3 or r[1]==4 and (name.startswith(('AU.','AU ','ACCESO NORTE','AV.GRAL PAZ')) or nearby(line))
        if name in ('INT. CANTILO','AV. LEOPOLDO LUGONES','AV.GRAL PAZ') and nearby(line):hide=True
        if hide:skip.append(ri)
        elif r[1]>0:
            w=6.4 if r[1]==2 else 3.6
            ground.append((line,w))
    for j,r in enumerate(data['ways']):
        if r[0]=='bridge' and nearby(traced(r,1)):minor.append(j)
        if r[0]=='rail':ground.append((traced(r,1),2.34))
    return skip,minor,ground

def supports(arcs,tree,y,ground):
    street=sh.STRtree([g for g,w in ground])
    piers=[]
    for ia,a in enumerate(arcs):
        f=a['flags'];g=a['line']
        if f&4:continue
        step=31 if f&1 else 36
        number=max(1,round(g.length/step))
        for k in range(number):
            d=(k+.5)*g.length/number
            if g.length<12 or (not f&2 and (f&16 or elevation(a,y,d)<4.61)):continue
            if a['name']=='Puente Nicolás Avellaneda' and 3871<g.interpolate(d).y<3967:continue
            if a['name'] in ('Puente Victorino de La Plaza','Puente Pueyrredón','Puente Bosch','Puente Ezequiel Demonty'):continue
            for shift in [0,-3,3,-6,6,-9,9,-12,12]:
                v=d+shift
                if not 3<v<g.length-3:continue
                pt=g.interpolate(v);h=elevation(a,y,v)
                if h<3.95:continue
                area=pt.buffer(15)
                if any(pt.distance(ground[j][0])<ground[j][1]+1.35 for j in street.query(area)):continue
                if any(ja!=ia and pt.distance(arcs[ja]['line'])<arcs[ja]['width']*.5+1.7 and
                    elevation(arcs[ja],y,arcs[ja]['line'].project(pt))<h-2 for ja in tree.query(area)):continue
                piers.append([ia,round(v*10)]);break
    return piers

def destinations(arcs,end,ways,y):
    # Only install panels at a mapped split, and use only the branch's own
    # destination tokens. Avoid repeating panels across OSM tag boundaries.
    boards=[];gates=[];occupied=[]
    devices={i for isway,i,t,p in ways if not isway and (t.get('barrier')=='toll_booth' or t.get('highway')=='toll_gantry')}
    devices={i:sh.Point(p[0][1:]) for w,i,t,p in ways if i in devices and not w}
    for ia,a in enumerate(arcs):
        g=a['line']
        for i,pt in devices.items():
            if g.distance(pt)<.1 and not a['flags']&4:
                d=g.project(pt)
                if not any(pt.distance(arcs[j]['line'].interpolate(v*.1))<6 for j,v in gates):
                    gates.append([ia,round(10*d)])
        if not a['flags']&1 or not a['t'].get('destination') or a['flags']&4:continue
        node=a['nodes'][0]
        choices=[j for j in end[node] if arcs[j]['nodes'][-1]==node and not arcs[j]['flags']&4]
        if len(end[node])<3 or not choices:continue
        upstream=max(choices,key=lambda j:(arcs[j]['lanes'],arcs[j]['line'].length))
        m=arcs[upstream]
        if m['line'].length<26:continue
        v=max(m['line'].length-47,m['line'].length*.44)
        point=m['line'].interpolate(v)
        if any(p.distance(point)<68 for p in occupied):continue
        p,q,b=m['line'].interpolate(v),m['line'].interpolate(m['line'].length),g.interpolate(30)
        cross=(q.x-p.x)*(b.y-q.y)-(q.y-p.y)*(b.x-q.x)
        names=[s.strip() for s in a['t']['destination'].split(';') if 1<len(s.strip())<=30]
        if not names:continue
        names=[s.replace('Avelleneda','Avellaneda').replace('Nuñez','Núñez')
               .replace('Rio de la Plata','Río de la Plata').replace('Liviamo','Liviano')
               .replace('Dellipiane','Dellepiane') for s in names]
        boards.append([upstream,round(10*v),1 if cross>=0 else -1,' · '.join(names[:2])])
        occupied.append(point)
    return boards,gates

def compile():
    path=cache/'linkways.bin'
    ways=extract() if not path.exists() or '--extract' in sys.argv else json.load(gzip.open(path))
    coords,arcs,end=segments(ways)
    tree=sh.STRtree([a['line'] for a in arcs])
    cross=list(crossings(arcs,tree))
    data=json.load(gzip.open(output/'index.bin'))
    skip,minor,ground=align_survey(data,arcs,tree)
    streets=list(street_crossings(data,skip,arcs,tree))
    y=grades(coords,arcs,end,cross,streets)
    print('Local clearances',Counter('clear' if abs(elevation(arcs[j],y,d))>=6.15 else 'limited' for j,d,ri,m in streets))
    local=[[j,round(d*10),ri] for j,d,ri,m in streets]
    covers=sorted({ri for j,d,ri,m in streets if elevation(arcs[j],y,d)<-5.3})
    piers=supports(arcs,tree,y,ground)
    boards,gates=destinations(arcs,end,ways,y)
    links=[];names=['']
    for i,a in enumerate(arcs):
        name=a['name']
        if name not in names:names.append(name)
        # Decimetres along the ground, centimetres vertically.
        pts=[]
        for j in a['nodes']:
            x,z=coords[j]
            pts.extend([round(x*10),round(z*10),round(y[j]*100)])
        links.append([a['osm'],names.index(name),a['lanes'],round(a['width']*100),a['flags'],a['speed'],*pts])
    standards=[[i,j,round(d*10),round(v*10)] for i,j,d,v in cross]
    stats=Counter({'segments':len(links),'overpasses':len(cross),'piers':len(piers),'signs':len(boards),'gantries':len(gates),'skipped ways':len(minor)})
    print('Replaced GCBA rows',Counter(data['roads'][i][1] for i in skip))
    print('Length',round(sum(a['line'].length for a in arcs)/1000,2),'km',stats)
    print('Max grade',max(round(float(np.max(np.abs(np.diff(y[a['nodes']])/a['lengths']))),4) for a in arcs))
    packed(output/'motor.bin',dict(names=names,links=links,skip=skip,minor=minor,piers=piers,boards=boards,gates=gates,crossings=standards,local=local,covers=covers,water=shoreline()))

if __name__=='__main__':compile()


