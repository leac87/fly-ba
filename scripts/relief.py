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
  'colon':(90,-74.5,-299,29.9,102,45,-18,6),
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

if __name__=='__main__':
    for name in sys.argv[1:]:inspect(name)
