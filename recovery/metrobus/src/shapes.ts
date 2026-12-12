// Standalone inspection harness only. Mirror the game's instance transforms.
import * as T from 'three'
const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),round=new T.CylinderGeometry(1,1,1,10)
const leaf=new T.DodecahedronGeometry(),ball=new T.IcosahedronGeometry(1,1)
const material=new T.MeshLambertMaterial()
const tmp=new T.Object3D()
export class Batch{
  batches=new Map<T.BufferGeometry,{m:T.Material,poses:T.Matrix4[],colors:T.Color[]}>()
  add(shape:T.BufferGeometry,x:number,y:number,z:number,w:number,h:number,d:number,color:string,ry=0,rx=0,rz=0,mat:T.Material=material,casting=true){
    if(!this.batches.has(shape))this.batches.set(shape,{m:mat,poses:[],colors:[]})
    const p=this.batches.get(shape)!
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
    tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
    p.poses.push(tmp.matrix.clone());p.colors.push(new T.Color(color))
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,color:string,ry=0,rx=0,rz=0){
    this.add(cube,x,y,z,w,h,d,color,ry,rx,rz)
  }
  ground(x:number,z:number,w:number,d:number,color:string,level=.04,ry=0){
    this.add(plane,x,level,z,w,d,1,color,ry,-Math.PI/2)
  }
  column(x:number,y:number,z:number,r:number,h:number,color:string,rx=0,rz=0){
    this.add(round,x,y,z,r,h,r,color,0,rx,rz)
  }
  crown(x:number,y:number,z:number,w:number,h:number,d:number,color:string,r=0){
    this.add(leaf,x,y,z,w,h,d,color,r)
  }
  oval(x:number,y:number,z:number,w:number,h:number,d:number,color:string,r=0){
    this.add(ball,x,y,z,w,h,d,color,r)
  }
  mount(parent:T.Object3D){
    for(const [geom,p] of this.batches){
      const m=new T.InstancedMesh(geom,p.m,p.poses.length)
      p.poses.forEach((matrix,i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,p.colors[i])})
      m.castShadow=geom!==plane;m.receiveShadow=true;parent.add(m)
    }
    this.batches.clear()
  }
}
