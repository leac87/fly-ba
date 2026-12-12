"""Find probable crowns missed by the tree census using the public 2017 TMS.

Only use textured, green, partly shaded patches. No labels, image pixels or
species claims are transferred. Keep measured and estimated rows separate.
"""
import collections, math, json, gzip
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
from PIL import Image
from geo import output, packed, sh, key, districts
from aerial import tilecache, pt

def candidates():
    # This imagery is about 1.97 m per pixel here. A candidate is a textured
    # 6–10 m patch with deep shade on part of its perimeter, unlike flat turf.
    samples=[]
    for file in sorted(tilecache.glob('*_*.png')):
        i,j=map(int,file.stem.split('_'))
        with Image.open(file) as im:
            colors=np.array(im.convert('RGB'),dtype='f')
        red,green,blue=colors.transpose((2,0,1))
        leafy=(green>red*.963)&(green>blue*1.15+3)&(green<129)&(green>23)&(red-blue>1)
        if leafy.sum()<11:continue
        def average(a,n):return ndimage.uniform_filter(a.astype('f'),n,mode='nearest')
        shade=average((green<48)&(red<50)&(blue<50),5)
        texture=average(green*green,5)-average(green,5)**2
        center=average(leafy,3)
        cover=average(leafy,5)
        score=center*.37+cover*.34+np.minimum(.3,shade)*.78+np.minimum(760,texture)*.000153
        ok=(cover>.197)&(center>.324)&(shade>.06)&(score>.509)&(texture>145)
        y,x=np.where(ok&(score==ndimage.maximum_filter(score,3)))
        if not len(x):continue
        X,Z=pt(i,j+1);u,v=pt(i+1,j+1);U,V=pt(i,j)
        x1=X+((u-X)*(x+.5)+(U-X)*(y+.5))/256
        z1=Z+((v-Z)*(x+.5)+(V-Z)*(y+.5))/256
        samples.append(np.column_stack([x1,z1,score[y,x],cover[y,x]]))
    return np.vstack(samples)

def outline(p,scale=2):
    return sh.Polygon([(u/scale,v/scale) for u,v in zip(p[::2],p[1::2])])
def line(p,scale=2):
    return sh.LineString([(u/scale,v/scale) for u,v in zip(p[::2],p[1::2])])
def data(name):
    return json.load(gzip.open(output/(name+'.bin')))
def index(items):
    return sh.STRtree([x for x in items if not x.is_empty])
def exclude(samples,tree,margin):
    if not len(tree) or not len(samples):return samples
    removed=tree.query(sh.points(samples[:,:2]),predicate='dwithin',distance=margin)[0]
    return np.delete(samples,np.unique(removed),axis=0)

