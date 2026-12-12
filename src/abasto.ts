import {face} from './masonry.ts'
import type {StructureKit} from './towers.ts'

// The building grid is oblique to Corrientes. u runs across the halls and
// t follows the ridge of the central barrel towards the modern annex.
const angle=-.255,c=Math.cos(angle),s=Math.sin(angle),x0=-2696.875,z0=-113.125
export const marketPoint=(u:number,t:number):[number,number]=>[x0+c*u-s*t,z0-s*u-c*t]
export const front=(u:number)=>-u*s/c
export const spring=18.75,crossStart=53.35,stride=14.9,back=crossStart+3*stride
export const outer=(side:number,t:number)=>side<0?-56:59.08+.092*(t-crossStart)
export const spans=[-43.1,-27.5,-11.9,11.9,27.5,43.1]
const upper=(a:number)=>Math.sqrt(Math.max(0,1-a*a))
export function vaultHeight(u:number,t:number){
  const v=Math.abs(u)
  if(v<=11.9)return 22.4+11.85*upper(v/11.9)
  const transverse=t<crossStart?0:upper((t-crossStart)%stride*2/stride-1)
  const along=v>43.1?0:upper((v-(v<27.5?19.7:35.3))/7.8)
  return spring+7.65*Math.max(along,transverse)
}
export function vaultObstacle(){
  const outline=[0,0]
  for(const [u,t] of [[-43.1,front(-43.1)],[43.1,front(43.1)],[43.1,crossStart],
    [outer(1,crossStart),crossStart],[outer(1,back),back],[-56,back],[-56,crossStart],[-43.1,crossStart]]){
    for(const q of marketPoint(u,t))outline.push(q*2)
  }
  return {x:-2675,z:-167,w:142,d:118,h:spring,rotation:0,outline,
    roof:{points:[],faces:[],rise:34.25-spring,heightAt(x:number,z:number){
      return vaultHeight(c*(x-x0)-s*(z-z0),-s*(x-x0)-c*(z-z0))-spring
    }}}
}

const stone='#cfb798',bone='#e2cfb1',ash='#b89e7d',shadow='#806f5d',iron='#494952',pewter='#938e81'
const glass='#354556',base='#504e45',dark='#212732',gold='#ccb178',pi=Math.PI
export type Arcade={x:number;z:number;a:number;r:number;y:number;center:boolean;index:number;side:number;wing?:boolean;corner?:boolean}
export function arcades(){
  const bays:Arcade[]=[]
  for(let i=0;i<5;i++){
    const u=(spans[i]+spans[i+1])/2
    const [x,z]=marketPoint(u,front(u))
    bays.push({x,z,a:0,r:(spans[i+1]-spans[i])*.5/c,y:i===2?22.4:spring,center:i===2,index:i-2,side:0})
  }
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const t=crossStart+(i+.5)*stride,[x,z]=marketPoint(outer(side,t),t)
    bays.push({x,z,a:angle+side*pi/2+(side>0?-.09174:0),r:stride*.5*(side>0?1.0042:1),
      y:spring,center:false,index:i-1,side})
  }
  // Smaller round-headed windows in the two flat-roofed returns,
  // then the diagonal door at each end of the main frontage.
  for(let i=0;i<5;i++)bays.push({x:-2752.88+3.05*(i+.5),z:-121.25-11.6*(i+.5),
    a:-1.82791,r:6,y:11.59,center:false,index:i,side:-1,wing:true})
  for(let i=0;i<2;i++)bays.push({x:-2634.32+3.94*(i+.5),z:-127.52-11.13*(i+.5),
    a:1.22405,r:5.91,y:11.59,center:false,index:i,side:1,wing:true})
  bays.push({x:-2751.14,z:-114.32,a:-.813,r:5.52,y:11.59,center:false,index:0,side:-1,wing:true,corner:true},
    {x:-2640.12,z:-114.47,a:.643,r:5.52,y:11.59,center:false,index:0,side:1,wing:true,corner:true})
  return bays
}

