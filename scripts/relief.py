"""Bake a street-facing mesh from coloured XYZ returns. Local axes in metres."""
from scans import *
from scipy.ndimage import distance_transform_edt, median_filter, gaussian_filter, binary_closing, binary_opening, binary_fill_holes
import base64, io
from PIL import Image

# Facing, x, z, scanner datum, width, height, rear and front limits
views={
  'cabildo':(90,704.6,595.0,34.9,31.6,31,-9,1.5),
  'catedral':(0,742.35,496.1,33.86,46.2,23,-8,2),
  'casa':(-90,970.8,548.0,32.4,94,26,-11,3.2),
  'congreso':(90,-1008,621.25,38.04,104,30,-15,4.4),
  'colon':(90,-74.5,-300.55,29.9,59.5,45,-18,5),
  'cck':(-86.566,1068.15,41.83,23.62,112,46,-5,2.1),
  'legislatura':(44.9,638.96,677.56,35.14,100,38,-8,2.3),
  'dique':(-87.48,1358.9,493.3,21.04,94,16.3,-4,1.6),
}
def projectCloud(name):
    angle,cx,cz,floor,width,height,low,high=views[name]
    path=root/(name+'-points.npy')
    # Cache points in the same local frame after the first LAS read.
    if not path.exists():
        rows=[]
        for x,z,y,c in read(name):
            rows.append(np.column_stack((x,z,y,c)).astype('f'))
        a=np.concatenate(rows)
        np.save(path,a)
    a=np.load(path,mmap_mode='r')
    x,z,y=a[:,0]-cx,a[:,1]-cz,a[:,2]-floor
    sn,cs=math.sin(math.radians(angle)),math.cos(math.radians(angle))
    u=x*cs-z*sn;v=x*sn+z*cs
    take=(abs(u)<width/2)&(y>.11)&(y<height)&(v<high)&(v>low)
    return u[take],y[take],v[take],a[take,3:6]

def sample(name,scale):
    angle,cx,cz,floor,width,height,low,high=views[name]
    cols,rows=round(width*scale),round(height*scale)
    u,y,v,c=projectCloud(name)
    print(name,'returns in view',len(u),'bounds',np.round(np.percentile(v,[.1,5,50,95,99.9]),2))
    x=np.clip(((u+width/2)*scale).astype('i'),0,cols-1)
    z=np.clip(((height-y)*scale).astype('i'),0,rows-1)
    cells=z*cols+x
    depth=np.full(rows*cols,low,dtype='f')
    np.maximum.at(depth,cells,v)
    good=v>=depth[cells]-.09
    weights=np.bincount(cells[good],minlength=depth.size)
    rgb=np.stack([np.bincount(cells[good],weights=c[good,i],minlength=depth.size)/np.maximum(weights,1) for i in range(3)],axis=1)
    dist,ij=distance_transform_edt(weights.reshape((rows,cols))==0,return_indices=True)
    near=ij[0]*cols+ij[1]
    return rgb[near].astype('uint8'),depth[near],dist/scale

def inspect(name):
    rgb,depth,dist=sample(name,10)
    rgb[dist>.34]=[37,52,60]
    Image.fromarray(rgb).save(root/(name+'-face.png'))

# Tone curves for scans acquired in deep shadow, shade and full sun. These
# are material colours for the illustrated city, with measured local shading.
tones={
 'cck':([16,38,74,118,189],['24313a','4b595c','aca99b','e8e0c9','fff9f0']),
 'legislatura':([13,61,102,161,231],['332f30','6a6050','b59470','e3c9a6','fff2d5']),
 'dique':([12,23,34,47,81],['192834','414043','834839','bb7154','d7bc94']),
 'cabildo':([13,34,55,93,180],['1c252d','47525a','a89c89','e4dfca','fff9e8']),
 'catedral':([14,33,47,67,103],['151d28','494441','967f68','d0b799','fff1d3']),
 'casa':([50,85,115,152,212],['322932','75423b','ba6453','f3a383','ffd6b2']),
 'congreso':([23,57,90,122,180],['23333b','696254','b5a283','e0cbae','fff0da']),
 'colon':([17,36,50,66,98],['131d25','454548','a6937b','d9bd98','f7e4c6'])
}
def profile(name,x):
    t=abs(x)
    if name=='cck':return np.where(abs(x+4)<10.5,43.8,39.5)
    if name=='legislatura':return np.where(abs(x+16.8)<6.7,33.32,32.3)
    if name=='dique':return 15.45
    if name=='cabildo':
        return np.select([t<3.43,t<5.25],[29.93,15.15],11.66)
    if name=='casa':
        return np.interp(x,[-47,-43,-35,-29,-25,-17,-13,-4,0,7,9,11.5,13,16,24,25,35,37,41,44,47],
                         [14,16,16,16,21,21,16,16,21,21,22,23.7,22,21,21,18,18,20,22,20,16])
    if name=='catedral':return 22.33-t*.267
    if name=='congreso':return np.where(t>35.5,27.9,24.48)
    if name=='colon':return np.where(t<19.1,42.53-t*.49,np.where(t<23.1,25.64,23.54))
