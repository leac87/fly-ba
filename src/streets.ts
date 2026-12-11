import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Survey} from './city'
import { Batch, paint, panel, random } from './shapes'
import { BLOCK } from './flight'
const pi=Math.PI
const stripe='#f3efdb', charcoal='#4e5860', cream='#e2d6bc'
const arc=(z:number)=>(Math.cos(pi*Math.min(1,Math.max(0,Math.abs(z)-38)/96))+1)/2
// Six traffic lanes narrow as the Metrobus corridor curves around the monument.
export const lane=(x:number,z:number)=>x+(x<10?18:17.09-(x-11.4)*.232)*arc(z)

export function streets(group:T.Group,b:Batch,data:Survey){
  const rng=random(767)
  const pick=<V>(list:V[])=>list[Math.floor(rng()*list.length)]
  b.ground(0,0,6000,6000,'#60656a',-0.34)
  b.ground(0,0,132,3000,'#59636b',-0.03)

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
      const z=(BLOCK+6)*(n+0.5), dz=Math.abs(z)
      const x=dz<70?49.9:46.5
      if(dz<70){
        b.box(s*x,.11,z+Math.sign(z)*25,5.6,.27,56,cream)
        b.box(s*x,.25,z+Math.sign(z)*25,4.6,.12,53,'#94ad54')
      }else{
        b.box(s*x,.1,z,15,.27,106,cream)
        b.box(s*x,.25,z,14,.12,103,pick(['#8cb255','#a8c568','#99bc61']))
      }
      if(dz>120){
        b.ground(s*x,z,3.1,104,'#e3d7bd',0.34)
        b.ground(s*x,z,21.3,2.4,'#e3d7bd',0.34)
      }
      for(let i=0;i<13;i++){
        const p=z-47+i*7.75
        if(dz>70||Math.abs(p)>88)tree(s*(x+(rng()-0.5)*6),p,3.6+rng()*2.2,rng()<0.19)
        if(dz>120)tree(s*(x+((i%2===1)?5:-5)),p,2.6+rng()*2.4,rng()<0.11)
        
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
        for(let i=0;i<7;i++) {
          b.ground(s*(54.4+1.53*i),p,0.83,4,stripe)
        }
        const left=lane(11.4,p),right=lane(36,p)
        for(let i=0;i<17;i++) b.ground(s*(left+(i+.5)*(right-left)/17),p,0.76,4,stripe)
        b.ground(s*(left+right)/2,p-end*3.6,right-left,.4,stripe)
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
          b.ground(s*77,p+i*1.38,3.35,0.77,stripe)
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
      for(const l of [58.2,62.1]) b.ground(s*l,z,0.16,3.5,'#e6e6db',0.015)
      const x=5.5+18*arc(z)
      if(Math.abs(z)<130)b.ground(s*(x+2.42),z,4.45,7.73,Math.abs(z)<32?'#aa6660':'#7b706d',.001,Math.atan2(s*9*(arc(z+1)-arc(z-1)),1))
      b.ground(s*x,z,0.22,7.33,'#ecca61',0.012,Math.atan2(s*9*(arc(z+1)-arc(z-1)),1))
    }
  }
  for(const p of data.street){
    for(let i=1;i<p.length-2;i+=2){
      const x=p[i]/2,z=p[i+1]/2,dx=p[i+2]/2-x,dz=p[i+3]/2-z
      const len=Math.hypot(dx,dz),a=Math.atan2(dx,dz)
      if(len<1)continue
      const w=p[0]?16:7.25
      b.ground(x+dx/2,z+dz/2,w,len+2,'#555c64',.195,a)
      if(len<35) continue
      if(p[0]||x>1070)for(let k=10;k<len-5;k+=8) b.ground(x+dx*k/len,z+dz*k/len,.19,3.9,stripe,.229,a)
      if(Math.abs(z-0.43*x)<560){
        for(let j=0;j<2;j++){
          const t=j?1-8/len:8/len
          for(let m=0;m<w-0.5;m+=1.6){
            const off=m-(w/2)+.7
            b.ground(x+dx*t+dz*off/len,z+dz*t-dx*off/len,0.8,3.2,stripe,.225,a)
          }
        }
      }
    }
  }
  for(const [x,z,height,flower] of data.tree)if(Math.abs(x)>74||Math.abs(z)>75)tree(x,z,height/3.1,Boolean(flower))
  for(const [cx,cz,w,d,n] of [[-257,-310,93,336,87],[1118,532,72,326,58],[1232,492,39,420,40],[1744,527,77,313,42],[1874,508,104,305,54]]){
    for(let j=0;j<n;j++)tree(cx+(rng()-0.5)*w,cz+(rng()-0.5)*d,2.5+rng()*4,rng()<0.08)
  }
  for(let i=0;i<480;i++){
    const z=310+rng()*609,side=rng()>.5?1:-1,x=1487+(z-614)*.044+side*(84+rng()*5)
    const color=pick(['#4e6688','#d5ccae','#ed8d56','#e7c3a2','#22465e','#9d5744'])
    b.box(x,1.22,z,.45,1.37,.52,color)
    b.crown(x,2.08,z,.23,.23,.23,'#a06b4a')
  }
  for(let j=0;j<36;j++){
    const z=288+j*18
    for(const side of [-1,1]){
      const x=1487+(z-614)*.044+side*83
      b.box(x,2.94,z,.19,5.3,.19,charcoal)
      b.box(x,5.69,z,.8,.23,.8,cream)
      b.box(x,1.13,z+10,1.4,.49,4,'#826446')
      if((z<535||z>569)&&side<0)tree(x-1.6,z+6,1.93+rng()*1.08)
      if(side>0&&z>580&&z<716)tree(x+12,z+5,2.72+rng()*1.08)
    }
  }
  // Small groups waiting at the crossings and walking along the shop windows.
  for(let i=0;i<155;i++) {
    const side=rng()>.5?1:-1,x=(side>0?65.5:-68)+rng()*1.9-.95
    const z=i<82?(rng()-.5)*382:i%2?-19-rng()*36:8+rng()*18
    if(z>-15&&z<7)continue
    const size=.81+rng()*.24
    for(const leg of [-1,1])b.box(x+leg*.114,.54*size,z+leg*.045,.164,.81*size,.21,'#343945')
    b.box(x,1.26*size,z,.5,.7*size,.36,pick(['#d2bcb6','#293747','#ec9a4c','#5092ae','#efebde','#903e3a']))
    b.oval(x,1.78*size,z,.18,.21,.19,pick(['#a67152','#d29a70','#bc7953']))
    b.oval(x,1.9*size,z,.19,.114,.19,pick(['#46312b','#242328','#85604c']))
  }
  const logo=paint(128,128,c=>{
    c.fillStyle='#ffe026';c.beginPath();c.arc(64,64,62,0,2*pi);c.fill()
    c.fillStyle='#252736';c.textAlign='center';c.font='bold 39px Arial';c.fillText('Subte',64,78)
  })
  for(const s of [-1,1]) {
    b.column(s*65,2.8,-32,0.12,5.6,'#40404a')
    panel(group,logo,s*65,5.6,-32,3.2,3.2,0)
  }
}

