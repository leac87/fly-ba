import * as T from 'three'
import {arcades} from './abasto'
import {paint} from './shapes'

// Original drawings of the September 2024 storefronts. All eleven signs,
// the clock, lettering and shop displays share a single near-view material.
type C=CanvasRenderingContext2D
const pi=Math.PI
function dial(c:C){
  // The dial hangs over the grid, just above the spring of the arch.
  c.save()
  c.translate(512,504)
  const phrase='MERCADO DE ABASTO PROVEEDOR'
  for(let i=0;i<phrase.length;i++){
    c.save()
    c.rotate((i-(phrase.length-1)/2)*.065)
    const small=i===8||i===9
    c.font=(small?18:29)+'px Arial, sans-serif'
    c.fillStyle='#f1dcba'
    c.fillText(phrase[i],1,-420,25)
    c.fillStyle='#846e56'
    c.fillText(phrase[i],0,-422,25)
    c.restore()
  }
  for(const [r,tone] of [[66,'#383a3a'],[62,'#877e6e'],[59,'#e5dabe'],[54,'#afa692'],[51,'#dedcca']] as const){
    c.fillStyle=tone
    c.beginPath();c.arc(0,0,r,0,2*pi);c.fill()
  }
  for(let j=0;j<60;j++){
    c.save()
    c.rotate(j*pi/30)
    c.fillStyle=j%5?'#817b68':'#68665d'
    c.fillRect(-1.5,-50,j%5?1:4,j%5?3:15)
    if(j%5===0){c.fillStyle='#f1eddd';c.fillRect(-1.5,-50,3,14)}
    c.restore()
  }
  for(const [a,w,h] of [[-2.15,5,43],[-.25,7,32]]){
    c.save();c.rotate(a);c.fillStyle='#33384b';c.fillRect(-w/2,-h,w,h+8);c.restore()
  }
  c.beginPath();c.arc(0,0,6,0,2*pi);c.fill()
  c.restore()
}

