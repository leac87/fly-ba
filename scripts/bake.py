"""Compile city-wide level-of-detail, navigation and addressable 384 m sectors."""
from geo import *
from aerial import pixel,tilecache
import pickle, collections, zlib, numpy as np, math
from PIL import Image
from functools import lru_cache
import shapefile

fixes={'Agronomia':'Agronomía','Nuñez':'Núñez','Constitucion':'Constitución','San Nicolas':'San Nicolás','San Cristobal':'San Cristóbal','Villa Pueyrredon':'Villa Pueyrredón','Velez Sarsfield':'Vélez Sarsfield','Villa Ortuzar':'Villa Ortúzar','Villa Del Parque':'Villa del Parque','Villa Gral. Mitre':'Villa General Mitre','Paternal':'La Paternal'}
def coords(points,scale=2):return [round(v*scale) for p in points for v in p]
def geom(file,expand,tolerance):
    r=shapefile.Reader(str(cache/(file+'.zip')),encodingErrors='replace')
    for f in r.iterShapeRecords():
        if not f.shape.points:continue
        p=local(f.shape.__geo_interface__)
        if expand:p=p.buffer(expand,join_style='mitre')
        for g in sh.get_parts(p.simplify(tolerance)):
            if g.geom_type=='Polygon' and g.area>8:yield g,f.record.as_dict()
def base():
    r=json.load(gzip.open(cache/'directory.bin'))
    r.update(json.load(gzip.open(cache/'osm.bin')) | {'places':r['places']})
    r['districts']=[]
    for k,p in districts():
        pt=p.centroid if p.contains(p.centroid) else p.representative_point()
        line=max(sh.get_parts(p),key=lambda g:g.area).simplify(1.8).exterior
        r['districts'].append([fixes.get(k,k),round(pt.x),round(pt.y),*coords(line.coords[:-1])])
    r['blocks']=[coords(g.exterior.coords[:-1]) for g,_ in geom('blocks',2.52,.65)]
    r['parks']=[]
    parks={}
    for g,rec in geom('parks',0,.66):
        n=rec['nombre'] or ''
        r['parks'].append(coords(g.exterior.coords[:-1]))
        if n and g.area>600 and rec['clasificac'] not in ('CANTERO CENTRAL','BARRIO/COMPLEJO') and g.area>parks.get(n,(0,))[0]:
            parks[n]=(g.area,g.centroid)
    r['places'].extend([[round(p.x),round(p.y),'park',n,'',4] for n,(_,p) in parks.items()])
    r['tiles']=[]
    return r

@lru_cache(maxsize=205)
def read(i,j,ext):
    p=cache/'survey'/f'{i}_{j}.{ext}'
    return pickle.loads(p.read_bytes()) if p.exists() else []
def bring(tile):
    return [int(n) for n in tile.stem.split('_')]
def colors():
    # Use median RGB samples as roof colour hints only. Map lettering and shadows
    # are rejected by brightness and chroma, never printed onto the scenery.
    paths=[(int(v.stem[:5]),int(v.stem[6:]),v) for v in tilecache.glob('*.png')]
    if not paths:return lambda x,z:0
    ox=min(i for i,j,p in paths);oz=min(j for i,j,p in paths)
    nx=max(i for i,j,p in paths)-ox+1;nz=max(j for i,j,p in paths)-oz+1
    lut=np.zeros((nz*64,nx*64),dtype=np.uint8)
    for i,j,p in paths:
        samples=np.asarray(Image.open(p).convert('RGB'))[::-1].reshape(64,4,64,4,3)
        med=np.median(samples,axis=(1,3))
        red,green,blue=med.transpose(2,0,1)
        level=med.mean(axis=2)
        lut[(j-oz)*64:(j-oz+1)*64,(i-ox)*64:(i-ox+1)*64]=np.select(
            [level<48,(red>green*1.22)&(red>blue*1.26),(blue>red*1.18)&(blue>green*1.05),green>red*1.15,level>195,level<98,red>blue*1.10,level>148],
            [0,1,2,3,4,5,6,7],default=8)
    px,pz=pixel(*origin);x1,z1=pixel(*wgs(1000,0));x2,z2=pixel(*wgs(0,1000))
    a,b,c,d=[v*.064 for v in (x1-px,x2-px,z1-pz,z2-pz)]
    ux,uz=(px-ox)*64,(pz-oz)*64
    def sample(x,z):
        ix=int(ux+x*a+z*b);iz=int(uz+x*c+z*d)
        return int(lut[iz,ix]) if 0<=ix<nx*64 and 0<=iz<nz*64 else 0
    return sample

def seat(fronts,structures,site):
    # Project onto the outward face, measuring depth in the street's local frame.
    out=[]
    for ax,az,a,width,kind,num,index,road,corner,smp in fronts:
        if width<8:continue
        nx,nz=math.sin(a*.001),math.cos(a*.001)
        best=None
        for h,pts in structures.get(smp,()):
            if h<9:continue
            for k in range(0,len(pts),2):
                x,z,u,v=pts[k-2],pts[k-1],pts[k],pts[k+1]
                length=math.hypot(u-x,v-z)
                if length<6:continue
                dx,dz=(u-x)/length,(v-z)/length
                aligned=nz*dx-nx*dz
                if aligned<.86:continue
                depth=(x-ax)*-dz+(z-az)*dx
                if depth< -40 or depth>14:continue
                t=(ax-x)*dx+(az-z)*dz
                if t< -6 or t>length+6:continue
                room=min(width,length)
                along=min(length-room/2,max(room/2,t))
                cost=abs(depth)+abs(t-along)*.9+45*(1-aligned)-room*.11
                if not best or cost<best[0]:
                    best=(cost,round(x+along*dx),round(z+along*dz),round(math.atan2(-dz,dx)*1000),round(room),h)
        if best:
            _,ax,az,a,width,h=best
        else:h=0
        if h==0 and index<0 and (kind==1 or width>132):continue
        if index>=0:site[index][6:10]=[ax,az,a,min(width,72)]
        out.append([ax,az,a,width,kind,num,index,road,min(h,255),int(corner),smp])
    return out