def encode(name,preview=False,close=False):
    angle,cx,cz,floor,width,height,low,high=views[name]
    scale=48 if close else (20 if name!='congreso' else 18)
    rgb,depth,dist=sample(name,scale)
    h,w=depth.shape
    x=((np.arange(w)+.5)/scale-width/2)[None,:]
    y=(height-(np.arange(h)+.5)/scale)[:,None]
    cap=profile(name,x)
    dense=dist<.28
    alpha=(y<cap)|((y<cap+1.16)&binary_opening(dense,iterations=1))
    if name=='congreso':alpha&=(abs(x)>14.46)&(y>4.91)
    if name=='catedral':alpha&=y>13.23
    if name=='cabildo':
        alpha&=(y<26.88)|((y<29.61)&(dist<.095))
        for u in [0,-7.48,7.48,-12.19,12.19]:
            for base in [0,5.54]:
                arch=np.maximum(y-base-3.11,0)**2+(x-u)**2
                alpha&=~((arch<1.42**2)&(y>=base))
    if name=='colon':alpha&=y>5.1
    if name=='legislatura':alpha&=x<12.23
    if name=='cck':alpha&=(x<53.8)
    light=rgb[:,:,0]*.27+rgb[:,:,1]*.59+rgb[:,:,2]*.14
    light=median_filter(light,3)
    light=gaussian_filter(light,.6)
    light=light+.42*(light-gaussian_filter(light,4))
    if close:
        # The historic survey has mottling and large shadows cast by trees.
        # Preserve changes at architectural scale while reducing per-return noise.
        medium=gaussian_filter(light,2.32)
        shade=gaussian_filter(medium,11)
        target={'legislatura':114,'casa':143,'congreso':95,'colon':56}.get(name,103)
        light=target+.62*(shade-target)+.69*(medium-shade)+.23*(light-medium)
    refs,pal=tones[name]
    if name=='catedral':
        # The lowest returns include the backs of people crossing the square.
        light=np.where((y<2.6)&(dist>.15),35,light)
    if name=='congreso':
        light=np.where((y<4.6)&(dist>.35),80,light)
    palette=np.array([list(bytes.fromhex(s)) for s in pal])
    pixels=np.stack([np.interp(light,refs,palette[:,i]) for i in range(3)],axis=2)
    rgba=np.concatenate((pixels,alpha[:,:,None]*255),axis=2).astype('uint8')
    tex=Image.fromarray(rgba)
    if close:
        # Desktop and phone GPUs can share a colour page under 4K.
        tex=tex.resize((round(width*36),round(height*36)),Image.Resampling.LANCZOS)
    if preview:tex.save(root/(name+('-detail.png' if close else '-tone.png')))
    payload=io.BytesIO()
    tex.save(payload,format='WEBP',quality=90,method=5)
    # Retain 3D reveals at windows, arches, cornices and columns. Restrict
    # excessive recesses from points measured through an open arcade.
    # Resample actual returns at about 8 cm. Keep most of the locally
    # measured edge while filtering isolated range noise on the glass.
    clean=median_filter(depth,size=3)
    smooth=gaussian_filter(clean,1.23)
    d=smooth+np.clip(gaussian_filter(clean,.71)-smooth,-.12,.12)
    if close:
        # The dense sample can pick up outliers left by passing cars or
        # window reflections. Limit high frequencies to a few centimetres.
        low_pass=gaussian_filter(d,2.8)
        d=low_pass+np.clip((d-low_pass)*.72,-.055,.055)
    if name=='cabildo':
        d=np.clip(d*.55+.24,-1.63,.94)
    if name=='casa':
        d=np.clip(d*.57,-1.91,1.3)
    if name=='catedral':
        d=np.clip(d,-4.46,1.41)
    if name=='congreso':
        d=np.clip(d*.42+3.6,1.1,4.7)
    if name=='colon':
        d=np.where(y>25.9,np.clip(d,-12,-5.3),np.clip(d*.47+1.7,1.61,2.77))
    if name=='cck':d=np.clip(2.34+d*.52,1.58,3.13)
    if name=='legislatura':d=np.clip(2.82+d*.46,1.97,3.52)
    if name=='dique':d=np.clip(.74+d*.38,.16,1.04)
    if close:
        # The high-frequency grid comes from the point returns at 48/m.
        # The extra east and south edges align with the coarser grid.
        # The Colón pediment recedes by over 12 m. Keep centimetre
        # precision across the full section, including negative offsets.
        offset={'cck':158,'legislatura':197}.get(name,0)
        grid=(np.rint(d*100)-offset).astype('uint8' if offset else '<i2')
        grid=np.pad(grid,((0,1),(0,1)),mode='edge')
        return dict(id=name,rows=h+1,cols=w+1,offset=offset,
          measured=int(np.count_nonzero(dist==0)),visible=int(np.count_nonzero(alpha)),
          direct=int(np.count_nonzero((dist==0)&alpha)),
          values=base64.b64encode(grid.tobytes()).decode(),
          map=base64.b64encode(payload.getvalue()).decode())
    rows,cols=round(height*12)+1,round(width*12)+1
    ix=np.round(np.linspace(0,w-1,cols)).astype('i')
    iy=np.round(np.linspace(0,h-1,rows)).astype('i')
    grid=np.round(100*d[iy][:,ix]).astype(int)
    return dict(id=name,x=cx,z=cz,angle=angle,w=width,h=height,cols=cols,rows=rows,
        depth=grid.ravel().tolist(),map=base64.b64encode(payload.getvalue()).decode())
def detail_pages():
    for name in ('cck','legislatura','casa','congreso','colon'):
        if sys.argv[1:2]==['--detail'] and sys.argv[2:] and name not in sys.argv[2:]:continue
        file=output/f'surface-{name}.bin'
        surface=encode(name,True,True)
        packed(file,surface)
        print(file,file.stat().st_size,{k:v for k,v in surface.items() if k not in ('values','map')})
if __name__=='__main__':
    if sys.argv[1:2]==['--detail']: 
        detail_pages()
    elif len(sys.argv)>1:
        for name in sys.argv[1:]:inspect(name)
    else:
        packed(output/'heritage.bin',[encode(k,True) for k in views])
        print('Heritage bytes',(output/'heritage.bin').stat().st_size)
        detail_pages()
