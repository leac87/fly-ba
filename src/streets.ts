import * as T from 'three'
import { Batch, paint, panel, random } from './shapes'
import { AVENUE,BLOCK } from './flight'
const pi=Math.PI
const stripe='#f3efdb', charcoal='#4e5860', cream='#e2d6bc'
const arc=(z:number)=>(Math.cos(pi*Math.min(1,Math.abs(z)/114))+1)/2
const lane=(x:number,z:number)=>x+(x<10?18:13)*arc(z)

export function streets(group:T.Group,b:Batch){
  const rng=random(767)
  const pick=<V>(list:V[])=>list[Math.floor(rng()*list.length)]
  b.ground(0,0,6000,6000,'#697178',-0.05)
  b.ground(0,0,155,2630,'#59636b',-0.03)
  b.ground(0,0,2600,26,'#58636a',0)
  const greens=['#6fa448','#4e8c53','#9aba51','#92b957','#65994d','#489269','#689c44']
  function tree(x:number,z:number,size:number,flower=false,short=false){
    const hue=flower?pick(['#a588d1','#b991de','#a679c8','#c192d9']):pick(greens)
    const base=size*(short?0.85:1.5)
    b.box(x,base/2,z,0.54,base,0.54,'#725340')
    b.crown(x,base+size*0.42,z,size,size*1.04,size,hue,rng()*4)
    if(Math.abs(z)<395&&Math.abs(x)<225){
      const tone=new T.Color(hue)
      for(let i=0;i<3;i++){
        const a=i*2.1+rng()*0.7
        b.crown(x+Math.cos(a)*size*0.59,base+size*(0.25+rng()*0.62),z+Math.sin(a)*size*0.59,
          size*0.7,size*(0.62+rng()*0.35),size*0.77,tone.clone().multiplyScalar(0.8+rng()*0.39),rng()*2)
      }
    }
  }
  for(const s of [-1,1]){
    for(let n=-9;n<=8;n++){
      const z=BLOCK*(n+0.5), dz=Math.abs(z)
      const x=dz<70?54.5:50
      b.box(s*x,0.1,z,dz<70?14:23,0.27,106,cream)
      b.box(s*x,0.25,z,dz<70?12.3:21,0.12,103,pick(['#8cb255','#a8c568','#99bc61']))
      if(dz>120){
        b.ground(s*x,z,3.1,104,'#e3d7bd',0.34)
        b.ground(s*x,z,21.3,2.4,'#e3d7bd',0.34)
      }
      for(let i=0;i<13;i++){
        const p=z-47+i*7.75
        tree(s*(x+(rng()-0.5)*6),p,3.6+rng()*2.2,rng()<0.19)
        if(dz>120)tree(s*(x+((i%2===1)?7:-7)),p,2.6+rng()*2.4,rng()<0.11)
        if(dz<450&&i%2===0) tree(s*(AVENUE+0.1),p,2.6+rng()*1.9,rng()<0.14)
      }
      if(dz>500) continue
      for(let i=0;i<5;i++){
        const p=z-44+i*22
        const pos=s*(dz<70?47.5:38.8)
        b.column(pos,5.8,p,0.13,11.6,charcoal)
        b.box(pos-s*1.3,11.6,p,2.8,0.13,0.13,charcoal)
        b.box(pos-s*2.74,11.57,p,1.1,0.22,0.45,'#bcc5c3')
      }
      for(const end of [-1,1]) {
        const p=z+end*49
        for(let i=0;i<9;i++) {
          b.ground(s*(62.4+1.53*i),p,0.83,4,stripe)
        }
        const shift=13*arc(p)
        for(let i=0;i<17;i++) b.ground(s*(12+shift+i*1.5),p,0.82,4,stripe)
        b.ground(s*(24+shift),p-end*3.6,25,0.4,stripe)
        if(Math.abs(p)>24) {
          const px=s*(dz<70?47:38.4)
          b.box(px,2.6,p,0.18,5.2,0.18,'#455965')
          b.box(px-s*2.4,5,p,5,0.18,0.18,'#455965')
          b.box(px-s*4.6,4.6,p,0.65,1.68,0.58,'#213249')
          b.box(px-s*4.6,4.33,p-end*0.32,0.4,0.4,0.12,'#5cef97')
        }
      }
      for(let j=0;j<2;j++){
        const p=z+endOffset(j)
        for(let i=0;i<8;i++)
          b.ground(s*87,p+i*1.38,3.35,0.77,stripe)
      }
      function endOffset(j:number){return (j===0?-1:1)*62-5}
      if(dz>120) {
        b.box(s*11,0.12,z,1.1,0.39,103,'#d6ccae')
        if(s===1)b.box(0,0.16,z,6.7,0.5,106,'#d3c9b5')
        if(dz<320&&s===1){
          for(let k=-1;k<=1;k++){
            const p=z+k*27
            b.box(0,2.05,p,2.85,3.65,24,'#4a7480')
            for(let j=-2;j<=2;j++) b.box(0,2.04,p+j*5,5.2,3.6,0.24,'#d7ddd0')
            b.box(0,4.03,p,7.1,0.42,26.5,'#e6e5d9')
            b.box(0,3.66,p,7.2,0.32,26.4,'#fccc3d')
            b.box(0,4.35,p,4.6,0.29,25,'#84aab3')
          }
        }
      }
    }
    // Lane markers and Metrobus lanes bend around the plaza.
    for(let z=-588;z<590;z+=7){
      for(let k=0;k<=6;k++) {
        const p=11.4+k*4.1, x=lane(p,z)
        const rot=Math.atan2(s*(lane(p,z+1)-lane(p,z-1)),2)
        const edge=k===0||k===6
        b.ground(s*x,z,edge?0.25:0.15,edge?7.25:3.1,edge?'#f2d788':'#dce2db',0.017,rot)
      }
      for(const l of [66.4,71.2]) b.ground(s*l,z,0.16,3.5,'#e6e6db',0.015)
      const x=5.5+18*arc(z)
      b.ground(s*x,z,0.22,7.33,'#ecca61',0.012,Math.atan2(s*9*(arc(z+1)-arc(z-1)),1))
    }
    for(let j=-3;j<=3;j++)for(let l=0;l<3;l++) {
      const mid=AVENUE+BLOCK*(l+0.5)-4
      for(let i=0;i<8;i++){
        const x=s*(mid-45+i*13.8)
        for(const side of [-1,1]){
          const z=j*BLOCK+side*8.2
          if(Math.abs(z-x+56*s)>20) tree(x,z,2.4+rng()*1.8,rng()<0.1)
        }
      }
    }
    for(let i=0;i<4;i++) for(let j=-4;j<=4;j++){
      const px=s*(74+i*BLOCK)
      const dz=j*BLOCK
      if(i===0)continue
      for(let v=-7;v<8;v++){
        b.ground(px+v*7.2,dz,3,0.16,'#efeee3')
        b.ground(px,dz+v*7.2,0.17,2.8,'#eeeeec')
      }
    }
    // Diagonal Norte
    const len=s===1?990:155
    const x=s*(len*0.5+80)
    b.ground(x,x-56*s,len*Math.SQRT2,20,'#555f67',0.25,-pi/4)
    for(let j=0;j<len;j+=6){
      const p=(j+80)*s
      b.ground(p,p-56*s,3,0.18,stripe,0.265,-pi/4)
    }
  }
  for(let i=0;i<132;i++)tree(-260+(rng()-0.5)*99,-308+(rng()-0.5)*338,2.8+rng()*3.9,rng()<0.14)
  for(let i=0;i<72;i++) {
    const x=(rng()>0.5?1:-1)*(49+rng()*10),z=(rng()-0.5)*380
    b.box(x,0.93,z,0.53,1.2,0.51,pick(['#d2bcb6','#293747','#ec9a4c','#5092ae']))
    b.oval(x,1.68,z,0.23,0.26,0.22,'#9e6a49')
  }
  const logo=paint(128,128,c=>{
    c.fillStyle='#ffe026';c.beginPath();c.arc(64,64,62,0,2*pi);c.fill()
    c.fillStyle='#252736';c.textAlign='center';c.font='bold 39px Arial';c.fillText('Subte',64,78)
  })
  for(const s of [-1,1]) {
    b.column(s*62,2.8,-32,0.12,5.6,'#40404a')
    panel(group,logo,s*62,5.6,-32,3.2,3.2,0)
  }
}

