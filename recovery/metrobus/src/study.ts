// Standalone station inspection rig. Keep real platform data and signs.
// A neutral road section is used to inspect busways outside 9 de Julio.
import * as T from 'three'
import {Batch} from './shapes'
import type {Sign} from './fronts'
import {expressway,type Platform} from './metrobus.ts'
import {platform} from './metrobus-scene.ts'
import {busLegend} from './boulevard.ts'
import {expressLane} from './metrobus-lanes.ts'

export function stationStudy(root:T.Group,source:Platform,letter:(s:Sign,root:T.Object3D)=>void){
  const b=new Batch(),signs:Sign[]=[]
  const p={...source,x:0,z:0,a:-Math.PI/2,bays:source.bays.map(([x,z,side,lines])=>{
    const u=(x/4-source.x)*Math.cos(source.a)-(z/4-source.z)*Math.sin(source.a)
    return [0,4*u,side,lines] as typeof source.bays[number]
  })}
  const t=p.width/2,half=p.length/2
  platform(b,p);platform(b,p,signs)
  for(const s of signs)letter(s,root)
  b.ground(0,0,440,510,'#a6b4ac',.021)
  b.ground(0,0,38,370,'#535e68',.122)
  b.ground(-t-3.44,0,6.94,360,'#858483',.189)
  for(let j=-9;j<=9;j++){
    const z=j*9.5
    b.ground(-t-3.44,z,.148,4.09,'#fff3ca',.212)
    b.ground(-t-.173,z,.18,9.51,'#ffca31',.219)
    for(const side of [-1,1]){
      b.ground(14.5*side,z,.163,4.79,'#f4eddb',.153)
      b.box(21.43*side,.13,z,5.39,.246,9.52,'#d9cfba')
      if(Math.abs(z)>half&&Math.abs(z)<half+12)continue
      b.column(side*20.17,2.8,z,.16,5.31,'#86674b')
      b.crown(side*20.17,6.376,z,3.42,4.33,3.76,j%4?'#709255':'#a38ac6',j*.415)
    }
    if(Math.abs(z)>half&&Math.abs(z)<half+12)continue
    b.box(-t-7.359,.225,z,.776,.401,9.51,'#d4cdbc')
    b.box(-t-7.359,.443,z,.654,.133,9.51,'#79874c')
    for(let k=-2;k<=2;k++)b.crown(-t-7.359,.559,z+k*1.91,.518,.645,1.343,'#57733b')
  }
  for(const sign of [-1,1]){
    for(let i=-13;i<=13;i++)b.ground(i*1.363,sign*(half+3.24),.72,3.88,'#fffeef',.227)
    b.ground(-t-3.44,sign*(half+3.24)-3.22,6.61,.416,'#fffeef',.224)
    busLegend(b,-t-1.861,sign*half-11,Math.PI,.22)
  }
  b.mount(root)
}
export function viaductStudy(root:T.Group){
  const b=new Batch()
  expressLane(b)
  const path=expressway[1]
  for(let i=3;i<path.length;i+=3){
    const x=(path[i]+path[i-3])/20,z=(path[i+1]+path[i-2])/20,y=(path[i-1]+path[i+2])/200
    const dx=(path[i]-path[i-3])/10,dz=(path[i+1]-path[i-2])/10,len=Math.hypot(dx,dz)
    const a=Math.atan2(dx,dz)
    if(len<1)continue
    for(const side of [-1,1]){
      const strip=(u:number,v:number,w:number,h:number,d:number,col:string)=>
        b.box(x+side*u*dz/len,y+v,z-side*u*dx/len,w,h,d,col,a)
      strip(9.3,-.632,14.72,1.252,len+.47,'#555d64')
      strip(16.52,.281,.293,.847,len+.25,'#d7d1bf')
      for(let j=1;j<4;j++)strip(2+j*3.61,.04,.19,.027,len*.5,'#fff5d9')
      if(i%12===0)strip(9.3,-y*.5,3.2,y,2.1,'#918b80')
      if(i%9===0){
        strip(16.5,4.47,.13,8.94,.153,'#343c41')
        strip(15.02,8.952,3.097,.124,.154,'#343c41')
        strip(13.51,8.943,1.35,.22,.37,'#ced7ce')
      }
    }
    if(i%18===0)busLegend(b,x,z,a,y+.126)
  }
  b.ground(-4380,3060,13000,6000,'#b8bea4',.012)
  b.mount(root)
}
