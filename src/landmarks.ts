import * as T from 'three'
import {Batch,paint,panel,random} from './shapes'
import type {Solid} from './flight'
const pi=Math.PI, white='#fff8e8',pink='#e19583',coral='#b56152',sand='#dbc49f',slate='#38475a'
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
  shape(740,449,52,84,18,'#d3bca4')
  b.box(740,18.1,449,53,0.8,85,sand)
  b.box(741,20,450,34,3.3,69,'#bb644a')
  b.column(740,24,440,12,8,'#e6d4b7')
  b.oval(740,28,440,12.5,9,12.5,'#749381')
  b.column(740,38,440,1.8,3,white)
  for(let j=0;j<12;j++)b.column(718+j*4,9.5,493,1.12,18,white)
  for(const s of [-1,1])b.box(740+s*12,21,492,25,1.2,6,white,0,0,-s*0.21)
  b.box(740,18.8,492,50,1.6,6,white)

  // The two wings and the central arch of Casa Rosada face the square.
  shape(1011,546,79,105,19,pink)
  b.box(1011,19.45,546,81,1,106,'#efae8e')
  for(const s of [-1,1]){
    const z=546+s*30
    shape(981,z,22,45,23,pink)
    b.box(981,23,z,24,0.72,46,'#f8c099')
    b.box(982,24,z,17,1.9,41,'#97524a')
    b.box(1018,20,z,32,0.25,27,'#735749')
    b.box(1018,20.4,z,26,0.5,21,'#6b8253')
    for(let j=-4;j<=4;j++){
      for(let level=0;level<3;level++){
        const height=4+level*6.45
        b.box(969.7,height,z+j*4.75,0.42,4.9,3,'#7c4b45')
        b.column(969.25,height,z+j*4.75+1.92,0.47,6.6,'#ffc2a0')
        b.box(969.66,height-0.5,z+j*4.75,0.65,3.9,2.1,'#4c4644')
      }
    }
    for(let floor=1;floor<=3;floor++)b.box(969.2,floor*6.48+0.8,z,2.15,0.57,45,'#ffc5a4')
    for(let i=0;i<14;i++)for(let j=0;j<3;j++)b.box(978+i*5,4+j*5.6,546+s*52.6,2,3.4,0.32,coral)
  }
  shape(979,546,20,15,26,'#ee9d8a')
  b.box(968.7,7,546,0.8,14,9.5,'#603d36')
  b.add(new T.CylinderGeometry(4.75,4.75,1,24),968.7,14,546,1,1,1,'#603d36',0,0,pi/2)
  b.box(979,26,546,22,0.95,16,'#ffcdae')
  b.box(979,27.2,546,17,1.55,13,'#804a43')
  b.column(978,32,546,0.2,10,white)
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
  b.ground(3220,500,2310,5200,'#538d97',0.17)
  b.ground(2375,750,720,3000,'#6d994d',0.24,0.15)
  for(let i=0;i<1250;i++){
    const z=rng()*2550-560,x=2090+rng()*454+z*0.13
    b.crown(x,3,z,16+rng()*25,6+rng()*12,21+rng()*12,rng()<.5?'#4e803f':'#547c4c',rng())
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
  fa.box(-11,0.75,0,29,1.5,31,'#8d9c58')
  fa.mount(office)
  const logo=paint(512,168,c=>{
    c.fillStyle='#008fc6';c.beginPath();c.roundRect(0,0,512,168,18);c.fill()
    c.fillStyle='white';c.textAlign='center';c.font='bold 84px Arial';c.fillText('salesforce',256,112)
  })
  panel(office,logo,-25.85,26.5,-38,21,6.9,-pi/2,0,true)
  return (time:number)=>{waterTexture.offset.set(time*0.012,time*0.009)}
}

