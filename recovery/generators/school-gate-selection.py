from park_furniture import *
from directory import streetname
data=json.loads(gzip.decompress((output/'index.bin').read_bytes()))
doors=json.loads(gzip.decompress((output/'doors.bin').read_bytes()))
names=collections.defaultdict(list)
for i,n in enumerate(data['names']):names[streetname(n)].append(i)
def known(text):
    opts=[]
    for addr in re.split(r'\s+[-/]\s+',text):
        m=re.match(r'^(.+?)\s+(\d{1,5})(?:\s|$)',addr)
        if not m:continue
        name=re.sub(r'\s+Av\.?$','',m[1].strip(),flags=re.I)
        v=name.split(', ')
        if len(v)>1:name=' '.join(v[1:]+v[:1])
        for i in names.get(streetname(name),[]):
            row=doors.get(str(i),[])
            for j in range(0,len(row),5):
                if row[j]==int(m[2]):opts.append((i,*row[j:j+5]))
    return opts
def targets():
    for j,p in enumerate(data['places']):
        if p[5]!=1 or len(p)<10:continue
        x,z=p[6]/4,p[7]/4
        options=[]
        for i,n,u,v,a,d in known(p[4]):
            dist=math.hypot(u/4-x,v/4-z)
            diff=math.dist(p[:2],(u/4,v/4))
            options.append((dist,diff,i,n,u,v,a,d))
        if options:yield j,p,*min(options)
from functools import lru_cache
def roadNames(text):
    opts=set()
    for addr in re.split(r'\s+[-/]\s+',text):
        m=re.match(r'^(.+?)\s+(\d{1,5})(?:\s|$)',addr)
        if not m:continue
        name=re.sub(r'\s+Av\.?$','',m[1].strip(),flags=re.I)
        v=name.split(', ')
        if len(v)>1:name=' '.join(v[1:]+v[:1])
        for i in names.get(streetname(name),[]):opts.add((i,int(m[2])))
    return opts
@lru_cache(2200)
def sector(i,j):
    f=output/f'{i}_{j}.bin'
    return json.loads(gzip.decompress(f.read_bytes()))[:2] if f.exists() else [[],[]]
def surveylist():
    file=cache/'campus-fronts-temp.json'
    if file.exists():return json.loads(file.read_bytes())
    out=[]
    for i,j,*_ in data['tiles']:
        for r in json.loads(gzip.decompress((output/f'{i}_{j}.bin').read_bytes()))[1]:
            if r[6]>=0 and data['places'][r[6]][5]==1:out.append([r[6],i,j,r])
    file.write_text(json.dumps(out));return out
def localRows(x,z,r=70,index=1):
    for i in range(key(x-r,z)[0],key(x+r,z)[0]+1):
        for j in range(key(x,z-r)[1],key(x,z+r)[1]+1):
            for f in sector(i,j)[index]:
                if index==0 or math.dist((x,z),(f[0]/4,f[1]/4))<r:yield f

def classify():
    for idx,u,v,f in surveylist():
        p=data['places'][idx];nums=roadNames(p[4]);roads=[k for k,n in nums]
        if not nums or f[7] in roads:continue
        x,z=p[:2];same=[];near=[]
        pt=sh.Point(x,z)
        for r in localRows(x,z,80):
            if r[7] not in roads:continue
            if r[10]==f[10] and f[10]:same.append(r)
            if (r[7],r[5]) in nums: near.append(r)
        exact=[row for row in known(p[4]) if math.dist((x*4,z*4),row[2:4])<4*65]
        edges=[]
        for s in data['roads']:
            if s[0] not in roads or len(s)<10:continue
            a=sh.LineString(pairs(s[6:],2));d=pt.distance(a)
            if d>60:continue
            correct=any(s[0]==k and s[2]<=n<=s[3] for k,n in nums)
            edges.append((round(d),correct,s,a))
        yield idx,p,f,same,near,exact,sorted(edges,key=lambda a:a[0])

def wallPlan(p,edge):
    _,ok,s,path=edge
    if not ok:return []
    pt=sh.Point(p[:2])
    target=path.interpolate(path.project(pt))
    d=target.distance(pt)
    nx,nz=(target.x-pt.x)/d,(target.y-pt.y)/d
    plans=[]
    for b in localRows(*p[:2],index=0):
        g=poly(b[3:])
        if g.distance(pt)>1.25 or g.geom_type!='Polygon' or b[0]<11:continue
        q=g.exterior.coords
        for (x,z),(u,v) in zip(q,list(q)[1:]):
            w=math.hypot(u-x,v-z)
            if w<4:continue
            a=math.atan2(z-v,u-x)
            if nx*math.sin(a)+nz*math.cos(a)<.931:continue
            rx,rz=math.cos(a),-math.sin(a)
            span=min(9,w-.5)
            along=min(w-span*.5,max(span*.5,(pt.x-x)*rx+(pt.y-z)*rz))
            cx,cz=x+along*rx,z+along*rz
            if not 3.5<path.distance(sh.Point(cx,cz))<16:continue
            plans.append([round(cx*4),round(cz*4),round(a*1000),round(span*4),b[0]])
    return plans

actions=[]
all_placed=surveylist()
for i,p,f,same,near,exact,edges in classify():
    # Destination must have no tenant and either explicit address or matching parcel with school use.
    choices=roadNames(p[4])
    options=[r for r in same+near if r[6]<0 and r[3]>=14 and
             ((r[7],r[5]) in choices or r[10]==f[10] and not r[5] and re.search("COLEGIO|JARDIN DE IN|ENSEÑANZA", data['kinds'][r[4]]))]
    if i in (1240,702):continue
    if options:
        picked=min(options,key=lambda r:math.dist([r[0]/4,r[1]/4],p[:2]))
        target=[*picked[:4],picked[7],picked[8],picked[5]]
        create=False
    elif i in (707,320,1630,194):
        plans=wallPlan(p,edges[0])
        target=min((r[:4]+[edges[0][2][0],r[4],0] for r in plans if i!=707 or r[3]==36),key=lambda r:math.dist([r[0]/4,r[1]/4],p[:2]))
        create=True
    else:continue
    _,a,b,_=next(q for q in all_placed if q[0]==i)
    k=str(i)
    print(i,p[4][:24],target, '*' if k in load_json('shared-fronts') or k in load_json('facade-offsets') else '')
    actions.append([i,p[4],a,b,*f[:2],int(create),*target])
(cache/'school-gates.json').write_text('[\n'+',\n'.join('  '+json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in sorted(actions))+'\n]\n',encoding='utf8')

