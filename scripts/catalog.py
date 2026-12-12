"""Curated city flights from OSM sites, measured pitches and local game anchors."""
from geo import sh,cache,output,json,gzip,math,Path
import csv,re
root=Path(__file__).resolve().parent.parent
anchors={'L01':(0,0),'L02':(-1017,-2499),'L03':(-2573,-3915),'L04':(779,-1241),
         'L05':(1485,546),'L06':(2128,3974),'L08':(833,561),'B09':(1641,644)}
def shape(p,scale):
    return sh.Polygon([(u/scale,v/scale) for u,v in zip(p[::2],p[1::2])]).buffer(0)
def rect(g):
    a,b,c,*_=g.minimum_rotated_rectangle.exterior.coords
    if math.dist(a,b)<math.dist(b,c):a,b,c=c,b,a
    mid=g.minimum_rotated_rectangle.centroid
    return [round(mid.x,2),round(mid.y,2),round(math.atan2(a[0]-b[0],a[1]-b[1])%math.pi,5),
            round(math.dist(b,c),2),round(math.dist(a,b),2)]
def build():
    arch=json.load(gzip.open(cache/'architecture.bin'))
    data=json.load(gzip.open(output/'index.bin'))
    courts=[];sports=[];surface_counts=[]
    for kind,sport,label,*p in data['areas']:
        if kind not in ('pitch','swimming_pool','track'):continue
        g=shape(p,2)
        if g.area<24:continue
        courts.append(g)
        # Original terrain in ground.ts draws a colored cap, plus a strip
        # for each nondegenerate boundary segment of a pitch.
        edge_count=sum(math.hypot(p[k]-p[k-2],p[k+1]-p[k-1])>=.3 for k in range(0,len(p),2))
        surface_counts.append(1+(edge_count if kind=='pitch' else 0))
        sports.append(sport if kind=='pitch' else kind)
    tree=sh.STRtree([g.centroid for g in courts])
    sites=[]
    with open(root/'scripts/landmarks.psv',encoding='utf8') as f:
        for row in csv.DictReader(f,delimiter='|'):
            code,k,name=row.values()
            x,z,area,info,p=arch.get(k,[0,0,0,{},[]])
            if not p and not x:assert code in anchors
            x,z=anchors.get(code,(x,z))
            site=dict(id=code,x=x,z=z,label=name)
            alias=[info.get(i) for i in ('short_name','alt_name','old_name','operator')]
            if code=='S18':alias.append('General Lamadrid')
            aliases=list(dict.fromkeys(n for n in alias if n and n!=name and len(n)<90))
            if aliases:site['alias']=' · '.join(aliases)
            if p:
                g=shape(p,4)
                site['box']=rect(g)
                site['ring']=p
                if code.startswith('S'):
                    idx=sorted(tree.query(g.buffer(1),predicate='covers'),key=lambda i:-courts[i].area)
                    site['courts']=[[sports[i],*rect(courts[i])] for i in idx]
                    site['oldSurfaces']=sum(surface_counts[i] for i in (idx[:1] if code<='S20' else idx))
                    if code<='S20':
                        field=site['courts'][0]
                        assert (field[5]>94 and field[4]>62) if code<='S18' else field[5]>30
                        site.update(x=round(field[1]),z=round(field[2]))
            for tag,key in [('height','height'),('building:levels','levels')]:
                if val:=re.match(r'[0-9.]+',info.get(tag,'')):site[key]=float(val[0])
            sites.append(site)
    assert set(s['id'] for s in sites)=={f'{c}{i:02}' for c in 'ABSL' for i in range(1,51)}
    text=',\n'.join(json.dumps(s,ensure_ascii=False,separators=(',',':')) for s in sites)
    (root/'src/catalog.json').write_text('[\n'+text+'\n]\n',encoding='utf8')
    print(len(sites),'destinations,',sum(len(s.get('courts',[])) for s in sites),'sports surfaces')
if __name__=='__main__':build()
