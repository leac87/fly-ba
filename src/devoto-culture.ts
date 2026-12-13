import type {Structure} from './structures'
import {face} from './masonry.ts'
import type {StructureKit} from './towers.ts'

// Coordinates use each surveyed street edge as the local X axis. Positive
// depth points into the sidewalk. Keep the roofline in the flight mesh.
export const mall={x:-12541.04,z:276.95,a:-.925}
export const teatro={x:-11552.75,z:-1011,a:-.193}
export const biblioteca={x:-11867.5,z:-1390,a:2.159}
export const aconcagua={x:-11517.5,z:-2097.75,a:-2.521}
const dark='#252729',brass='#be9352',china='#f3ebd9',stone='#d9cdbc',glass='#304957'
export function localPoint(p:typeof mall,u:number,v:number){
  const c=Math.cos(p.a),s=Math.sin(p.a)
  return {x:p.x+u*c+v*s,z:p.z-u*s+v*c,a:p.a}
}
function frame(k:StructureKit,p:typeof mall,u=0,v=0,yaw=0){
  const {x,z}=localPoint(p,u,v)
  return face(k,x,z,p.a+yaw)
}
// Only mask apartment balconies where there is a replacement wall.
export function devotoEdge(x:number,z:number,a:number){
  if(x> -11490||x< -12640)return false
  function along(p:typeof mall,left:number,right:number,back:number,turn=0){
    const s=Math.sin(p.a),c=Math.cos(p.a)
    const u=(x-p.x)*c-(z-p.z)*s,v=(z-p.z)*c+(x-p.x)*s
    return u>left&&u<right&&v>back&&v<1&&Math.cos(p.a+turn-a)>.91
  }
  if(x< -12410)return along(mall,-47,54,-1)||along(mall,-49,-41,-88,-1.606)||along(mall,52,58,-61,1.535)
  if(x< -11800)return Math.hypot(x-biblioteca.x,z-biblioteca.z)<11.7
  return along(teatro,-46,5.2,-1.1)||along(aconcagua,-4.4,4.4,-.65)
}
function shopping(k:StructureKit,near:boolean){
  const coal='#363438',red='#bb3033',oxide='#842126',panel='#bbb4a8'
  const {block:b}=frame(k,mall)
  // Quevedo. Different heights either side of the cinema/service core.
  const wings=[[-44.95,-22.6,18.5,coal],[-22.6,-9,14.75,coal],[-9,9,14.75,red],[9,52.8,14.75,panel]] as const
  for(const [l,r,h,tone] of wings){
    const mid=(l+r)/2,w=r-l
    if(!near){
      b(mid,h*.5,.25,w,h,.52,tone)
      b(mid,h+.04,.12,w,.24,1.12,dark)
      b(mid,2.17,.52,w,4.34,.22,glass)
      b(mid,.21,.63,w,.42,.19,dark)
      if(l===-9){
        b(0,9.73,.55,16.7,8.52,.57,red)
        for(const e of [-1,1])b(8.73*e,7.32,.6,.51,14.6,1.2,oxide)
      }
    }else{
      for(let y=5.3;y<h;y+=1.16)b(mid,y,.524,w,.039,.044,l===-9?oxide:l===9?'#8f897f':dark)
      const bays=Math.round(w/2.65)
      for(let i=0;i<=bays;i++){
        const u=l+i*w/bays
        b(u,2.35,.689,.104,4.62,.136,dark)
        if(l!==-9)b(u,(h+4.74)/2,.537,.036,h-4.74,.027,l===9?'#938c86':'#242123')
      }
      for(const y of [.66,3.1,4.13])b(mid,y,.684,w,.073,.147,dark)
    }
  }
  if(!near){
    b(0,4.4,1.83,19,.46,4.13,dark)
    b(0,4.33,3.919,19,.21,.11,'#dfd8cb')
    b(-34,12.64,.67,7.5,10.94,.44,red)
    b(-16,9.15,.64,12.3,4.66,.34,'#1b222a')
    // Long glazed dining gallery, alternating steel piers on the corner.
    b(30.7,8.15,.54,41.3,5.68,.23,glass)
    for(let i=0;i<13;i++)b(10.35+i*3.39,8.15,.71,.21,5.92,.35,'#999d9b')
    for(const y of [5.24,11.1])b(30.7,y,.72,41.5,.22,.76,china)
    b(30.7,12.78,.38,40.3,2.92,.45,'#cbc3b7')
    // Roof lantern over the central circulation, with a raised clerestory.
    for(const [u,z,w,d,h] of [[9,-20,9,26,14.85],[-17,-24,6.6,22,19.82]]){
      k.solids.push({...localPoint(mall,u,z),w,d,h:h+2.13,rotation:mall.a})
      b(u,h+.63,z,w,1.25,d,glass)
      for(const e of [-1,1])b(u+e*w*.244,h+1.7,z,w*.518,.18,d+.36,'#7195a1',0,0,-e*.24)
      for(let j=-4;j<=4;j++)for(const e of [-1,1])b(u+e*w*.244,h+1.79,z+j*d/8,w*.522,.083,.122,china,0,0,-e*.24)
    }
  }else{
    for(let x=-8;x<=8;x+=1.6){
      b(x,4.157,2.93,.83,.07,.15,'#fff2c2')
      b(x,4.157,1.37,.83,.07,.15,'#fff2c2')
    }
    for(const x of [-8,-6,6,8])b(x,2.1,3.32,.24,4.2,.24,coal)
    b(30.7,7.5,.669,41,.097,.144,stone)
    for(let j=0;j<12;j++)b(12.045+j*3.39,8.15,.69,.062,5.62,.103,'#b4b2a5')
  }
  for(const [u,v,turn,length,height,tone] of [[-47,-2.3,-1.606,84,18.5,coal],[54.3,-1.4,1.535,59.7,14.75,panel]] as const){
    const {block:side}=frame(k,mall,u,v,turn)
    const m=Math.sign(turn)*length*.5
    if(!near){
      side(m,height*.5,.16,length,height,.45,tone)
      side(m,2,.4,length,4,.28,dark)
      side(m,height+.02,.2,length,.22,.79,coal)
      side(m,6.32,.42,length,2.63,.24,glass)
      for(let i=0;i<length;i+=7.38)side(Math.sign(turn)*i,4.02,.55,.42,8.04,.45,tone)
    }else{
      for(let i=0;i<length;i+=1.79)side(Math.sign(turn)*i,6.32,.57,.085,2.66,.12,stone)
      for(let y=8.06;y<height;y+=1.27)side(m,y,.399,length,.05,.067,dark)
    }
  }
}

