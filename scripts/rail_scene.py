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
        spans={4572178:(7740,8036),2953074:(6330,6831),2790166:(6330,6831)}
        if r['relation'] in spans:
            lo,hi=spans[r['relation']]
            for i in range(0,len(p),4):
                t=max(0,min(1,1-max(0,p[i]-hi,lo-p[i])/248))
                p[i+3]=max(p[i+3],round(.36+6.42*t,2))
        if r['relation']==4572178:
            # Lisandro de la Torre: published platform level 10.6 m.
            for i in range(0,len(p),4):
                blend=max(0,min(1,1-max(0,abs(p[i]-6650.8)-131)/619))
                p[i+3]=max(p[i+3],round(6.78+2.75*blend,2)) if blend else p[i+3]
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

def join_tracks(rows):
    # Connect surveyed endpoints before constraining the approach gradient.
    # At a junction the higher deck takes priority over a diverging siding.
    import heapq
    graph=defaultdict(list);height={}
    for row in rows:
        prev=None
        for j in range(2,len(row),3):
            point=tuple(row[j:j+2])
            height[point]=max(row[j+2],height.get(point,0))
            if prev:
                grade=math.dist(prev,point)*.43
                graph[prev].append((point,grade));graph[point].append((prev,grade))
            prev=point
    queue=[(-h,p) for p,h in height.items() if h>36]
    heapq.heapify(queue)
    while queue:
        h,p=heapq.heappop(queue)
        if -h<height[p]:continue
        for q,slope in graph[p]:
            if height[q]<-h-slope:
                height[q]=-h-slope
                heapq.heappush(queue,(h+slope,q))
    for row in rows:
        for j in range(2,len(row),3):
            row[j+2]=round(height[tuple(row[j:j+2])])

def fit_boarding(deck,path,d,side,gauge):
    # The sources have independent horizontal errors. Preserve the outer
    # edge and fit the inner coping to the moving stock. At the buffers the
    # platform can continue past the passenger alignment.
    p=deck['path']
    route=sh.LineString(list(zip(path[1::4],path[2::4])))
    gap=1.62 if gauge==1000 else 1.735
    for i in range(0,len(p),3):
        x,z,w=p[i]/10,p[i+1]/10,p[i+2]/10
        dist=route.project(sh.Point(x,z))
        if abs(dist-d)>500:continue
        u,v,_=interpolate(path,dist)
        ax,az,_=interpolate(path,dist-2.7)
        bx,bz,_=interpolate(path,dist+2.7)
        a=math.atan2(bx-ax,bz-az)
        c=math.cos(a)*side;s=math.sin(a)*side
        offset=(x-u)*c-(z-v)*s
        if offset<.1 or offset>14:continue
        width=max(2.28,min(offset+w*.5-gap,w+3.7))
        shift=gap+width*.5-offset
        p[i:i+3]=[round((x+c*shift)*10),round((z-s*shift)*10),round(width*10)]
    # Retain the surveyed longitudinal coordinates when a platform opens
    # out into a wider waiting area, with a gradual change of width.
    for j in (range(3,len(p),3),range(len(p)-6,-1,-3)):
        for i in j:
            k=i-j.step
            excess=p[i+2]-p[k+2]-10
            if excess<=0:continue
            a=math.atan2(p[i]-p[k],p[i+1]-p[k+1])
            f=side*(1 if j.step>0 else -1)
            p[i]-=round(math.cos(a)*excess*.5*f)
            p[i+1]+=round(math.sin(a)*excess*.5*f)
            p[i+2]-=excess

