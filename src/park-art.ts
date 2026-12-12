import type {StructureKit} from './towers.ts'
import {face} from './masonry.ts'
import {local,eachSpan} from './park-kit.ts'
import {horse,statue,steps,pedestal} from './monuments.ts'

const pi=Math.PI,white='#f5eedf',cream='#e4d5b9',stone='#b5a591',rose='#9c7563',rust='#996858',ash='#8f837c',bronze='#465854',slate='#414849',iron='#35403b',gold='#c5a271'

function garibaldi(kit:StructureKit,near:boolean){
  const x=-3484.75,z=-2662.75,a=.768
  steps(kit,x,z,a,8.24,6.21,5.4,7,near)
  horse(kit,near,x,z,a,5.964,2.134)
  for(const e of [-1,1]){
    const [px,pz]=local(x,z,a,3.81*e,0)
    steps(kit,px,pz,a,3.84,3.44,2.07,5,near)
    statue(kit,near,px,pz,a+e*pi/2,2.712,1.156,bronze)
  }
  if(!near)kit.solids.push({x,z,w:7.54,d:4.9,h:11.42,rotation:a})
  const {block:b,shaft}=face(kit,-3499.75,-2714,.738)
  if(!near){
    b(0,1.046,0,2.73,1.724,2.73,stone)
    shaft(0,1.913,0,.54,3.42,cream)
  }else{
    for(const h of [.412,.721,1.828])b(0,h,0,2.931,.152,2.931,cream)
    for(let j=0;j<24;j++){
      const t=pi*j/12
      b(Math.sin(t)*.536,3.59,.536*Math.cos(t),.087,1.998,.058,white,t)
    }
  }
}
function france(kit:StructureKit,near:boolean){
  const x=-986.25,z=-2134,a=.461
  if(!near){
    for(let n=0;n<6;n++)kit.column(x,.454+n*.168,z,9.29-.492*n,.199,n===5?rust:rose)
    kit.column(x,2.291,z,5.367,2.022,rose)
    kit.column(x,3.44,z,5.672,.36,stone)
    kit.solids.push({x,z,w:9.24,d:9.24,rotation:a,h:13.7})
  }
  for(let j=0;j<4;j++){
    const r=a+j*pi/2,{block:b}=face(kit,x,z,r)
    if(!near){
      b(0,2.42,5.16,4.073,1.373,.369,bronze)
      b(0,5.341,2.067,2.962,4.148,1.041,cream)
    }else{
      for(const e of [-1,1]){
        b(e*2.102,2.427,5.198,.156,1.65,.477,stone)
        b(0,2.43+e*.77,5.2,4.347,.116,.492,stone)
      }
      for(let i=-7;i<=7;i++){
        const high=.68+.125*Math.cos(i*7)
        b(i*.255,2.322,5.372,.172,high,.122,'#516b60',0,0,.127*Math.sin(i))
        b(i*.255,2.341+high*.589,5.376,.164,.193,.105,bronze)
      }
    }
    statue(kit,near,...local(x,z,r,0,3.46),r,3.636,1.316,bronze)
  }
  pedestal(kit,near,x,z,a,9.65,2.379,cream)
  for(const e of [-1,1])statue(kit,near,...local(x,z,a,e*.786,0),a,10.42,e===1?1.38:1.17,bronze)
}
function lavalle(kit:StructureKit,near:boolean){
  const x=-267,z=-261
  if(!near){
    for(let i=0;i<6;i++)kit.column(x,.411+i*.176,z,6.323-i*.356,.214,stone)
    kit.column(x,4.416,z,3.33,6.148,'#bc9870')
    kit.column(x,8.12,z,2.145,1.42,cream)
    for(const h of [1.42,2.01,6.91,7.328])kit.column(x,h,z,3.735,.348,stone)
    face(kit,x,z,0).shaft(0,8.715,0,.989,13.962,white)
    kit.solids.push({x,z,w:5.11,d:5.11,h:26.3,rotation:0})
  }else{
    for(let i=0;i<14;i++){
      const {block:b}=face(kit,x,z,pi*i/7)
      b(0,5.938,3.306,.981,1.222,.171,cream)
      b(0,5.931,3.416,.722,.923,.094,white)
      b(0,5.334,3.417,.584,.585,.095,white,0,0,pi/4)
      b(0,5.927,3.488,.697,.111,.093,gold)
    }
    for(let j=0;j<28;j++)face(kit,x,z,pi*j/14).block(0,15.573,1.002,.111,12.372,.056,cream)
    for(let j=0;j<8;j++)kit.column(x,2.618+j*.457,z,3.386,.072,ash)
  }
  // Represent the crest in white marble without reproducing a portrait.
  if(!near){
    kit.column(x,23.132,z,1.028,.62,white)
    kit.spire(x,24.575,z,.853,2.66,white)
    kit.oval(x,25.735,z,.39,.441,.43,white)
  }
}
function mausoleum(kit:StructureKit,near:boolean){
  const x=-2401.62,z=543.12,a=.024
  const {block:b}=face(kit,x,z,a)
  if(!near){
    kit.solids.push({x,z,w:18.4,d:7.8,h:9.77,rotation:a})
    for(let i=0;i<7;i++)b(0,.415+i*.166,0,24.51-i*.64,.213,15.12-i*.691,i%2?stone:ash)
    b(0,2.23,0,19.23,1.686,9.642,rose)
    b(0,5.775,0,16.27,5.51,6.38,'#a77d70')
    b(0,8.659,0,16.652,.39,6.87,rust)
    b(0,9.293,0,14.11,.932,5.639,rose)
  }else{
    for(let y=0;y<7;y++)b(0,3.069+y*.784,0,16.29,.031,6.406,'#805e53')
    for(const e of [-1,1]){
      for(let i=-4;i<=4;i++)b(i*1.726,5.821,e*3.203,.021,5.427,.031,'#825f59')
      b(0,5.825,e*3.247,7.81,1.363,.124,rose)
      kit.logo('RIVADAVIA',...monumentLabel(x,z,a,5.847,3.324*e),6.1,.482,e===1?a:a+pi,cream)
    }
  }
  for(const e of [-1,1]){
    const [u,v]=local(x,z,a,9.086*e,0)
    if(!near)b(9.088*e,2.556,0,2.961,2.078,3.671,rust)
    statue(kit,near,u,v,a+e*pi/2,3.601,2.338,bronze)
  }
}
function monumentLabel(x:number,z:number,a:number,y:number,v:number):[number,number,number]{
  const [u,w]=local(x,z,a,0,v)
  return [u,y,w]
}
function portico(kit:StructureKit,near:boolean){
  // West face toward Av. del Libertador, from the mapped central projection.
  const x=-7231.875,z=-7576.125,a=-1.1286
  const {block:b,shaft,opening}=face(kit,x,z,a)
  if(!near){
    b(0,7.04,.124,15.92,14.16,.392,cream)
    b(0,6.313,.386,13.58,10.57,.144,'#4c5953')
    for(const u of [-6.39,-2.13,2.13,6.39])shaft(u,1.526,2.797,.671,10.493,white)
    b(0,12.862,1.87,15.94,1.682,4.041,cream)
    b(0,13.936,1.979,16.85,.501,4.372,white)
    b(0,1.005,2.24,16.292,1.11,4.95,ash)
    kit.solids.push({x,z,w:15.88,d:7.34,h:14.44,rotation:a})
    for(const e of [-1,1]){
      b(25.53*e,7.179,-6.62,35.16,14.242,.716,cream)
      b(25.53*e,13.91,-6.531,35.91,.597,1.73,white)
    }
  }else{
    for(let i=0;i<8;i++)b(0,.411+i*.156,7.076-.339*i,16.526,.161,.35,stone)
    for(const u of [-4.26,0,4.26]){
      opening(u,1.608,.525,2.61,3.31,white,.26,true)
      opening(u,6.531,.509,2.53,3.64,white)
    }
    for(const e of [-1,1]){
      for(let j=0;j<10;j++)for(let k=0;k<3;k++)opening(e*(10.1+j*3.365),1.38+4.196*k,-6.17,1.71,2.866,white)
      for(let j=0;j<34;j++)b(e*(.169+j*.224),13.64,3.965,.127,.198,.178,stone)
    }
    b(0,12.099,1.918,16.419,.373,4.312,white)
  }
}
// The exact four alignments are from the memorial's OSM wall records. Avoid
// inventing inscriptions. The close view represents joints in the porphyry.
export const walls=[
  [-18726,-28879,-18944,-29162],[-18913,-28585,-18585,-28399],
  [-18746,-28717,-18993,-28631],[-18877,-28833,-18645,-28704]
]
function memory(kit:StructureKit,near:boolean){
  for(const p of walls)eachSpan(p,(x,z,a,w)=>{
    const {block:b}=face(kit,x,z,a)
    if(!near){
      b(0,1.878,0,w,3.199,.637,'#8c746b')
      b(0,3.51,0,w+.162,.219,.826,'#c2bbb0')
      b(0,.539,0,w+.1,.536,.897,ash)
      kit.solids.push({x,z,w,rotation:a,h:3.62,d:.71})
      return
    }
    for(const e of [-1,1]){
      for(let j=0;j<=21;j++)b(0,.813+.122*j,e*.331,w,.018,.026,'#584c46')
      const n=Math.round(w/.809)
      for(let j=0;j<n;j++)b(w*(j/n-.5),2.089,e*.332,.019,2.583,.027,'#584c46')
      for(let j=0;j<n/6;j++)b(w*(j*6/n-.5)+2.284,.511,1.343*e,.351,.152,.213,slate)
    }
  })
}
function auditorium(kit:StructureKit,near:boolean){
  const x=-5088.72,z=-25.54,a=.965
  const {block:b}=face(kit,x,z,a)
  if(!near){
    b(0,.873,0,21.62,1.271,7.82,ash)
    b(0,4.357,-3.15,22.65,8.078,.546,slate)
    b(0,8.155,-.892,24.146,.578,9.487,iron,0,-.109)
    kit.solids.push({x,z,w:23.84,h:8.98,rotation:a,d:9.41})
    for(const e of [-1,1])b(11.088*e,4.149,1.916,.574,8.189,.667,slate)
  }else{
    for(let i=-8;i<=8;i++){
      b(1.288*i,7.913,-.34,.16,.253,8.617,ash,0,-.109)
      b(1.288*i,7.22,2.45,.471,.443,.66,slate,0,-.434)
    }
  }
  for(let j=0;j<18;j++){
    const angle=a+1.92*((j+.5)/18-.5)
    for(let row=0;row<17;row++){
      const r=12.23+row*.992,y=.45+row*.263,len=r*1.92/18
      const f=face(kit,x,z,angle,r)
      if(!near)f.block(0,y*.5,0,len+.112,y,1.021,'#bdaca1')
      else if(j%5!==3){
        const seats=Math.floor(len/.528)
        for(let i=0;i<seats;i++){
          const u=len*((i+.5)/seats-.5)
          f.block(u,y+.26,0,.468,.136,.432,'#6a8c8c')
          f.block(u,y+.54,.207,.468,.535,.091,'#4c716e',0,.137)
          f.block(u,y+.115,0,.161,.236,.189,iron)
        }
      }else for(let i=0;i<2;i++)f.block(0,y-.127*i,-.129-.49*i,len+.039,.112,.5,stone)
    }
  }
}
export function parkArt(id:string,kit:StructureKit,near:boolean){
  switch(id){
    case 'L35':return portico(kit,near)
    case 'L36':return garibaldi(kit,near)
    case 'L38':return france(kit,near)
    case 'L45':return mausoleum(kit,near)
    case 'L47':return lavalle(kit,near)
    case 'L29':return memory(kit,near)
    case 'L22':return auditorium(kit,near)
  }
}