function castillito(k:StructureKit,near:boolean){
  const chalk='#f3efdf',cement='#b4b1a5',shutter='#455b51'
  const {block:b}=frame(k,biblioteca)
  // Chamfer, short Habana return and the diagonal taper along Enciso.
  const edges=[[-4,-.28,14.8,0],[-5.5,-6.95,5.4,-1.55],[-5.5,-1.55,1.99,-.702],
    [10.72,-.23,2.52,1.1],[11.87,-2.52,11.02,2.35],[-4.85,-9.92,8.96,Math.PI]]
  for(const [x,z,w,r] of edges){
    const {block,opening}=frame(k,biblioteca,x,z,r)
    const m=r===Math.PI?-w*.5:w*.5
    const count=Math.max(1,Math.round(w/1.28))
    if(!near){
      block(m,2.27,-.065,w+.05,4.54,.47,chalk)
      block(m,4,.11,w+.18,.18,.46,cement)
      block(m,.36,.15,w,.72,.18,cement)
      for(let i=0;i<count;i++)block(m+((i+.5)/count-.5)*w,4.78,.012,.68,.62,.47,chalk)
    }else{
      block(m,4.48,.163,w,.088,.216,china)
      for(let i=0;i<count;i++)block(m+((i+.5)/count-.5)*w,5.111,.012,.724,.089,.554,stone)
      for(let u=1.24;u<w-.83;u+=2.12){
        if(!r&&(u<4.12||u>4.71&&u<8.85)||r===-1.55&&u>2.6)continue
        opening(r===Math.PI?-u:u,1,.224,1.04,1.97,stone,.51,false,shutter)
      }
    }
  }
  // White square corner turret with slit lights and a crenellated crown.
  for(const [x,z,r] of [[-4.65,-.03,0],[-4.65,-3.85,-Math.PI/2],[-.83,-3.85,Math.PI],[-.83,-.03,Math.PI/2]]){
    const {block,opening}=frame(k,biblioteca,x,z,r)
    if(!near){
      block(1.91,3.7,.046,3.84,7.4,.55,chalk)
      for(const y of [4.17,6.88,7.4])block(1.91,y,.13,4.07,.18,.78,stone)
      for(let i=0;i<4;i++)block(.28+i*1.09,7.81,.135,.61,.74,.55,chalk)
      for(const x of [1.29,2.53])block(x,5.58,.35,.64,1.42,.16,shutter)
    }else{
      for(const u of [1.29,2.53])opening(u,4.88,.424,.589,1.23,china,.29,false,shutter)
      for(const u of [.24,3.58])block(u,3.47,.379,.47,6.94,.22,china)
      if(!r)opening(1.91,.85,.39,1.38,2.1,stone,.66,false,shutter)
    }
  }
  if(!near){
    b(1.14,3,-5.05,7.78,1.8,9.28,cement)
    k.solids.push({...localPoint(biblioteca,-2.74,-1.97),w:3.91,d:3.91,h:8.164,rotation:biblioteca.a})
    k.solids.push({...localPoint(biblioteca,3.01,-1.879),w:15.21,d:3.74,h:5.129,rotation:biblioteca.a})
  }
  else{
    b(2.74,1.94,.052,4.79,3.88,.42,chalk)
    b(2.74,1.47,.28,2.01,2.94,.21,'#493328')
    for(const e of [-1,1]){
      for(let j=0;j<3;j++)b(2.74+e*.49,.61+j*.91,.401,.704,.74,.072,'#725137')
      b(2.74+e*1.15,1.48,.39,.235,2.96,.39,stone)
      b(2.74+e*.115,1.22,.451,.06,.43,.072,brass)
    }
    b(2.74,3.426,.35,4.71,.83,.38,shutter)
  }
}