def platforms(data,features):
    # Retiro's three terminals have adjacent approaches. Keep their throats
    # separate. Several through stations have staggered opposing platforms.
    retiro={'Mitre':{325551849,1188774499,1188982955,1188982956,1188982961,1188982963,1188982966,1188982968,1214705775},
            'Belgrano Norte':{149656450,149656452,149656455,149656458},
            'San Martín':{301017564,301017565,301017566,1087629582}}
    stagger={140044781,87888964,1257038697,362337774}
    shapes=[];lines=[];roofs=[]
    for i,k,t,p in features:
        if len(p)<2 or t.get('subway')=='yes' or t.get('layer','0').startswith('-'):continue
        line=sh.LineString(p)
        if k=='platform' and t.get('railway')=='platform' and line.length>=50:shapes.append((i,t.get('ref',''),line))
        if k=='rail' and not t.get('tunnel')=='yes':lines.append(line)
        if k=='roof' and line.is_closed:roofs.append(sh.Polygon(p).buffer(0))
    tree=sh.STRtree(lines)
    seen=set();used=set();stops=[]
    for r in data['rail']:
        r['decks']={}
        path=r['path']
        for name,d,side,*_ in r['stations']:
            if (r['line'],name) in seen:continue
            seen.add((r['line'],name))
            x,z,height=interpolate(path,d)
            p=sh.Point(x,z)
            ax,az,_=interpolate(path,d-3)
            bx,bz,_=interpolate(path,d+3)
            yaw=math.atan2(bx-ax,bz-az)
            c,s=math.cos(yaw),math.sin(yaw)
            def local(g):return affine_transform(g,[c,-s,s,c,z*s-x*c,-x*s-z*c])
            def world(u,v):return x+u*c+v*s,z-u*s+v*c
            nearby=[local(lines[j]) for j in tree.query(p.buffer(465))]
            platforms=[]
            for i,ref,g in shapes:
                if name=='Retiro':
                    if i not in retiro[r['line']]:continue
                elif g.distance(p)>(295 if i in stagger else 95 if name=='Once' else 68):continue
                assert i not in used,i
                used.add(i)
                shape=local(g)
                u0,v0,u1,v1=shape.bounds
                if v1-v0<33:continue
                start=v0+.8;end=v1-.8
                count=math.ceil((end-start)/9.7)
                points=[]
                for j in range(count+1):
                    v=start+(end-start)*j/count
                    cut=sh.LineString([(-160,v),(160,v)])
                    lo,_,hi,_=shape.intersection(cut).bounds
                    if not math.isfinite(lo):continue
                    mid=(lo+hi)*.5
                    adj=[l.intersection(cut).bounds[0] for l in nearby if l.bounds[1]<=v<=l.bounds[3]]
                    left=max([u for u in adj if u<mid],default=-900)
                    right=min([u for u in adj if u>mid],default=900)
                    limit=1.77 if r['gauge']>1000 else 1.59
                    if not g.is_closed:
                        half=3.12 if i==128828523 else 1.83
                        lo=mid-half;hi=mid+half
                    lo=max(lo,left+limit);hi=min(hi,right-limit)
                    if hi-lo<1.94:
                        if left+limit+1.94<=right-limit:
                            lo=max(left+limit,min((lo+hi)/2-.97,right-limit-1.94));hi=lo+1.94
                        else:lo,hi=mid-1.01,mid+1.01
                    mid=(lo+hi)/2
                    # A wide ramp or a concourse across the buffers should not
                    # pull the last deck segment sideways into the next track.
                    if points:
                        mid=max(points[-1][0]-1.2,min(mid,points[-1][0]+1.2))
                    points.append((mid,v,min(hi-lo,11.7),max(mid-left,right-mid)))
                if len(points)<2:continue
                target=min(points,key=lambda q:abs(q[1]))
                mid,v,w,gap=target
                sign=1 if mid>0 else -1
                if abs(mid)>6:
                    spans=[l.intersection(sh.LineString([(-160,v),(160,v)])).bounds[0] for l in nearby if l.bounds[1]<=v<=l.bounds[3]]
                    if spans:sign=1 if min(spans,key=lambda q:abs(q-mid))<mid else -1
                deck={'way':i,'ref':ref.replace(';',' / '),'side':sign,'island':gap<8.6 or ';' in ref,
                      'path':[],'cover':[]}
                for j,(u,v,w,_) in enumerate(points):
                    if j in (0,len(points)-1):
                        a,b=points[1:3] if not j else points[-2:-4:-1]
                        if abs(u-a[0])>.6:u=2*a[0]-b[0]
                        w=a[2]
                    X,Z=world(u,v)
                    deck['path'].extend([round(X*10),round(Z*10),round(w*10)])
                bands=[]
                for roof in roofs:
                    if roof.distance(g)>1.35 and not (g.is_closed and sh.Polygon(g).buffer(0).intersects(roof)):continue
                    ru,rv,rx,rz=local(roof).bounds
                    lo=max(0,(rv-start)/(end-start));hi=min(1,(rz-start)/(end-start))
                    if (hi-lo)*(end-start)>6:bands.append((lo,hi))
                for lo,hi in sorted(bands):
                    if deck['cover'] and deck['cover'][-1]+.015>=lo:deck['cover'][-1]=max(round(hi,4),deck['cover'][-1])
                    else:deck['cover'].extend((round(lo,4),round(hi,4)))
                platforms.append((abs(mid-side*4.16)+abs(target[1])*.2,deck))
            platforms.sort(key=lambda item:item[0])
            assert platforms,name
            result=[deck for _,deck in platforms]
            result[0]['side']=side
            fit_boarding(result[0],path,d,side,r['gauge'])
            if height>2:
                access=[]
                for _,kind,t,points in features:
                    if kind not in ('steps','elevator') or t.get('layer','').startswith('-'):continue
                    if min(math.dist((x,z),point) for point in points)>126:continue
                    if kind=='elevator':
                        access.append([round(n*10) for n in points[0]])
                    elif math.dist(points[0],points[-1])>9:
                        access.append([round(n*10) for point in (points[0],points[-1]) for n in point])
                if access:result[0]['access']=access
            r['decks'][name]=result
            stops.append((name,x,z,yaw,result,height,r['line']))
    print(len(stops),'stops',len(used),'platforms')
    return stops

