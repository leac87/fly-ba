import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Batch} from './shapes'

// Two shared geometries per silhouette. The body takes an instance colour.
// Glass, tyres, lamps and metal carry their own vertex colours.
const trim=new T.MeshLambertMaterial({vertexColors:true})
const models=new Map<number,[T.BufferGeometry,T.BufferGeometry]>()
type Ring=[number,number,number,number] // elevation, half width, back, nose
function model(style:number):[T.BufferGeometry,T.BufferGeometry]{
  const van=style===2,hatch=style===1
  const body:T.BufferGeometry[]=[],accessories:T.BufferGeometry[]=[]
  const black='#23282d',grey='#50585c',silver='#adb9be',red='#c72e28',light='#fff0c8'
  const add=(g:T.BufferGeometry,color?:string)=>{
    g.deleteAttribute('uv')
    if(!color){body.push(g);return}
    const tint=new T.Color(color)
    const rgb=new T.BufferAttribute(new Float32Array(g.getAttribute('position').count*3),3)
    for(let i=0;i<rgb.count;i++)rgb.setXYZ(i,tint.r,tint.g,tint.b)
    g.setAttribute('color',rgb);accessories.push(g)
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color?:string){
    add(new T.BoxGeometry(w,h,d).translate(x,y,z),color)
  }
  function shell(rows:Ring[],color?:string){
    const positions:number[]=[],indices:number[]=[]
    for(const [y,w,b,f] of rows){
      const r=.13
      positions.push(-w+r,y,b,w-r,y,b,w,y,b+r,w,y,f-r,w-r,y,f,-w+r,y,f,-w,y,f-r,-w,y,b+r)
    }
    for(let k=0;k<rows.length-1;k++)for(let j=0;j<8;j++){
      const i=k*8+j,u=k*8+(j+1)%8
      indices.push(i,i+8,u,u,i+8,u+8)
    }
    const last=8*(rows.length-1)
    for(let j=1;j<7;j++)indices.push(0,j,j+1,last,last+j+1,last+j)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setIndex(indices);g.computeVertexNormals()
    add(g,color)
  }
  const back=van?-2.12:hatch?-1.89:-2.09,nose=hatch?1.94:2.1
  const belt=van?.984:.896,roof=van?1.77:hatch?1.44:1.396
  const tail=van?back+.032:hatch?back+.071:-1.59
  const aft=van?-1.97:hatch?-1.52:-.996
  const front=van?1.41:1.32,top=van?.823:hatch?.756:.62
  shell([[.219,.815,back+.096,nose-.13],[.375,.883,back,nose],[.729,.888,back,nose],[belt,.849,back+.09,nose-.2]])
  shell([[belt-.018,.842,tail,front],[roof,.727,aft,top]],'#334956')
  shell([[roof-.04,.753,aft-.019,top+.027],[roof+.031,.739,aft-.016,top],[roof+.081,.625,aft+.09,top-.13]])
  box(0,.237,0,1.53,.16,3.23,black)
  box(0,.641,nose+.007,.941,.216,.029,black)
  box(0,.516,nose+.033,1.103,.044,.038,silver)
  for(const side of [-1,1]){
    const z=side>0?nose:back
    box(0,.382,z,1.51,.09,.081,grey)
    box(0,.586,z+side*.035,.411,.118,.026,'#e2e4db')
    box(0,.634,z+side*.054,.411,.029,.012,'#405780')
    box(.592*side,.713,nose,.315,.123,.042,light)
    box(.604*side,.71,back,.296,.154,.034,red)
    box(.594*side,.69,back-.022,.204,.036,.017,light)
    box(.891*side,.43,0,.025,.069,1.85,grey)
    box(.926*side,belt+.086,front-.288,.194,.103,.143,black)
    box(.934*side,belt+.099,front-.25,.181,.091,.096)
    for(const p of [tail+.212,-.053,front-.382]){
      const rear=p<0
      const q=rear?p<-.2?aft+.115:p:top-.101
      const r=p<-.2?tail+.073:rear?p:front-.075
      const start=new T.Vector3(.844*side,belt,r),end=new T.Vector3(.735*side,roof,q)
      const g=new T.BoxGeometry(.062,start.distanceTo(end),van?.132:.089)
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),end.clone().sub(start).normalize()))
      const m=start.lerp(end,.5);g.translate(m.x,m.y,m.z)
      add(g,rear&&p>-.2?black:undefined)
    }
    if(van)box(.8*side,1.326,-1.27,.09,.79,1.34)
    for(const k of [-1,1]){
      box(.88*side,.76,k*.56-.382,.042,.045,.191,silver)
      const z=k*(hatch?1.206:1.34),x=.85*side
      const wheel=(radius:number,width:number,offset:number,color:string)=>{
        add(new T.CylinderGeometry(radius,radius,width,12).rotateZ(Math.PI/2).translate(x+offset*side,.311,z),color)
      }
      wheel(.312,.201,0,'#1f2226');wheel(.188,.04,.104,silver);wheel(.102,.044,.122,grey)
    }
  }
  return [mergeGeometries(body),mergeGeometries(accessories)]
}
export function parkedCar(b:Batch,x:number,z:number,a:number,color:string,style:number){
  let pair=models.get(style)
  if(!pair){pair=model(style);models.set(style,pair)}
  b.add(pair[0],x,.148,z,1,1,1,color,a)
  b.add(pair[1],x,.148,z,1,1,1,'#ffffff',a,0,0,trim)
}
