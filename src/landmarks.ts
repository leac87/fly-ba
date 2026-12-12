import * as T from 'three'
import {Batch,paint,random,panel} from './shapes'
import type {Solid} from './flight'
const pi=Math.PI, white='#fff8e8',pink='#e19583',coral='#b56152',sand='#dbc49f',steel='#b67a23'
export function landmarks(group:T.Group,b:Batch,solids:Solid[]){
  const rng=random(44)
  const shape=(x:number,z:number,w:number,d:number,h:number,color:string,rotation=0)=>{
    b.box(x,h/2,z,w,h,d,color,rotation)
    solids.push({x,z,w,d,h,rotation})
  }
  // Plaza de Mayo. Diagonal paths meet at the Pirámide.
  b.ground(833,563,202,99,'#d3bbb0',0.32,0.031)
  for(const s of [-1,1])for(const k of [-1,1]){
    b.ground(833+s*49,563+k*23,82,34,'#91ac56',0.38)
    b.ground(833+s*49,563+k*23,105,8,'#d8bfab',0.43,-s*k*0.437)
    for(let j=0;j<7;j++){
      const x=833+s*(14+j*12),z=563+k*36
      b.column(x,5.5,z,0.35,11,'#866343')
      for(let r=0;r<8;r++){
        const a=pi*r/4
        b.crown(x+2.3*Math.sin(a),11,z+2.3*Math.cos(a),1.3,0.72,3.2,r%2?'#59813d':'#72984b',a)
      }
    }
  }
  const pyramid=new T.CylinderGeometry(0.7,2.5,12,4,1,false,pi/4)
  b.box(833,2.2,563,7,4.4,7,white)
  b.add(pyramid,833,10.4,563,1,1,1,white)
  b.column(833,17.5,563,0.5,3,white)
  b.column(906,13.5,561,0.22,27,'#cbc4b5')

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
  // Docks and light wind ripples. The waterfront is rotated relative to downtown.
  const waterTexture=paint(512,512,c=>{
    c.fillStyle='#3c8995';c.fillRect(0,0,512,512)
    for(let i=0;i<16000;i++){
      c.fillStyle=rng()>.48?'#084b6152':'#aadcd53a'
      c.fillRect(rng()*512,rng()*512,rng()*20+2,rng()*1.55+.35)
    }
  })
  waterTexture.wrapS=waterTexture.wrapT=T.RepeatWrapping
  waterTexture.repeat.set(3,12)
  const water=new T.MeshPhongMaterial({map:waterTexture,shininess:75,specular:'#97b4bb'})
  const flat=new T.PlaneGeometry(1,1)
  for(const [x,z,d] of [[1451,-123,635],[1487.5,614,691],[1515,1323,571],[1548,1996,622]]){
    b.add(flat,x,0.41,z,160,d,1,white,0.044,-pi/2,0,water,false)
    for(const k of [-1,1]) b.box(x+k*82,0.51,z-k*3.61,4.4,1.2,d,'#a39885',0.044)
  }
  for(const [x,z] of [[1467,230],[1503,998],[1530,1647]]){
    b.add(flat,x,0.4,z,42,97,1,white,0.044,-pi/2,0,water,false)
    b.box(x,2.15,z,174,2.3,18,'#6e7576',0.044)
  }
  for(let i=0;i<62;i++){
    const z=-400+rng()*542,x=1403+(i%5)*19+0.044*z
    b.oval(x,1.3,z,2.45,1.7,7,white)
    b.column(x,8,z,0.12,16,white)
  }
  // Puente de la Mujer. Build the inclined pylon and each stay in deck coordinates.
  const bridge=new T.Group()
  bridge.position.set(1484,0,546);bridge.rotation.y=0.044
  group.add(bridge)
  const beam=(parent:T.Group,from:number[],to:number[],r:number,r2:number,color:string)=>{
    const p=new T.Vector3(...from),q=new T.Vector3(...to),axis=q.clone().sub(p)
    const piece=new T.Mesh(new T.CylinderGeometry(r2,r,axis.length(),r<0.3?5:14),new T.MeshLambertMaterial({color}))
    piece.position.copy(p.add(q).multiplyScalar(.5))
    piece.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
    piece.castShadow=true
    parent.add(piece)
  }
  b.box(1484,4,546,175,2.3,6.1,white,0.044)
  b.box(1484,5.16,546,174,0.22,4.8,'#bb8155',0.044)
  for(const s of [-1,1])b.box(1484,6.02,546+s*2.81,175,0.33,0.32,white,0.044)
  for(const x of [-52,24,57])b.column(1484+x,2,546-x*0.044,x===24?6:2,4.2,white)
  beam(bridge,[23,4,0],[64,40,0],2.6,0.39,white)
  for(let i=0;i<20;i++){
    const t=1-i*0.039
    beam(bridge,[23+41*t,4+36*t,0],[-49+i*3.3,5.6,0],0.108,0.108,white)
  }
  solids.push({x:1484,z:546,w:175,d:6,h:6,rotation:0.044})
  for(let j=0;j<10;j++)solids.push({x:1508+4*j,z:545-j*.18,w:4,d:3,h:8+j*3.6,rotation:0})
  // ARA Presidente Sarmiento, moored on the west quay.
  b.oval(1423,2.5,647,7.6,5.5,49,white,0.044)
  b.box(1423,7,647,11,2,78,'#c8a978',0.044)
  for(const z of [620,647,674]){
    b.column(1423,24,z,0.57,38,white)
    for(let j=0;j<4;j++)b.box(1423,19+j*6,z,24-j*3,0.55,0.58,'#e5ddc9')
    for(const s of [-1,1])beam(group,[1423,42,z],[1423+s*5,6,z+s*16],0.11,0.11,'#d3ccb0')
  }
  for(const z of [631,660])b.column(1423,13,z,1.75,10,'#cd9a4c')

  // Dockside gantries, lattice booms and the brick granaries on Alicia Moreau de Justo.
  for(const z of [310,427,689,939]){
    const x=1487+.044*(z-614)+88
    for(const s of [-1,1]){
      b.box(x,1.76,z+s*4,7.5,1.72,1.7,'#62584e')
      b.box(x,7,z+s*3,1,12.5,1,steel,-.044,s*.18)
      b.box(x+3,7,z+s*3,1,12.5,1,steel,-.044,s*.18)
    }
    b.box(x,13,z,8,2,8,steel)
    b.box(x+1,16,z+1,5,4,4,'#e2a02d')
    b.box(x+1,19,z,6,.81,6,steel)
    for(const s of [-1,1])b.box(x-6,24,z+s*.74,.55,25,.55,'#c78926',0,0,.66)
    for(let j=0;j<9;j++)b.box(x-j*1.53,16+j*1.97,z,.36,.35,1.86,steel)
    b.column(x-13.5,22,z,.092,22,'#4d4536')
    b.box(x-13.5,10.8,z,.91,1.45,.82,steel)
  }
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
  return (time:number)=>{waterTexture.offset.set(time*0.012,time*0.009)}
}