def clearances(stops):
    # The cadastral extrusion treats low shelters as solid houses. Remove
    # only the obstructing canopies rebuilt below as open structures.
    skip=[];pool={}
    for name,x,z,yaw,platforms,y,line in stops:
        paths=[]
        for d in platforms:
            p=d['path']
            paths.append(sh.LineString(list(zip([x/10 for x in p[::3]],[z/10 for z in p[1::3]]))))
        mask=sh.MultiLineString(paths).buffer(.98)
        a,b=key(x,z)
        for u in range(a-1,a+2):
            for v in range(b-1,b+2):
                file=output/f'{u}_{v}.bin'
                if not file.exists():continue
                if file not in pool:pool[file]=json.load(gzip.open(file))[0]
                for h,k,_,*p in pool[file]:
                    if k!=16 and name not in ('Federico Lacroze','Palermo'):continue
                    X=p[::2];Z=p[1::2]
                    if max(X)<4*x-480 or min(X)>4*x+480 or max(Z)<4*z-480 or min(Z)>4*z+480:continue
                    g=sh.Polygon([(u/4,v/4) for u,v in zip(X,Z)]).buffer(0)
                    if g.intersection(mask).area<3:continue
                    if k!=16 and not (name=='Federico Lacroze' and h==21 or name=='Palermo' and h==34):continue
                    key0=[min(X)+max(X),min(Z)+max(Z),h]
                    skip.append(key0)
                    print(name,key0,k,round(g.area))
    return skip

def compile_scene():
    file=output/'index.bin'
    data=json.load(gzip.open(file))
    paths=levels(data['rail'])
    features=inventory()
    stops=platforms(data,features)
    bed=tracks(data,features,paths)
    join_tracks(bed)
    skip=clearances(stops)
    from rail_estate import rail_estate
    data['trackside']={'tracks':bed,'skip':skip,**rail_estate(data,features,bed)}
    assert len(stops)==40
    tmp=file.with_suffix('.tmp')
    packed(tmp,data)
    tmp.replace(file)
if __name__=='__main__':compile_scene()

