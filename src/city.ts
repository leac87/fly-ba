import * as T from 'three'
import {type Solid} from './flight'
import {corrientes} from './corrientes'
import {Batch} from './shapes'
import {landmarks} from './landmarks'
import {riverfront} from './port'
import {natatorio} from './aquatic-centre'
import {youthPark} from './olympic-park'
import {roofFaces} from './cutouts'
import type {Atlas} from './atlas'

export class Surfaces {
  vertices:number[]=[]
  colors:number[]=[]
  indices:number[]=[]
  polygon(p:T.Vector2[],y:number,color:string,holes:T.Vector2[][]=[]){
    const faces=roofFaces(p,holes)
    const start=this.vertices.length/3,c=new T.Color(color)
    for(const pt of p){
      this.vertices.push(pt.x,y,pt.y)
      this.colors.push(c.r,c.g,c.b)
    }
    for(const ring of holes)for(const pt of ring){
      this.vertices.push(pt.x,y,pt.y)
      this.colors.push(c.r,c.g,c.b)
    }
    for(const [a,b,d] of faces)this.indices.push(start+a,start+d,start+b)
  }
  mount(group:T.Group,material?:T.Material,uv?:number[]){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(this.indices)
    geo.computeVertexNormals()
    const m=new T.Mesh(geo,material??new T.MeshLambertMaterial({vertexColors:true}))
    m.receiveShadow=m.castShadow=true
    m.userData.unique=true
    group.add(m)
    return m
  }
}
export function landmarksAndScreens(group:T.Group,b:Batch,solids:Solid[],data:Atlas){
  const screens=corrientes(group,b,solids)
  landmarks(group,b,solids)
  natatorio(b,solids)
  youthPark(b,solids)
  const water=data.port?riverfront(group,b,solids,data.port):undefined
  return (time:number)=>{water?.(time);screens(time)}
}