// Merge each vehicle model once so wheels and trim cost no extra work per frame.
function vehicleModel(color:string,bus:boolean,taxi:boolean){
  const parts:T.BufferGeometry[]=[]
  function part(shape:T.BufferGeometry,x:number,y:number,z:number,shade:string){
    const c=new T.Color(shade)
    const count=shape.attributes.position.count
    const colors=new T.BufferAttribute(new Float32Array(count*3),3)
    for(let i=0;i<count;i++)colors.setXYZ(i,c.r,c.g,c.b)
    shape.setAttribute('color',colors)
    parts.push(shape.translate(x,y,z))
  }
  function box(y:number,z:number,w:number,h:number,d:number,shade:string,x=0){
    part(new T.BoxGeometry(w,h,d),x,y,z,shade)
  }
  const finish=taxi?'#22242c':color
  const length=bus?12.2:4.35,width=bus?2.66:1.91
  box(.145,0,width*.87,.12,length*.91,'#292c32')
  box(bus?.99:.68,0,width,bus?1.39:.77,length,finish)
  if(bus){
    box(2.2,0,2.62,1.11,12.1,'#273c4e')
    box(2.94,0,2.72,.42,12.22,'#e5ecde')
    box(3.25,-1.9,1.85,.28,3.48,'#b0b9bc')
    box(1.45,0,2.71,.19,12.21,'#fff1ca')
    for(let k=-5;k<=5;k++)box(2.21,k*1.04,2.65,1.18,.092,'#151e2c')
    box(2.7,6.09,2.51,.41,.11,'#22252c')
    box(2.7,6.16,1.47,.095,.04,'#ffb442')
  }else{
    box(1.28,-.22,1.72,.5,2.63,'#354a59')
    box(1.29,-.26,1.76,.51,.115,finish)
    box(1.57,-.25,1.75,.18,2.48,color)
    if(taxi)box(1.77,.43,.62,.23,.24,'#ffdf68')
  }
  for(const s of [-1,1]){
    const x=s*(width/2-.23)
    box(.85,length*.5,.31,.17,.09,'#fff5ce',x)
    box(.86,-length*.5,.33,.22,.09,'#ce3529',x)
    const radius=bus?.47:.33
    for(const end of [-1,1]){
      const tire=new T.CylinderGeometry(radius,radius,.28,10).rotateZ(pi/2)
      part(tire,s*(width*.5-.09),radius,end*(bus?3.89:1.39),'#21232a')
    }
  }
  return mergeGeometries(parts)
}

