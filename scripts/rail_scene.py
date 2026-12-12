"""Fit station decks, track gauges and passenger alignments to the CABA game atlas."""
from rail_inventory import inventory
from geo import *
from collections import Counter,defaultdict
from bisect import bisect_right
from shapely.ops import substring
from shapely.affinity import affine_transform

def interpolate(path,d):
    n=max(0,min(len(path)-8,(bisect_right(path[::4],d)-1)*4))
    u,x,z,y,v,a,b,h=path[n:n+8]
    f=(d-u)/(v-u)
    return (x+(a-x)*f,z+(b-z)*f,y+(h-y)*f)

def levels(routes):
    result=[]
    for r in routes:
        p=r['path']
        # Carry the viaduct over the entire station footprint. Blend into
        # its approach at the original gradient, including the shared trunk.
        spans={4572178:(7740,8036),2953074:(6500,6831),2790166:(6500,6831)}
        if r['relation'] in spans:
            lo,hi=spans[r['relation']]
            for i in range(0,len(p),4):
                t=max(0,min(1,1-max(0,p[i]-hi,lo-p[i])/248))
                p[i+3]=max(p[i+3],round(.36+6.42*t,2))
        gauge=1000 if r['line'].startswith('Belgrano') else 1435 if r['line']=='Urquiza' else 1676
        r['gauge']=gauge
        result.append((sh.LineString(list(zip(p[1::4],p[2::4]))),p,gauge))
    return result

def tracks(data,features,paths):
    pool=defaultdict(list);rails=[]
    for i,k,t,p in features:
        if k not in ('rail','tram','light_rail') or t.get('tunnel')=='yes' or len(p)<2:continue
        g=sh.LineString(p)
        if g.length<2:continue
        pool[tuple(round(u*2) for u in [*p[0],*p[-1]])].append((i,g,t))
        rails.append((i,g,t))
    tree=sh.STRtree([g for i,g,t in rails])
    output=[];mapped=0;parts=[];stats=Counter()
    def height(x,z,gauge):
        point=sh.Point(x,z)
        best=42;h=.36
        for line,p,k in paths:
            if k!=gauge:continue
            distance=line.distance(point)
            if distance>=best:continue
            best=distance
            h=interpolate(p,line.project(point))[2]
        return h
    def add(idx,g,gauge):
        # Straight yard tracks need no extra samples on level ground.
        g=g.simplify(.179)
        p=list(g.coords)
        a=height(*p[0],gauge);b=height(*p[-1],gauge)
        if g.length>19 and (max(a,b)>.41 or g.length>75):
            p=list(g.segmentize(19).coords)
        samples=[]
        for x,z in p:
            h=height(x,z,gauge)
            if samples and math.hypot(samples[-1][0]-x,samples[-1][1]-z)<.19:continue
            samples.append([x,z,h])
        if len(samples)<2:return
        # Neighbouring sidings may converge on a raised line. Cap the
        # slope even when a centreline just crosses the matching radius.
        for step in (1,-1):
            path=samples[::step]
            for prev,cur in zip(path,path[1:]):
                cur[2]=min(cur[2],prev[2]+math.dist(prev[:2],cur[:2])*.043)
        row=[idx,gauge]
        for x,z,h in samples:
            row.extend([round(x*10),round(z*10),round(h*100)])
        output.append(row)
        parts.append(g)
        stats[gauge]+=round(g.length)
    for idx,(kind,*r) in enumerate(data['ways']):
        if kind!='rail':continue
        source=sh.LineString([(x*.5,z*.5) for x,z in zip(r[::2],r[1::2])])
        hits=pool.get(tuple(r[:2]+r[-2:]))
        if not hits:
            hits=[rails[i] for i in tree.query(source.buffer(1.2)) if rails[i][1].hausdorff_distance(source)<1.7]
        if hits:
            id,g,t=min(hits,key=lambda h:h[1].hausdorff_distance(source))
            value=t.get('gauge','').split(';')[0]
            gauge=int(value) if value in ('1676','1435','1000') else (1435 if t.get('railway')=='tram' else 1676)
            mapped+=1
        else:
            g=source
            gauge=min(paths,key=lambda item:item[0].distance(g.centroid))[2]
        add(idx,g,gauge)
    print('survey tracks',len(output),'matched',mapped,'by gauge',stats)
    tree=sh.STRtree(parts)
    for line,p,gauge in paths:
        close=[parts[j] for j in tree.query(line.buffer(2))]
        mask=sh.union_all([g.buffer(1.28) for g in close])
        missing=line.difference(mask)
        # Passenger line continuations near the limit of the urban extract.
        for g in sh.get_parts(missing):
            if g.geom_type=='LineString' and g.length>1:add(-1,g,gauge)
    print('all track segments',len(output),'metres',sum(stats.values()))
    return output

