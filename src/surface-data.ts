import * as T from 'three'

// Plain arrays cross the worker boundary by ownership transfer. Textures,
// materials, WebGL objects and their disposal stay on the render thread.
export function surfaceData(position:number[],color:number[],uv:number[],indices:number[]){
  const g=new T.BufferGeometry()
  const p=new Float32Array(position),c=new Float32Array(color),t=new Float32Array(uv)
  const index=p.length/3<65536?new Uint16Array(indices):new Uint32Array(indices)
  g.setAttribute('position',new T.BufferAttribute(p,3))
  g.setIndex(new T.BufferAttribute(index,1))
  g.computeVertexNormals()
  g.computeBoundingSphere()
  const {center,radius}=g.boundingSphere!
  const unit=g.getAttribute('normal').array
  const normals=new Int8Array(unit.length)
  for(let i=0;i<unit.length;i++)normals[i]=Math.round(unit[i]*127)
  return {p,c,t,index,normals,x:center.x,y:center.y,z:center.z,radius}
}
export type SurfaceData=ReturnType<typeof surfaceData>

export function surfaceGeometry(data:SurfaceData){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(data.p,3))
  g.setAttribute('color',new T.BufferAttribute(data.c,3))
  g.setAttribute('uv',new T.BufferAttribute(data.t,2))
  g.setAttribute('normal',new T.BufferAttribute(data.normals,3,true))
  g.setIndex(new T.BufferAttribute(data.index,1))
  g.boundingSphere=new T.Sphere(new T.Vector3(data.x,data.y,data.z),data.radius)
  return g
}