export function traffic(group:T.Group,data:Survey){
  const rng=random(12)
  const cars=['#ffc332','#ffbf24','#ffbf24','#a8bec7','#e3e2da','#f5f5ec','#e14c36','#487eaf','#414d5d','#c6d5db']
  const buses=['#3ea5cd','#e34837','#51a475','#ed913a','#5080b2']
  const vehicle:{lane:number; speed:number; offset:number; color:string; bus:boolean; taxi:boolean; side:number; street?:number[]}[]=[]
  for(const s of [-1,1])for(let i=0;i<9;i++){
    const bus=i===0
    const num=bus?11:27
    for(let j=0;j<num;j++){
      const color=bus?buses[j%5]:cars[Math.floor(10*rng())]
      vehicle.push({offset:((j+rng()*0.56)/num-0.5)*1100,side:s,
        lane:bus?7.8:i<=6?13.45+(i-1)*4.1:56.4+(i-7)*4.3,
        speed:bus?7:9.5+(i%5)*1.13,color,bus,taxi:color==='#ffc332'||color==='#ffbf24'})
    }
  }
  for(const p of data.street){
    if(p.length!==5)continue
    const x=p[1]/2,z=p[2]/2,dx=p[3]/2-x,dz=p[4]/2-z,d=Math.hypot(dx,dz)
    if(x<70||d<40||Math.abs(z-x*.46)>495||x>1890||(!p[0]&&rng()<.3))continue
    const n=Math.max(1,Math.round(d/(p[0]?29:59)))
    const side=rng()<.5?1:-1
    const shift=side*(p[0]?3.2:1.45)
    for(let i=0;i<n;i++){
      const color=cars[Math.floor(rng()*cars.length)]
      vehicle.push({speed:7+2*p[0],side,offset:d*(i+rng()*.5)/n,lane:0,color,bus:false,
        taxi:color.startsWith('#ff'),street:[x+dz/d*shift,z-dx/d*shift,dx,dz,d,Math.atan2(dx,dz)]})
    }
  }
  const batches=new Map<string,typeof vehicle>()
  for(const v of vehicle){
    if(!batches.has(v.color))batches.set(v.color,[])
    batches.get(v.color)!.push(v)
  }
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const fleets=Array.from(batches.values(),list=>{
    const {color,bus,taxi}=list[0]
    const body=new T.InstancedMesh(vehicleModel(color,bus,taxi),material,list.length)
    body.frustumCulled=false
    body.receiveShadow=true
    body.instanceMatrix.setUsage(T.DynamicDrawUsage)
    group.add(body)
    return {body,list}
  })
  const transform=new T.Matrix4()
  return (t:number)=>{
    for(const {body,list} of fleets){
      let count=0
      for(const v of list){
        let x:number,z:number,a:number
        if(v.street){
          const [ox,oz,dx,dz,len,angle]=v.street
          const t0=((v.offset+t*v.speed)%len)/len
          const progress=v.side>0?t0:1-t0
          x=ox+progress*dx;z=oz+progress*dz;a=angle+(v.side<0?pi:0)
        }else{
          z=((v.offset+550+t*v.speed)%1100-550)*-v.side
          x=v.side*(v.lane<40?lane(v.lane,z):v.lane)
          const bend=v.lane<40?Math.atan2((lane(v.lane,z+1)-lane(v.lane,z-1))*v.side,2):0
          a=bend+(v.side>0?pi:0)
        }
        transform.makeRotationY(a).setPosition(x,v.street?.2:0,z)
        body.setMatrixAt(count++,transform)
      }
      body.instanceMatrix.needsUpdate=true
    }
  }
}

