import type {Batch} from './shapes'
import {random} from './shapes'
import type {Solid} from './flight'

const stone='#d4c8ac',cedar='#866047',rust='#a05940',leaf='#668742',cream='#eee6d4'
function garden(b:Batch,x:number,z:number,a:number){
  const c=Math.cos(a),s=Math.sin(a),rnd=random(Math.round(x*77))
  const X=(u:number,v:number)=>x+c*u+s*v,Z=(u:number,v:number)=>z+c*v-s*u
  function box(u:number,y:number,v:number,w:number,h:number,d:number,col:string,r=0,rx=0){
    b.box(X(u,v),y,Z(u,v),w,h,d,col,a+r,rx)
  }
  function bed(u:number,v:number,w:number,d:number,tone:string,h=.281,r=0){
    box(u,h-.073,v,w,.146,d,tone,r)
  }
  function line(u:number,v:number,p:number,q:number,width:number,tone:string,h=.294){
    bed((u+p)*.5,(v+q)*.5,Math.hypot(u-p,v-q)+.057,width,tone,h,Math.atan2(v-q,p-u))
  }
  function lounger(u:number,v:number,r:number){
    const dx=Math.sin(r),dz=Math.cos(r)
    box(u,.509,v,.708,.109,1.86,'#b8b8ac',r)
    box(u+.27*dx,.604,v+.27*dz,.648,.092,1.27,cream,r)
    box(u-.62*dx,.746,v-.62*dz,.648,.092,.638,cream,r,.519)
    for(const side of [-1,1])box(u+side*.64*dx,.415,v+side*.64*dz,.608,.231,.069,'#939b98',r)
  }
  function shrub(u:number,v:number,tall=false){
    const r=.49+rnd()*.363,h=tall?2.52:0
    if(tall)b.column(X(u,v),1.69,Z(u,v),.125,2.94,'#65513e')
    b.crown(X(u,v),.63+h,Z(u,v),r+h*.33,r*.88+h*.4,r+h*.31,leaf,rnd()*3)
    b.crown(X(u+.19,v-.14),.88+h*1.29,Z(u+.19,v-.14),r*.74+h*.246,r*.78+h*.22,r*.74+h*.25,'#8ba451',rnd()*3)
  }
  function lamp(u:number,v:number){
    box(u,.658,v,.118,.81,.118,'#4d5651')
    box(u,1.061,v,.141,.158,.141,'#fff3c9')
    box(u,1.154,v,.174,.039,.174,'#4d5651')
  }
  return {box,bed,line,shrub,lounger,lamp}
}

// Lawn and two separate swimming decks on the block at Aimé Painé.
// Everything fits between the 23.5 m return wings of the surveyed shell.
function pairedCourt(b:Batch,close:boolean){
  const {box,bed,line,shrub,lounger,lamp}=garden(b,1772.05,1534.04,.0432)
  if(close){
    for(let i=-2;i<=2;i++){
      lounger(i*1.53,-16.91-.255*i*i,Math.PI-i*.17)
      lounger(i*1.7,18.88,0)
    }
    for(let v=-12;v<=15;v+=4.5)for(const side of [-1,1])lamp(side*1.01,v)
    for(const side of [-1,1])for(const z of [-30,32]){
      for(let i=0;i<4;i++)lounger(7.18*side,z-5+i*3.21,-side*1.41)
    }
    return
  }
  bed(0,0,27.99,99.51,'#7c9c48',.259)
  for(const side of [-1,1]){
    bed(12.68*side,0,1.61,99.56,'#516831',.301)
    for(let i=0;i<24;i++)shrub(12.53*side,-46+4*i,i%4===2)
    for(const v of [-30.52,31.72])line(5.61*side,v,14.1*side,v,1.29,'#766452',.293)
  }
  line(0,-23,0,22,1.38,'#716053',.295)
  line(-13,21,13,21,1.17,'#67594b',.299)
  for(let i=-20;i<20;i++){
    const f=(t:number)=>-11.8*Math.sin(t*.074)
    line(f(i),i,f(i+1),i+1,1.194,'#756654',.294)
  }
  bed(0,0,4.62,4.62,'#695c4d',.309)
  bed(0,0,3.31,3.31,'#5a753e',.344)
  shrub(0,0,true)
  for(const side of [-1,1])for(let i=0;i<6;i++)shrub(side*(2.42+i*.42),side*(i-.43))
  bed(0,-30.56,11.42,18.02,stone,.331)
  bed(0,31.61,11.61,21.88,stone,.331)
  bed(0,-21.08,12.14,4.55,cedar,.325)
  b.column(1771.22,.249,1514.86,6.06,.156,cedar)
  bed(0,19.21,11.99,3.87,cedar,.324)
  for(const side of [-1,1])for(let i=0;i<13;i++){
    const v=-42+i*7
    box(side*14.21+.79,11.8,v,.571,23.61,1.142,rust)
    box(side*14.13+.79,23.66,v,.781,.18,1.218,cream)
  }
}