function arcade(kit:StructureKit,bay:Arcade,near:boolean){
  const {x,z,a,r,y,center,index,side,wing,corner}=bay
  const {block:b}=face(kit,x,z,a)
  const R=center?6.21:r*.63,opening=R*2,top=center?11.85:wing?4.44:7.65
  const plinth=center?4.18:wing?3.12:3.75,canopy=center?5.46:wing?3.65:4.05
  const metal=center?'#464751':'#515156',datum=canopy+(wing?2.42:3.83)
  // Arches share the front plane with the jambs. The central frame has
  // a deeper reveal than the four side windows.
  const ring=(inner:number,outer:number,v:number,d:number,tone:string,n:number)=>{
    const radius=(inner+outer)/2
    for(let k=0;k<n;k++){
      const t=pi*(k+.5)/n
      b(radius*Math.cos(t),y+radius*Math.sin(t),v,2*outer*Math.tan(pi/(2*n))+.013,outer-inner,d,tone,0,0,t-pi/2)
    }
  }
  const cols=center?14:wing?8:12
  if(wing){
    if(!near){
      b(0,13.97,-.44,2*r,6.21,.918,stone)
      b(0,16.85,.268,2*r,.295,.833,ash)
      b(0,16.09,.209,2*r,.17,.582,bone)
    }else{
      for(let k=-9;k<=9;k++)b(k*r/10,16.49,.237,r/15,.565,.36,bone)
    }
  }
  if(!near){
    // The limestone tympanum and glazing use overlapping radial wedges
    // to avoid showing a rectangular top through the fanned window.
    b(0,y/2,corner?-1.6:-.14,r*2+.014,y,corner?3.31:.39,stone)
    b(0,plinth/2,.08,r*2,plinth,.28,base)
    b(0,(canopy+y)*.5,.086,opening,y-canopy,.139,glass)
    b(0,canopy/2,.245,opening,canopy,.128,dark)
    ring(.003,R,.078,.15,glass,23)
    ring(R,top,.18,.51,stone,27)
    for(const e of [-1,1]){
      const mid=e*(r+R)*.5
      b(mid,(y+plinth)/2,.20,r-R,y-plinth,.44,stone)
      b(mid,y+.03,.38,r-R,.43,.65,bone)
    }
    b(0,canopy,.73,opening+.82,.184,2.15,metal)
    return
  }
  ring(R-.045,R+.17,.29,.62,ash,36)
  ring(R+.122,R+.41,.473,.37,bone,36)
  ring(R+.41,R+.505,.376,.21,shadow,36)
  ring(top-.54,top-.24,.423,.32,ash,40)
  ring(top-.34,top-.18,.566,.265,bone,40)
  ring(top-.18,top,.426,.35,shadow,40)
  if(center){
    ring(8.18,8.28,.461,.18,ash,40)
    ring(10.06,10.16,.461,.18,ash,40)
  }
  // Large steel casements, small glass blocks and a fan of radiating
  // muntins. Shorter radial members terminate on the intermediate hoops.
  const pane=opening/cols
  for(let j=0;j<=cols;j++){
    const u=-R+j*pane
    b(u,(datum+y)/2,.254,.132,y-datum,.225,pewter)
    b(u-.042,(datum+y)/2,.381,.023,y-datum,.031,bone)
    b(u,(datum+canopy+1.29)/2,.37,.123,datum-canopy-1.29,.49,metal)
    if(j<cols)for(let p=1;p<=2;p++)b(u+p*pane/3,(datum+y)/2,.17,.026,y-datum,.061,'#72808a')
    for(let k=0;k<7;k++){
      const t=(k+.5)*pi/14
      b(u,canopy+1.32-1.24*Math.sin(t),1.59-1.24*Math.cos(t),.136,.37,.32,metal,0,-t)
    }
    b(u,canopy-.133,.828,.152,.096,1.88,iron)
  }
  for(let j=0;j<=8;j++){
    const h=(y-datum)/8
    b(0,datum+j*h,.224,opening,.113,.134,pewter)
    if(j<8)for(let k=1;k<5;k++)b(0,datum+(j+k/5)*h,.17,opening,.024,.036,'#6b7886')
  }
  for(let j=1;j<=cols/2;j++)ring(j*pane-.07,j*pane+.067,.263,.198,pewter,j*4+8)
  for(let j=1;j<32;j++){
    const t=j*pi/32,inner=j%2?2*pane:j%4?pane:.036
    b((R+inner)*.5*Math.cos(t),y+(R+inner)*.5*Math.sin(t),.237,R-inner,.086,.151,pewter,0,0,t)
  }
  b(0,datum-.395,.199,opening,.93,.11,metal)
  for(const v of [0,.93])b(0,datum+.07-v,.276,opening,.058,.178,'#666670')
  b(0,canopy+.032,1.83,opening+.87,.105,.113,iron)
  for(const e of [-1,1]){
    const m=e*(r+R)*.5,w=r-R
    b(m,plinth/2,.278,w,plinth,.153,base)
    b(m,plinth,.341,w,.16,.211,shadow)
    b(m,y-1.48,.417,w,.221,.42,ash)
    b(m,y-1.31,.477,w,.14,.451,bone)
    for(let j=0;j<5;j++){
      const u=m+w*(j-2)/5
      b(u,y-.62,.517,w*.71/5,1.18,.255,bone)
      if(j>0)b(u-w*.1,(plinth+y-1.64)/2,.437,.095,y-plinth-1.64,.176,ash)
    }
    b(m,y+.24,.47,w+.05,.162,.63,bone)
    for(let j=0;j<3;j++){
      const u=m+(j-1)*w*.312
      if(!wing){
        b(u,y+.384,.671,.377,.242,.505,iron,0,-.28)
        b(u,y+.462,.865,.32,.131,.068,'#d6c7a2',0,-.28)
      }
    }
    for(let j=0;j<17;j++){
      const h=(y-plinth-1.72)/17
      b(m,plinth+h*(j+.5),.425,w-.014,h-.014,.012,[stone,'#d8c1a4','#d6bda2','#cfb699'][(j+index+3+(e>0?1:0))%4])
    }
    if(center){
      b(m,1.693,.425,2.539,3.386,.237,shadow)
      b(m,1.618,.571,2.21,3.236,.103,dark)
      b(m,3.737,.508,3.38,.594,.183,base)
      for(const f of [-1,1])b(m+f*1.192,1.65,.549,.107,3.3,.192,gold)
    }
  }
  // Brushed stainless frames and deep, shadowed shop interiors.
  if(wing&&side===-1&&!corner){
    const lane=index===0||index===2
    b(0,1.78,.398,opening,3.56,.093,lane?dark:'#514c49')
    if(lane){
      b(0,3.16,.523,opening,.78,.226,iron)
      for(const e of [-1,1]){
        b(e*3.28,1.425,.53,.32,2.85,.26,base)
        b(e*2.84,.11,.71,.24,.22,.95,'#ffae30')
      }
      if(index===2){
        b(2.52,1.31,.512,.82,2.11,.104,'#a52b24')
        for(let k=0;k<5;k++)b(2.52,2.096-k*.31,.591,.716,.246,.059,k%2?gold:bone)
      }
    }else{
      for(let k=0;k<31;k++)b(0,.11+.11*k,.492,opening,.058,.093,'#928572',0,.242)
      for(let j=-3;j<=3;j++)b(j*opening/6,1.731,.565,.096,3.46,.113,pewter)
    }
    return
  }
  const doors=center||corner||side!==0&&index===0,height=doors?3.22:canopy-.34
  b(0,height/2,.335,opening,height,.041,'#28333a')
  const units=doors?6:4
  for(let j=0;j<units;j++){
    const w=opening/units,u=w*(j+.5)-R
    b(u,height/2,.375,w-.051,height-.094,.031,j%2?'#45535a':'#38464b')
    b(u-w/2,height/2,.436,.079,height,.137,pewter)
    b(u,height-.071,.451,w,.11,.122,ash)
    b(u,.104,.452,w,.168,.105,iron)
    if(doors){
      b(u,1.04,.471,w,.129,.041,'#d5d2bd')
      for(const e of [-1,1])b(u+e*.115,1.209,.532,.041,.835,.067,bone)
    }else{
      b(u,1.64,.397,w*.79,2.17,.024,'#27323b')
      b(u,.558,.421,w*.82,.145,.12,'#918167')
    }
  }
  for(let j=0;j<=3;j++)if(doors||j===0||j===3)b((j/3-.5)*opening,canopy*.5,.529,.173,canopy,.197,bone)
  if(doors){
    b(0,(canopy+height)/2,.327,opening,canopy-height,.146,'#958873')
    for(const h of [height+.08,canopy-.63,canopy-.23])b(0,h,.432,opening,.128,.167,bone)
  }
}