export function traffic(group:T.Group){
  const rng=random(12)
  const cars=['#ffc332','#ffbf24','#ffbf24','#a8bec7','#e3e2da','#f5f5ec','#e14c36','#487eaf','#414d5d','#c6d5db']
  const buses=['#3ea5cd','#e34837','#51a475','#ed913a','#5080b2']
  const vehicle:{lane:number; speed:number; offset:number; color:string; bus:boolean; taxi:boolean; side:number; cross:boolean}[]=[]
  for(const s of [-1,1])for(let i=0;i<10;i++){
    const bus=i===0
    const num=bus?11:i===9?16:29
    for(let j=0;j<num;j++){
      const color=bus?buses[j%5]:cars[Math.floor(10*rng())]
      vehicle.push({offset:((j+rng()*0.56)/num-0.5)*1100,side:s,
        lane:bus?7.8:i<=6?13.45+(i-1)*4.1:i<=8?64.4+(i-7)*4.8:124,
        speed:bus?7:9.5+(i%5)*1.13,color,bus,taxi:color==='#ffc332'||color==='#ffbf24',cross:i===9})
    }
  }
  const body=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),vehicle.length*3)
  const dummy=new T.Object3D()
  body.frustumCulled=false
  body.receiveShadow=true
  group.add(body)
  for(const [i,v] of vehicle.entries()){
    body.setColorAt(i*3,new T.Color(v.taxi?'#20202a':v.color))
    body.setColorAt(i*3+1,new T.Color('#324854'))
    body.setColorAt(i*3+2,new T.Color(v.bus?'#e5ecde':v.color))
  }
  return (t:number)=>{
    let count=0
    function piece(x:number,y:number,z:number,w:number,h:number,d:number,angle:number){
      dummy.rotation.y=angle
      dummy.position.set(x,y,z)
      dummy.scale.set(w,h,d)
      dummy.updateMatrix()
      body.setMatrixAt(count++,dummy.matrix)
    }
    for(const v of vehicle){
      let z=((v.offset+550+t*v.speed)%1100-550)*-v.side
      let x=v.side*(v.lane<60?lane(v.lane,z):v.lane)
      let a=v.lane<60?Math.atan2((lane(v.lane,z+1)-lane(v.lane,z-1))*v.side,2):0
      if(v.cross){x=z;z=v.side*124+2;a=pi/2}
      if(v.bus){
        piece(x,0.84,z,2.7,1.62,12.2,a)
        piece(x,2.17,z,2.65,1.1,12.14,a)
        piece(x,2.94,z,2.77,0.49,12.32,a)
      }else{
        piece(x,0.56,z,1.91,1,4.35,a)
        piece(x,1.24,z,1.77,0.56,2.8,a)
        piece(x,1.56,z,1.74,0.17,2.46,a)
      }
    }
    body.instanceMatrix.needsUpdate=true
  }
}

