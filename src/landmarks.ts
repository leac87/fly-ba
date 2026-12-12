import * as T from 'three'
import {mujerAxis,bridgePoint,deckTop,pivot,rise,lean,piers,stays} from './puente'
import {Batch,paint,random,panel} from './shapes'
import type {Solid} from './flight'
const pi=Math.PI, white='#fff8e8',pink='#e19583',coral='#b56152',sand='#dbc49f'
export function landmarks(group:T.Group,b:Batch,solids:Solid[]){
  const rng=random(44)
  const shape=(x:number,z:number,w:number,d:number,h:number,color:string,rotation=0)=>{
    b.box(x,h/2,z,w,h,d,color,rotation)
    solids.push({x,z,w,d,h,rotation})
  }
  // Plaza de Mayo now follows the mapped plots and census palms.
  // Cathedral, with a neoclassical portico and green dome.
  shape(742,448,46,84,16.4,'#d3bca4')
  b.box(742,16.5,448,46,0.8,85,sand)
  b.box(742,14.85,492.22,45.5,2.56,6.24,'#cbaf94')
  b.box(742,.2,494.8,48,.35,9.81,'#ac9c88')
  for(let j=0;j<5;j++)b.box(742,.28+.134*j,497.51-j*.34,46.63,.15,2.66,'#dac8ae')
  solids.push({x:742,z:493,w:46,d:8,h:20,rotation:0})
  // Complete the obscured part of the scan with the twelve free-standing
  // shafts. The four-metre spacing comes from peaks along the surveyed face.
  for(let i=0;i<12;i++){
    const x=742.35+(i-5.5)*3.94,z=495.65-(i-5.5)*.132
    b.column(x,7.05,z,.85,12.7,'#e9d7b9')
    for(const y of [1.13,1.43,12.12,12.51,13.21])b.column(x,y,z,1.062,.29,'#efe1c0')
    b.box(x,12.91,z,2.13,.69,2.13,'#d2bb9b')
    b.box(x,.806,z,2.15,.44,2.15,'#dfcbb1')
    for(const side of [-1,1])b.oval(x+side*.94,12.93,z+.91,.32,.33,.25,'#e8d4b1')
  }
  for(let k=-2;k<=2;k++){
    const x=742.35+k*7.88
    b.box(x,5.32,490.21,4.58,9.2,.61,'#ac9575')
    b.box(x,4.93,490.59,3.48,8.4,.33,'#47362b')
    for(const v of [-.83,.83])for(const y of [2.82,6.91]){
      b.box(x+v,y,490.79,1.35,3.53,.21,'#6b4e3c')
      b.box(x+v,y,490.91,1.12,3.21,.18,'#3c322d')
    }
  }
  b.box(742.35,13.43,493.93,46.21,.49,7.54,'#ebdcbd')
  b.box(742.35,15.36,493.71,46.15,.22,8.45,'#e5cfaa')
  b.box(741,20,450,34,3.3,69,'#bb644a')
  b.column(740,24,440,12,8,'#e6d4b7')
  b.oval(740,28,440,12.5,9,12.5,'#749381')
  b.column(740,38,440,1.8,3,white)
  // Cabildo. Keep the arcades, clock stage and red tiled ridge at
  // distinct depths behind the surveyed east elevation.
  shape(693.7,595,17.72,31.6,11.05,'#eee1ca')
  for(const side of [-1,1]){
    b.box(693.64+side*4.42,12.29,595,9.61,.3,31.8,'#ae593e',0,0,-side*.275)
    b.box(693.53,11.15,595+side*15.65,17.91,.36,.29,white)
    for(let j=-1;j<=1;j++)for(const y of [3.03,8.35])
      b.box(693.4+j*4.4,y,595+side*15.83,1.84,3.48,.21,'#384050')
  }
  b.box(699.21,15.82,595,6.83,21.01,6.63,'#eee3d1')
  for(const y of [15.11,20.91,26.21])b.box(699.13,y,595,7.06,.4,6.96,white)
  b.oval(699.25,26.31,595,3.25,3.22,3.21,'#ead7ae')
  b.spire(699.33,30.36,595,.22,2.01,'#4e555b')
  solids.push({x:700,z:595,w:10,d:7,h:30.2,rotation:0})
  b.box(703.25,5.42,595,3.85,.24,31.7,'#463833')
  for(let j=-43;j<=43;j++)b.box(705.08,6.08,595+j*.36,.044,1.14,.043,'#27272c')
  b.box(705.08,6.65,595,.07,.079,31.7,'#363034')

  const half=new T.TorusGeometry(1.434,.128,6,24,pi)
  const inset=new T.CircleGeometry(1.48,32,0,pi)
  for(const u of [0,-7.48,7.48,-12.19,12.19])for(const y of [0,5.54]){
    const z=595-u
    b.box(702.92,y+1.55,z,.2,3.23,3.01,'#393432')
    b.add(inset,703.04,y+3.105,z,1,1,1,'#2f3030',pi/2)
    for(const dir of [-1,1]){
      b.box(704.03,y+1.58,z+dir*1.42,2.03,3.16,.21,'#f2e5cb')
      b.box(704.07,y+3.068,z+dir*1.42,2.29,.19,.53,white)
      b.box(703.22,y+1.49,z+dir*.62,.33,2.96,1.14,'#6d4f39')
      b.box(703.39,y+1.47,z+dir*.62,.11,2.53,.89,'#41352e')
    }
    b.add(half,705.035,y+3.108,z,1,1,1,white,pi/2)
    b.box(705.103,y+4.54,z,.38,.53,.34,white)
    for(let r=0;r<15;r++){
      const a=pi*(r+.5)/15
      b.box(703.91,y+3.11+1.42*Math.sin(a),z-1.42*Math.cos(a),.32,.245,2.12,'#d7c8aa',pi/2,0,a+pi/2)
    }
  }
  for(const y of [5.16,11.36])b.box(704.52,y,595,1.47,.25,31.72,white)
  const clock=paint(256,256,c=>{
    c.translate(128,128)
    c.beginPath();c.arc(0,0,125,0,2*pi);c.fillStyle='#776452';c.fill()
    c.beginPath();c.arc(0,0,110,0,2*pi);c.fillStyle='#faf2db';c.fill()
    c.fillStyle='#2d302b'
    for(let k=0;k<12;k++){c.rotate(pi/6);c.fillRect(-4,-107,8,17)}
    c.rotate(-.89);c.fillRect(-6,-62,12,77);c.rotate(1.95);c.fillRect(-4,-87,8,104)
  })
  panel(group,clock,705.43,19.91,595,2.28,2.28,pi/2,0,true)
  b.box(704.57,26.61,595,1.53,.38,7.04,white)
  for(const y of [15.35,20.97])b.box(704.28,y,595,2.11,.28,7.15,white)
  b.box(704.701,22.91,595,.46,3.18,1.61,'#323844')
  b.box(705.21,22.88,595,.12,2.47,.064,'#806048')
  b.spire(705.21,22.49,595,.446,.8,'#be934f')
  // The two wings and the central arch of Casa Rosada face the square.
  shape(1013,546,75,105,18,pink)
  b.box(1013,18.25,546,76,1,106,'#efae8e')
  for(const [z,w,h] of [[510,18,16],[532,24,16],[558,26,20.6],[578.5,14,17.3],[588,14,17.1]]){
    b.box(979.31,h/2,z,11.58,h,w,pink)
    b.box(979.3,h+.08,z,12.55,.4,w,'#ffc3a2')
  }
  for(const z of [523,589]){
    b.box(980,17,z,11.62,3.6,11.7,'#cf836d')
    b.oval(980,19,z,5.78,3.86,6.13,'#884a3b')
    b.column(980,22.32,z,.26,2.88,'#995144')
  }
  solids.push({x:973,z:548,w:7,d:94,h:22,rotation:0})
  for(const s of [-1,1]){
    const z=546+s*30
    b.box(1018,18.9,z,32,0.25,27,'#735749')
    b.box(1018,19.4,z,26,0.5,21,'#6b8253')
    for(let i=0;i<14;i++)for(let j=0;j<3;j++)b.box(978+i*5,4+j*5.6,546+s*52.6,2,3.4,0.32,coral)
  }
  b.box(980,20.5,557.5,13,1.49,23.99,'#e99273')
  b.column(978,28.1,557.5,0.17,16,white)
  for(const y of [1.1,7.58,13.68]){
    for(const [z,w] of [[526,50],[580,28]]){
      b.box(970.16,y,z,1.79,.21,w,'#ef987d')
      b.box(970.12,y+.19,z,1.86,.158,w,'#ffceb2')
    }
  }
  for(const z of [517.68,528.33,541,545.17,550.79,564.72,571,581.72,592.4])b.box(970.15,7.52,z,.98,13.87,.6,'#ffb49b')
  for(const z of [553.45,561.58]){
    b.column(970.02,4.83,z,.47,9.33,'#ffb297')
    for(const y of [.83,8.73])b.column(970.02,y,z,.67,.46,'#ffc8a3')
  }
  b.add(new T.TorusGeometry(4.04,.31,8,30,pi),969.63,8.47,557.48,1,1,1,'#ffc2a2',-pi/2)
  b.box(970.19,.476,548,2.64,.72,94.8,'#af7265')
  for(const z of [510,581]){
    b.box(1048,11,z,14,22,34,pink)
    b.box(1048,22,z,15,.78,35,'#f8c499')
    for(let j=0;j<6;j++)for(let k=0;k<3;k++){
      b.box(1055.25,4+k*6,z-12.5+j*5,.65,3.72,2.35,'#654043')
      b.box(1055.31,6+k*6,z-12.5+j*5,.93,.6,3.64,'#ffc89c')
    }
  }
  for(let j=-3;j<=3;j++){
    b.column(1053,9.9,546+j*5.3,1.2,19.6,'#f6ac90')
    b.box(1051,10,546+j*5.3,3,14,4,'#874c49')
  }
  b.box(1053,20,546,5,.83,42,'#ffc89c')
  for(let j=0;j<44;j++) {
    const x=748+rng()*165,z=561+(rng()-.5)*9
    b.box(x,1.1,z,.5,1.28,.55,rng()<.5?'#b78356':'#466785')
    b.crown(x,1.89,z,.25,.27,.25,'#8b6447')
  }
  for(const [x,z,r] of [[808,482,5],[790,448,5.4],[690,395,5],[628,355,4.5],[700,476,4.8],[-88,22,4]]){
    const base=solids.reduce((h,o)=>Math.abs(o.x-x)<o.w/2+4&&Math.abs(o.z-z)<o.d/2+4?Math.max(h,o.h):h,0)
    if(base<10)continue
    b.column(x,base+1,z,r,4,sand)
    b.oval(x,base+3,z,r*1.1,r*1.4,r*1.1,'#53666b')
    b.spire(x,base+r*2.3,z,1,6,'#516671')
  }
  // Puente de la Mujer. Build the inclined pylon and each stay in deck coordinates.
  const bridge=new T.Group()
  bridge.position.set(mujerAxis.x,0,mujerAxis.z);bridge.rotation.y=mujerAxis.a
  group.add(bridge)
  const beam=(parent:T.Group,from:number[],to:number[],r:number,r2:number,color:string)=>{
    const p=new T.Vector3(...from),q=new T.Vector3(...to),axis=q.clone().sub(p)
    const piece=new T.Mesh(new T.CylinderGeometry(r2,r,axis.length(),r<0.3?5:14),new T.MeshLambertMaterial({color}))
    piece.position.copy(p.add(q).multiplyScalar(.5))
    piece.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
    piece.castShadow=true
    parent.add(piece)
  }
  // The walking surface, including its two ramps, lives in monuments.ts.
  for(const u of piers){
    const r=u===pivot?5.46:1.81
    beam(bridge,[u,0,0],[u,deckTop-.64,0],r*1.09,r*.85,white)
    const {x,z}=bridgePoint(u)
    b.column(x,.529,z,r*1.115,.373,'#d4cfbd')
    b.column(x,deckTop-1.11,z,r*.919,.333,'#b2b4af')
    solids.push({x,z,w:r*2,d:r*2,h:deckTop,rotation:mujerAxis.a})
  }
  beam(bridge,[pivot,deckTop,0],[pivot+lean,deckTop+rise,0],2.237,.27,white)
  for(const {anchor,top,height} of stays){
    beam(bridge,[top,height,0],[anchor,deckTop+.21,0],.076,.076,'#e4e6e3')
  }
  // The outer stay and the pylon bound the triangular flight obstruction.
  const first=stays[0]
  for(let i=0;i<32;i++){
    const step=(first.top-first.anchor)/32,u=first.anchor+(i+.5)*step
    const h=deckTop+rise*(i+1)/32
    const minY=deckTop+Math.max(0,(u-step*.5-pivot)/lean*rise-1.93)
    solids.push({...bridgePoint(u),w:step,d:u>pivot-2?2.67:.3,h,minY,rotation:mujerAxis.a})
  }
  // Reclaimed brick warehouses on Alicia Moreau de Justo.
  for(const [x,z,h] of [[1369,370,18.9],[1374,496,18.9],[1385,746,19.6],[1390,868,20.7]]){
    for(const side of [-1,1]){
      b.box(x+side*6,h+1.2,z,13,.72,99,'#797876',.044,0,-side*.19)
      for(let k=0;k<10;k++){
        const dz=k*9.8-44
        b.box(x+side*12.71+dz*.044,h/2,z+dz,.65,h,1.1,'#aa6140',.044)
        b.box(x+side*6+dz*.044,h+1.8,z+dz,5,.58,6,'#9da6a1',.044,0,-side*.19)
      }
    }
  }

  // Juana Manso 999, glass office wings framing a central, west-facing courtyard.
  const office=new T.Group()
  office.position.set(1641,0,644);office.rotation.y=0.044
  group.add(office)
  const fa=new Batch()
  for(const [x,z,w,d] of [[14,0,22,122],[-11,-38,28,46],[-11,38,28,46]]){
    fa.box(x,16,z,w,32,d,'#4c869e')
    solids.push({x:1641+x+z*.044,z:644+z-x*.044,w,d,h:35,rotation:.044})
    for(let i=0;i<9;i++)fa.box(x,3.6+i*3.55,z,w+0.55,0.44,d+0.58,i%2?'#b7cede':'#8fb3cb')
    for(const s of [-1,1]){
      for(let j=0;j<=d;j+=3)fa.box(x+s*w/2,16,z-d/2+j,j%12?0.55:1.35,32,0.4,j%12?'#82a6bf':white)
      for(let j=0;j<=w;j+=3)fa.box(x-w/2+j,16,z+s*d/2,0.38,32,0.72,'#bad8dd')
    }
    fa.box(x,32.2,z,w+2,0.95,d+2,white)
    fa.box(x,33.6,z,w*0.63,2.6,d*0.72,'#b2bfbe')
    for(let k=-1;k<=1;k++)fa.box(x,35.3,z+k*7,10,1.1,4,'#d7ddde')
  }
  fa.box(-11,0.75,0,29,1.5,31,'#aaa69b')
  for(const s of [-1,1]) {
    fa.box(-13,1.55,10*s,22,.54,6,'#7b9d4a')
    for(let j=0;j<4;j++){
      const x=-23+j*6
      fa.column(x,3.5,s*10,.32,4,'#796046')
      fa.crown(x,6,s*10,2.7,3.8,2.9,rng()<.45?'#7eaf5a':'#518853')
    }
    for(let j=0;j<8;j++){
      const z=s*38+(j%4-1.5)*7
      const x=j>3?-6:-14
      fa.box(x,35,z,7,.58,5,'#7c8385')
      fa.column(x,35.4,z,2,.55,'#505963')
    }
    for(let j=0;j<43;j++){
      const z=s*(j*1.45)
      fa.box(25.56,14,z,.42,28,.185,'#e4efed')
      if(j>12&&j<42)fa.box(-25.72,14,z,.25,28,.15,'#dae7ec')
    }
  }
  for(let z=-59;z<=60;z+=9){
    fa.box(25.85,16,z,1.33,32,.75,white)
    fa.box(22,32.8,z,7,.8,.84,'#adb8b8')
  }
  fa.box(26,16,0,2,32,11,'#d7d8d3')
  fa.box(-8,3.2,0,32,.52,4,white)
  fa.mount(office)

}

