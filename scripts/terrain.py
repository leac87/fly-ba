"""Fit a smooth playable height field to GCBA's one metre contour layer."""
from geo import *
from io import BytesIO
import base64
import numpy as np
import pyproj
import shapefile
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, distance_transform_edt, map_coordinates
from scipy.interpolate import LinearNDInterpolator

# x goes east, z goes south. The outside rows cover the buffer beyond CABA.
x0,z0,step,nx,nz=-15872,-10240,16,1281,1425
# Median of the GCBA heights within 50 metres of the quay.
bank=5.
def contour_samples():
    with zipfile.ZipFile(cache/'curvas-de-nivel-zip.zip') as f:
        def get(ext):
            return f.read(next(n for n in f.namelist() if n.endswith('.'+ext)))
        lines=shapefile.Reader(shp=BytesIO(get('shp')),dbf=BytesIO(get('dbf')),shx=BytesIO(get('shx')))
        crs=pyproj.CRS.from_wkt(get('prj').decode())
        transform=pyproj.Transformer.from_crs(crs,4326,always_xy=True)
        samples=[];measured=[];skipped=0
        for row in lines.iterShapeRecords():
            h=row.record['COTA'];p=row.shape.points
            # Unlabelled zero-level fragments appear alongside the artificial
            # lakes. Do not cut narrow zero-height trenches along those lines.
            if h<=0 or len(p)<2:
                skipped+=1
                continue
            measured.extend((x,y,h) for x,y in p)
            for a,b in zip(p,p[1:]):
                n=math.ceil(math.dist(a,b)/17)
                for j in range(1,n):
                    samples.append((a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,h))
        print(len(lines),'contours, ignored',skipped,flush=True)
        raw=np.asarray(measured+samples)
        lon,lat=transform.transform(raw[:,0],raw[:,1])
        x,z=project(lon,lat)
        return np.column_stack((x,z,raw[:,2])),len(measured)

def ring(p,unit):
    return [(x*unit,z*unit) for x,z in zip(p[::2],p[1::2])]

def smooth(x):
    t=np.clip(x,0.,1.)
    return t*t*(3.-2.*t)

def lookup(surface,x,z):
    return map_coordinates(surface,[(z-z0)/step,(x-x0)/step],order=1,mode='nearest')

def initial_field(points,X,Z):
    # Derive the triangulation from points along each contour. Round duplicate
    # vertices in the drawing before Qhull sees them.
    _,indices=np.unique(np.round(points[:,:2]*2),axis=0,return_index=True)
    p=points[indices]
    tree=cKDTree(p[:,:2])
    xy=np.column_stack((X.ravel(),Z.ravel()))
    dist,index=tree.query(xy,workers=3)
    nearest=p[index,2].reshape(X.shape)
    dist=dist.reshape(X.shape)
    field=LinearNDInterpolator(p[:,:2]*.001,p[:,2])(xy*.001).reshape(X.shape)
    field=np.where(np.isfinite(field),field,nearest)
    # Long triangles just outside the outer survey line should not impose
    # a ridge across a river or the suburb past General Paz.
    t=smooth((dist-138)/340)
    field=field*(1-t)+gaussian_filter(nearest,4)*t
    return gaussian_filter(field,1.9)

