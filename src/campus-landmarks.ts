import {face} from './masonry.ts'
import {local} from './park-kit.ts'
import type {StructureKit} from './towers.ts'

const pi=Math.PI,ivory='#f5e7ce',stone='#d3bfa3',ash='#978c80',iron='#273940',bronze='#8a653a',glass='#3e5863',slate='#546771',sky='#87adbf',red='#a24e3d'
function front(k:StructureKit,x:number,z:number,r:number){
  function label(text:string,u:number,y:number,v:number,w:number,h:number,color:string){
    const [px,pz]=local(x,z,r,u,v)
    k.logo(text,px,y,pz,w,h,r,color)
  }
  function solid(u:number,v:number,w:number,d:number,h:number){
    const [px,pz]=local(x,z,r,u,v)
    k.solids.push({x:px,z:pz,w,d,h,rotation:r})
  }
  return {...face(k,x,z,r),label,solid}
}

export function providencia(k:StructureKit,near:boolean){
  const {block:b,opening,post,arch,label,solid,railing}=front(k,-532,2228.54,-3.109)
  // Two storeys on Cochabamba, continuing west past the school entrance.
  if(!near){
    b(9.49,4.824,-5.51,56.41,9.64,11.42,'#eee3cd')
    solid(9.49,-5.5,56.41,11.4,10)
    for(const y of [.57,4.84,8.91,9.62])b(9.49,y,.24,56.61,.39,.65,stone)
    b(0,5.59,.412,5.94,11.15,.62,ivory)
    b(0,10.89,.57,6.53,.394,.973,stone)
    b(0,3.124,.82,3.27,5.95,.24,iron)
    for(let j=-5;j<=11;j++)if(j)b(j*3.24,4.476,.22,1.58,7.94,.17,glass)
    return
  }
  for(let j=-5;j<=11;j++){
    if(!j)continue
    const u=j*3.24
    for(const y of [1.18,5.63]){
      opening(u,y,.341,1.67,2.53,ivory,.31)
      for(let i=-3;i<=3;i++)b(u+i*.204,y+1.294,.656,.029,2.78,.059,iron)
      b(u,y+2.911,.561,.337,.35,.311,stone)
      b(u,y-.22,.52,2.366,.122,.529,ivory)
    }
    for(const v of [-1,1])b(u+v*1.216,4.965,.32,.149,8.21,.204,stone)
    for(let l=-3;l<=3;l++)b(u+l*.426,9.289,.5,.223,.283,.341,ivory)
    b(u,4.43,.354,3.245,.722,.258,ivory)
  }
  opening(0,.24,.98,2.87,3.71,ivory,1.411,true,'#623f2f')
  arch(0,3.94,1.21,1.636,.28,stone,25)
  opening(0,6.681,.863,2.62,2.211,stone,.493)
  b(0,6.547,1.239,4.79,.213,1.397,ivory)
  railing(0,6.661,1.899,4.51,iron)
  for(const e of [-1,1]){
    post(e*2.417,3.517,1.016,.264,6.31,ivory)
    for(const h of [.686,5.61,6.23])post(e*2.417,h,1.015,.347,.238,stone)
    b(e*2.052,2.15,1.102,.683,.554,.147,bronze)
    b(e*2.028,4.14,1.18,.231,.624,.31,iron)
    b(e*2.028,4.161,1.32,.184,.448,.21,'#ffdda0')
  }
  b(0,5.993,1.143,4.52,.653,.189,'#24445d')
  label('INSTITUTO LA PROVIDENCIA',0,5.992,1.258,4.36,.401,ivory)
  label('1414',-2.052,2.141,1.203,.549,.211,ivory)
  b(0,10.21,.856,.132,1.111,.14,bronze)
  b(0,10.413,.858,.678,.154,.14,bronze)
  for(let i=0;i<3;i++)b(0,.203+i*.074,1.4-i*.16,3.73,.086,.79-i*.06,ash)
}

export function uade(k:StructureKit,near:boolean){
  const navy='#153959',ice='#e5e5dc'
  const {block:b,post,label,solid}=front(k,-85.76,1478.25,1.556)
  // Frame the opening between the two surveyed Lima wings.
  if(!near){
    solid(0,-8,31,16,26.26)
    b(0,14,-8.07,30.95,24.51,15.97,navy)
    b(0,26.34,0,31.31,.45,2,ice)
    b(0,4.67,2.11,21,.341,5.83,navy)
    for(const e of [-1,1])post(e*9.631,2.354,3.949,.237,4.71,ice)
  }
  for(const side of [-1,0,1]){
    const len=side===0?30.62:side===1?24.26:29.3,u=side*(15.33+len/2)
    const v=side===0?0:side>0?.36:-.26,n=side===1?16:20
    const f=face(k,-85.76,1478.25,1.556,v)
    for(let j=0;j<8;j++){
      const y=4.513+3.128*j
      if(!near){
        f.block(u,y,.27,len,.41,.813,side?'#c7c2bb':ice)
        if(j<7)f.block(u,y+1.56,.055,len,2.843,.319,navy)
        continue
      }
      f.block(u,y+.198,.611,len,.042,.27,ice)
      if(j===7)continue
      for(let i=0;i<n;i++){
        const m=u+len*((i+.5)/n-.5)
        f.block(m,y+1.57,.264,len/n-.032,2.707,.068,['#316283','#4280a1','#365f77','#457e99','#40738c'][(i*3+j*7+Math.floor(i/4))%5])
        f.block(m,y+2.17,.397,len/n,.052,.092,silver)
        f.block(m-len/n/2,y+1.541,.377,.069,2.841,.175,ice)
        if((i+j)%6===0)f.block(m,y+2.61,.322,len/n-.107,.468,.03,'#8ea7b0')
      }
    }
    for(let i=0;i<=n;i+=4){
      const m=u+(i/n-.5)*len
      if(!near)f.block(m,15.419,.6,.392,22.36,.644,ice)
      else f.block(m,15.412,.941,.093,22.36,.143,ash)
    }
  }
  if(!near){
    for(const s of [-1,1])b(s*8.91,15.22,1.13,.784,23.02,.849,ice,0,0,s*.366)
    b(0,23.26,1.35,12.25,4.22,.369,navy)
    label('UADE',0,23.49,1.576,10.57,3.492,'#ffffff')
    return
  }
  b(0,4.47,4.921,20.83,.947,.342,navy)
  label('UNIVERSIDAD ARGENTINA DE LA EMPRESA',0,4.464,5.121,17.63,.637,'#ffffff')
  for(let i=-6;i<=6;i++){
    const u=i*1.41
    b(u,2.22,.468,1.377,4.233,.127,glass)
    b(u-.682,2.22,.581,.114,4.31,.173,silver)
    b(u,2.976,.646,1.42,.106,.119,ice)
    b(u,1.257,.672,1.41,.066,.068,silver)
    b(u,4.437,2.784,.09,.181,4.54,ice)
    if(i%2===0)post(u+.54,1.583,.802,.036,.991,ice)
  }
}
const silver='#92a8ae'

