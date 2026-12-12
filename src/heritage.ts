import * as T from 'three'
import {avenueLandmarks} from './avenues'
import {devotoSchool} from './devoto'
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

function turn(b:Batch,x:number,z:number,sections:number[][],color:string,sides=48){
  const shape=new T.LatheGeometry(sections.map(([y,r])=>new T.Vector2(r,y)),sides)
  b.add(shape,x,0,z,1,1,1,color)
}

function congress(b:Batch,solids:Solid[]){
  const x=-1048.25,z=624.75
  const copper='#5c9580',green='#427767'
  const disc=(y:number,r:number,h:number,tint=stone)=>b.add(round,x,y,z,r,h,r,tint)
  disc(30,16.7,14.8)
  disc(43,13.31,15,shadow)
  for(let i=0;i<24;i++){
    const a=pi*i/12,s=Math.sin(a),c=Math.cos(a)
    b.box(x+13.23*s,42.67,z+13.23*c,1.86,9.77,.41,glass,a)
    const m=a+pi/24,dx=Math.sin(m),dz=Math.cos(m)
    b.column(x+14.52*dx,42.77,z+14.52*dz,.66,10.91,stone)
    for(const h of [37.76,47.64])b.column(x+14.52*dx,h,z+14.52*dz,.84,.6,light)
    b.box(x+15.6*dx,51.51,z+15.6*dz,.77,2.25,1.02,light,a)
  }
  for(const y of [32.15,35.61,36.68,48.62,49.88,51.77])disc(y,16.24,.97,light)
  const dome=[[51.9,15.48],[53.6,15.41],[57.8,14.81],[61.86,13.37],[65.7,11.06],[68.94,7.94],[71.5,3.92]]
  turn(b,x,z,dome,copper,64)
  for(let i=0;i<16;i++){
    const a=i*pi/8
    for(let j=1;j<dome.length;j++){
      const [u,r]=dome[j-1],[v,t]=dome[j]
      const radius=(r+t)/2
      b.box(x+Math.sin(a)*radius,(u+v)/2,z+Math.cos(a)*radius,.34,Math.hypot(v-u,r-t)+.1,.34,green,a,Math.atan2(t-r,v-u))
    }
    if(i%2===0){
      b.box(x+15.22*Math.sin(a),55.58,z+15.22*Math.cos(a),1.55,2.78,.96,green,a)
      b.box(x+15.72*Math.sin(a),55.58,z+15.72*Math.cos(a),.93,2.02,.18,glass,a)
    }
  }
  disc(71.42,4.51,1,copper);disc(74.11,2.74,5,glass)
  for(let i=0;i<8;i++)b.column(x+3.06*Math.sin(i*pi/4),74,z+3.06*Math.cos(i*pi/4),.26,4.62,green)
  disc(76.52,3.91,.76,green)
  b.oval(x,76.94,z,3.27,2.23,3.27,copper)
  b.spire(x,79.3,z,.87,2.21,green)
  for(const side of [-1,1]){
    const u=side*33.27
    const wing=facade(b,-1003.4,621.25)
    wing(u,2.46,-2.01,37.77,4.96,4.78,'#bfb39e')
    for(const y of [.62,4.83,5.19,20.6])wing(u,y,-1.47,37.81,.23,4.59,light)
    for(let k=0;k<9;k++){
      const a=side*(16.29+k*4.19)
      wing(a,2.6,.431,2.18,1.62,.14,'#625a4f')
      for(let m=-2;m<=2;m++)wing(a+m*.329,2.6,.54,.071,1.69,.08,'#49493f')
      wing(a,3.49,.49,2.74,.19,.39,stone)
    }
    for(let k=0;k<5;k++){
      const a=side*(16.16+k*4.23)
      b.column(-1004.18,12.61,621.25-a,.63,14.73,'#ede2c5')
      for(const h of [5.66,19.36])b.column(-1004.18,h,621.25-a,.86,.62,stone)
    }
    wing(side*43.57,27.81,-1.38,16.74,.45,4.48,light)
    wing(side*43.57,25.25,-1.8,16.45,.19,5.13,stone)
    wing(side*24.78,24.38,-1.47,20.66,.43,4.57,stone)
  }
  // Six columns support the projecting ceremonial portico.
  const box=facade(b,-1006,623)
  box(0,13.7,-3,31,27.27,6.02,stone)
  // The top landing must support the full footprint of the column plinths.
  // Keep the foot of the stairs on the pavement line while tapering towards it.
  for(let i=0;i<19;i++){
    const depth=11.9-i*.196
    box(0,.24+i*.198,depth/2-2.35,28,.32,depth,i%2===1?'#aca594':'#cec4ae')
  }
  box(0,3.784,2.85,28,.387,5.78,stone)
  for(let i=-2;i<=2;i++){
    const u=i*4.72
    box(u,8.15,.22,2.92,9,.57,bronze)
    box(u,16.43,.3,2.92,5.1,.64,glass)
  }
  for(let i=0;i<6;i++){
    const u=(i-2.5)*4.72
    box(u,4.059,4,3.23,.351,3.23,light)
    b.column(-1002,13.04,623-u,1.11,18.15,light)
    for(const y of [4.54,5.3,20.75,21.81]){
      b.column(-1002,y,623-u,1.46,.63,stone)
      box(u,y+.34,4,3.14,.29,3.14,light)
    }
  }
  for(const y of [22.73,23.82,25.46,26.24])box(0,y,1.5,31.93,1.15,10.23,light)
  for(const side of [-1,1]){
    box(side*7.6,29.05,1,16.7,1.02,10,light,-side*.312)
    for(let i=0;i<14;i++)box(side*(i+.5)*1.04,27.3,1,1.04,7.17-.38*i,7.7,stone)
  }
  for(const side of [-1,1])box(side*15.4,14,2,1.84,24,7.06,stone)
  for(let i=-20;i<=20;i++)box(i*.724,25.03,6.63,.31,.59,.43,light)
  // Quadriga silhouette and chariot.
  for(const side of [-1.5,-.5,.5,1.5]){
    const v=623+side*1.8
    b.oval(-1003,33.8,v,2.1,.93,.68,'#3a5b53')
    b.box(-1001.69,35.04,v,.77,2.32,.84,green,0,0,-.33)
    b.oval(-1001.02,36.06,v,.87,.57,.44,green)
    for(const foot of [-1,1])b.box(-1003+foot,32.72,v,.34,2.02,.44,green,0,0,-.32*foot)
  }
  b.oval(-1007,34.87,623,1.61,3.3,1.87,green)
  b.oval(-1007,38.49,623,.74,.87,.74,green)
  solids.push({x,z,w:31,d:31,h:72,rotation:0},{x,z,w:7,d:7,h:80,rotation:0},
    {x:-1006,z:623,w:12,d:32,h:37,rotation:0})
}

