import type {Batch} from './shapes'
import {laneCell,expressway} from './metrobus.ts'
import {busLegend} from './boulevard.ts'

// Stream dedicated carriageways with road paint, independent of the shop
// and sign sheets. Sidewalks and the crossing stripes stand above this pass.
export function metroLanes(b:Batch,cell:string){
  const marks=laneCell(cell)
  if(!marks)return
  let since=0
  for(const {x,z,angle,c,s,length,width,lanes,twoWay} of marks){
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
    // Reversible lane markers sit on the pitched deck. Keep the beacons
    // vertical and turn the red cross toward the opposing direction.
    if(i%57===0&&l>5){
      for(const side of [-1,1]){
        b.column(x+side*1.94*dz/l,y+3.22,z-side*1.94*dx/l,.087,5.65,'#65777d')
      }
      b.box(x,y+6.04,z,4.17,.184,.168,'#97a7a9',a)
      b.box(x,y+5.49,z,1.1,1.02,.255,'#232c31',a)
      for(const k of [-1,1]){
        b.box(x+.141*dx/l,y+5.49,z+.141*dz/l,.095,.908,.045,'#ff4937',a,0,k*.785)
        b.box(x-.143*dx/l+k*.123*dz/l,y+5.35,z-.143*dz/l-k*.123*dx/l,
          .084,.407,.045,'#53e799',a,0,-k*.76)
      }
      b.box(x-.143*dx/l,y+5.55,z-.143*dz/l,.092,.613,.045,'#53e799',a)
    }
    for(const side of [-1,1]){
      if(i%6===0)b.box(x+side*1.943*dz/l,y+.882,z-side*1.943*dx/l,.235,.104,.093,'#f9cc4b',a)
      strip(side*1.615,.091,.151,.042,'#f8c046')
      strip(side*1.945,.414,.21,.79,'#b3afa1')
      strip(side*1.945,.816,.234,.063,'#e9dfca')
    }
  }
}
