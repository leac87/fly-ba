import * as T from 'three'
import {indexShadowPositions} from './shadow-index.ts'
import {staticBatches} from './batch-visibility.ts'
import {mobileGraphics} from './flight-resolution.ts'
import type {Excavation} from './excavation'

export function random(seed:number){
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    return seed/4294967296
  }
}

export function paint(w:number,h:number, draw:(c:CanvasRenderingContext2D)=>void, nativePixels=false){
  const source=document.createElement('canvas')
  // Draw vector artwork directly into the smaller atlas. putImageData
  // bypasses transforms, so pixel patterns explicitly opt out.
  const scale=mobileGraphics&&!nativePixels&&w*h>=65536?.5:1
  source.width=Math.ceil(w*scale)
  source.height=Math.ceil(h*scale)
  const ctx=source.getContext('2d')!
  ctx.scale(source.width/w,source.height/h)
  draw(ctx)
  const map=new T.CanvasTexture(source)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=mobileGraphics?2:4
  return map
}

const cube=new T.BoxGeometry()
const canopy=mobileGraphics?new T.IcosahedronGeometry(1,0):new T.DodecahedronGeometry(1,0)
const ball=new T.IcosahedronGeometry(1,mobileGraphics?0:1)
const cylinder=new T.CylinderGeometry(1,1,1,mobileGraphics?8:12)
const cone=new T.CylinderGeometry(0.04,1,1,mobileGraphics?8:12)
for(const g of [cube,canopy,cylinder,cone])indexShadowPositions(g)
const flat=new T.PlaneGeometry(1,1)
export const stone=new T.MeshLambertMaterial()
export const bright=new T.MeshBasicMaterial()
// Architecture with a surveyed foundation has already been raised by its
// builder. Keep its instanced draws separate from terrain-following props.
const builtStone=new T.MeshLambertMaterial()
const builtBright=new T.MeshBasicMaterial()
const temp=new T.Object3D()
const colors=new Map<string,T.Color>()
function tint(color:T.ColorRepresentation){
  if(typeof color!=='string')return color instanceof T.Color?color:new T.Color(color)
  let value=colors.get(color)
  if(!value){
    value=new T.Color(color)
    colors.set(color,value)
  }
  return value
}
type Pack={ matrices:number[], colors:number[], casting:boolean }