def main():
    r=base();sample=colors()
    skyline=[]
    # Large campuses can be inside a park or set well back from a public street.
    # Store the closest street direction so a small gate plaque faces the approach.
    campus=collections.defaultdict(list)
    for index,site in enumerate(r['places']):
        if site[5]!=1 or len(site)>6:continue
        x,z=site[:2]
        nearest=(float('inf'),0,0,0)
        for idx,_,_,_,_,_,*pts in r['roads']:
            for k in range(2,len(pts),2):
                a,b,u,v=[q*.5 for q in pts[k-2:k+2]]
                dx=u-a;dz=v-b
                t=min(1,max(0,((x-a)*dx+(z-b)*dz)/max(.01,dx**2+dz**2)))
                dx=a+t*dx-x;dz=b+t*dz-z
                nearest=min(nearest,(math.hypot(dx,dz),dx,dz,idx))
        d,dx,dz,idx=nearest
        if d>0:
            ang=round(math.atan2(dx,dz)*1000)
            offset=max(0,min(d-6,26))
            ax,az=round(4*(x+dx*offset/d)),round(4*(z+dz*offset/d))
            site.extend([ax,az,ang,18])
            campus[key(x,z)].append([ax,az,ang,18,4,0,index,idx,0,0,''])
    stats=collections.Counter()
    pitches=[]
    for k,sport,name,*p in r['areas']:
        if k=='pitch' and sport in ('soccer','football') and len(p)>=6:
            poly=sh.Polygon(list(zip(p[::2],p[1::2])))
            if poly.area>10000:pitches.append(poly)
    r['grounds']=[]
    for k,sport,name,*p in r['areas']:
        if k!='stadium':continue
        poly=sh.Polygon(list(zip(p[::2],p[1::2])))
        near=[g for g in pitches if poly.contains(g.centroid)]
        if not near:continue
        pitch=max(near,key=lambda g:g.area)
        corners=pitch.minimum_rotated_rectangle.exterior.coords
        dx,dz=max([(bx-ax,bz-az) for (ax,az),(bx,bz) in zip(corners,corners[1:])],key=lambda t:math.hypot(*t))
        r['grounds'].append([name,round(pitch.centroid.x/2),round(pitch.centroid.y/2),round(math.atan2(dx,dz),4),round(poly.area/4)])
    directory=cache/'survey'
    tiles=sorted(set(tuple(bring(path)) for path in directory.iterdir() if path.suffix in ('.b2','.t','.front')).union(campus))
    for count,(i,j) in enumerate(tiles):
        buildings=[];far={};structures=collections.defaultdict(list)
        for smp,height,p in read(i,j,'b2'):
            structures[smp].append((height,p))
            x0,x1,z0,z1=min(p[::2]),max(p[::2]),min(p[1::2]),max(p[1::2])
            x,z=(x0+x1)/8,(z0+z1)/8
            if (abs(x)<61 and abs(z)<1160) or smp in ('98-005H-0000','2-062-0000','1-033-005B'):continue
            if 270<z<960 and (z-275)*.044+1392<x<(z-275)*.044+1552:continue
            seed=zlib.crc32(smp.encode())
            style=seed%16
            if style in [8,9,10] and height<156:style=seed%5
            if height>=240:style=8+seed%3
            if 1330<x<1415 and -340<z<970:style=12
            if 1565<x<1690 and -640<z<725:style=9
            roof=sample(x,z)
            if height<17 and max(x1-x0,z1-z0)>115:style=16
            buildings.append([height,style,roof,*p])
            if height<19 or (x1-x0)*(z1-z0)<320:continue
            cell=(int(x//20),int(z//20))
            if height>far.get(cell,(0,))[0]:
                far[cell]=(height,round(x),round(z),max(6,min(58,round((x1-x0)/4))),max(6,min(58,round((z1-z0)/4))),style,roof)
        # Adjacent parcels occasionally cross a sector edge.
        for u,v in ((i-1,j),(i+1,j),(i,j-1),(i,j+1)):
            for smp,h,p in read(u,v,'b2'):
                structures[smp].append((h,p))
        fronts=seat(read(i,j,'front'),structures,r['places'])
        fronts.extend(campus[i,j])
        trees=read(i,j,'t')
        if not buildings and not fronts and not trees:continue
        packed(output/f'{i}_{j}.bin',[buildings,fronts,trees])
        r['tiles'].append([i,j,len(buildings),len(fronts),len(trees)])
        stats.update({'buildings':len(buildings),'fronts':len(fronts),'trees':len(trees),'named':sum(f[6]>=0 for f in fronts),'on_wall':sum(f[6]>=0 and f[8]>0 for f in fronts)})
        if far:skyline.append([i,j,[entry for row in sorted(far.values(),reverse=True) for entry in row]])
        if count%200==0:print(count,stats,flush=True)
    packed(output/'sky.bin',skyline)
    # Shared navigation index references named sites by row number.
    packed(output/'index.bin',r)
    print(stats)
    print({k:len(v) for k,v in r.items()})
    print(r['grounds'])
    import fix_geometry
    fix_geometry.main()
    print('MB',sum(p.stat().st_size for p in output.glob('*.bin'))/1e6)
if __name__=='__main__':main()

