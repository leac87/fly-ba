import {BLOCK,DEG,type State} from './flight'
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
  const scale=0.65
  c.rotate(-s.yaw)
  c.scale(scale,scale)
  c.translate(-s.x,-s.z)
  const row=Math.floor(s.z/BLOCK)
  for(const side of [-1,1])for(let i=0;i<=10;i++)for(let j=row-3;j<=row+3;j++){
    const x=(80+BLOCK*i)*side, z=j*BLOCK
    const park=side===-1&&i===1&&j>=-4&&j<=-2
    c.fillStyle=park?'#508577':'#364c60'
    c.beginPath();c.roundRect(x,z+8,side*109,108,4);c.fill()
    c.fillStyle=park?'#477c6a':'#2c4055';c.fillRect(x+side*18,z+24,side*74,76)
    if(i===0) {
      c.fillStyle='#447768'
      c.fillRect(side*41,z+9,side*20,106)
      c.fillStyle='#506678'
      c.fillRect(side*12,z+8,side*23,107)
    }
  }
  c.strokeStyle='#95a8b4';c.lineWidth=14
  c.beginPath();c.moveTo(-201,-145);c.lineTo(-74,-18);c.moveTo(74,18);c.lineTo(1100,1044);c.stroke()
  c.fillStyle='#518773';c.beginPath();c.ellipse(0,0,22,56,0,0,2*Math.PI);c.fill()
  c.restore()
  const distance=Math.hypot(s.x,s.z)*scale
  const angle=Math.atan2(-s.x,s.z)-s.yaw
  const mx=Math.sin(angle)*Math.min(151,distance),my=-Math.cos(angle)*Math.min(151,distance)
  circle(mx,my,22,'#f8f8f1','#142b43',4)
  c.fillStyle='#142b43'
  c.beginPath();c.moveTo(mx-4,my+10);c.lineTo(mx-2.5,my-9);c.lineTo(mx,my-14);c.lineTo(mx+2.5,my-9);c.lineTo(mx+4,my+10);c.fill()
  c.fillRect(mx-8,my+10,16,3)
  c.restore()
  const nx=-158*Math.sin(s.yaw),ny=-158*Math.cos(s.yaw)
  circle(nx,ny,23,'#102639ee')
  c.fillStyle='white';c.font='bold 28px Arial';c.textAlign='center';c.fillText('N',nx,ny+10)
  c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#162939';c.fillStyle=gold
  const pointer=new Path2D('M0 -35 Q6 -35 6 -14 L32 3 L32 10 L6 4 L5 21 L14 30 L14 34 L0 31 L-14 34 L-14 30 L-5 21 L-6 4 L-32 10 L-32 3 L-6 -14 Q-6 -35 0 -35Z')
  c.stroke(pointer);c.fill(pointer)
}
export function instruments(s:State){
  el('speed').textContent=Math.round(s.speed*3.6).toString()
  el('alt').textContent=Math.round(s.y).toString()
  heading(s.yaw)
  minimap(s)
}

