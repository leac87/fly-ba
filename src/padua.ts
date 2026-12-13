import {face} from './masonry.ts'
import type {StructureKit} from './towers.ts'
import {localPoint} from './devoto-culture.ts'

// The crossing of Av. Lincoln 3751, parcel 83-120-000. The local +Z axis
// runs from the apse, through the crossing, to the iron gate on Lincoln.
export const padua={x:-11463.992,z:-1020.716,a:-.198}
const limestone='#e2d3b9',light='#f5e9d2',shadow='#bcaa90',base='#9d8e7c',honey='#ceae7c',
  copper='#52857e',seam='#386462',brass='#b68c4f',oak='#634135',glass='#34414a',iron='#2f3734'
const pi=Math.PI

// Replace the single-storey footprint, two stubs of campanili and the
// spurious roof over the footpath. Retain all adjacent parish buildings.
export function paduaSection(p:number[]){
  const x=p[3],z=p[4]
  return p[0]===11&&(x===-45894&&z===-4113||x===-45883&&z===-3979)||
    p[0]===22&&(x===-45902&&z===-4049||x===-45845&&z===-4022)
}
export function sanAntonio(k:StructureKit,near:boolean){
  const {block:b,post,arch,opening}=face(k,padua.x,padua.z,padua.a)
  const at=(u:number,v:number)=>localPoint(padua,u,v)
  function solid(u:number,v:number,w:number,d:number,h:number){
    const {x,z}=at(u,v)
    k.solids.push({x,z,w,d,h,rotation:padua.a})
  }
  function cross(u:number,y:number,v:number,r:number){
    b(u,y,v,.11*r,1.7*r,.112*r,brass)
    b(u,y+.16*r,v,1.054*r,.113*r,.125*r,brass)
  }
  function dome(u:number,v:number,y:number,r:number,h:number,lobes:number){
    const center=at(u,v)
    k.oval(center.x,y,center.z,r,h,r,copper)
    // Follow the elliptical profile in short tangential runs. The
    // ribs meet a lantern instead of converging on a sharp point.
    const steps=r>4?8:4
    for(let j=0;j<lobes;j++){
      const a=pi*2*j/lobes
      for(let i=0;i<steps;i++){
        const t=1.412*(i+.5)/steps,half=1.412/steps/2
        const dr=r*Math.sin(t)*2*Math.sin(half),rise=h*Math.cos(t)*2*Math.sin(half)
        const radius=r*Math.cos(t)*Math.cos(half)
        b(u+radius*Math.sin(a),y+h*Math.sin(t)*Math.cos(half),v+radius*Math.cos(a),
          r>4?.159:.092,Math.hypot(dr,rise)+.063,r>4?.175:.11,seam,a,-Math.atan2(dr,rise))
      }
    }
  }
  if(!near){
    // Main crossing, transepts, choir, apse and the lower sacristy.
    b(0,7.8,-.79,11.05,15.6,30.58,limestone)
    b(0,7.48,0,30.37,14.96,10.89,limestone)
    b(0,4.48,-10.64,21.02,8.96,10.36,'#d9c6a7')
    b(0,9.12,-10.64,21.31,.33,10.69,base)
    post(0,6.82,-15.75,5.189,13.64,limestone)
    post(0,13.728,-15.75,5.479,.371,shadow)
    const apse=at(0,-15.75)
    k.oval(apse.x,13.79,apse.z,5.337,2.977,5.337,copper)
    solid(0,-3.196,11.07,35.53,16.34)
    solid(0,0,30.37,10.89,15.69)
    solid(0,-10.64,21.05,10.49,9.22)
    for(const e of [-1,1]){
      b(0+e*2.83,16.36,-.78,5.907,.351,31.04,'#8e8074',0,0,-e*.292)
      b(0,15.746,e*2.8,30.79,.317,5.928,'#8e8074',0,e*.297)
      for(const yy of [.68,10.86,14.45,15.03]){
        b(0,yy,e*5.45,30.88,.321,.627,yy===.68?base:light)
        b(e*5.54,yy,-.79,.536,.373,30.71,yy===.68?base:light)
        b(15.17*e,yy,0,.69,.324,11.44,light)
      }
      for(const j of [-1,0,1]){
        b(e*15.196,7.21,j*3.02,.25,5.003,1.604,glass)
        b(e*10.529+j*2.691,7.19,5.479,1.479,4.84,.208,glass)
      }
    }
    // Fenestrated drum and green copper cap with a lantern.
    post(0,19.883,0,7.733,8.386,limestone)
    for(const [y,r,t] of [[16.18,8.14,.51],[17.544,7.94,.239],[23.277,7.98,.386],[23.91,8.206,.457]])post(0,y,0,r,t,light)
    for(let j=0;j<16;j++){
      const t=j*pi/8
      b(7.6*Math.sin(t),20.524,7.6*Math.cos(t),1.24,3.828,.357,glass,t)
      post(7.718*Math.sin(t+pi/16),20.41,7.718*Math.cos(t+pi/16),.27,5.437,shadow)
    }
    dome(0,0,24.16,7.986,8.62,16)
    post(0,32.712,0,1.833,.626,shadow)
    post(0,34,0,1.249,2.673,glass)
    for(let j=0;j<8;j++)post(1.375*Math.sin(pi*j/4),34.138,1.375*Math.cos(pi*j/4),.177,2.357,light)
    post(0,35.42,0,1.696,.311,limestone)
    k.oval(padua.x,35.54,padua.z,1.49,1.593,1.49,copper)
    cross(0,38.224,0,1.484)
    solid(0,0,14.72,14.72,27.45)
    solid(0,0,10.01,10.01,31.66)
    solid(0,0,3.21,3.21,38.88)
  }
  // Tower centers remain over the two small blocks in the municipal tile.
  for(const e of [-1,1]){
    const x=7.622*e,v=12.368
    if(!near){
      b(x,8.951,v,4.065,17.902,3.886,limestone)
      for(const y of [1.14,7.893,13.241,16.472,17.879])b(x,y,v,4.481,.347,4.291,light)
      b(x,20.272,v,3.641,4.551,3.779,limestone)
      for(const l of [-1,1]){
        b(x,20.14,v+l*1.895,1.893,2.808,.105,glass)
        b(x+l*1.837,20.14,v,.136,2.808,1.883,glass)
        for(const q of [-1,1])post(x+1.714*l,20.3,v+1.701*q,.231,4.572,light)
      }
      b(x,22.645,v,4.262,.397,4.38,light)
      post(x,23.62,v,1.579,1.82,shadow)
      post(x,24.46,v,1.883,.358,light)
      dome(x,v,24.644,1.912,2.781,8)
      cross(x,28.16,v,.978)
      b(x,10.466,14.354,1.073,2.811,.14,glass)
      b(x,3.574,14.372,1.655,4.25,.131,oak)
      solid(x,v,4.075,3.891,22.86)
      solid(x,v,3.36,3.36,27.62)
    }else{
      for(let i=0;i<4;i++){
        const t=i*pi/2,pt=at(x+1.923*Math.sin(t),v+1.923*Math.cos(t))
        const f=face(k,pt.x,pt.z,padua.a+t)
        f.arch(0,20.918,.058,1.024,.197,light,10)
        for(let j=0;j<7;j++)f.block(0,18.948+j*.256,.08,1.7,.086,.161,'#755644',0,-.41)
      }
      opening(x,1.38,14.42,1.56,3.34,light,.757,true)
      opening(x,9.04,14.415,1.085,2.269,light,.544)
      for(const j of [-1,1])b(x+j*1.667,7.65,14.36,.39,13.54,.372,light)
    }
  }
  // Deep portico, timber doors, a four-column order and triangular gable.
  if(!near){
    b(0,4.9,14.593,3.63,8.22,.339,oak)
    for(let j=0;j<9;j++)b(0,.079+j*.155,17.122-j*.173,11.59,.159,5.41-j*.35,base)
    for(const u of [-4.515,-1.827,1.827,4.515]){
      post(u,7.11,17.26,.517,10.94,light)
      for(const y of [1.64,12.37])b(u,y,17.26,1.464,.584,1.431,limestone)
      for(const y of [2.016,12.041])post(u,y,17.26,.674,.31,shadow)
    }
    b(0,13.327,16.078,11.179,1.623,3.941,limestone)
    for(const y of [12.598,13.934,14.34])b(0,y,16.21,11.663,.272,4.496,light)
    for(let j=-12;j<=12;j++){
      const h=(13-Math.abs(j))*.228
      b(j*.436,14.376+h/2,16.207,.44,h,4.042,limestone)
    }
    for(const e of [-1,1])b(e*2.966,15.786,16.21,6.801,.403,4.693,light,0,0,-e*.486)
    cross(0,18.31,17.496,1.37)
    solid(0,16.124,11.28,3.96,16.43)
  }else{
    opening(0,1.37,14.752,3.49,6.13,light,1.608,true)
    arch(0,7.482,14.946,2.138,.287,shadow,17)
    for(let j=0;j<24;j++)b((j-11.5)*.456,14.146,18.296,.251,.314,.238,light)
    const coat=at(0,18.335)
    k.oval(coat.x,15.432,coat.z,1.003,.798,.264,shadow,padua.a)
    k.oval(coat.x,15.432,coat.z,.843,.656,.299,light,padua.a)
    cross(0,15.43,18.67,.608)
    for(const u of [-4.515,-1.827,1.827,4.515]){
      for(let j=0;j<10;j++)post(u+.511*Math.sin(j*pi*.2),7.096,17.26+.511*Math.cos(j*pi*.2),.029,9.687,'#dfceb0')
      for(const y of [2.197,11.81,11.955])post(u,y,17.26,.594,.109,light)
    }
    for(const e of [-1,1]){
      const pt=at(e*15.217,0),side=face(k,pt.x,pt.z,padua.a+e*pi/2)
      for(let j=-1;j<=1;j++){
        side.opening(j*3.02,4.73,.161,1.511,4.016,light,.752)
        opening(e*10.529+j*2.691,4.79,5.601,1.366,3.94,light,.653)
      }
      for(let i=0;i<4;i++)side.block((i-1.5)*3.026,7.993,.161,.348,13.716,.436,light)
      const returnPoint=at(e*10.536,-10.61)
      const wing=face(k,returnPoint.x,returnPoint.z,padua.a+e*pi/2)
      for(let j=-1;j<=1;j++)wing.opening(j*2.84,2.3,.062,1.38,3.53,light,.639)
      for(const y of [.94,7.76])wing.block(0,y,.081,10.24,.23,.347,light)
      const rear=at(e*7.64,-15.914)
      const chamber=face(k,rear.x,rear.z,padua.a+pi)
      for(const u of [-1.19,1.19])chamber.opening(u,2.34,.074,1.173,3.4,light,.568)
    }
  }
  // Keep a pedestrian opening on the axis of the stone steps.
  for(const e of [-1,1]){
    if(!near){
      b(e*16.035,.308,26.259,28.3,.616,.475,shadow)
      for(let i=0;i<=7;i++)b(e*(1.938+i*4.022),1.34,26.259,.479,2.68,.561,limestone)
      for(const y of [.651,2.27])b(e*16.035,y,26.23,28.3,.101,.089,iron)
      for(let j=0;j<3;j++){
        const {x,z}=at(e*(14.29+j*5.33),13+j*2.49)
        k.column(x,3.59,z,.211,7.184,'#675541')
        k.foliage(x,7.107+j*.211,z,3.16,3.787,3.354,j%2?'#647539':'#708849')
        for(const side of [-1,1]){
          k.foliage(x+side*1.574,6.88+j*.318,z+side*1.28,2.149,2.143,2.329,side===1?'#5d773a':'#7e934c')
          k.foliage(x+side*.869,8.63+j*.42,z-side*1.26,1.941,2.225,2.224,side===1?'#789344':'#8b9a4b')
        }
      }
    }else{
      for(let i=0;i<134;i++){
        const u=e*(1.931+i*.211)
        b(u,1.51,26.23,.029,1.85,.037,iron)
      }
      for(let j=0;j<=7;j++)b(e*(1.938+j*4.022),2.773,26.259,.596,.167,.667,light)
      for(let j=0;j<13;j++)b(e*(6.922+j*.908),.629,21.547,.77,.928,.668,j%2?'#67783b':'#51703b')
    }
  }
}