function flatReturn(kit:StructureKit,[h,...ring]:number[]){
  const xs=ring.filter((_,j)=>j%2===0).map(v=>v/4),zs=ring.filter((_,j)=>j%2===1).map(v=>v/4)
  const w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs)
  kit.solids.push({x:Math.min(...xs)+w/2,z:Math.min(...zs)+d/2,w,d,h,rotation:0,outline:[0,0,...ring.map(v=>v/2)]})
  kit.cap(ring,h,'#90877b')
  for(let j=0;j<xs.length;j++){
    const k=(j+1)%xs.length
    const a=Math.atan2(zs[j]-zs[k],xs[k]-xs[j])
    const {block:b}=face(kit,(xs[j]+xs[k])/2,(zs[j]+zs[k])/2,a)
    const l=Math.hypot(xs[k]-xs[j],zs[k]-zs[j])
    b(0,h*.5,-.239,l+.21,h,.427,stone)
    b(0,1.52,-.211,l+.23,3.04,.438,base)
    b(0,h-.15,-.019,l+.25,.392,.418,bone)
    if(l>=4&&Math.abs(a)<.05)for(let i=0;i<6;i++)b((i-2.5)*l/6,9.75,.084,.167,13.2,.242,ash)
  }
}
export function abasto(kit:StructureKit,near:boolean,wings:number[][]){
  if(!near)kit.solids.push(vaultObstacle())
  if(!near)for(const row of wings)flatReturn(kit,row)
  for(const bay of arcades())arcade(kit,bay,near)
  // Roof plant on the shorter Agüero return, with paired extractor fans.
  const {block:b,post}=face(kit,x0,z0,angle)
  for(let i=0;i<4;i++)for(const u of [-52,-47.7]){
    const v=-1.1-i*5.1
    if(!near){
      b(u,17.76,v,4.13,1.42,4.77,'#9b9481')
      post(u,18.53,v,1.73,.231,'#454643')
    }else{
      post(u,18.764,v,.354,.212,'#86816e')
      for(let j=0;j<7;j++){
        const a=j*pi*2/7
        b(u+.91*Math.cos(a),18.694,v-.91*Math.sin(a),1.372,.067,.389,pewter,a)
      }
    }
  }
  const [x,z]=marketPoint(0,back+16)
  const p=face(kit,x,z,-.436)
  if(!near){
    p.block(0,18.2,0,44,.47,25,'#356463')
  }else{
    for(let i=-18;i<=18;i++)p.block(i*1.213,18.483,0,.074,.121,25,'#85a997')
    for(let i=-6;i<=6;i++)p.block(0,18.51,i*2,44,.15,.194,'#83a997')
  }
}