def model():
    f=output/'index.bin'
    atlas=json.load(gzip.open(f))
    pts,n=contour_samples()
    Z,X=np.mgrid[:nz,:nx]*step
    X+=x0;Z+=z0
    field=initial_field(pts,X,Z)
    print('interpolated',field.shape,field.min(),field.max(),flush=True)
    # Pin level surfaces for built landmarks, runways, pools and playing
    # fields. Sample just the neighbourhood of each feature.
    def window(x,z,r):
        return (slice(max(0,math.floor((z-z0-r)/step)),min(nz,math.ceil((z-z0+r)/step)+1)),
                slice(max(0,math.floor((x-x0-r)/step)),min(nx,math.ceil((x-x0+r)/step)+1)))
    def flat(x,z,a,w,d,pad,falloff,h=None):
        index=window(x,z,math.hypot(w,d)*.5+pad+falloff)
        u,v=X[index]-x,Z[index]-z
        c=math.cos(a);s=math.sin(a)
        border=np.hypot(np.maximum(0,np.abs(u*c-v*s)-w*.5),np.maximum(0,np.abs(u*s+v*c)-d*.5))
        if h is None:h=field[round((z-z0)/step),round((x-x0)/step)]
        field[index]+=(h-field[index])*smooth((pad+falloff-border)/falloff)
    water=[]
    for j,(kind,sport,_,*p) in enumerate(atlas['areas']):
        if kind not in ('water','swimming_pool','pitch') or j in atlas['port']['areas'] or len(p)<6:continue
        poly=sh.Polygon(ring(p,.5)).buffer(0)
        if poly.area<500:continue
        if kind=='pitch':
            if poly.area<1950:continue
            rect=poly.minimum_rotated_rectangle
            a,b,c=list(rect.exterior.coords)[:3]
            flat(rect.centroid.x,rect.centroid.y,math.atan2(b[0]-a[0],b[1]-a[1]),math.dist(b,c),math.dist(a,b),13,100)
        elif poly.area>860:water.append(poly)
    for item in json.load(open('src/catalog.json',encoding='utf8')):
        if not item.get('box'):continue
        x,z,a,w,d=item['box']
        stadium='S01'<=item['id']<='S20'
        if item['id'][0]=='L' and max(w,d)>143:continue
        if max(w,d)>310:continue
        flat(x,z,a,w,d,23 if stadium else 8,185 if stadium else 106)
    flat(0,0,0,17,32,17,84)
    # Rail station platforms are horizontal in the passenger model.
    platforms=[]
    for r in atlas['rail']:
        for decks in r['decks'].values():
            for deck in decks:
                p=deck['path'];a,b,u,v=p[0]*.1,p[1]*.1,p[-3]*.1,p[-2]*.1
                deck=((a+u)/2,(b+v)/2,math.atan2(u-a,v-b),9,math.hypot(a-u,b-v))
                platforms.append(deck)
                flat(*deck,27,130)
    for poly in water:
        x,z=poly.centroid.coords[0]
        p,q,u,v=poly.bounds
        index=window(x,z,max(u-p,v-q)+119)
        if not X[index].size:continue
        mask=sh.intersects_xy(poly.buffer(22),X[index],Z[index])
        if not mask.any():continue
        h=np.median(field[index][mask])
        distance=distance_transform_edt(~mask)*step
        field[index]+=(h-field[index])*smooth(1-distance/96)
    rings=[ring(p,.1) for p in atlas['port']['rings']]
    basin=sh.Polygon(rings[0],rings[1:])
    air=json.load(open('src/aep.json'))
    x,z=air['origin'];length=air['length'];a=air['angle']
    # Both the aerodrome and the estuary are level near the runway.
    runway=sh.LineString([(x,z),(x+length*math.cos(a),z-length*math.sin(a))])
    edge=sh.union_all([basin.buffer(31),runway.buffer(135)])
    sh.prepare(edge)
    fixed=sh.intersects_xy(edge,X,Z)
    distance=distance_transform_edt(~fixed)*step
    ramp=smooth((distance-18)/101)
    field=bank+(field-bank)*ramp
    # Regularise abrupt survey gaps and constructed terraces. At the edge
    # of the playable buffer continue the nearest known grade gently.
    outer=np.minimum.reduce([X-x0,Z-z0,x0+(nx-1)*step-X,z0+(nz-1)*step-Z])
    field=bank+(field-bank)*smooth((outer-90)/1120)
    field=gaussian_filter(field,1.21)
    for i in range(8):
        g=np.hypot(*np.gradient(field,step))
        field+=(gaussian_filter(field,2.04)-field)*smooth((g-.037)/.025)
    # Resolve neighbouring platforms to a common level. The two platforms
    # at Carranza are staggered on a hill, so blend their approaches.
    surface=field.copy()
    for x,z,a,w,d in platforms:
        same=[(u,v) for u,v,*_ in platforms if math.hypot(x-u,z-v)<195]
        target=np.mean([surface[round((v-z0)/step),round((u-x0)/step)] for u,v in same])
        flat(x,z,a,w,d,21,72,target)
    for i in range(7):
        g=np.hypot(*np.gradient(field,step))
        field+=(gaussian_filter(field,1.45)-field)*smooth((g-.038)/.024)
    field[fixed | (outer<25)]=bank
    # Store deltas in units of 1/64 m. Most adjacent heights differ by
    # only a few units, even on the steeper streets.
    q=np.rint(field*64).astype('<i2')
    delta=np.diff(q,axis=1,prepend=np.zeros((nz,1),dtype='<i2')).astype('<i2')
    blob=base64.b64encode(delta.tobytes()).decode()
    fn=output/'terrain.bin'
    packed(fn,[x0,z0,step,nx,nz,blob])
    field=q/64
    sample=pts[:n]
    error=np.abs(sample[:,2]-lookup(field,sample[:,0],sample[:,1]))
    print('absolute errors at vertices',np.percentile(error,[25,50,75,90,95,99,100]))
    print('grade',np.percentile(np.hypot(*np.gradient(field,step)),[70,90,95,99,100]))
    print('bytes',fn.stat().st_size,'range',field.min(),field.max())
    np.save(cache/'field.npy',field)
    np.save(cache/'contours.npy',sample)
if __name__=='__main__':model()

