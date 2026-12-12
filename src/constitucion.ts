import type {StructureKit} from './towers.ts'
import {face} from './masonry.ts'
import {local,lantern} from './park-kit.ts'
import {allegory} from './bronzes.ts'

const pi=Math.PI,ivory='#f7e8ca',pink='#c98264',stone='#e4bc90',dark='#37444a',roof='#53716d',gold='#cb974a'
export function claretianos(k:StructureKit,near:boolean){
  const x=-74.14,z=2304.2,a=-.026
  const {block:b,post,opening,shaft}=face(k,x,z,a)
  const pt=(u:number,v:number)=>local(x,z,a,u,v)
  function spire(u:number,y:number,v:number,r:number,h:number,color:string){
    const [px,pz]=pt(u,v)
    k.spire(px,y,pz,r,h,color)
  }
  function lancet(u:number,y:number,v:number,w:number,h:number,tint:string){
    b(u,y+h*.45,v,w,h*.9,.17,tint)
    for(const e of [-1,1]){
      b(u+e*w*.54,y+h*.436,v+.07,.192,h*.91,.287,ivory)
      b(u+e*w*.284,y+h*.883+w*.286,v+.115,.186,w*.884,.251,ivory,0,0,e*.692)
      b(u+e*w*.218,y+h*.906+w*.128,v-.024,w*.51,w*.679,.19,tint,0,0,e*.661)
    }
    for(let j=-2;j<=2;j++)b(u+j*w*.165,y+h*.441,v+.13,.048,h*.89,.076,stone)
    for(let j=0;j<4;j++)b(u,y+h*(.15+.194*j),v+.133,w,.047,.059,stone)
  }
  if(!near){
    b(0,8.82,-22.44,32.2,17.64,45.32,pink)
    b(0,18.6,-22.44,16.46,7.11,45.32,stone)
    for(const e of [-1,1]){
      b(e*4.35,24.42,-22.34,10.337,.49,46.03,roof,0,0,-e*.558)
      b(e*12,17.59,-22,9.48,.482,44.96,roof,0,0,-e*.35)
    }
    for(let i=-12;i<=12;i++)b(i*.66,23.521,-.062,.68,2.98+(12-Math.abs(i))*.644,.794,pink)
    k.solids.push({x,z:z-22.4,w:32.2,d:45.32,h:26.99,rotation:a})
  }
  for(const e of [-1,1]){
    const u=e*11.77
    if(!near){
      b(u,15.44,-2.52,8.22,30.88,8.22,pink)
      for(const h of [.63,9.03,18.71,22,30.69])b(u,h,-2.52,8.73,.477,8.73,ivory)
      post(u,32.59,-2.52,3.481,4.34,stone)
      spire(u,42.57,-2.52,3.92,16.3,roof)
      post(u,51.8,-2.52,.133,2.68,gold)
      b(u,52.37,-2.52,1.67,.145,.168,gold)
      const [px,pz]=pt(u,-2.52)
      k.solids.push({x:px,z:pz,w:8.49,d:8.49,h:53.1,rotation:a})
    }
    for(const s of [-1,1])for(const f of [-1,1]){
      const m=u+s*3.72,v=-2.52+f*3.72
      if(!near){
        b(m,16.19,v,1.291,32.38,1.291,stone)
        spire(m,34.76,v,.877,5.47,roof)
      }else{
        for(const h of [2.14,8.22,17.33,21.49,29.59,31.49])b(m,h,v,1.53,.26,1.53,ivory)
        post(m,36.19,v,.077,2.84,ivory)
      }
    }
    if(!near)continue
    for(let j=0;j<12;j++){
      const r=j*pi/6
      b(u+Math.sin(r)*1.973,42.481,-2.52+Math.cos(r)*1.973,.078,16.78,.091,'#8ca394',r,-.234)
    }
    for(let j=0;j<4;j++){
      const f=face(k,...pt(u,-2.52),a+j*pi/2,4.171)
      for(const m of [-1.23,1.23]){
        f.opening(m,22.773,.124,1.78,4.41,stone,.885)
        for(let l=0;l<13;l++)f.block(m,23.04+l*.302,.398,1.76,.189,.25,dark,0,-.314)
      }
      for(let m=-6;m<=6;m++)f.block(m*.524,30.079,.173,.229,.487,.386,ivory)
    }
    lancet(u,10.03,1.724,3.11,6.663,'#344a60')
    opening(u,.436,1.868,2.57,4.14,ivory,1.263,true,'#754633')
    for(let i=0;i<7;i++){
      const f=face(k,...pt(e*16.19,-9.36-i*5.66),a+e*pi/2)
      f.opening(0,4.09,.14,2.266,7.771,stone,1.093)
      f.block(2.625,8.34,.131,1.1,16.68,1.68,stone)
      f.block(2.625,16.97,.223,1.244,.728,1.73,ivory)
    }
  }
  if(!near)return
  for(let i=-1;i<=1;i++){
    opening(i*4.24,.612,.583,3.01,4.83,ivory,1.489,true,'#583d33')
    for(const e of [-1,1])shaft(i*4.24+e*1.78,.623,1.033,.183,4.77,stone)
    lancet(i*3.43,8.334,.488,2.24,3.4,'#2d4359')
  }
  for(let j=0;j<48;j++){
    const t=j*pi/24
    for(const r of [3.313,3.678])b(r*Math.cos(t),17.395+r*Math.sin(t),.664,.519,.224,.362,ivory,0,0,t+pi/2)
    if(j%3===0){
      b(1.634*Math.cos(t),17.395+1.634*Math.sin(t),.491,3.343,.714,.213,j%2?'#335171':'#713945',0,0,t)
      b(1.634*Math.cos(t),17.395+1.634*Math.sin(t),.674,3.343,.095,.18,ivory,0,0,t)
    }
  }
  for(const e of [-1,1]){
    b(e*4.31,23.93,.71,10.89,.474,.781,ivory,0,0,-e*.735)
    for(let j=0;j<9;j++)b(e*(.491+j*.912),27.73-j*.818,.742,.287,.559,.392,stone)
  }
  post(0,28.681,.531,.123,3.17,gold)
  b(0,29.113,.53,1.691,.168,.182,gold)
  for(let j=0;j<5;j++)b(0,.191+j*.107,3.39-j*.36,15.56,.141,3.64,'#aea69b')
}