function lincoln(k:StructureKit,near:boolean){
  const {block:b,opening}=frame(k,teatro)
  if(!near){
    b(-8.91,4.32,.06,27.88,8.64,.39,'#e1d4be')
    b(-8.91,8.55,.11,28.03,.29,.86,stone)
    b(-8.91,.41,.25,27.87,.82,.256,'#8e847b')
    for(let j=0;j<9;j++)b(3.42-j*3.07,6.54,.31,1.52,2.44,.155,glass)
    for(const x of [-21,-18,-15,-12,-9])b(x,2.64,.34,1.64,2.93,.216,glass)
    b(-1,4.45,1.19,11.82,1.02,2.71,dark)
    b(-1,4.034,2.555,11.84,.078,.092,brass)
    // Continue the college wing along Lincoln up to the diagonal.
    b(-35.1,5.89,.082,21.76,11.78,.34,china)
    for(let i=0;i<7;i++)for(const y of [2.8,6.24,9.74])b(-44.46+i*3.12,y,.284,1.27,2.19,.15,glass)
    for(const y of [4.29,7.77,11.62])b(-35.12,y,.296,21.94,.22,.48,stone)
  }else{
    for(let i=0;i<7;i++)for(const y of [2.8,6.24,9.74])opening(-44.46+i*3.12,y-1.07,.346,1.24,2.15,stone)
    for(let j=0;j<9;j++)opening(3.42-j*3.07,5.34,.386,1.51,2.41,china)
    for(const x of [-21,-18,-15,-12,-9])opening(x,1.21,.417,1.6,2.88,stone)
    for(let y=1;y<8.4;y+=.219)b(-8.9,y,.266,27.88,.018,.026,'#c8bda9')
    for(let j=0;j<24;j++)for(const d of [.83,1.5,2.18])b(-6.54+j*.48,3.93,d,.135,.06,.135,'#ffedb0')
  }
}
function mosconi(k:StructureKit,near:boolean){
  // The former Aconcagua survives here as a heritage facade.
  const {block:b}=frame(k,aconcagua)
  if(!near){
    k.solids.push({...localPoint(aconcagua,0,-.83),w:8.42,d:1.82,h:6.54,rotation:aconcagua.a})
    b(0,3.23,-.83,8.42,6.46,1.82,'#eeeadc')
    b(0,6.42,.15,8.46,.34,.89,china)
    b(0,4.93,.23,8.43,.193,.58,'#9e9b90')
    b(0,3.53,.85,8.6,.48,1.9,'#e2dccf')
    for(let j=0;j<9;j++)b(-3.4+j*.85,5.62,.136,.443,1.02,.23,'#64767b')
    for(const x of [-3.97,-3.24,3.25,3.97])b(x,3.07,.244,.43,6.14,.71,china)
  }else{
    for(const x of [-3.62,3.61])b(x,3.17,.596,.077,6.21,.114,stone)
    for(let i=0;i<16;i++)b(-3.8+i*.505,3.29,1.44,.18,.03,.18,'#e4d8ba')
    b(0,3.452,1.81,8.54,.061,.072,glass)
  }
}
export const devotoScenes:Structure[]=[
  {...mall,draw:shopping},{...teatro,draw:lincoln},
  {...biblioteca,draw:castillito},{...aconcagua,draw:mosconi}
]
