import type {Batch} from './shapes'
import {busways,expressway} from './metrobus.ts'
import {busLegend} from './boulevard.ts'

type Mark={x:number;z:number;angle:number;length:number;width:number;lanes:number;twoWay:boolean}
const cells=new Map<string,Mark[]>()
for(const [,count,...points] of busways){
  const lanes=Math.abs(count)
  for(let i=2;i<points.length;i+=2){
    const x=points[i-2]/10,z=points[i-1]/10,dx=points[i]/10-x,dz=points[i+1]/10-z
    const length=Math.hypot(dx,dz),n=Math.ceil(length/14)
    if(length<.24)continue
    for(let k=0;k<n;k++){
      const u=x+dx*(k+.5)/n,v=z+dz*(k+.5)/n
      const key=Math.floor(u/384)+'_'+Math.floor(v/384)
      if(!cells.has(key))cells.set(key,[])
      cells.get(key)!.push({x:u,z:v,angle:Math.atan2(dx,dz),length:length/n,width:lanes*3.35,lanes,twoWay:count<0})
    }
  }
}
// Stream dedicated carriageways with road paint, independent of the shop
// and sign sheets. Sidewalks and the crossing stripes stand above this pass.
export function metroLanes(b:Batch,cell:string){
  const marks=cells.get(cell)
  if(!marks)return
  let since=0
  for(const {x,z,angle,length,width,lanes,twoWay} of marks){
    const c=Math.cos(angle),s=Math.sin(angle)
    function stripe(off:number,w:number,l:number,h:number,color:string){
      b.ground(x+c*off,z-s*off,w,l,color,h,angle)
    }
    stripe(0,width,length+.13,.196,'#7c7e7d')
    for(const side of [-1,1])stripe(side*(width/2-.11),.154,length+.083,.212,'#f3c142')
    if(lanes>1)stripe(0,.131,twoWay?length+.04:length*.52,.211,twoWay?'#f8cf58':'#ebe6d7')
    since+=length
    if(since>58&&length>=11){
      since=0
      for(let j=0;j<lanes;j++){
        const off=3.35*(j+.5-lanes/2),flip=twoWay&&j===0
        busLegend(b,x+c*off,z-s*off,angle+(flip?0:Math.PI),.216)
      }
    }
  }
}
// The 25 de Mayo corridor has a reversible running lane and no platforms.
// The archive stores height above local grade in centimetres.
export function expressLane(b:Batch){
  for(const p of expressway)for(let i=3;i<p.length;i+=3){
    const dx=(p[i]-p[i-3])/10,dz=(p[i+1]-p[i-2])/10,dy=(p[i+2]-p[i-1])/100
    const l=Math.hypot(dx,dz)
    if(l<.07)continue
    const a=Math.atan2(dx,dz),pitch=-Math.atan2(dy,l),x=(p[i]+p[i-3])/20,z=(p[i+1]+p[i-2])/20
    const y=(p[i-1]+p[i+2])/200
    const strip=(v:number,h:number,w:number,d:number,tone:string)=>
      b.box(x+v*dz/l,y+h,z-v*dx/l,w,d,Math.hypot(l,dy)+.115,tone,a,pitch)
    strip(0,-.268,4.04,.671,'#777c7c')
    for(const side of [-1,1]){
      strip(side*1.615,.091,.151,.042,'#f8c046')
      strip(side*1.945,.414,.21,.79,'#b3afa1')
      strip(side*1.945,.816,.234,.063,'#e9dfca')
    }
  }
}
