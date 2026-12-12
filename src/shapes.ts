import * as T from 'three'

export function random(seed:number){
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    return seed/4294967296
  }
}

export function paint(w:number,h:number, draw:(c:CanvasRenderingContext2D)=>void){
  const source=document.createElement('canvas')
  source.width=w
  source.height=h
  draw(source.getContext('2d')!)
  const map=new T.CanvasTexture(source)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

const cube=new T.BoxGeometry()
const canopy=new T.DodecahedronGeometry(1,0)
const ball=new T.IcosahedronGeometry(1,1)
const cylinder=new T.CylinderGeometry(1,1,1,12)
const cone=new T.CylinderGeometry(0.04,1,1,12)
const flat=new T.PlaneGeometry(1,1)
export const stone=new T.MeshLambertMaterial()
export const bright=new T.MeshBasicMaterial()
// Architecture with a surveyed foundation has already been raised by its
// builder. Keep its instanced draws separate from terrain-following props.
const builtStone=new T.MeshLambertMaterial()
const builtBright=new T.MeshBasicMaterial()
const temp=new T.Object3D()
type Pack={ matrices:number[], colors:number[], casting:boolean }

// Draw thousands of repeated details with one call for each shape and material.
export class Batch {
  foundation?:number
  private packs=new Map<T.BufferGeometry,Map<T.Material,Pack>>()
  add(shape:T.BufferGeometry, x:number,y:number,z:number, w:number,h:number,d:number, color:T.ColorRepresentation, ry=0,rx=0,rz=0, mat:T.Material=stone, casting=true) {
    if(this.foundation!==undefined&&(mat===stone||mat===bright)){
      y+=this.foundation
      mat=mat===stone?builtStone:builtBright
    }
    if(!this.packs.has(shape)) this.packs.set(shape,new Map())
    const shapes=this.packs.get(shape)!
    if(!shapes.has(mat)) shapes.set(mat,{matrices:[],colors:[],casting})
    const pack=shapes.get(mat)!
    temp.position.set(x,y,z)
    temp.rotation.set(rx,ry,rz,'YXZ')
    temp.scale.set(w,h,d)
    temp.updateMatrix()
    pack.matrices.push(...temp.matrix.elements)
    const tint=new T.Color(color)
    pack.colors.push(tint.r,tint.g,tint.b)
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,color:T.ColorRepresentation,ry=0,rx=0,rz=0){
    // Narrow curb beds, medians and long station edges need intermediate
    // vertices on hills. Leave tilted beams, verticals and roofs alone.
    if(rx===0&&rz===0&&y>=-1&&y<1.25&&h<=1.6&&Math.max(w,d)>21){
      this.slabs(x,z,w,d,ry,(u,v,a,b)=>this.add(cube,u,y,v,a,h,b,color,ry))
      return
    }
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
      this.slabs(x,z,w,d,ry,(u,v,a,b)=>this.add(flat,u,level,v,a,b,1,color,ry,-Math.PI/2,0,stone,false))
      return
    }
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
  mount(parent:T.Object3D,shadow=true,receive=true){
    this.packs.forEach((materials,geom)=>materials.forEach(({matrices,colors,casting},mat)=>{
      const mesh=new T.InstancedMesh(geom,mat,colors.length/3)
      if(mat===builtStone||mat===builtBright)mesh.userData.founded=true
      mesh.instanceMatrix.array.set(matrices)
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3)
      mesh.castShadow=shadow&&casting
      mesh.receiveShadow=receive
      parent.add(mesh)
    }))
    this.packs.clear()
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

