"""Extract residential open spaces from GCBA parcels and surveyed volumes.

Only shared cadastral edges away from the public frontage are eligible
for low dividing walls. Colours and garden cover use the 2017 survey.
"""
import sys
import pickle
import base64
from collections import Counter,defaultdict
from functools import lru_cache
import numpy as np
from geo import cache, output, packed, math, json, gzip, key, size, survey, sh
from wall_study import canonical
from roof_survey import pixels,read

work=cache/'courts'
work.mkdir(exist_ok=True)


def register():
    # Use housing records with a known street face. Preserve every face of
    # a corner property to keep the approach clear on both streets.
    street=defaultdict(list)
    for src in sorted((cache/'survey').glob('*.f')):
        for smp,x,z,u,v,_,_,uses in pickle.loads(src.read_bytes()):
            if any(r[2]=='RESIDENCIAL' for r in uses):
                street[canonical(smp)].append((x,z,u,v))
    print('Housing records',len(street),flush=True)
    valid={(i,j) for i,j,*_ in read('index')['tiles']}
    lots=defaultdict(list)
    for (smp,),pts in survey('parcelas_catastrales',['smp']):
        code=canonical(smp)
        if code not in street or not 4<=len(pts)<=86:continue
        area=sum(x*v-z*u for (x,z),(u,v) in zip(pts,pts[1:]))*.5
        if area<61 or area>1860:continue
        xs,zs=zip(*pts)
        x,z=(min(xs)+max(xs))/2,(min(zs)+max(zs))/2
        if max(max(xs)-min(xs),max(zs)-min(zs))>86 or key(x,z) not in valid:continue
        lots[key(x,z)].append((code,pts,street[code]))
    print('Eligible parcels',sum(map(len,lots.values())),flush=True)
    if not lots:raise ValueError('Cannot match parcels to housing register')
    for i,j in valid:
        (work/f'{i}_{j}.pkl').write_bytes(pickle.dumps(lots[i,j],5))


@lru_cache(32)
def area(i,j):
    cell=f'{i}_{j}'
    src=work/(cell+'.pkl')
    if not src.exists():return [],[]
    lots=[]
    for code,pts,street in pickle.loads(src.read_bytes()):
        p=sh.Polygon(pts)
        if not p.is_valid:continue
        # The frontage zip uses a displaced datum. As in directory.py,
        # correct only its quarter-metre points, never cadastral polygons.
        roads=sh.MultiLineString([[((x-211)*.25,(z-207)*.25),((u-211)*.25,(v-207)*.25)] for x,z,u,v in street])
        if p.distance(roads)>.5:continue
        lots.append((code,p,roads))
    # Include custom building envelopes from the source survey so that
    # the computed open space cannot expand into their lots.
    rows=read(cell)[0]
    paths=[sh.Polygon(list(zip(r[3::2],r[4::2]))) for r in rows]
    parts=[]
    if paths:
        a=sh.transform(np.asarray(paths),lambda a:a*.25)
        parts=list(a[sh.is_valid(a)])
    return lots,parts


def garden_colors(paths,cx,cz):
    # Work on the void, not the bounding rectangle of a house.
    sample=pixels(paths,cx,cz)
    if sample is None:return {}
    who,rgb,world=sample
    r,g,b=rgb.T
    green=(g>r*.965)&(g>b*1.17+3)&(g<172)&(g>26)&(r>b)
    warm=(r>g*1.18)&(r>b*1.24)&(r>97)
    total=np.bincount(who,minlength=len(paths))
    leafy=np.bincount(who,weights=green,minlength=len(paths))
    earth=np.bincount(who,weights=warm,minlength=len(paths))
    result={}
    for n in np.flatnonzero((leafy>=3)&(leafy>=total*.25)):
        cloud=world[(who==n)&green]
        result[n]=(7 if leafy[n]>=total[n]*.57 else 6 if leafy[n]>=total[n]*.4 else 5,cloud)
    for n in np.flatnonzero((earth>=4)&(earth>=total*.66)):
        if n not in result:result[n]=(4,None)
    return result


