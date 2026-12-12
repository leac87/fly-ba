"""Disambiguate shops without posted numbers and resolve duplicate map points."""
import collections, re
from geo import output, packed, math, gzip, json
from directory import norm, streetname, near, grid

def compile_branches(data):
    # The same address can hold independent shops. Require both compatible
    # names and a close match on the exact street and number.
    addresses=collections.defaultdict(list)
    redirects={}
    for i,r in enumerate(data['places']):
        m=re.fullmatch(r'(.+?) +(\d{1,5})',r[4].strip())
        if not m:continue
        key=streetname(m[1]),int(m[2])
        if r[5]==2:addresses[key].append(i)
        if r[5]!=3:continue
        name=norm(r[3])
        for j in addresses[key]:
            s=data['places'][j]
            if math.hypot(s[0]-r[0],s[1]-r[1])>150:continue
            other=norm(s[3])
            if name==other or min(len(other),len(name))>=6 and (name in other or other in name):
                redirects[i]=j
                break
    data['redirects']=redirects
    intersections=collections.defaultdict(set)
    for road,t,*rest in data['roads']:
        if t>2:continue
        for x,z in zip(rest[4::2],rest[5::2]):intersections[x/2,z/2].add(road)
    groups=collections.defaultdict(list)
    for (x,z),ids in intersections.items():
        if len(ids)>1:groups[grid(x,z)].append((x,z,ids))
    ranges=collections.defaultdict(list)
    for road,t,low,high,_,_,*line in data['roads']:
        if t>2 or high<=0:continue
        ranges[road].append((low,high,line))
    def on_block(road,n,x,z):
        for low,high,line in ranges[road]:
            if not low<=n<=high:continue
            for a,b,u,v in zip(line[::2],line[1::2],line[2::2],line[3::2]):
                dx,dz=u-a,v-b
                t=min(1,max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz or 1)))
                if math.hypot(x-a-t*dx,z-b-t*dz)<90:return True
        return False
    hints={}
    signs={}
    road_names=list(map(streetname,data['names']))
    for i,j,*_ in data['tiles']:
        fronts=json.load(gzip.open(output/f'{i}_{j}.bin'))[1]
        for x4,z4,angle,w,kind,n,site,road,*_ in fronts:
            if site<0 or site in redirects:continue
            p=data['places'][site]
            if any(c.isdigit() for c in p[4]):
                # A directory number can be different from the parcel's
                # representative address. Do not print the parcel number on
                # a named shop if its own listing contradicts it.
                match=re.fullmatch(r'(.+?) +(\d{1,5})',p[4].strip())
                if not match or p[5]==1:continue
                stated=int(match[2])
                same=streetname(match[1])==road_names[road]
                close=not n or (abs(stated-n)<=55 and n%2==stated%2)
                posted=stated if same and close and 0<stated<25000 and (n==stated or on_block(road,stated,x4/2,z4/2)) else 0
                if n!=posted:signs[site]=posted
                continue
            x,z=x4/4,z4/4
            if n:
                hints[site]=[road,n,-1]
                continue
            options=[(math.hypot(x-u,z-v),r) for u,v,ids in near(groups,x,z,2) if road in ids for r in ids if r!=road]
            dist,cross=min(options,default=(999,-1))
            hints[site]=[road,0,cross if dist<=86 else -1]
    data['hints']=hints
    data['posted']=signs
    print('Posted number differs',sum(bool(n) for n in signs.values()),'withheld',sum(not n for n in signs.values()))
    print('Aliases',len(redirects),'Location hints',len(hints),'numbers',sum(bool(n) for road,n,r in hints.values()),'corners',sum(r>=0 for road,n,r in hints.values()))
if __name__=='__main__':
    path=output/'index.bin'
    data=json.load(gzip.open(path))
    compile_branches(data)
    packed(path,data)

