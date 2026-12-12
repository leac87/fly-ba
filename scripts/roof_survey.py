"""Sample the open GCBA aerial survey inside individual roof polygons.

Output is a byte per surveyed section, never imagery. Bits 0–4 select an
illustrated tint. Bits 5–6 are pitch estimates for simple low residential
roofs with a strong terracotta signal on both sides of the long axis.
"""
from collections import Counter
from functools import lru_cache
import base64
import sys
import numpy as np
from PIL import Image
from geo import cache, output, wgs, math, json, gzip, sh, packed, size
from aerial import pixel, tilecache
from py_straight_skeleton import compute_skeleton


def read(name):
    with gzip.open(output/(name+'.bin')) as f:
        return json.load(f)


@lru_cache(48)
def image(i,j):
    path=tilecache/f'{i}_{j}.png'
    if not path.exists():
        return np.zeros((256,256,3),np.uint8)
    with Image.open(path) as source:
        return np.asarray(source.convert('RGB'))[::-1]


def ground_grid(cx,cz):
    # Linearise the TMS grid locally, never across the entire city.
    def at(x,z):
        return np.array(pixel(*wgs(x,z)))*256
    c=at(cx,cz)
    return c,np.stack((at(cx+100,cz)-c,at(cx,cz+100)-c),axis=1)/100