export function economics(k:StructureKit,near:boolean){
  const x=-1449.04,z=-502.32,a=pi-.017
  const {block:b,opening,shaft,post,arch,label,railing,solid}=front(k,x,z,a)
  if(!near){
    b(0,11.29,-1.626,15.61,22.58,3.92,stone)
    b(0,20.39,1.62,20.231,3.142,5.721,ivory)
    b(0,7.44,1.616,19.44,1.09,5.261,stone)
    for(let i=0;i<7;i++)b(0,.16+i*.135,3.76-i*.433,18.844,.244,3.92,ash)
    for(let i=-1;i<=1;i++)b(i*5.19,3.993,.451,3.65,5.987,.374,iron)
    solid(0,1.239,19.37,6.34,22.64)
    for(let i=0;i<4;i++)post((i-1.5)*5.243,13.32,3.271,.692,11.64,ivory)
  }else{
    for(let i=-1;i<=1;i++){
      const u=i*5.19
      opening(u,1.07,.742,3.444,3.81,ivory,1.72,true,'#463326')
      arch(u,4.86,1.129,1.982,.24,ash)
      opening(u,8.32,.732,3.01,6.57,ivory,1.411)
      railing(u,8.07,3.78,4.96,iron)
      b(u,6.831,1.206,.558,.827,.399,ivory)
    }
    for(let i=0;i<4;i++){
      const u=(i-1.5)*5.243
      shaft(u,7.98,3.27,.68,10.76,stone)
      for(let j=0;j<20;j++){
        const t=pi*j/10
        post(u+.66*Math.cos(t),13.02,3.27+.66*Math.sin(t),.048,9.023,ivory)
        post(u+.793*Math.cos(t),18.137,3.27+.793*Math.sin(t),.127,.672,ivory)
      }
      b(u,3.97,1.464,1.178,6.46,2.44,stone)
      for(let j=0;j<12;j++)b(u,1.15+j*.525,2.688,1.247,.461,.17,ivory)
    }
    b(0,20.46,4.51,19.87,1.297,.14,stone)
    label('FACULTAD DE CIENCIAS ECONÓMICAS',0,20.46,4.606,18.97,.817,'#5c4833')
    for(let j=-20;j<=20;j++)b(j*.471,21.44,4.508,.247,.232,.517,stone)
    for(const h of [7.78,18.92,21.998])b(0,h,1.81,20.33,.243,6.13,ivory)
    for(let j=-12;j<=12;j++)b(j*.748,22.08+(12-Math.abs(j))*.174,2.39,.778,.42+(12-Math.abs(j))*.348,3.423,stone)
    for(const s of [-1,1])b(s*4.732,24.472,4.164,10.492,.42,.849,ivory,0,0,-s*.435)
  }
  // Historic Córdoba and Junín wings and the newer glass expansion.
  for(const [cx,cz,r,w,h,n,modern] of [[-1427.72,-501,pi-.017,22.34,22.21,6,0],[-1465.88,-500.512,pi-.017,14.31,22.21,4,0],[-1416.31,-474.83,pi/2+.012,50.57,22.21,14,0],[-1513.86,-503.75,pi-.024,39.24,24.77,22,1],[-1482.61,-503.07,pi-.024,22.44,21.46,12,1]]){
    const f=face(k,cx,cz,r)
    if(!near){
      f.block(0,h/2,-.88,w,h,2.16,modern?'#537787':stone)
      for(const hh of [1.18,7.01,h-.33])f.block(0,hh,.497,w+.14,.484,1.089,ivory)
      continue
    }
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*w
      if(modern){
        f.block(u-w/n*.474,h/2,.521,.116,h,.675,silver)
        for(let j=0;j<7;j++){
          f.block(u,(j+.5)*h/7,.276,w/n-.107,h/7-.125,.123,(j+i)%4?glass:sky)
          f.block(u,j*h/7,.591,w/n,.171,.676,ivory)
        }
      }else{
        for(let j=0;j<3;j++)f.opening(u,1.56+j*6.49,.57,2.014,j?4.086:3.595,ivory,j===1?1.004:.245)
        for(let j=0;j<12;j++)f.block(u+w/n*.48,1.45+j*.447,.55,.683,.413,.776,ivory)
        f.block(u+w/n*.48,13.57,.444,.649,12.55,.619,stone)
      }
    }
  }
}
