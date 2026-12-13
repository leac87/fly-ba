import * as T from 'three'
import {balconyPage} from './balcony-art.ts'

// Only one material per loaded neighbourhood. Rails, return panels and
// persianas have different UVs but share a draw and the building datum.
export class BalconyMesh{
  private vertices:number[]=[]
  private uv:number[]=[]
  private colors:number[]=[]
  private faces:number[]=[]
  private x=0
  private z=0
  private s=0
  private c=0
  private base=0
  get count(){return this.faces.length/6}
  start(x:number,z:number,a:number,base=0){
    this.x=x;this.z=z;this.s=Math.sin(a);this.c=Math.cos(a);this.base=base
  }
  panel(tile:number,u:number,v:number,r:number,d:number,y:number,h:number,tint=1){
    const i=this.vertices.length/3
    const x=this.x+this.c*u+this.s*v,z=this.z-this.s*u+this.c*v
    const a=this.x+this.c*r+this.s*d,b=this.z-this.s*r+this.c*d
    const lo=this.base+y,hi=lo+h
    this.vertices.push(x,lo,z,a,lo,b,a,hi,b,x,hi,z)
    const left=(tile&7)*.125+.0012,top=1-(tile>>3)*.125-.0012
    const right=left+.1226,lower=top-.1226
    this.uv.push(left,lower,right,lower,right,top,left,top)
    const n=Math.round(255*tint)
    this.colors.push(n,n,n,n,n,n,n,n,n,n,n,n)
    this.faces.push(i,i+1,i+2,i,i+2,i+3)
  }
  mount(group:T.Group){
    if(!this.faces.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('color',new T.Uint8BufferAttribute(this.colors,3,true))
    g.setIndex(this.faces)
    g.computeVertexNormals()
    const mesh=new T.Mesh(g,balconyPage())
    mesh.name='Balcones'
    mesh.receiveShadow=true
    mesh.userData.founded=mesh.userData.unique=true
    group.add(mesh)
    this.vertices=[];this.uv=[];this.colors=[];this.faces=[]
  }
}
