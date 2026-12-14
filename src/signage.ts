import udesa from './udesa.json'
import {arches} from './arches'
import {paint,random} from './shapes'

type Ctx=CanvasRenderingContext2D
export const charcoal='#222226',ivory='#fffaf1',gold='#ffc51a'

export function label(c:Ctx,words:string,x:number,y:number,size:number,max:number,color=ivory,font='bold'){
  c.font=font+' '+size+'px Arial, sans-serif'
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=color
  c.fillText(words,x,y,max)
}
export function fill(c:Ctx,tone:string,x:number,y:number,w:number,h:number){
  c.fillStyle=tone;c.fillRect(x,y,w,h)
}
export {arches} from './arches'
export function wordmark(text:string,base=charcoal,ink=ivory){
  return paint(768,144,c=>{
    fill(c,base,0,0,768,144)
    label(c,text,384,78,99,698,ink,'900')
  })
}

export function burger(c:Ctx,x:number,y:number,s:number) {
  c.save()
  c.translate(x,y);c.scale(s,s)
  const layer=(color:string,x:number,y:number,w:number,h:number,r:number)=>{
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  const bun=c.createLinearGradient(0,-94,0,-22)
  bun.addColorStop(0,'#a74317');bun.addColorStop(.32,'#ee8932');bun.addColorStop(.84,'#ffbe5b');bun.addColorStop(1,'#ea8828')
  c.beginPath();c.ellipse(0,-24,107,66,0,Math.PI,Math.PI*2);c.fillStyle=bun;c.fill()
  const rng=random(671)
  for(let k=0;k<32;k++) {
    const px=(rng()-.5)*161,py=-76+rng()*45
    if(Math.hypot(px/105,(py+24)/66)<.99)layer('#ffe5a1',px,py,6,2.8,1.4)
  }
  layer('#d28b40',-102,44,204,37,14)
  layer('#f5aa4c',-102,43,204,27,14)
  for(const y of [16,-14]){
    layer('#4d281c',-109,y,218,30,13)
    for(let k=0;k<38;k++)layer(rng()<.6?'#8b502c':'#6d3723',rng()*193-100,y+4+rng()*16,8,5,2)
    layer('#ffb216',-108,y-5,216,8,3)
    c.beginPath();c.moveTo(-82,y+1);c.lineTo(-24,y+23);c.lineTo(52,y);c.fillStyle='#ffd43e';c.fill()
  }
  for(let k=0;k<23;k++)layer(k%2?'#7aa433':'#c7d84e',k*9-107,-26+rng()*4,17,10,4)
  c.restore()
}

// An illustrated menu for the lower corner screen. The artwork is generated
// locally. The rotating offers in Street View are not a current price list.
export function breakfastBoard(){
  return paint(1024,202,c=>{
    const paper=c.createLinearGradient(0,0,0,202)
    paper.addColorStop(0,'#efe5df');paper.addColorStop(.53,'#fffdfa');paper.addColorStop(1,'#f2d7ce')
    c.fillStyle=paper;c.fillRect(0,0,1024,202)
    const red='#c02b28'
    fill(c,red,0,189,1024,13)
    c.beginPath();c.roundRect(42,57,288,72,34);c.fillStyle=red;c.fill()
    label(c,'McOfertas',186,96,50,259)
    for(const x of [424,556,635]){
      c.beginPath();c.ellipse(x,168,x===424?82:108,11,0,0,Math.PI*2);c.fillStyle='#60240b26';c.fill()
    }
    const cup=c.createLinearGradient(367,0,488,0)
    cup.addColorStop(0,'#c05b1b');cup.addColorStop(.34,'#ffa539');cup.addColorStop(.78,'#ef8a29');cup.addColorStop(1,'#ba5417')
    c.fillStyle=cup;c.beginPath();c.moveTo(370,37);c.lineTo(387,162);c.quadraticCurveTo(428,176,466,162)
    c.lineTo(484,37);c.fill()
    for(const [y,rx,ry,col] of [[37,59,14,'#f0b575'],[34,60,12,'#8c4b2a'],[31,58,12,'#ddd6c8'],[27,55,11,'#fffdf7']] as const){
      c.beginPath();c.ellipse(427,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()
    }
    arches(c,427,101,49)
    // Toasted medialunas, with the folded filling visible at the edge.
    for(const [x,y,t] of [[538,106,-.23],[629,128,.18]]){
      c.save();c.translate(x,y);c.rotate(t)
      for(const [dy,rx,ry,tone] of [[23,93,20,'#98452a'],[18,97,19,'#e59e55'],[13,96,17,'#fcc45f'],[6,99,17,'#b3543b'],[2,101,14,'#e18363'],[-5,96,16,'#fff3bc']] as const){
        c.beginPath();c.ellipse(0,dy,rx,ry,0,0,Math.PI*2);c.fillStyle=tone;c.fill()
      }
      for(let j=-3;j<=3;j++){
        c.save();c.translate(27*j,-25+1.49*j*j);c.rotate(j*.23)
        const crust=c.createLinearGradient(-18,0,18,0)
        crust.addColorStop(0,'#993817');crust.addColorStop(.3,'#d2772c');crust.addColorStop(.56,'#f7ba5b');crust.addColorStop(1,'#ad4719')
        c.fillStyle=crust;c.beginPath();c.ellipse(0,0,21,33-j*j*2.55,0,0,Math.PI*2);c.fill();c.restore()
      }
      c.restore()
    }
    c.font='italic bold 61px Georgia';c.fillStyle='#753722'
    c.fillText('McCafé',864,106,224)
    for(let y=1;y<202;y+=3)fill(c,'#5e31230e',0,y,1024,1)
  })
}

export function ledMenu(){
  return paint(1536,160,c=>{
    fill(c,'#ffedc7',0,0,1536,160)
    fill(c,'#b8281d',1122,24,414,112)
    arches(c,90,79,100)
    burger(c,270,85,.79)
    label(c,'CON PAPAS Y GASEOSA',749,85,77,692,'#4a261d','900')
    label(c,'McDonald’s',1328,86,63,356,ivory,'900')
    for(let j=0;j<160;j+=3)fill(c,'#15142526',0,j,1536,1)
  })
}
export function display(name:'udesa'|'pago'|'power'|'bucket'|'travel'|'night'|'kfc'|'corner'|'medife'|'century'){
  const vertical=name==='power'||name==='bucket'||name==='kfc'
  const w=vertical?384:768,h=vertical?764:370
  return paint(w,h,c=>{
    if(name==='udesa'){
      // Level 1. Official 265 × 60 paths and colors from https://www.udesa.edu.ar/
      // Fictional placement on the existing 30.5 × 9 m board. Correct for atlas stretch.
      fill(c,'#fff',0,0,w,h)
      c.translate(w/2,h/2)
      c.scale(2.64,2.64*(30.5/9)*h/w)
      c.translate(-132.5,-30)
      for(const [color,path] of udesa){
        c.fillStyle=color
        c.fill(new Path2D(path))
      }
    }else if(name==='pago'){
      fill(c,'#ffe75a',0,0,w,h)
      fill(c,'#2299e0',414,0,354,h)
      label(c,'mercado',200,145,76,342,'#1c3470')
      label(c,'pago',218,220,77,310,'#1c3470')
      c.save();c.translate(590,191);c.rotate(.24)
      c.beginPath();c.roundRect(-78,-160,156,334,24);c.fillStyle=charcoal;c.fill()
      fill(c,'#fff',-70,-135,140,270);fill(c,'#23b6e7',-70,-135,140,79)
      fill(c,'#119ff4',-52,67,104,22);label(c,'$',0,0,68,88,'#143f81')
      c.restore()
    }else if(name==='power'){
      const bg=c.createLinearGradient(0,0,w,h)
      bg.addColorStop(0,'#1460d6');bg.addColorStop(.58,'#043288');bg.addColorStop(1,'#020d24')
      c.fillStyle=bg;c.fillRect(0,0,w,h)
      fill(c,'#0a1019',152,72,80,57)
      fill(c,'#11182a',112,118,160,53)
      const g=c.createLinearGradient(64,0,320,0)
      for(const [x,col] of [[0,'#062975'],[.23,'#177cdb'],[.38,'#43cfff'],[.54,'#077ddb'],[1,'#00399a']] as const)g.addColorStop(x,col)
      c.beginPath();c.roundRect(72,167,240,511,70);c.fillStyle=g;c.fill()
      for(let i=0;i<6;i++)fill(c,'#00355b64',79,456+i*28,226,6)
      fill(c,'#101523',69,233,246,186)
      label(c,'POWER',192,293,60,208,ivory,'italic 900')
      label(c,'ADE',217,352,65,200,ivory,'italic 900')
    }else if(name==='bucket'||name==='kfc'){
      fill(c,'#c62130',0,0,w,h)
      for(let i=0;i<3;i++)for(const y of [0,h-42])fill(c,'#fff3e6',i*120+34,y,75,42)
      label(c,'KFC',192,183,159,301,ivory,'italic 900')
      if(name==='bucket'){
        c.fillStyle='#ed9e3b'
        for(let j=0;j<8;j++){
          c.beginPath();c.ellipse(99+j*26,335-j%3*20,30,56,j*.94,0,Math.PI*2);c.fill()
        }
        c.beginPath();c.moveTo(45,351);c.lineTo(339,351);c.lineTo(302,621);c.lineTo(82,621);c.fillStyle=ivory;c.fill()
        fill(c,'#bd232e',111,351,43,270);fill(c,'#bd232e',230,351,43,270)
        fill(c,ivory,94,428,197,101)
        label(c,'KFC',192,485,76,178,charcoal,'italic 900')
      }else{
        ;['DISFRUTÁ','EL MEJOR POLLO','DEL MUNDO'].forEach((line,j)=>label(c,line,192,335+j*80,56,304))
      }
    }else if(name==='century'){
      fill(c,'#202935',0,0,w,h)
      c.strokeStyle='#f2e7ca';c.lineWidth=14;c.beginPath();c.arc(384,148,116,0,Math.PI*2);c.stroke()
      label(c,'21',384,162,132,200,'#e8dabc')
      label(c,'CENTURY 21',384,306,53,431,'#e8dabc')
    }else if(name==='medife'){
      fill(c,'#c43f34',0,0,w,h)
      label(c,'Medifé',384,183,171,656,'#fffbf2','500')
    }else if(name==='night'){
      const rng=random(617)
      fill(c,'#0c1a29',0,0,w,h)
      for(let j=0;j<3700;j++){
        const x=rng()*w
        fill(c,rng()<.13?'#c2fcee':'#386975',x,91+rng()*174+29*Math.sin(x/w*Math.PI),3,2)
      }
      for(const x of [74,255,513,694]){
        const y=x<100||x>620?55:93
        const light=c.createRadialGradient(x,y,10,x,y,206)
        light.addColorStop(0,'#ecfff4');light.addColorStop(.2,'#60f8be75');light.addColorStop(1,'#33ef8700')
        c.fillStyle=light;c.fillRect(x-215,0,430,314)
        for(let j=-5;j<=5;j++)fill(c,'#edfff9',x+j*9,y,6,9)
      }
      const pitch=c.createLinearGradient(0,273,0,370)
      pitch.addColorStop(0,'#56ce82');pitch.addColorStop(1,'#11482e')
      c.fillStyle=pitch;c.fillRect(0,274,768,96)
      fill(c,'#f4ffc7',0,290,w,4)
      c.save();c.translate(384,221);c.rotate(-.22)
      c.beginPath();c.arc(0,0,98,0,2*Math.PI)
      const ball=c.createRadialGradient(-35,-50,12,0,0,105)
      ball.addColorStop(0,'#ffffff');ball.addColorStop(.7,'#d1f0e7');ball.addColorStop(1,'#426879')
      c.fillStyle=ball;c.fill();c.clip()
      for(let i=0;i<5;i++){
        c.rotate(Math.PI*2/5)
        c.fillStyle='#142b2c';c.beginPath()
        for(let j=0;j<5;j++)c.lineTo(Math.sin(j*Math.PI*.4)*42,-99+Math.cos(j*Math.PI*.4)*42)
        c.fill()
      }
      c.beginPath()
      for(let j=0;j<5;j++)c.lineTo(Math.sin(j*Math.PI*.4)*41,-Math.cos(j*Math.PI*.4)*41)
      c.fill();c.restore()
    }else if(name==='travel'){
      const g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,'#224899');g.addColorStop(.7,'#78d4ed');g.addColorStop(1,'#e7b89d')
      c.fillStyle=g;c.fillRect(0,0,w,h)
      for(let i=0;i<3;i++){
        c.fillStyle=['#b5d8e1','#587493','#294863'][i];c.beginPath();c.moveTo(0,h)
        for(let x=0;x<w+30;x+=18)c.lineTo(x,204+50*i+41*Math.sin(x*.015+i*.8)+12*Math.cos(x*.1))
        c.lineTo(w,h);c.fill()
      }
    }else{
      fill(c,'#163483',0,0,w,h)
      for(let i=0;i<18;i++)fill(c,i%2?'#155fa6':'#24578f',i*44,0,10,h)
      c.save();c.translate(384,185);c.rotate(-.13)
      for(let i=-2;i<=2;i++)fill(c,i===0?'#e2c663':'#47a5bd',i*36-13,-56,28,112)
      c.restore()
    }
    if(['travel','night','corner','power','bucket'].includes(name))
      for(let j=0;j<h;j+=4)fill(c,'#00042139',0,j,w,1)
  })
}

