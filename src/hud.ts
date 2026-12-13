import {cruiseLimit,DEG,type State} from './flight'
import {mobileGraphics} from './flight-resolution'
import {openingDuration,openingFlight} from './opening'
const route=Array.from({length:Math.ceil(openingDuration*3)+1},(_,i)=>openingFlight(i/3))
const stadium=route[route.length-1]
import type {Atlas,Destination} from './atlas'
import {districtAt} from './survey'
export const el=(id:string)=>document.getElementById(id)!
const tape=(el('tape') as HTMLCanvasElement).getContext('2d')!
const map=(el('map') as HTMLCanvasElement).getContext('2d')!
const gold='#ffcf36'
const directions=['N','NE','E','SE','S','SW','W','NW']
function heading(yaw:number){
  const c=tape
  c.setTransform(2,0,0,2,0,0)
  c.clearRect(0,0,400,60)
  c.textAlign='center'
  const degrees=(yaw/DEG%360+360)%360
  for(let i=Math.floor((degrees-58)/5)*5;i<degrees+60;i+=5){
    const x=200+(i-degrees)*3.58
    const n=(i+360)%360
    c.globalAlpha=Math.min(1,Math.max(0,1.55-Math.abs(200-x)/124))
    c.fillStyle='#fff'
    c.fillRect(x-0.75,n%15===0?20:24,1.5,n%15===0?10:6)
    if(n%15===0){
      c.font=n%45===0?'900 16px "DM Sans Variable", sans-serif':'650 12px "DM Sans Variable", sans-serif'
      c.fillText(n%45===0?directions[n/45]:n.toString(),x,14)
    }
  }
  c.globalAlpha=1
  c.fillStyle='#152c42bb'
  c.beginPath();c.roundRect(172,37,56,23,7);c.fill()
  c.fillStyle=gold
  c.beginPath();c.moveTo(200,28);c.lineTo(207,37);c.lineTo(193,37);c.fill()
  c.fillStyle='white';c.font='800 14px "DM Sans Variable", sans-serif'
  c.fillText(String(Math.round(degrees)%360).padStart(3,'0')+'°',200,54)
}
export let chart:HTMLCanvasElement
let originX=0,originZ=0
const chartScale=mobileGraphics?.5:1
export const mapScale=.19*chartScale,mapX=14900,mapZ=9650
let atlas:Atlas,goal:Destination|undefined
let guided=true
export function setCourse(follow:boolean,destination?:Destination){
  guided=follow;goal=destination
  el('routeName').hidden=!guided
  el('remaining').hidden=!guided&&!goal
}
export function* mapSteps(data:Atlas){
  const next=document.createElement('canvas')
  // The radar at launch only needs the area around the Obelisco.
  const local=!data.tiles
  const x0=local?1600:mapX,z0=local?1600:mapZ
  next.width=local?Math.ceil(2*x0*mapScale):3940*chartScale
  next.height=local?Math.ceil(2*z0*mapScale):4050*chartScale
  const c=next.getContext('2d')!
  c.scale(mapScale,mapScale)
  c.translate(x0,z0)
  c.fillStyle='#182e40';c.fillRect(-mapX,-mapZ,22000,22800)
  function polygon(p:(string|number)[],start=0){
    c.beginPath()
    for(let i=start;i<p.length;i+=2)c.lineTo(+p[i]/2,+p[i+1]/2)
    c.closePath();c.fill()
  }
  c.fillStyle='#374e5f'
  for(const p of data.districts)polygon(p,3)
  c.fillStyle='#233d50'
  let drawn=0
  for(const p of data.blocks){
    if(++drawn%500===0)yield
    if(Math.abs(p[1]/2)<1170&&p.every((x,i)=>i%2||Math.abs(x)<126))continue
    polygon(p)
  }
  c.fillStyle='#436e61'
  for(const p of data.parks){
    if(++drawn%500===0)yield
    polygon(p)
  }
  c.fillStyle='#225974'
  for(const [i,[k,,, ...p]] of data.areas.entries())if(k==='water'&&!data.port?.areas.includes(i))polygon(p)
  if(data.port){
    c.beginPath()
    for(const ring of data.port.rings){
      c.moveTo(ring[0]/10,ring[1]/10)
      for(let i=2;i<ring.length;i+=2)c.lineTo(ring[i]/10,ring[i+1]/10)
      c.closePath()
    }
    c.fill('evenodd')
  }else{
    for(const [k,...p] of data.ways)if(k==='shore')polygon([...p,-24000,-36000,47000,-36000,47000,35000])
    for(const [, ...p] of data.motor?.water||[])polygon(p.map(v=>v*.5))
  }
  const replaced=new Set(data.motor?.skip)
  for(const [row,[,kind,,,,,...p]] of data.roads.entries()){
    if(row%500===0)yield
    if(replaced.has(row))continue
    c.strokeStyle=kind>=3?'#abb3ab':kind===2?'#8499a4':'#536778'
    c.lineWidth=kind>=3?19:kind===2?13:6
    c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i]/2,p[i+1]/2)
    c.stroke()
  }
  if(data.motor){
    c.save()
    c.lineJoin=c.lineCap='round'
    for(const [,,lanes,w,flags,,...p] of data.motor.links){
      c.strokeStyle=flags&4?'#576f80':flags&1?'#91a3ac':'#c2c4b4'
      c.lineWidth=Math.max(4.5,w*.01,lanes*3)
      c.beginPath()
      for(let i=0;i<p.length;i+=3)c.lineTo(p[i]*.1,p[i+1]*.1)
      c.stroke()
    }
    c.restore()
  }
  c.fillStyle='#225974'
  for(const [x,z,d] of [[1451,-123,635],[1487,614,691],[1515,1323,571],[1548,1996,622]]){
    c.save();c.translate(x,z);c.rotate(-0.044);c.fillRect(-80,-d/2,160,d);c.restore()
  }
  c.fillStyle='#619273';c.fillRect(-19,-121,38,242)
  originX=x0;originZ=z0
  chart=next
  atlas=data
}
const pointer=new Path2D('M0 -35 Q6 -35 6 -14 L32 3 L32 10 L6 4 L5 21 L14 30 L14 34 L0 31 L-14 34 L-14 30 L-5 21 L-6 4 L-32 10 L-32 3 L-6 -14 Q-6 -35 0 -35Z')
function minimap(s:State){
  const scale=s.y>180?Math.max(.026,95/s.y):.54

  const c=map
  c.setTransform(1,0,0,1,200,200)
  c.clearRect(-200,-200,400,400)
  function circle(x:number,y:number,r:number,fill:string,stroke?:string,width=2){
    c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  circle(0,0,195,'#11283bcc','#ffffffbf',3)
  c.save()
  c.beginPath();c.arc(0,0,184,0,Math.PI*2);c.clip()
  c.fillStyle='#889aaa';c.fillRect(-200,-200,400,400)
  c.save()
  c.rotate(-s.yaw)
  c.scale(scale,scale)
  c.translate(-s.x,-s.z)
  c.drawImage(chart,-originX,-originZ,chart.width/mapScale,chart.height/mapScale)
  if(guided){
    c.strokeStyle=gold;c.lineWidth=3/scale;c.lineJoin='round'
    c.setLineDash([8/scale,6/scale]);c.beginPath()
    for(const p of route)c.lineTo(p.x,p.z)
    c.stroke()
  }
  c.restore()
  const distance=Math.hypot(s.x,s.z)*scale
  if(distance<=176){
    const angle=Math.atan2(-s.x,s.z)-s.yaw
    const mx=Math.sin(angle)*distance,my=-Math.cos(angle)*distance
    circle(mx,my,21,'#f8f8f1','#142b43',4)
    c.fillStyle='#142b43'
    c.beginPath();c.moveTo(mx-4,my+10);c.lineTo(mx-2.5,my-9);c.lineTo(mx,my-14);c.lineTo(mx+2.5,my-9);c.lineTo(mx+4,my+10);c.fill()
    c.fillRect(mx-8,my+10,16,3)
  }
  const target=guided?stadium:goal
  if(target){
    const remaining=Math.hypot(target.x-s.x,target.z-s.z)
    const destination=Math.atan2(target.x-s.x,s.z-target.z)-s.yaw
    const mx=Math.sin(destination)*Math.min(156,remaining*scale),my=-Math.cos(destination)*Math.min(156,remaining*scale)
    circle(mx,my,guided?17:10,guided?'#167ab0':gold,'white',4)
    if(guided){c.fillStyle='white';c.font='bold 23px Arial';c.textAlign='center';c.fillText('B',mx,my+8)}
    else if(remaining*scale>165){
      c.save();c.translate(mx,my);c.rotate(destination)
      c.fillStyle=gold;c.beginPath();c.moveTo(-8,-10);c.lineTo(0,-22);c.lineTo(8,-10);c.fill();c.restore()
    }
  }
  c.restore()
  const nx=-158*Math.sin(s.yaw-2.86*DEG),ny=-158*Math.cos(s.yaw-2.86*DEG)
  circle(nx,ny,23,'#102639ee')
  c.fillStyle='white';c.font='bold 28px Arial';c.textAlign='center';c.fillText('N',nx,ny+10)
  c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#162939';c.fillStyle=gold
  c.stroke(pointer);c.fill(pointer)
}
const speed=el('speed'),alt=el('alt'),place=el('place'),remaining=el('remaining')
function write(node:HTMLElement,text:string){
  if(node.textContent!==text)node.textContent=text
}
export function instruments(s:State,travelling=false){
  write(speed,Math.round(s.speed*3.6).toString())
  speed.classList.toggle('boost',s.speed>cruiseLimit+.1)
  write(alt,s.y>0&&s.y<3?s.y.toFixed(2):Math.round(s.y).toString())
  const aim=guided?stadium:goal||s
  const distance=Math.hypot(aim.x-s.x,aim.z-s.z)
  write(place,guided&&s.time<3?'Obelisco':goal&&distance<(goal.view?195:123)?goal.label:districtAt(atlas,s.x,s.z)?.[0]||'Buenos Aires')
  write(remaining,!guided&&!goal?'Free flight':!travelling&&(distance<(goal?60:45)||goal?.view&&distance<185&&s.y<12)?'Arrived':distance>=1000?(distance/1000).toFixed(1)+' km':Math.round(distance)+' m')
  const touch=document.documentElement.classList.contains('touch')
  if(!touch)heading(s.yaw-2.86*DEG)
  if(!touch||document.body.dataset.state==='playing')minimap(s)
}

