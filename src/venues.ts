import * as T from 'three'
import {Batch,paint,panel} from './shapes'
import type {Atlas,Destination} from './atlas'
import {grounds} from './sites'
import type {Solid} from './flight'

const pi=Math.PI
const green='#5b9b4b',ivory='#fff7df',concrete='#bfb9ad'
export const highlights:Destination[]=[
  {x:-6651,z:-4964,label:'Cabildo y Juramento',note:'Belgrano',yaw:-.566,view:[-6638.5,-4966.2,-2.097,.09]},
  {x:277,z:566,label:'Café Tortoni',note:'Av. de Mayo 829',yaw:0},
  {x:-1116,z:-919,label:'El Ateneo Grand Splendid',note:'Av. Santa Fe 1860',yaw:-3.066},
  {x:695,z:841,label:'Colegio Nacional de Buenos Aires',note:'Bolívar 263',yaw:-pi/2,view:[705.6,840.5,-pi/2,.116]},
  {x:-12308,z:-499.75,label:'Villa Devoto School',note:'Pedro Morán 4441',yaw:-.591},
  {x:-5921,z:-6786,label:'Estadio Monumental',note:'River Plate',yaw:.75},
  {x:1358.9,z:493.3,label:'Dique 3 · Alicia Moreau de Justo',note:'Puerto Madero',yaw:1.53,view:[1336.8,494.3,1.526,.271]},
  {x:1372,z:3611,label:'La Bombonera',note:'Boca Juniors',yaw:-.86},
  {x:-2573,z:-3915,label:'Planetario Galileo Galilei',note:'Palermo'},
  {x:-1017,z:-2499,label:'Floralis Genérica',note:'Recoleta'},
  {x:695,z:595,label:'Cabildo de Buenos Aires',note:'Bolívar 65',yaw:-pi/2,view:[743,596,-pi/2,.29]},
  {x:742,z:451,label:'Catedral Metropolitana',note:'Plaza de Mayo',yaw:0,view:[738.5,553,.067,.181]},
  {x:1009,z:548,label:'Casa Rosada',note:'Plaza de Mayo',yaw:pi/2,view:[866,545,pi/2,.108]},
  {x:-1048,z:625,label:'Congreso de la Nación',note:'Balvanera',yaw:-pi/2,view:[-891,624,-pi/2,.24]},
  {x:-132,z:-300,label:'Teatro Colón',note:'Cerrito 628',yaw:-pi/2,view:[-17,-274,-1.14,.285]},
  {x:-420,z:624,label:'Palacio Barolo',note:'Av. de Mayo 1370',yaw:pi},
  {x:682,z:-886,label:'Edificio Kavanagh',note:'Retiro',yaw:2.55},
  {x:-2900,z:-5095,label:'Aeroparque Jorge Newbery',note:'Costanera Norte',yaw:2.214},
  {x:-12921,z:2868,label:'Estadio José Amalfitani',note:'Vélez Sarsfield'}
]
export function prepareVenues(data:Atlas){
  for(const site of grounds){
    const entry:[string,number,number,number,number]=[site.label,site.x,site.z,site.courts![0][3],site.box![3]*site.box![4]]
    const prev=data.grounds.findIndex(([,x,z])=>Math.hypot(x-site.x,z-site.z)<6)
    if(prev<0)data.grounds.push(entry)
    else data.grounds[prev]=entry
  }
}
export function venues(group:T.Group,b:Batch,data:Atlas,solids:Solid[]){
  const bowl=new T.CylinderGeometry(1,1,1,52)
  const disc=new T.CylinderGeometry(1,1,1,24)
  for(const [name,cx,cz,angle,area] of data.grounds){
    if(!name.includes('Vicente López'))continue
    const colors=['#595352',ivory,'#595352']
    const s=Math.sin(angle),c=Math.cos(angle)
    const pos=(u:number,v:number)=>[cx+u*c+v*s,cz-u*s+v*c]
    function block(u:number,y:number,v:number,w:number,h:number,d:number,color:string,r=0,rx=0,rz=0){
      const [x,z]=pos(u,v)
      b.box(x,y,z,w,h,d,color,r+angle,rx,rz)
    }
    block(0,.32,0,85,.38,121,green)
    for(let j=0;j<10;j++)block(0,.525,(j-4.5)*10.5,68,.022,10.5,j%2?'#65a354':'#77ae58')
    for(const side of [-1,1]){
      block(side*34,.57,0,.21,.05,105,ivory)
      block(0,.57,side*52.5,68,.05,.21,ivory)
      block(0,.57,side*36,40,.05,.22,ivory)
      block(0,.57,side*47,18.32,.05,.21,ivory)
      for(const k of [-1,1]){
        block(k*20,.57,side*44.25,.23,.05,16.5,ivory)
        block(k*9.1,.57,side*49.75,.21,.05,5.5,ivory)
        block(k*3.66,1.77,side*52.5,.15,2.45,.15,ivory)
      }
      block(0,3,side*52.5,7.44,.15,.15,ivory)
    }
    block(0,.57,0,68,.05,.22,ivory)
    for(let k=0;k<36;k++){
      const a=k*pi/18
      block(Math.sin(a)*9.15,.57,Math.cos(a)*9.15,1.71,.056,.21,ivory,a)
    }
    function wall(u:number,v:number,rot:number,width:number,h:number,depth:number){
      const [x,z]=pos(u,v)
      solids.push({x,z,w:width,d:depth,h,rotation:angle+rot})
    }
    {
      const tiers=1
      for(let side=0;side<4;side++){
        const a=side*pi/2,dx=Math.sin(a),dz=Math.cos(a)
        const base=side%2?41:60
        const length=side%2?114:91
        const steps=tiers*7,depth=1.72
        for(let j=0;j<steps;j++){
          const d=base+j*depth,y=1.56+j*1.02
          const tone=colors[Math.min(2,Math.floor(3*j/steps))]
          block(dx*d,y,dz*d,length+j*.9,1.69,depth+.15,tone,a)
          if(j%7===6)block(dx*d,y+.59,dz*d,length+j*.92,.31,depth+.43,concrete,a)
          for(let k=-2;k<=2;k++)block(dx*d+dz*k*20,y+.84,dz*d-dx*k*20,1.1,.22,depth+.2,concrete,a)
        }
        const outer=base+steps*depth,H=steps*1.02+.8
        block(dx*outer,H/2,dz*outer,length+steps*.9,H,1.6,colors[0],a)
        wall(dx*(outer+base)/2,dz*(outer+base)/2,a,length,H,outer-base)
        for(let j=-5;j<=5;j++){
          const u=dx*outer+dz*j*length/10,v=dz*outer-dx*j*length/10
          block(u,H/2,v,1.33,H+2,3,concrete,a)
        }
      }
      for(const u of [-48,48])for(const v of [-64,64]){
        block(u,16,v,.62,32,.62,concrete)
        block(u,32,v,10.9,2.66,1.25,ivory)
      }
    }
  }
  // Planetario Galileo Galilei, the elevated sphere and its three supports.
  const px=-2573,pz=-3915
  b.add(bowl,px,.4,pz,36,.56,36,'#aaa295')
  for(let i=0;i<3;i++){
    const a=i*2*pi/3
    b.box(px+Math.sin(a)*13,6,pz+Math.cos(a)*13,4,14,5,concrete,a,-.5)
  }
  b.add(bowl,px,10,pz,21,3.72,21,'#365465')
  for(const h of [8.1,11.8])b.add(bowl,px,h,pz,23,.83,23,ivory)
  b.oval(px,11.9,pz,17.9,16.9,17.9,'#a9c4cd')
  const dome=new T.Mesh(new T.IcosahedronGeometry(17.99,4),new T.MeshBasicMaterial({color:'#e1e6dd',wireframe:true}))
  dome.position.set(px,11.5,pz);dome.scale.y=.96;group.add(dome)
  solids.push({x:px,z:pz,w:32,d:32,h:28,rotation:0})
  // Floralis Genérica in its reflecting pool.
  b.add(bowl,-1017,.34,-2499,26,.34,26,'#4591a1')
  for(let i=0;i<6;i++){
    const a=i*pi/3
    const petal=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshPhongMaterial({color:i%2?'#a7c9d8':'#dce2dd',shininess:85}))
    petal.scale.set(5.1,11.6,1.45)
    petal.position.set(-1017+6*Math.sin(a),11.4,-2499+6*Math.cos(a))
    petal.rotation.set(.57,a,0,'YXZ')
    petal.castShadow=true;group.add(petal)
  }
  for(let k=0;k<6;k++)b.column(-1017+Math.sin(k*1.047)*2,9,-2499+Math.cos(k*1.047)*2,.25,18,'#918d74')
  // Retiro clock tower.
  const x=779,z=-1241
  b.box(x,27,z,11.2,54,11.2,'#ac6953')
  for(const y of [3,13,28,40,51,55])b.box(x,y,z,12.4,1.1,12.4,'#dfc7a4')
  const face=paint(160,160,c=>{
    c.translate(80,80)
    c.beginPath();c.arc(0,0,76,0,2*pi);c.fillStyle=ivory;c.fill()
    c.fillStyle='#2e3740'
    for(let i=0;i<12;i++){c.rotate(pi/6);c.fillRect(-2,-66,4,10)}
    c.rotate(-.9);c.fillRect(-3,-47,6,53);c.rotate(2.1);c.fillRect(-4,-36,8,40)
  })
  for(let j=0;j<4;j++){
    const a=j*pi/2
    panel(group,face,x+5.7*Math.sin(a),46,z+5.7*Math.cos(a),7,7,a)
    for(const u of [-1.8,1.8])b.box(x+5.6*Math.sin(a)+u*Math.cos(a),35,z+5.6*Math.cos(a)-u*Math.sin(a),1.6,6,.28,'#4d4d47',a)
  }
  b.add(disc,x,57,z,5.6,6,5.6,'#ccb89c')
  b.oval(x,60,z,5.77,5.5,5.77,'#588381')
  b.spire(x,68,z,1.2,7,'#4d726c')
  solids.push({x,z,w:12,d:12,h:65,rotation:0})
}

