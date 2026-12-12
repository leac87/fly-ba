import * as T from 'three'
import {Batch,paint,panel} from './shapes'
import type {Solid} from './flight'

const pi=Math.PI
const stone='#e1d4be',light='#f2e6cd',shadow='#b8a58e',bronze='#363632',brass='#b08247'
const glass='#263d4b',lead='#535e65'
const round=new T.CylinderGeometry(1,1,1,40)
const step=new T.BoxGeometry(1,1,1)

// A local frame for the east-facing façades along Bolívar and Entre Ríos.
function facade(b:Batch,x:number,z:number){
  return (u:number,y:number,v:number,w:number,h:number,d:number,c:string,tilt=0)=>
    b.add(step,x+v,y,z-u,w,h,d,c,pi/2,0,tilt)
}
function plaque(text:string,secondary=''){
  return paint(1024,182,c=>{
    const g=c.createLinearGradient(0,0,1010,120)
    g.addColorStop(0,'#786044');g.addColorStop(.38,'#dcb775');g.addColorStop(.7,'#bc915c');g.addColorStop(1,'#866d48')
    c.fillStyle=g;c.fillRect(0,0,1024,182)
    c.strokeStyle='#69502f';c.lineWidth=7;c.strokeRect(10,10,1004,162)
    c.textAlign='center';c.fillStyle='#342c26'
    c.font='bold 62px Georgia';c.fillText(text,512,secondary?139:115,941)
    c.font='bold 38px Georgia';c.fillText(secondary,512,64,865)
    for(const x of [26,998])for(const y of [25,157]){c.beginPath();c.arc(x,y,6,0,2*pi);c.fill()}
  })
}