// Draw thousands of repeated details with one call for each shape and material.
export class Batch {
  foundation?:number
  cuts?:Excavation
  private paving={points:[] as number[],faces:[] as number[],colors:[] as number[],uv:[] as number[],finish:[] as number[]}
  // Only hand-built low slabs above a shaft need individual vertices.
  // Preserve the vertical outer faces of raised curbs as well as the top.
  private perforate(x:number,y:number,z:number,w:number,h:number,d:number,ry:number,color:T.ColorRepresentation){
    if(!this.cuts||y<0||y>.56||this.foundation!==undefined||h>.65)return false
    const c=Math.cos(ry),s=Math.sin(ry)
    if(!this.cuts.overlaps(x,z,(Math.abs(c*w)+Math.abs(s*d))/2,(Math.abs(c*d)+Math.abs(s*w))/2))return false
    const p=this.paving,start=p.points.length/3,t=new T.Color(color)
    const add=(u:number,v:number,a:number)=>{
      p.points.push(x+u*c+v*s,a,z+v*c-u*s)
      p.colors.push(t.r,t.g,t.b);p.uv.push(0,0);p.finish.push(0)
    }
    const loop=[[-w/2,-d/2],[-w/2,d/2],[w/2,d/2],[w/2,-d/2]]
    for(const [u,v] of loop)add(u,v,y)
    p.faces.push(start,start+1,start+2,start,start+2,start+3)
    if(h>0)for(let j=0;j<4;j++){
      const [u,v]=loop[j],[a,b]=loop[(j+1)%4],i=p.points.length/3
      add(u,v,y);add(u,v,y-h);add(a,b,y-h);add(a,b,y)
      p.faces.push(i,i+1,i+2,i,i+2,i+3)
    }
    return true
  }
  private packs=new Map<T.BufferGeometry,Map<T.Material,Pack>>()
  add(shape:T.BufferGeometry, x:number,y:number,z:number, w:number,h:number,d:number, color:T.ColorRepresentation, ry=0,rx=0,rz=0, mat:T.Material=stone, casting=true) {
    if(this.foundation!==undefined&&(mat===stone||mat===bright||mat.userData.founded)){
      y+=this.foundation
      if(mat===stone||mat===bright)mat=mat===stone?builtStone:builtBright
    }
    if(!this.packs.has(shape)) this.packs.set(shape,new Map())
    const shapes=this.packs.get(shape)!
    if(!shapes.has(mat)) shapes.set(mat,{matrices:[],colors:[],casting})
    const pack=shapes.get(mat)!
    if(!rx&&!rz){
      const s=Math.sin(ry),c=Math.cos(ry)
      pack.matrices.push(c*w,0,-s*w,0,0,h,0,0,s*d,0,c*d,0,x,y,z,1)
    }else{
      temp.position.set(x,y,z)
      temp.rotation.set(rx,ry,rz,'YXZ')
      temp.scale.set(w,h,d)
      temp.updateMatrix()
      pack.matrices.push(...temp.matrix.elements)
    }
    const c=tint(color)
    pack.colors.push(c.r,c.g,c.b)
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,color:T.ColorRepresentation,ry=0,rx=0,rz=0){
    // Narrow curb beds, medians and long station edges need intermediate
    // vertices on hills. Leave tilted beams, verticals and roofs alone.
    if(rx===0&&rz===0&&y>=-1&&y<1.25&&h<=1.6&&Math.max(w,d)>21){
      this.slabs(x,z,w,d,ry,(u,v,a,b)=>this.box(u,y,v,a,h,b,color,ry))
      return
    }
    if(this.cuts&&!rx&&!rz&&this.perforate(x,y+h/2,z,w,h,d,ry,color))return
    this.add(cube,x,y,z,w,h,d,color,ry,rx,rz)
  }
  private slabs(x:number,z:number,w:number,d:number,angle:number,draw:(x:number,z:number,w:number,d:number)=>void){
    const c=Math.cos(angle),s=Math.sin(angle)
    const nx=Math.ceil(w/14),nz=Math.ceil(d/14)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=w*((i+.5)/nx-.5),v=d*((j+.5)/nz-.5)
      draw(x+c*u+s*v,z+c*v-s*u,w/nx,d/nz)
    }
  }
  ground(x:number,z:number,w:number,d:number,color:T.ColorRepresentation,level=0.04,ry=0){
    if(Math.max(w,d)>18){
      this.slabs(x,z,w,d,ry,(u,v,a,b)=>this.ground(u,v,a,b,color,level,ry))
      return
    }
    if(this.cuts&&this.perforate(x,level,z,w,0,d,ry,color))return
    this.add(flat,x,level,z,w,d,1,color,ry,-Math.PI/2,0,stone,false)
  }
  crown(x:number,y:number,z:number,w:number,h:number,d:number,color:T.ColorRepresentation,r=0){
    this.add(canopy,x,y,z,w,h,d,color,r)
  }
  oval(x:number,y:number,z:number,w:number,h:number,d:number,color:T.ColorRepresentation,r=0,mat?:T.Material,rx=0,rz=0){
    this.add(ball,x,y,z,w,h,d,color,r,rx,rz,mat,false)
  }
  column(x:number,y:number,z:number,r:number,h:number,color:T.ColorRepresentation,rx=0,rz=0) {
    this.add(cylinder,x,y,z,r,h,r,color,0,rx,rz)
  }
  spire(x:number,y:number,z:number,r:number,h:number,color:T.ColorRepresentation){
    this.add(cone,x,y,z,r,h,r,color)
  }
  mount(parent:T.Object3D,shadow=true,receive=true,cellSize=0,minInstances=9000){
    const p=this.paving
    if(p.faces.length&&this.cuts){
      this.cuts.apply(p,.56)
      if(p.faces.length){
        const g=new T.BufferGeometry()
        g.setAttribute('position',new T.Float32BufferAttribute(p.points,3))
        g.setAttribute('color',new T.Float32BufferAttribute(p.colors,3))
        g.setIndex(p.faces)
        g.computeVertexNormals()
        const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))
        mesh.userData.unique=true
        mesh.name='Pavement · Subte'
        mesh.receiveShadow=receive
        parent.add(mesh)
      }
      this.paving={points:[],faces:[],colors:[],uv:[],finish:[]}
    }
    this.packs.forEach((materials,geom)=>materials.forEach((pack,mat)=>{
      const {matrices,colors,casting}=pack
      if(cellSize&&colors.length>=3*minInstances){
        mountCells(parent,geom,mat,pack,cellSize,shadow&&casting,receive)
        return
      }
      const mesh=new T.InstancedMesh(geom,mat,colors.length/3)
      if(mat===builtStone||mat===builtBright||mat.userData.founded)mesh.userData.founded=true
      mesh.instanceMatrix.array.set(matrices)
      if(mesh.count>=128)staticBatches.add(mesh)
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3)
      mesh.castShadow=shadow&&casting
      mesh.receiveShadow=receive
      parent.add(mesh)
    }))
    this.packs.clear()
  }
}

// A city-wide batch has one huge bounding sphere. Partition the dense
// static ones so the camera and the sun can reject whole blocks. Keep
// rare shapes (e.g. the various balcony rails) in a single draw.
function mountCells(parent:T.Object3D,geom:T.BufferGeometry,mat:T.Material,pack:Pack,size:number,shadow:boolean,receive:boolean){
  const {matrices:m,colors:c}=pack
  const cells=new Map<number,number[]>()
  for(let i=0;i<c.length/3;i++){
    const k=Math.floor(m[i*16+12]/size)*65536+Math.floor(m[i*16+14]/size)
    const cell=cells.get(k)
    if(cell)cell.push(i)
    else cells.set(k,[i])
  }
  for(const cell of cells.values()){
    const mesh=new T.InstancedMesh(geom,mat,cell.length)
    if(mesh.count>=128)staticBatches.add(mesh)
    mesh.matrixAutoUpdate=false
    const a=mesh.instanceMatrix.array,rgb=new Float32Array(cell.length*3)
    for(let j=0;j<cell.length;j++){
      const i=cell[j]
      for(let k=0;k<16;k++)a[j*16+k]=m[i*16+k]
      for(let k=0;k<3;k++)rgb[j*3+k]=c[i*3+k]
    }
    mesh.instanceColor=new T.InstancedBufferAttribute(rgb,3)
    if(mat===builtStone||mat===builtBright||mat.userData.founded)mesh.userData.founded=true
    mesh.castShadow=shadow
    mesh.receiveShadow=receive
    parent.add(mesh)
  }
}

export function panel(parent:T.Object3D, tex:T.Texture,x:number,y:number,z:number,w:number,h:number,ry:number,rx=0,unlit=false){
  const material=unlit?new T.MeshBasicMaterial({map:tex,transparent:true}):new T.MeshLambertMaterial({map:tex,transparent:true})
  const mesh=new T.Mesh(flat,material)
  mesh.rotation.set(rx,ry,0,'YXZ')
  mesh.position.set(x,y,z)
  mesh.scale.set(w,h,1)
  mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
}