def main():
    import sys
    estimates=candidates()
    print('Texture candidates',len(estimates),flush=True)
    atlas=data('index')
    tiles={(i,j):f'{i}_{j}' for i,j,*_ in atlas['tiles']}
    neighborhoods=districts()
    city=sh.union_all([p for _,p in neighborhoods])
    sh.prepare(city)
    estimates=estimates[sh.contains_xy(city,*estimates[:,:2].T)]
    census=[];built=collections.defaultdict(list)
    for (i,j),name in tiles.items():
        buildings,_,trees,*_=data(name)
        census.extend([u/2,v/2] for u,v,*_ in trees)
        for row in buildings:
            if row[0]<6:continue
            xs=row[3::2];zs=row[4::2]
            x0,z0=key(min(xs)/4-4,min(zs)/4-4);x1,z1=key(max(xs)/4+4,max(zs)/4+4)
            for a in range(x0,x1+1):
                for b in range(z0,z1+1):built[a,b].append(row)
    recorded=cKDTree(census)
    estimates=estimates[recorded.query(estimates[:,:2])[0]>8.4]
    print('Outside census',len(estimates),flush=True)
    # Focus on parks, sports campuses, wooded land, civic grounds and cemeteries.
    sites=json.load(open('src/catalog.json',encoding='utf8'))
    gardens=json.load(open('src/gardens.json',encoding='utf8'))
    zones=[outline(p) for p in atlas['parks'] if len(p)>=6]
    zones.extend(outline(p) for kind,_,_,*p in atlas['areas'] if kind=='wood' and len(p)>=6)
    zones.extend(outline(p['ring'],4) for p in sites if p.get('ring') and (p['id']>='S21' or p['id'] in gardens))
    zones=index(zones)
    within=zones.query(sh.points(estimates[:,:2]),predicate='within')[0]
    estimates=estimates[np.unique(within)]
    print('Green areas',len(estimates),flush=True)
    no=[]
    for kind,_,_,*p in atlas['areas']:
        if kind!='wood' and len(p)>=6:no.append(outline(p))
    for tag,*p in atlas['ways']:
        if len(p)>=4 and tag!='shore':no.append(line(p))
    for g in gardens.values():
        no.extend(line(p,4) for label,w,p in g.get('paths',[]) if len(p)>=4)
        no.extend(outline(p,4) for p in g.get('roses',[])+g.get('water',[]) if len(p)>=6)
        for u,v,a,w,d,edge in g.get('vaults',[]):
            c,s=math.cos(a),math.sin(a)
            no.append(sh.Polygon([(u+x*c+z*s,v-x*s+z*c) for x,z in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]]))
        for field in ('art','canopies','benches','play','fountains','tables'):
            for u,v,*_ in g.get(field,[]):no.append(sh.Point(u,v))
    for site in sites:
        for _,x,z,a,w,d in site.get('courts',[]):
            c,s=math.cos(a),math.sin(a)
            no.append(sh.Polygon([(x+u*c+v*s,z-u*s+v*c) for u,v in [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]]))
    for g in json.load(open('src/grounds.json',encoding='utf8')).values():
        for kind,p in g['paths']:
            if len(p)>=4:no.append(line(p,4).buffer(9 if kind!='turf' else 14))
    estimates=exclude(estimates,index(no),3.4)
    for g in range(3):
        roads=[line(p) for _,k,_,_,_,_,*p in atlas['roads'] if len(p)>=4 and (0 if k==0 else 1 if k==1 else 2)==g]
        estimates=exclude(estimates,index(roads),[4.27,6.82,13.95][g])
    for site in sites:
        if site['id']<'L16' or site['id']=='L34':
            estimates=estimates[np.hypot(estimates[:,0]-site['x'],estimates[:,1]-site['z'])>23]
    # Aerial dark spots beside buildings can be shadows. Remove building returns
    # and a perimeter buffer before clustering. Check only occupied cells.
    groups=collections.defaultdict(list)
    for x,z,q,c in estimates:
        k=key(x,z)
        if k not in tiles or abs(x)<88 and abs(z)<1200:continue
        groups[k].append((x,z,q,c))
    suitable=[]
    for k,pts in groups.items():
        if built[k]:
            rows=built[k]
            nearby=[]
            for row in rows:
                p=row[3:]
                if len(p)>=6:nearby.append(outline(p,4))
            pts=exclude(np.array(pts),index(nearby),3.73)
        suitable.extend(pts)
    print('Clear of obstacles',len(suitable),flush=True)
    result=collections.defaultdict(list)
    # Non-maximum suppression across image and world tile boundaries.
    chosen=collections.defaultdict(list)
    for x,z,q,c in sorted(suitable,key=lambda p:-p[2]):
        u,v=round(x*2),round(z*2)
        a,b=u//20,v//20
        if any((u-X)**2+(v-Z)**2<17**2 for i in range(a-1,a+2) for j in range(b-1,b+2) for X,Z in chosen.get((i,j),[])):continue
        if key(u*.5,v*.5) not in tiles:continue
        chosen[a,b].append((u,v))
        h=round(5.2+8.17*c+1.7*q+((u*821+v*281)%51)/17)
        result[key(u*.5,v*.5)].append([u,v,h,0])
    sample=np.array([p[:2] for rows in result.values() for p in rows])*.5
    print('Supplements',len(sample),len(result),'tiles')
    for s in sites:
        if s.get('ring') and s['id']>='L16' and s['id']<'S01':
            within=sh.contains_xy(outline(s['ring'],4),*sample.T).sum()
            if within:print(s['id'],int(within),end='  ')
    print()
    if '--apply' not in sys.argv:return
    for k,name in tiles.items():
        tile=data(name)
        if len(tile)<5 and not result.get(k):continue
        if len(tile)==3:tile.append([])
        if len(tile)>4:tile.pop(4)
        if result.get(k):tile.insert(4,sorted(result[k]))
        packed(output/(name+'.bin'),tile)

if __name__=='__main__':main()