// Three recessed, round-headed portals. The smaller metal plaques sit on
// the rusticated piers, above the grey granite base.
function colegio(group:T.Group,b:Batch){
  const x=694.5,z=840.5
  const box=facade(b,x,z)
  const arch=paint(768,1024,c=>{
    c.fillStyle=stone;c.fillRect(0,0,768,1024)
    c.fillStyle='#a79276'
    for(let y=26;y<1024;y+=73)c.fillRect(0,y,768,4)
    const g=c.createLinearGradient(0,0,0,1024)
    g.addColorStop(0,'#1d1919');g.addColorStop(.6,'#161d20');g.addColorStop(1,'#504434')
    for(const [r,fill] of [[369,'#c4b193'],[358,'#f3e6cd'],[339,'#b5a386'],[320,g]] as const){
      c.fillStyle=fill
      c.beginPath();c.arc(384,410,r,pi,pi*2);c.lineTo(384+r,1024);c.lineTo(384-r,1024);c.fill()
    }
    c.strokeStyle='#42443f';c.lineWidth=6
    for(let n=0;n<17;n++){
      const a=pi*n/16
      c.beginPath();c.moveTo(384,410);c.lineTo(384+316*Math.cos(a),410-316*Math.sin(a));c.stroke()
    }
    for(const r of [92,108,262,277,304]){
      c.beginPath();c.arc(384,410,r,pi,2*pi);c.stroke()
    }
    c.fillStyle='#423934'
    for(let i=0;i<6;i++)c.fillRect(90+i*100,429,89,595)
    c.strokeStyle='#232426';c.lineWidth=8
    for(let i=0;i<6;i++)c.strokeRect(102+i*100,465,61,300)
  })
  const name=plaque('COLEGIO NACIONAL DE BUENOS AIRES','UNIVERSIDAD DE BUENOS AIRES')
  box(0,14.25,.22,34.58,28.5,.85,stone)
  box(0,5,.69,34.42,9.98,.22,stone)
  for(const u of [-9.7,0,9.7]){
    panel(group,arch,x+.81,4.59,z-u,5.55,7.13,pi/2)
    // Small voussoirs around the reveal.
    for(let i=0;i<21;i++){
      const a=pi*(i+.5)/21
      box(u+2.64*Math.cos(a),5.3+2.64*Math.sin(a),.886,.38,i===10?.87:.51,.19,i%3?stone:light,a-pi/2)
    }
    for(let i=0;i<6;i++){
      const half=2.48+(5-i)*.173
      box(u,.199+i*.148,1.06,half*2,.157,1.01+(5-i)*.57,'#a8a4a0')
      const rise=.199+i*.148
      box(u,rise+.073,1.565+(5-i)*.285,half*2,.033,.088,'#d9d7cd')
      box(u,rise-.013,1.568+(5-i)*.285,half*2,.043,.056,'#756d63')
      for(const side of [-1,1]){
        const radius=.26+(5-i)*.263
        b.add(round,x+1.27,rise,z-u-side*(half-.25),radius,.153,radius,'#a5a29f')
      }
    }
    for(const s of [-1,1]){
      box(u+s*2.52,3.13,.92,.32,4.31,.31,light)
      box(u+s*2.16,2.49,1.03,.11,3.06,.13,bronze)
      for(let j=0;j<11;j++){
        const k=.078+j*.188,h=2.48+.32*Math.cos(.32*j)
        box(u+s*k,1.02+h/2,1.01,.048,h,.055,'#202933')
        b.oval(x+1.01,1.04+h,z-u-s*k,.043,.083,.043,bronze)
      }
      for(const y of [1.14,1.32,2.9,3.13])box(u+s*1.08,y,1.03,2.16,.065,.09,'#31383b')
      box(u+s*.17,2.17,1.1,.053,.43,.08,brass)
    }
    box(u,8.07,1.06,.46,.69,.32,light)
  }
  for(const u of [-14.54,-4.85,4.85,14.54]){
    box(u,.67,.84,4.56,1.23,.46,'#a4a29b')
    for(let i=0;i<15;i++)box(u,1.55+i*.552,.84,4.43,.51,.42,i%3===1?'#dccdb8':stone)
    for(const y of [1.35,1.64,2.62,2.93,3.45,9.04])box(u,y,1,4.55,.138,.5,light)
    for(let k=-9;k<=9;k++)b.oval(x+1.12,3.184,z-u+k*.225,.102,.176,.126,stone)
    for(const side of [-1,1])box(u+side*2.07,5.3,1.062,.158,7.21,.17,light)
    b.oval(x+1.08,5.99,z-u,.23,.66,.43,shadow)
    b.oval(x+1.222,5.99,z-u,.17,.52,.33,stone)
    box(u,2.13,1.096,2.2,.398,.11,bronze)
    panel(group,name,x+1.157,2.13,z-u,2.16,.374,pi/2,0,true)
  }
  for(let j=-3;j<=3;j++){
    const u=j*4.72
    for(const y of [12.95,19.12]){
      box(u,y,.78,3.34,5.25,.25,shadow)
      box(u,y,.94,2.94,4.97,.2,glass)
      for(const k of [-1,0,1])box(u+k*.73,y,1.05,.069,4.94,.09,bronze)
      box(u,y+.98,1.06,2.93,.091,.086,bronze)
    }
    for(let j=-6;j<=6;j++)box(u+j*.26,10.95,1.39,.045,1.25,.08,bronze)
    box(u,11.56,1.39,3.34,.07,.14,bronze)
  }
  for(let j=0;j<=7;j++){
    const u=(j-3.5)*4.72
    b.column(x+1.29,16.33,z-u,.572,11.87,stone)
    for(const y of [10.44,10.89,21.55,22.09]){
      b.column(x+1.29,y,z-u,.76,.29,light)
      box(u,y+.19,1.29,1.62,.172,1.58,stone)
    }
  }
  for(const y of [9.41,10.01,22.45,23.15,24.91,27.33])box(0,y,.97,35.87,.41,2.64,light)
  box(0,23.96,.96,35,1.34,1.77,stone)
  for(let j=-7;j<=7;j++)box(j*2.28,26.12,.92,1.88,1.48,1.46,shadow)
  // Mansard roof and the traditional iron cresting.
  b.add(new T.CylinderGeometry(.67,1,1,4,1,false,pi/4),687,33.45,z,15,12.8,25,lead)
  for(let j=-5;j<=5;j++)box(j*2.97,30.91,-.31,1.49,2.91,1.88,stone)
  box(0,39.6,-6.9,24.17,.49,14.7,lead)
  for(let i=-25;i<=25;i++)box(i*.46,40.21,-.17,.066,1.12,.066,bronze)
  box(0,40.62,-.17,23.38,.072,.08,bronze)
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      const u=side*(19.71+4.44*i)
      box(u,13.55,-.34,4.44,27.02,.56,stone)
      for(let k=0;k<16;k++)box(u,.44+k*.54,.01,4.43,.49,.22,stone)
      for(const y of [4.48,12.98,19.24]){
        box(u,y,.15,2.87,4.86,.29,glass)
        for(let j=-4;j<=4;j++)box(u+j*.308,y,.36,.05,4.79,.09,bronze)
      }
      b.column(x+.3,16.02,z-u-2.06,.47,12.25,stone)
      for(const y of [1.18,9.23,9.83,22.5,23,26.5])box(u,y,.18,4.48,.31,1.7,light)
    }
  }
}

export function heritage(group:T.Group,b:Batch,solids:Solid[]){
  colegio(group,b)
  solids.push({x:694.5,z:840.5,w:2.2,d:34.6,h:28,rotation:0})
}