export function interchange(k:StructureKit,near:boolean){
  const x=-102.12,z=2584.1,a=.015
  const {block:b,post}=face(k,x,z,a)
  const trim='#d9e5e0',steel='#69828b',blue='#244b64'
  // A shallow barrel vault across the mapped transfer hall.
  if(!near){
    k.solids.push({x,z,w:56.44,d:36.12,h:12.72,rotation:a})
    for(let i=-10;i<=10;i++){
      const t=i*.068
      b(0,8.472+19.81*(Math.cos(t)-.777),28.22*Math.sin(t),56.89,.143,2.037,i%2?'#6197ae':'#77a7b8',0,t*.766)
    }
  }
  for(const side of [-1,1]){
    const f=face(k,x,z,a+(side===1?0:pi),18.092)
    if(!near){
      f.block(0,4.268,-.228,56.56,8.528,.481,blue)
      f.block(0,8.353,.644,58.4,.362,2.866,trim)
      for(let i=-6;i<=6;i++)f.post(i*4.657,4.235,.484,.23,8.47,trim)
      continue
    }
    for(let i=-17;i<=17;i++){
      const u=i*1.586
      f.block(u,4.003,.144,1.511,7.94,.116,i%3?'#477a8f':'#628b97')
      f.block(u-.775,4.17,.272,.089,8.261,.148,steel)
      for(const y of [.44,1.53,2.82,4.19,5.61,6.97])f.block(u,y,.267,1.581,.071,.162,trim)
    }
    for(const u of [-17,0,17]){
      f.block(u,2.221,.636,9.778,4.441,.271,'#22323a')
      for(let j=-3;j<=3;j++)f.block(u+j*1.421,1.803,.853,.101,3.608,.171,trim)
      f.block(u,3.895,.957,10,.973,.32,'#ffce25')
      const [px,pz]=local(x,z,a+(side===1?0:pi),u,19.247)
      k.logo(u?'SUBTE   C':'CONSTITUCIÓN',px,3.896,pz,7.67,.713,a+(side===1?0:pi),dark)
    }
  }
  if(!near)return
  for(let j=-14;j<=14;j++){
    const u=j*2.023
    for(let i=-10;i<=10;i++){
      const t=i*.068,h=8.652+19.81*(Math.cos(t)-.777),v=28.22*Math.sin(t)
      b(u,h,v,.131,.16,2.034,trim,0,t*.766)
      if(!j)b(0,h,v,56.94,.12,.099,steel)
      if(Math.abs(j)===14){
        const H=h-7.914
        b(u,H*.5+8,v,.272,H,1.94,'#5891a5')
        b(u,4.29,v,.451,8.57,1.914,i%2?blue:steel)
      }
    }
  }
  for(const e of [-1,1])for(let j=-3;j<=3;j++)post(j*8.3,.647,e*21.54,.091,.944,steel)
}

export function plazaConstitucion(k:StructureKit,near:boolean){
  const x=-169,z=2595
  if(!near){
    k.solids.push({x,z,w:4.86,d:4.86,h:7.94,rotation:0})
    for(let i=0;i<5;i++)k.box(x,.41+.21*i,z,6.94-.81*i,.232,6.94-.81*i,'#afa491')
    k.box(x,2.94,z,2.77,3.58,2.77,stone)
    k.box(x,4.737,z,3.33,.38,3.33,ivory)
  }else{
    k.logo('ALBERDI',x,3.281,z+1.41,2.17,.383,0,dark)
    for(let i=0;i<4;i++){
      const f=face(k,x,z,i*pi/2)
      for(let j=0;j<8;j++)f.block(0,1.59+j*.44,1.389,2.78,.019,.029,'#af9074')
    }
  }
  allegory(k,near,x,z,0,4.891,1.587,1)
  // Flank the lawn and existing pedestrian crossings towards the station.
  for(const e of [-1,1])for(let i=0;i<6;i++){
    const px=-116+e*23.2,pz=2376+i*26.7
    if(!near)lantern(k,px,pz,4.394)
    else{
      const {block:b}=face(k,px,pz+4,-e*pi/2)
      for(let l=0;l<6;l++)b(0,.664,.108*l,2.41,.08,.091,'#a56640')
      for(let l=0;l<4;l++)b(0,.781+.118*l,.045,2.41,.094,.078,'#ae7750')
      for(const s of [-1,1])b(s*.898,.438,.301,.138,.486,.544,dark)
    }
  }
}