def section(i,j,counts):
    near=[];built=[]
    for dx in (-1,0,1):
        for dz in (-1,0,1):
            sites,volumes=area(i+dx,j+dz)
            near.extend(sites)
            built.extend(volumes)
    lots,_=area(i,j)
    if not lots or not built:return ''
    covered=sh.STRtree(built)
    neighbors=sh.STRtree([p for _,p,_ in near])
    shared=[]
    paths=[]
    zones=[]
    for code,lot,street in lots:
        ids=covered.query(lot,predicate='intersects')
        if not len(ids) or len(ids)>58:continue
        nearby=covered.geometries[ids]
        # Leave the front garden and entrances alone. Require a real
        # building covering a substantial portion of this residential lot.
        if np.sum(sh.area(nearby))<lot.area*.13:continue
        built_union=sh.union_all(nearby)
        free=lot.difference(built_union)
        if free.area<17 or free.area>lot.area*.87:continue
        void=free.difference(street.buffer(3.75,quad_segs=2))
        back=[]
        for poly in sh.get_parts(void):
            if poly.area<16 or poly.area>590 or poly.geom_type!='Polygon' or poly.interiors:continue
            if poly.area<1.04*poly.length or poly.length>172:continue
            # Small inward reveal along the party wall. A 5 cm grid is
            # enough to retain angled corners without huge vertex lists.
            patch=poly.buffer(-.134,join_style='mitre').simplify(.135)
            if patch.geom_type!='Polygon' or patch.area<14 or patch.interiors:continue
            ring=[round(v*20) for xy in list(patch.exterior.coords)[:-1] for v in xy]
            if len(ring)<6 or len(ring)>90:continue
            g=sh.Polygon(np.array(ring).reshape(-1,2)*.05)
            if not g.is_valid or not poly.covers(g):continue
            back.append(poly)
            paths.append([v*.2 for v in ring])
            zones.append((ring,g))
        if not back:continue
        counts['lots']+=1
        # Only accept literal shared edges, oriented by stable cadastral
        # id for ownership. A street, lane, alley or isolated lot fails.
        for idx in neighbors.query(lot,predicate='touches'):
            other,p,approach=near[idx]
            if code>=other:continue
            line=lot.intersection(p)
            if line.length<2.95:continue
            for space in back:
                pieces=line.intersection(space)
                if pieces.length<2.95:continue
                for part in sh.get_parts(sh.line_merge(pieces)):
                    if part.length<2.95 or part.distance(approach)<3.74:continue
                    ls=list(part.simplify(.077).coords)
                    for (x,z),(u,v) in zip(ls,ls[1:]):
                        if math.hypot(u-x,v-z)<2.85:continue
                        shared.append([round(t*20) for t in (x,z,u,v)])
    if not paths:return ''
    colors=garden_colors(paths,(i+.5)*size,(j+.5)*size)
    output=[]
    def put(code,coords):
        output.append((code<<8)|(len(coords)//2))
        for t in range(0,len(coords),2):
            output.extend([coords[t]-i*size*20,coords[t+1]-j*size*20])
    for n,(ring,g) in enumerate(zones):
        tone,cloud=colors.get(n,(1+abs(ring[0]+ring[1])%3,None))
        put(tone,ring)
        counts['surfaces']+=1
        if tone>=5:counts['garden']+=1
        if cloud is not None:
            # Select vegetation samples with enough room to clear every
            # nearby facade. Avoid centroids over a notch in a narrow lot.
            dist=sh.distance(sh.points(cloud),g.boundary)
            ix=int(np.argmax(dist))
            if dist[ix]>=1.47 and g.contains(sh.Point(*cloud[ix])):
                put(8+int(dist[ix]>=2.19),[round(v*20) for v in cloud[ix]])
                counts['foliage']+=1
    for edge in shared:
        put(0,edge)
        counts['walls']+=1
    return base64.b64encode(np.asarray(output,dtype='<i2').tobytes()).decode()


def build(cells):
    counts=Counter()
    records={}
    for n,key in enumerate(cells or read('walls')):
        content=section(*map(int,key.split('_')),counts)
        if content:records[key]=content
        if n%100==99:print(n+1,counts,flush=True)
    print('Residential courtyards',len(records),counts,flush=True)
    if not cells:
        if len(records)<500:raise ValueError('Missing residential sectors')
        packed(output/'patios.bin',records)


if __name__=='__main__':
    if '--register' in sys.argv:register()
    else:build(sys.argv[1:])