def pixels(polys,cx,cz):
    # Scan pixel centres only once, irrespective of the size of a footprint.
    origin,axes=ground_grid(cx,cz)
    ns=np.array([len(p)//2 for p in polys])
    first=ns.cumsum()-ns
    coords=np.fromiter((v for p in polys for v in p),dtype=np.float64).reshape(-1,2)/4
    uv=(coords-[cx,cz])@axes.T+origin
    lo=np.ceil(np.minimum.reduceat(uv,first,axis=0)-.5).astype(int)
    hi=np.floor(np.maximum.reduceat(uv,first,axis=0)-.5).astype(int)
    span=hi-lo+1
    # Skip very large or degenerate bounds. Large complexes often have
    # internal courtyards or a separate custom roof.
    n=span.prod(axis=1)
    n[(n<5)|(n>12000)|(ns>70)]=0
    who=np.repeat(np.arange(len(ns)),n)
    if not len(who):
        return
    k=np.arange(len(who))-(n.cumsum()-n)[who]
    x=lo[who,0]+k%span[who,0]
    z=lo[who,1]+k//span[who,0]
    inside=np.zeros(len(who),dtype=bool)
    close=np.zeros(len(who),dtype=bool)
    # Even-odd rule works on concave polygons. Discard samples less than
    # about 75 cm from a party wall, which can include a neighbour's paint.
    active=np.arange(len(who))
    for edge in range(min(ns.max(),70)):
        active=active[ns[who[active]]>edge]
        if not len(active):break
        q=who[active]
        a=first[q]+edge
        b=first[q]+(edge+1)%ns[q]
        u,v=uv[a].T
        dx,dz=uv[b,0]-u,uv[b,1]-v
        rx,rz=x[active]+.5-u,z[active]+.5-v
        inside[active]^=((rz<0)!=(rz<dz)) & (rx<rz*dx/np.where(dz!=0,dz,1))
        t=np.clip((rx*dx+rz*dz)/np.maximum(.000001,dx*dx+dz*dz),0,1)
        close[active]|=(rx-t*dx)**2+(rz-t*dz)**2<.15
    take=inside & ~close
    if not np.any(take):return
    who,x,z=who[take],x[take],z[take]
    rgb=np.zeros((len(x),3),np.int16)
    for i in np.unique(x//256):
        mask=x//256==i
        for j in np.unique(z[mask]//256):
            sel=mask & (z//256==j)
            rgb[sel]=image(int(i),int(j))[z[sel]%256,x[sel]%256]
    world=(np.column_stack((x,z))+.5-origin)@np.linalg.inv(axes).T+[cx,cz]
    return who,rgb,world


def mapped():
    # Do not give a hip to a building with an explicitly different roof.
    blocked=[]
    with gzip.open(cache/'architecture.bin') as source:
        for x,z,area,tags,p in json.load(source).values():
            if len(p)<6:continue
            if tags.get('roof:shape') or tags.get('roof:material') or tags.get('leisure')=='pitch':
                poly=sh.Polygon(np.array(p).reshape(-1,2)/4)
                if poly.is_valid:blocked.append(poly)
    return sh.STRtree(blocked)


def footprint(path):
    if not 4<=len(path)//2<=22:return
    pts=list(zip(path[0::2],path[1::2]))
    sides=[]
    for i,(x,z) in enumerate(pts):
        a,b=pts[i-1]
        dx,dz=x-a,z-b
        ln=math.hypot(dx,dz)
        if ln<1.5:return
        sides.append((ln,dx/ln,dz/ln))
    _,dx,dz=max(sides)
    u=[(x*dx+z*dz)*.25 for x,z in pts]
    v=[(x*dz-z*dx)*.25 for x,z in pts]
    length,width=max(u)-min(u),max(v)-min(v)
    if min(width,length)<3.6 or max(width,length)>30 or min(width,length)>19:return
    if max(width,length)>3.75*min(width,length):return
    area=sum(u[i-1]*v[i]-v[i-1]*u[i] for i in range(len(pts)))/2
    if area<.48*width*length or area>290:return
    return dx,dz,(min(v)+max(v))/2,width


def ridges(path,pitch,stats):
    # The sector uses clockwise X/Z rings. Reflect Z for the mathematical
    # Y-up plane. Keep the original vertex numbers for the eaves.
    x0,z0=path[:2]
    p=[((x-x0)/4,(z0-z)/4) for x,z in zip(path[::2],path[1::2])]
    poly=sh.Polygon(p)
    if not poly.is_valid or not poly.exterior.is_ccw:return
    try:
        sk=compute_skeleton(exterior=p,holes=[])
        faces=[f[:-1] for f in sk.get_faces()]
    except (ValueError,RuntimeError,ArithmeticError,IndexError,AssertionError,KeyError):
        stats['degenerate']+=1
        return
    if len(faces)!=len(p):return
    height=max(v.time for v in sk.nodes)
    if height<1.35:return
    slope=min([0,.32,.42,.535][pitch],2.15/height)
    if slope<.235:return
    pts=p.copy()
    nodes=[]
    for v in sk.nodes[len(p):]:
        x,y,h=round(v.position.x*1000),round(v.position.y*1000),round(v.time*slope*1000)
        if h<=0:return
        pts.append((x*.001,y*.001))
        nodes.extend([x,-y,h])
    total=0
    links=Counter()
    for j,f in enumerate(faces):
        if len(f)<3 or f[:2]!=[j,(j+1)%len(p)]:return
        piece=sh.Polygon([pts[i] for i in f])
        if not piece.is_valid or not piece.exterior.is_ccw or piece.area<.007:return
        total+=piece.area
        for i,b in enumerate(f):
            a=f[i-1]
            if i!=1:links[min(a,b),max(a,b)]+=1
    # A matched pair for every internal edge prevents loose caps. All
    # facets must cover exactly the original ring after millimetre packing.
    if abs(total-poly.area)>.001 or any(n!=2 for n in links.values()):return
    return nodes,faces


def sample(cell,rows,walls,ignore,block,stats,examples):
    i,j=map(int,cell.split('_'))
    codes=np.zeros(len(rows),dtype=np.uint8)
    if not rows:return ['',{}]
    src=pixels([r[3:] for r in rows],(i+.5)*size,(j+.5)*size)
    if src is None:return [base64.b64encode(codes).decode(),{}]
    who,rgb,world=src
    r,g,b=rgb.T
    value=(r+g+b)/3
    # Pure labels, shadow, trees and painted pitches are poor roof cues.
    valid=(value>60)&(value<236)&(g<r*1.15)&(g<b*1.26)&(b<r*1.85)&(r<b*2.53)
    red=valid&(r>99)&(r>g*1.28)&(r>b*1.32)&(g>b*.88)
    count=lambda weights:np.bincount(who,weights=weights,minlength=len(rows))
    total=count(None)
    good=count(valid)
    warm=count(red)
    ok=(good>=4)&(good>=total*.56)
    denom=np.maximum(1,good)
    rr,gg,bb=[count(valid*channel)/denom for channel in (r,g,b)]
    level=(rr+gg+bb)/3
    # Palette groups are shared by the streamed mesh and the overview.
    groups=np.select([warm>=good*.50,bb>rr*1.12,rr>bb*1.135,rr>bb*1.04,bb>rr*1.036],
                     [1,6,11,16,21],default=26)
    shade=np.digitize(level,[98,126,151,185])
    codes[ok]=(groups+shade)[ok]
    profiles={}
    candidate=np.flatnonzero(ok & (warm>=total*.63) & (warm>=5))
    positions=np.cumsum([1+(len(row)+4)//8 for row in rows])
    if positions[-1]!=len(walls):raise ValueError('Wall count mismatch '+cell)
    first=np.searchsorted(who,candidate)
    for n,k in zip(candidate,first):
        row=rows[n]
        if n in ignore or not 11<=row[0]<=48:continue
        attr=walls[positions[n-1] if n else 0]
        kind,levels=attr>>5,attr&31
        if kind not in (1,2,7) or levels>3:continue
        fit=footprint(row[3:])
        if not fit:continue
        dx,dz,mid,width=fit
        section=slice(k,k+total[n])
        pts=world[section]
        cross=pts[:,0]*dz-pts[:,1]*dx-mid
        left=(cross<-.082*width)&red[section]
        right=(cross>.082*width)&red[section]
        if min(left.sum(),right.sum())<2:continue
        x,z=pts.mean(axis=0)
        if len(block.query(sh.Point(x,z),predicate='within')):continue
        # Different light levels across a warm roof provide a second
        # pitch cue. Do not infer the actual slope from shadow length.
        delta=abs(np.median(value[section][left])-np.median(value[section][right]))
        if delta<7 and warm[n]<total[n]*.84:continue
        pitch=3 if delta>=29 else 2 if delta>=14 else 1
        profile=ridges(row[3:],pitch,stats)
        if not profile:continue
        profiles[int(n)]=profile
        codes[n]|=pitch<<5
        stats['pitch '+str(pitch)]+=1
        examples.append((cell,int(n),round(x,2),round(z,2),int(row[0]),round(dx,3),round(dz,3),int(warm[n]),int(total[n]),round(float(delta),2)))
    for n in ignore:
        codes[n]=0
    stats['sampled']+=int(np.count_nonzero(codes))
    stats['measured red']+=int(np.count_nonzero(((codes&31)>0)&((codes&31)<=5)))
    stats['sections']+=len(rows)
    return [base64.b64encode(codes).decode(),profiles]


def main():
    walls=read('walls')
    omit=json.loads((cache/'distant-exclude.json').read_bytes())
    block=mapped()
    stats=Counter()
    out={}
    examples=[]
    for idx,cell in enumerate(sys.argv[1:] or walls):
        rows=read(cell)[0]
        out[cell]=sample(cell,rows,base64.b64decode(walls[cell]),set(omit.get(cell,[])),block,stats,examples)
        if idx%150==149:print(idx+1,stats,flush=True)
    print('Roof survey',len(out),'cells',stats,flush=True)
    if not sys.argv[1:]:
        if not examples or stats['sampled']==0:raise ValueError('Missing survey')
        (cache/'ridge-candidates.json').write_text(json.dumps(examples,separators=(',',':')))
        packed(output/'rooftops.bin',out)
    else:print(examples[:4])


if __name__=='__main__':
    main()
