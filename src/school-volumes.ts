import * as T from 'three'
import {reference} from './education'
import {colegios} from './colegio-plan'
import {SIZE,type Atlas} from './atlas'

// The centre of the portico on Libertad is taller than either classroom
// wing. The survey height is the ridge, above a lower pair of eaves.
export function rocaHall(x:number,z:number,h:number){
  return Math.abs(x+181)<1&&Math.abs(z+235.25)<1&&h===21.5
}
export function pediment(group:T.Group){
  const pos:number[]=[],col:number[]=[]
  const point=(x:number,y:number,z:number,tint:T.Color)=>{
    pos.push(x,y,z);col.push(tint.r,tint.g,tint.b)
  }
  const front=-191.49,rear=-172,c=-235.375,l=c-10.228,r=c+10.228,base=17.165,ridge=21.5
  const stone=new T.Color('#c7baa2'),metal=new T.Color('#898781')
  for(const x of [front,rear]){
    point(x,base,l,stone);point(x,base,r,stone);point(x,ridge,c,stone)
  }
  for(const z of [l,r]){
    point(front,base,z,metal);point(rear,base,z,metal);point(front,ridge,c,metal)
    point(rear,ridge,c,metal);point(front,ridge,c,metal);point(rear,base,z,metal)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geometry.computeVertexNormals()
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.castShadow=mesh.receiveShadow=true
  mesh.userData.unique=true
  group.add(mesh)
}

// Avoid a second set of residential balconies and office pilasters through
// an authored school elevation. Test in the local frame of its specific wall.
export function dressedEdges(data:Atlas,sector:string){
  // Entrances and the centres of their building volumes can be in
  // different sectors. Index from the fitted coordinates in the atlas.
  const [i,j]=sector.split('_').map(Number)
  const facades:{x:number;z:number;s:number;c:number;shift:number;width:number;tolerance:number}[]=[]
  for(const key in data.schoolFacades){
    const id=Number(key),p=data.schoolFacades[id]
    if(!p[2]||!p[6]&&!reference.has(id))continue
    const [,,,,,,x4,z4,t]=data.places[id]
    const x=x4/4,z=z4/4
    if(Math.abs(x-(i+.5)*SIZE)>SIZE/2+140||Math.abs(z-(j+.5)*SIZE)>SIZE/2+140)continue
    const study=colegios.get(id)
    if(study?.style==='court')continue
    const width=study?.width??(id===6?38:id===134?96:id===613?13:Math.min(reference.has(id)?51:18,p[1]/4))
    const shift=id===134?-4.5:id===613?-2.17:0
    facades.push({x,z,s:Math.sin(t*.001),c:Math.cos(t*.001),shift,width,tolerance:id===134?1.92:1.15})
  }
  return (x:number,z:number,dx:number,dz:number,length:number)=>{
    for(const f of facades){
      const u=x-f.x,v=z-f.z
      if(Math.abs(u)>length/2+58||Math.abs(v)>length/2+58)continue
      if(dx*f.c-dz*f.s<length*.989||Math.abs(u*f.s+v*f.c)>f.tolerance)continue
      if(Math.abs(u*f.c-v*f.s-f.shift)<(f.width+length)/2-.52)return true
    }
    return false
  }
}
