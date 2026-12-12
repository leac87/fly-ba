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

