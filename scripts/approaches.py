"""Choose sightlines for the airport-style menu from streets and rooftop height."""
from geo import sh,key,gzip,json,math,output
from catalog import shape,root

def main():
    sites=json.load(open(root/'src/catalog.json',encoding='utf8'))
    towers=json.load(open(root/'src/envelopes.json',encoding='utf8'))
    data=json.load(gzip.open(output/'index.bin'))
    ground=[];heights=[];owners=[]
    def wall(g,h,id=''):
        ground.append(g);heights.append(h);owners.append(id)
    suppress={tuple(m) for o in towers.values() for m in o['suppress']}
    for id,obj in towers.items():
        for top,*p in obj['layers']:wall(shape(p,4),top,id)
    centers=sh.STRtree([sh.Point(s['x'],s['z']) for s in sites])
    for i,j,*_ in data['tiles']:
        block=sh.box(i*384,j*384,(i+1)*384,(j+1)*384)
        if not len(centers.query(block.buffer(325))):continue
        for p in json.load(gzip.open(output/f'{i}_{j}.bin'))[0]:
            if p[0]<7:continue
            x=min(p[3::2])+max(p[3::2]);z=min(p[4::2])+max(p[4::2])
            if (x,z,p[0]) in suppress:continue
            if p[0]<58:
                if not centers.query(sh.box(x/8-211,z/8-211,x/8+211,z/8+211)).size:continue
            wall(sh.Polygon([(x/4,z/4) for x,z in zip(p[3::2],p[4::2])]),p[0]/4)
    for x,z,w,d,h in [(0,0,7,7,68),(682,-886,19,20,119),(-420,624,20,22,99),(1009,546,89,103,31),(-1048,625,46,46,85),(-43,937,29,68,94)]:
        wall(sh.box(x-w/2,z-d/2,x+w/2,z+d/2),h)
    geoms=sh.STRtree(ground)
    print('Structure candidates',len(ground),flush=True)
    curb=[]
    for road in data['roads']:
        if road[1]>2:continue
        p=road[6:]
        for (x,z),(u,v) in zip(zip(p[::2],p[1::2]),zip(p[2::2],p[3::2])):
            n=max(1,round(math.hypot(x-u,z-v)/12))
            curb.extend(sh.Point((x+(u-x)*j/n)/2,(z+(v-z)*j/n)/2) for j in range(n))
    roads=sh.STRtree(curb)
    print('Road samples',len(curb),flush=True)
    result={}
    for site in sites:
        code=site['id'];x,z=site['x'],site['z'];point=sh.Point(x,z)
        isTower=code[0]=='B'
        area=shape(site['ring'],4) if site.get('ring') else point.buffer(6)
        obj=towers.get(code)
        H=obj['layers'][-1][0] if obj else 22
        if code[0]=='A':
            height=max([heights[i] for i in geoms.query(area,predicate='intersects') if area.contains(ground[i].centroid)]or[22])
            H=min(95,height)
        if code in ('L01','L04','L34'):H=65
        if code in ('S01','S02','S20'):H=32
        view={}
        if (code[0] in 'AB' or code in ('S21','S22','S23','S35','S36','L02','L03','L04','L34')) and code not in ('A18','A19'):
            # Score public road samples that see the first few storeys.
            span=math.sqrt(area.area)
            preferred=min(93,max(29,H*.72,span*.82))
            candidates=[]
            for n in roads.query(point.buffer(min(195,preferred*1.52+span*.89)),predicate='contains'):
                cam=curb[n]
                d=cam.distance(area)
                if d<6:continue
                candidates.append((abs(d-preferred),n,d))
            best=None
            for penalty,n,d in sorted(candidates)[:520]:
                cam=curb[n]
                u,v=cam.x,cam.y
                dx=x-u;dz=z-v
                r=math.hypot(dx,dz)
                ray=sh.LineString([(u,v),(u+dx*d/r,v+dz*d/r)])
                indices=geoms.query(ray,predicate='intersects')
                if any(ground[i].distance(cam)<d*.92 and heights[i]>min(6,d*.17) for i in indices):continue
                if geoms.query(cam,predicate='dwithin',distance=2).size:continue
                score=penalty+.48*(r-d)
                if isTower:
                    angle=site['box'][2]+math.atan2(dx,-dz)
                    score+=10*abs(abs(math.sin(2*angle))-.63)
                if best is None or score<best[0]:
                    best=(score,[round(u,1),round(v,1),round(math.atan2(dx,-dz),5),round(min(.53,math.atan2(H*.413,d)),4)])
            if best:view['street']=best[1]
        # Find a clear 135 m launch corridor. Test the nose and both
        # wings, then check the line of sight to the selected roof.
        preferred=math.atan2(-x,z)
        if code=='B01':preferred=1.37
        if code in ('S01','S02'):preferred=.75 if code=='S01' else -.86
        options=[]
        for step in range(-18,18):
            yaw=preferred+step*math.pi/18
            dx,dz=-math.sin(yaw),math.cos(yaw)
            eye=sh.Point(x+dx*282,z+dz*282)
            ray=sh.LineString([point,eye])
            ids=geoms.query(ray,predicate='dwithin',distance=10)
            penalty=abs(step)*1.35
            for i in ids:
                if owners[i]==code:continue
                g=ground[i]
                d=point.distance(g)
                if d<12:continue
                if d>203 and heights[i]>126:penalty+=400
                intercept=H*.52+(135-H*.52)*d/282
                if heights[i]>intercept:
                    penalty+=8+(heights[i]-intercept)*.83
            options.append((penalty,yaw))
        score,yaw=min(options)
        view['yaw']=round(math.atan2(math.sin(yaw),math.cos(yaw)),5)
        result[code]=view
    print('Skyline',len(result),'street',sum('street' in v for v in result.values()))
    print('Missing street',[k for k,v in result.items() if k[0] in 'AB' and 'street' not in v])
    (root/'src/approaches.json').write_text(json.dumps(result,separators=(',',':')),encoding='utf8')
if __name__=='__main__':main()
