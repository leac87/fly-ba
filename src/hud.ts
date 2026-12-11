import {DEG,OFFICE,type State} from './flight'
import {route,location} from './guide'
import type {Survey} from './city'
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
const chart=document.createElement('canvas')
const scale=0.54
export function prepareMap(data:Survey){
  chart.width=3840;chart.height=3100
  const c=chart.getContext('2d')!
  c.translate(1250,1190)
  c.fillStyle='#889bab'
  c.fillRect(-1250,-1190,3840,3100)
  for(const key of ['pavement','park'] as const){
    c.fillStyle=key==='pavement'?'#31465b':'#446f5e'
    c.strokeStyle='#889bab';c.lineWidth=3.8
    for(const p of data[key]){
      c.beginPath()
      for(let i=0;i<p.length;i+=2)c.lineTo(p[i]/2,p[i+1]/2)
      c.closePath()
      c.fill()
      if(key==='pavement')c.stroke()
    }
  }
  c.fillStyle='#52816d'
  for(const side of [-1,1])for(let j=-9;j<11;j++)c.fillRect(side*41,j*130+9,side*13,110)
  c.fillStyle='#266889'
  for(const [x,z,d] of [[1451,-123,635],[1487,614,691],[1515,1323,571]]){
    c.save();c.translate(x,z);c.rotate(-0.044);c.fillRect(-80,-d/2,160,d);c.restore()
  }
  c.fillStyle='#50805d';c.fillRect(2077,-880,500,2560)
  c.fillStyle='#ededdf';c.fillRect(1398,541,172,9)
  c.strokeStyle=gold;c.lineWidth=6;c.lineJoin='round'
  c.setLineDash([14,10]);c.beginPath()
  for(const p of route)c.lineTo(p.x,p.z)
  c.lineTo(OFFICE.x,OFFICE.z)
  c.stroke()
}
function minimap(s:State){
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
  c.drawImage(chart,-1250,-1190)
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
  const remaining=Math.hypot(OFFICE.x-s.x,OFFICE.z-s.z)
  const destination=Math.atan2(OFFICE.x-s.x,s.z-OFFICE.z)-s.yaw
  const mx=Math.sin(destination)*Math.min(156,remaining*scale),my=-Math.cos(destination)*Math.min(156,remaining*scale)
  circle(mx,my,17,'#167ab0','white',4)
  c.fillStyle='white';c.font='bold 23px Arial';c.textAlign='center';c.fillText('S',mx,my+8)
  c.restore()
  const nx=-158*Math.sin(s.yaw-2.86*DEG),ny=-158*Math.cos(s.yaw-2.86*DEG)
  circle(nx,ny,23,'#102639ee')
  c.fillStyle='white';c.font='bold 28px Arial';c.textAlign='center';c.fillText('N',nx,ny+10)
  c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#162939';c.fillStyle=gold
  const pointer=new Path2D('M0 -35 Q6 -35 6 -14 L32 3 L32 10 L6 4 L5 21 L14 30 L14 34 L0 31 L-14 34 L-14 30 L-5 21 L-6 4 L-32 10 L-32 3 L-6 -14 Q-6 -35 0 -35Z')
  c.stroke(pointer);c.fill(pointer)
}
export function instruments(s:State){
  el('speed').textContent=Math.round(s.speed*3.6).toString()
  el('alt').textContent=Math.round(s.y).toString()
  const distance=Math.hypot(OFFICE.x-s.x,OFFICE.z-s.z)
  el('place').textContent=location(s)
  el('remaining').textContent=distance<45?'Arrived':distance>=1000?(distance/1000).toFixed(1)+' km':Math.round(distance)+' m'
  heading(s.yaw-2.86*DEG)
  minimap(s)
}

