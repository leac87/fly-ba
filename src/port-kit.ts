import {Batch} from './shapes.ts'
import type {Solid} from './flight'

type Point=[number,number,number]
export const ivory='#f5edd8',ink='#273337',steel='#424c51',rust='#924931',brass='#c98d3f'
export const both=[-1,1]
export function frame(b:Batch,solids:Solid[],x:number,z:number,a:number){
  const c=Math.cos(a),s=Math.sin(a)
  const X=(u:number,v:number)=>x+c*u+s*v,Z=(u:number,v:number)=>z-s*u+c*v
  function box(u:number,y:number,v:number,w:number,h:number,d:number,color:string){
    b.box(X(u,v),y,Z(u,v),w,h,d,color,a)
  }
  function pole(u:number,y:number,v:number,r:number,h:number,color:string){
    b.column(X(u,v),y,Z(u,v),r,h,color)
  }
  function beam([u,y,v]:Point,[p,t,q]:Point,w:number,color:string,h=w){
    const dx=p-u,dz=q-v,dy=t-y,m=(u+p)*.5,n=(v+q)*.5
    b.box(X(m,n),(y+t)*.5,Z(m,n),w,h,Math.hypot(dx,dy,dz)+.009,color,
      a+Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)))
  }
  function body(u:number,v:number,w:number,d:number,h:number,minY=0){
    solids.push({x:X(u,v),z:Z(u,v),w,d,h,minY,rotation:a})
  }
  return {X,Z,box,pole,beam,body}
}