function crescentCourt(b:Batch,close:boolean){
  const {box,bed,line,shrub,lounger,lamp}=garden(b,1653.2,902.82,.045)
  if(close){
    for(let i=-3;i<=3;i++){
      lounger(7.91,i*3.33,-1.51)
      if(Math.abs(i)>1)lounger(-7.6,i*3.6,1.53)
    }
    for(const side of [-1,1])for(let i=0;i<7;i++)lamp(side*10.38,-17.25+i*5.81)
    return
  }
  bed(0,0,24.3,69.94,'#d4c8b1',.265)
  bed(.62,0,17.9,34.83,'#a38467',.303)
  bed(-9.79,0,2.65,27.42,'#86974c',.324)
  for(let i=-5;i<=5;i++)shrub(-9.68,i*2.55)
  for(const side of [-1,1]){
    const mid=side*28.21
    bed(0,mid,23.93,13.97,'#6e8844',.311)
    for(const sign of [-1,1]){
      for(let j=0;j<13;j++){
        const v=side*(21.7+j*1.07)
        bed(sign*(5.91+.81*Math.cos(j*.393)),v,.83,.888,'#d5c7b0',.336)
        if(j%2)shrub(sign*9.88,v,j%4===1)
      }
      shrub(sign*3.84,mid)
      bed(sign*3.84,mid+side*1.65,2.46,2.19,'#839da3',.452)
    }
    for(let j=0;j<8;j++)shrub(j*1.18-4.1,mid+side*4.79)
    line(-6.4,side*17.92,6.4,side*17.92,.31,'#998168',.313)
    for(const v of [-28,-21,-11,-4,3,10,17,25,32])
      box(11.99*side+.63,12.13,v,.84,24.22,1.071,rust)
  }
}

// The three basins at Parque Norte surround a central circular terrace.
function parqueNorte(b:Batch,close:boolean,solids?:Solid[]){
  const {box,bed,line}=garden(b,-4537,-6586,0)
  if(close){
    for(const [x,z] of [[4,-53],[7,-66],[48,-6],[59,-7],[70,-9]]){
      b.column(x-4537,1.66,z-6586,.068,2.81,'#8b8e84')
      b.spire(x-4537,3.22,z-6586,1.71,.712,'#e6e3c9')
      b.column(x-4537,.743,z-6586,.841,.124,cream)
    }
    return
  }
  line(0,-17,3.7,-50,5.45,stone,.28)
  line(18,-3,58,-6,5.51,stone,.28)
  for(let j=0;j<43;j++){
    line(-2.66,-40-j*.84,8.64+j*.20,-40-j*.818,.95,stone,.29)
    line(36+j*.931,-9.13-j*.271,36+j*.931,.628,.979,stone,.294)
  }
  const pier=(ax:number,az:number,bx:number,bz:number)=>{
    const u=(ax+bx)*.5,v=(az+bz)*.5,w=Math.hypot(bx-ax,bz-az)
    const r=Math.atan2(az-bz,bx-ax)
    box(u,.374,v,w,.32,3.12,'#e8decd',r)
    box(u,.552,v,w-.1,.05,2.64,'#c2aa8e',r)
    b.column(-4537+bx,.79,-6586+bz,.492,.519,blue)
  }
  pier(-1,-76,-32,-58)
  pier(-78,-60,-46,-57)
  pier(-39,-51,-24,-24)
  const a=-.745
  box(-1,3.55,-1,35.21,.781,4.67,'#53565b',a)
  for(let j=-6;j<=6;j++){
    const u=Math.cos(a)*j*2.63-1,v=-Math.sin(a)*j*2.63-1
    box(u,4.68,v,.22,2.21,4.19,steel,a)
  }
  box(-1,5.84,-1,35.45,.18,4.37,steel,a)
  solids?.push({x:-4538,z:-6587,h:5.9,w:35.45,d:4.37,rotation:a})
}
const steel='#abb9bf',blue='#258ab4'
export function summerGardens(b:Batch,cell:string,solids?:Solid[]){
  if(cell==='4_3')pairedCourt(b,!solids)
  if(cell==='4_2')crescentCourt(b,!solids)
  if(cell==='-12_-18')parqueNorte(b,!solids,solids)
}

// Match corrugated roofs on the two long Madero courtyards only.
export function maderoSheet(cell:string,index:number){
  return cell==='4_3'&&index===69||cell==='4_2'&&index===47
}