function towers(b:Batch,solids:Solid[]){
  // Teatro Colón from Cerrito. Keep the fly tower well behind the lower
  // entrance and build out the roof so it reads correctly from above.
  const entry=facade(b,-72.32,-300.55)
  entry(0,29.26,-6.95,40.5,6.56,2.95,'#cbb599')
  for(let u=-17;u<=17;u+=3.4){
    entry(u,29.27,-5.31,1.93,4.17,.51,'#7e6b5a')
    entry(u,29.31,-4.94,1.37,3.42,.41,'#c4ae92')
  }
  entry(0,32.45,-5.69,40.61,.29,2.24,stone)
  entry(0,2.57,-.71,59.61,5.2,2.45,'#d0b895')
  for(let i=-6;i<=6;i++){
    const u=i*4.45
    entry(u,2.29,.65,2.65,4.21,.54,shadow)
    entry(u,2.28,1,2.19,3.97,.31,'#393a35')
    for(const side of [-1,1]){
      entry(u+side*.461,2.04,1.2,.81,2.74,.16,'#655044')
      entry(u+side*.457,2.81,1.31,.67,.95,.12,'#283337')
    }
  }
  for(const y of [4.99,9.05,17.53,23.27])entry(0,y,-.49,59.87,.23,3.31,light)
  for(const u of [-26.73,-20.34,-6.96,6.96,20.34,26.73])entry(u,13.2,-.39,.41,16.65,3.21,stone)
  entry(0,5.16,1.89,14.14,.4,5.53,lead)
  for(const u of [-6.6,6.6])b.column(-68.35,2.53,-300.55-u,.123,5,bronze)
  for(const side of [-1,1])entry(side*9.78,37.72,-35.4,22.68,.6,50,lead,-side*.45)
  solids.push({x:-106,z:-300.55,w:50,d:39,h:42,rotation:0},{x:-72,z:-300.55,w:4,d:60,h:23,rotation:0})
  // Palacio Barolo, with its narrowing lantern and lighthouse.
  const x=-420,z=624
  const limestone='#efe1c2'
  turn(b,x,z,[[40,13.1],[51.5,13.1],[55,11.66],[63,10.5],[66.1,9.34],[76.92,9.34],[79,8.21],[81,7.6]],limestone,16)
  for(const y of [51,55,62,66,71,76.27,79.42]){
    const r=y<54?13.48:y<66?11.23:y<79?9.75:8.61
    b.add(round,x,y,z,r,.62,r,stone)
    for(let i=0;i<16;i++){
      const a=i*pi/8
      b.box(x+(r-.45)*Math.sin(a),y-1.75,z+(r-.45)*Math.cos(a),1.62,2.64,.7,glass,a)
    }
  }
  turn(b,x,z,[[79.5,8.3],[83.21,7.4],[86.46,5.26],[89.97,3.33],[91.62,3.41]],'#697b70',16)
  b.add(round,x,92,z,3.6,1,3.6,limestone)
  b.add(round,x,94,z,2.55,3.43,2.55,'#f9df96')
  for(let i=0;i<8;i++)b.column(x+2.55*Math.sin(i*pi/4),94,z+2.55*Math.cos(i*pi/4),.15,3.5,bronze)
  b.spire(x,97.57,z,3.3,4.23,'#51514a')
  solids.push({x,z,w:24,d:24,h:79,rotation:0},{x,z,w:11,d:11,h:100,rotation:0})
  // Edificio Kavanagh, narrow central tower and stepped side wings.
  const angle=-.36,c=Math.cos(angle),s=Math.sin(angle)
  function tower(offset:number,width:number,depth:number,top:number){
    const u=682+offset*c,v=-886-offset*s
    b.box(u,top*.5,v,width,top,depth,'#e3dac0',angle)
    b.box(u,top,v,width+.45,.56,depth+.45,light,angle)
    for(let y=35;y<top-1.9;y+=3.57){
      for(const side of [-1,1]){
        const h=side*depth/2
        b.box(u+s*h,y,v+c*h,width-.68,1.58,.15,'#44595c',angle)
        b.box(u+side*width*c/2,y,v-side*width*s/2,.19,1.58,depth-.53,'#44595c',angle)
        for(const j of [-1,0,1])b.box(u+s*h+j*c*width*.25,y,v+c*h-j*s*width*.25,.55,1.64,.24,stone,angle)
      }
    }
    solids.push({x:u,z:v,w:width,d:depth,h:top,rotation:angle})
  }
  for(const side of [-1,1]){
    tower(side*14.8,9.22,14.5,68.5)
    tower(side*9,6.74,19.6,87.8)
  }
  tower(0,12.03,21.6,104.48)
  tower(0,9,14.6,111.7)
  tower(0,6,9,117.55)
  b.column(682,120,-886,.28,7.9,lead)
}

export function heritage(group:T.Group,b:Batch,solids:Solid[]){
  colegio(group,b)
  devotoSchool(group)
  avenueLandmarks(group)
  congress(b,solids)
  towers(b,solids)
  solids.push({x:694.5,z:840.5,w:2.2,d:34.6,h:28,rotation:0})
}