function displayCases(c:C){
  for(const [i,color] of ['#4869a1','#b35175'].entries()){
    c.save()
    c.translate(1024+i*256,224)
    c.fillStyle=color;c.fillRect(0,0,256,352)
    for(let j=0;j<4;j++){
      c.beginPath();c.arc(146,145,121-j*15,pi,pi*2)
      c.lineTo(267-j*15,352);c.lineTo(25+j*15,352)
      c.fillStyle=['#ffffff44','#1a1f4488','#ffffff55','#30294366'][j];c.fill()
    }
    c.fillStyle='#d9b393';c.fillRect(81,291,98,61)
    c.fillStyle='#f0dac4';c.fillRect(75,287,110,8)
    for(let f=0;f<7;f++){
      c.fillStyle=['#e9856b','#ebdcb7','#f8e2c1'][f%3]
      c.beginPath();c.arc(126+33*Math.cos(f*1.9),158+32*Math.sin(f*1.9),19,0,2*pi);c.fill()
    }
    c.strokeStyle='#d1a865';c.lineWidth=6
    c.beginPath();c.arc(128,214,34,pi,pi*2);c.stroke()
    c.fillStyle=i?'#c8a06c':'#3e3038';c.fillRect(81,207,94,67)
    c.fillStyle='#dbbb80';c.fillRect(119,218,18,11)
    c.restore()
  }
}
function shop(c:C,x:number,y:number,hall:number){
  c.save()
  c.translate(x,y)
  c.beginPath();c.rect(0,0,768,224);c.clip()
  const fill=c.createLinearGradient(0,0,0,224)
  fill.addColorStop(0,'#1c1d21');fill.addColorStop(.64,hall===1?'#674a45':'#4a4236');fill.addColorStop(1,'#292732')
  c.fillStyle=fill;c.fillRect(0,0,768,224)
  for(let i=0;i<14;i++){
    c.fillStyle=i%2?'#dbc7a2':'#faf2ce'
    c.fillRect(17+i*55,18+(i%3)*7,21,4)
    c.fillStyle=i%2?'#3a2922':'#6d5144'
    c.fillRect(i*58,73,15,114)
    for(let k=0;k<4;k++){
      c.fillStyle=['#c4ae7d','#a04736','#93846f','#b9ac98'][(i*3+k)%4]
      c.fillRect(i*58+17+k*9,91+20*Math.sin(i),6,27)
    }
  }
  for(let i=0;i<10;i++){
    c.fillStyle='#c7aa7e';c.fillRect(i*85,134,80,5)
    c.fillStyle='#463839';c.fillRect(i*85+7,155,45,47)
    c.fillStyle='#bead91';c.fillRect(i*85,194,80,6)
  }
  if(hall===0){
    c.fillStyle='#202021';c.fillRect(395,39,359,57)
    c.font='bold 46px Arial, sans-serif';c.fillStyle='#f9f7ee'
    c.fillText('McDonald’s',575,69,322)
    c.fillStyle='#d2b38c';c.fillRect(0,150,375,7)
    for(let j=0;j<6;j++){
      c.fillStyle='#a74b38';c.fillRect(13+60*j,159,43,24)
    }
  }else if(hall===1){
    c.fillStyle='#aa3936';c.fillRect(0,105,768,119)
    for(let i=0;i<6;i++){
      c.fillStyle=i%2?'#e65b44':'#be3e31'
      c.beginPath();c.arc(i*142+22,230,94,pi,2*pi);c.fill()
      c.fillStyle='#eee4d0'
      c.beginPath();c.moveTo(i*142-3,164);c.lineTo(i*142+5,138);c.lineTo(i*142+72,158)
      c.lineTo(i*142+76,169);c.lineTo(i*142-3,169);c.fill()
    }
    c.fillStyle='#e9decb';c.fillRect(76,36,170,51)
    c.fillStyle='#204990';c.font='italic 900 52px Arial, sans-serif'
    c.fillText('FILA',160,64,152)
    c.fillStyle='#cf3037';c.fillRect(109,42,35,7)
  }else if(hall===2){
    for(const i of [0,1,2,3]){
      c.fillStyle=['#c77d47','#ceaa63','#9d4937','#cf814c'][i]
      c.fillRect(40+i*187,15,126,162)
      for(let k=0;k<3;k++){
        c.fillStyle=['#efc669','#914538','#55604a'][k]
        c.beginPath();c.ellipse(103+i*187,98-k*10,43,14,0,0,2*pi);c.fill()
      }
      c.fillStyle='#f3d6a4';c.fillRect(75+i*187,135,56,6)
    }
  }else{
    c.fillStyle='#262729';c.fillRect(242,49,284,172)
    for(const i of [0,1,2,3]){
      c.fillStyle='#9d8673';c.fillRect(268+64*i,81,43,6)
      c.fillStyle='#71604c';c.fillRect(272+64*i,87,36,44)
    }
  }
  for(let j=0;j<8;j++){
    c.fillStyle=j%2?'#73a8bb28':'#b4d5d911'
    c.beginPath();c.moveTo(114*j,0);c.lineTo(85+114*j,0);c.lineTo(19+114*j,224);c.lineTo(114*j-66,224);c.fill()
  }
  c.restore()
}
export function marketArt(group:T.Group){
  const W=1536,H=1024
  const map=paint(W,H,c=>{
    c.textAlign='center';c.textBaseline='middle'
    dial(c)
    displayCases(c)
    shop(c,0,576,0);shop(c,768,576,1)
    shop(c,0,800,2);shop(c,768,800,3)
    c.fillStyle='#232326'
    c.font='bold 57px Arial, sans-serif';c.fillText('ABASTO',1280,30,456)
    c.font='42px Arial, sans-serif';c.fillText('S H O P P I N G',1280,86,456)
    c.fillStyle='#f2e3c6'
    c.font='50px Arial, sans-serif';c.fillText('VENTA   DETALLE',1280,145,500)
    c.font='23px Arial, sans-serif';c.fillText('AL',1235,143,31)
    c.font='28px Arial, sans-serif';c.fillText('P I S O   A L T O',1280,197,294)
  })
  const points:number[]=[],uv:number[]=[],idx:number[]=[]
  function print(x:number,y:number,z:number,w:number,h:number,l:number,t:number,d:number,b:number){
    const a=points.length/3
    for(const [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
      points.push(x+(i-.5)*w,y+(.5-j)*h,z)
      uv.push((l+2+(d-4)*i)/W,1-(t+2+(b-4)*j)/H)
    }
    idx.push(a,a+2,a+1,a,a+3,a+2)
  }
  for(const {x,z,r,index,center,side} of arcades()){
    if(side)continue
    if(center){
      print(x,22.4+(504-288)*22/1024,z+.672,22,12.375,0,0,1024,576)
      print(x,4.019,z+.52,3.17,1.06,1024,0,512,112)
      print(x,1.647,z+.423,12.36,3.12,768,800,768,224)
      for(const e of [-1,1]){
        const u=x+e*(r+6.21)*.5
        print(u,3.735,z+.62,3.05,.607,1024,112,512,112)
        print(u,1.62,z+.65,2.13,3.19,e<0?1024:1280,224,256,352)
      }
    }else{
      const edge=Math.abs(index)===2
      print(x,1.842,z+.44,1.254*r,3.48,edge||index<0?0:768,edge?800:576,768,224)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map,alphaTest:.33}))
  mesh.userData.unique=true
  mesh.name='Abasto · Reloj y vidrieras'
  group.add(mesh)
}
