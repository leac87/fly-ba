import * as T from 'three'
import type {Relief} from './scans.ts'

export type DetailPage={
  id:string; cols:number; rows:number; offset:number; values:string; map:string
  direct:number; visible:number; measured:number
}
const factor=4
const width=192,height=120 // 16 × 10 metres on the regular 12-cell/m grid
const dx=factor*width,dy=factor*height
const stride=dx+1,vertices=stride*(dy+1)
const clamp=(q:number,n:number)=>Math.min(n,Math.max(0,q))
export const detailedSurveys=['cck','legislatura','casa','congreso','colon']

// The newer surveys need signed centimetres for deeply recessed façades.
export function surveyDepth(page:DetailPage,bytes:Uint8Array){
  if(bytes.length===page.rows*page.cols)return bytes
  if(bytes.length!==page.rows*page.cols*2)throw Error('Invalid survey depth '+page.id)
  const values=new Int16Array(page.rows*page.cols)
  const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  for(let i=0;i<values.length;i++)values[i]=data.getInt16(2*i,true)
  return values
}

// Refine only the region nearest the eye. The focus follows the camera's
// intersection with the vertical wall, so looking up also resolves the cornice.
export function focus(item:Relief,position:T.Vector3,direction:T.Vector3){
  const a=item.angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a)
  const x=position.x-item.x,z=position.z-item.z
  const u=x*c-z*s+item.w/2,v=x*s+z*c-(item.id==='casa'?0:2.48)
  const du=direction.x*c-direction.z*s,dv=direction.x*s+direction.z*c
  const d=Math.hypot(u-clamp(u,item.w),v,position.y-clamp(position.y,item.h))
  const t=dv<-.08?clamp(-v/dv,39):0
  const h=position.y+direction.y*t
  return {d,front:v> -1.4&&dv<.35,
    col:clamp(Math.round(((u+t*du)*12-width/2)/36)*36,item.cols-1-width),
    row:clamp(Math.round(((item.h-h)*12-height/2)/24)*24,item.rows-1-height)}
}

// The near patch and the rest of the wall use exactly the same UV space.
// Depth at the boundary is interpolated on the regular mesh edges, tapering
// to the high-frequency survey over the first 12.5 cm inside the patch.
export function detailWindow(item:Relief,base:T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>,page:DetailPage,depth:Uint8Array|Int16Array){
  if(item.id!==page.id||page.cols!==(item.cols-1)*factor+1||page.rows!==(item.rows-1)*factor+1||
     depth.length!==page.cols*page.rows||item.cols<=width||item.rows<=height)throw Error('Mismatched relief '+page.id)
  const coarse=base.geometry.index!
  const points=new Float32Array(vertices*3),uv=new Float32Array(vertices*2)
  const faces=new Uint32Array(dx*dy*6)
  for(let j=0,l=0;j<dy;j++)for(let i=0;i<dx;i++){
    const k=j*stride+i
    faces[l++]=k;faces[l++]=k+stride;faces[l++]=k+1
    faces[l++]=k+1;faces[l++]=k+stride;faces[l++]=k+stride+1
  }
  const geometry=new T.BufferGeometry()
  const pos=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage)
  const coords=new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',pos)
  geometry.setAttribute('uv',coords)
  geometry.setIndex(new T.BufferAttribute(faces,1))
  const mesh=new T.Mesh(geometry,base.material)
  mesh.name=item.id+'-detail'
  // The patch moves with the viewer and is empty when attached. Its
  // parent LOD and focus test control visibility, not the initial bounds.
  mesh.frustumCulled=false
  base.add(mesh)
  mesh.visible=false
  let row=-1,col=-1
  const keep=new Uint32Array(width*height*6)
  function mask(hide:boolean){
    if(col<0)return
    const start=(row*(item.cols-1)+col)*6,step=(item.cols-1)*6,n=width*6
    for(let j=0;j<height;j++){
      const begin=start+j*step
      if(hide){
        keep.set(coarse.array.subarray(begin,begin+n),j*n)
        coarse.array.fill(0,begin,begin+n)
      }else coarse.array.set(keep.subarray(j*n,(j+1)*n),begin)
    }
    // One contiguous upload avoids hundreds of tiny calls during a pan.
    coarse.addUpdateRange(start,(height-1)*step+n)
    coarse.needsUpdate=true
  }
  function move(left:number,top:number){
    if(left===col&&top===row)return
    if(left<0||top<0||left+width>=item.cols||top+height>=item.rows)throw Error('Bad survey window')
    mask(false)
    col=left;row=top
    mask(true)
    const cols=page.cols,rows=page.rows,low=item.depth
    for(let j=0;j<=dy;j++){
      const v=1-(row*factor+j)/(rows-1)
      const y=v*item.h,src=(row*factor+j)*cols+col*factor
      const margin=Math.min(j,dy-j)
      for(let i=0;i<=dx;i++){
        const k=j*stride+i,u=(col*factor+i)/(cols-1)
        const r=Math.min(margin,i,dx-i)
        let z=depth[src+i]+page.offset
        if(r<6){
          const xx=i/factor,yy=j/factor
          const xi=Math.min(width-1,Math.floor(xx)),yi=Math.min(height-1,Math.floor(yy))
          const a=xx-xi,b=yy-yi,t=(row+yi)*item.cols+col+xi
          const above=low[t]*(1-a)+low[t+1]*a,below=low[t+item.cols]*(1-a)+low[t+item.cols+1]*a
          z+=(above*(1-b)+below*b-z)*(1-r/6)
        }
        uv[k*2]=u;uv[k*2+1]=v
        points[k*3]=(u-.5)*item.w;points[k*3+1]=y;points[k*3+2]=z*.01
      }
    }
    pos.needsUpdate=coords.needsUpdate=true
    const deep=item.id==='colon'
    geometry.boundingSphere=new T.Sphere(new T.Vector3(((col+width*.5)/(item.cols-1)-.5)*item.w,(1-(row+height*.5)/(item.rows-1))*item.h,deep?-4.5:1.5),deep?12.2:10.5)
    mesh.visible=true
  }
  function dispose(){
    mask(false)
    mesh.removeFromParent()
    geometry.dispose()
  }
  return {move,mesh,dispose}
}
