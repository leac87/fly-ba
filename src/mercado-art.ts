import type {Sign} from './fronts.ts'
import {mercados} from './mercados.ts'

type Context=CanvasRenderingContext2D
function oval(c:Context,x:number,y:number,a:number,b:number,color:string,r=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);c.fill()
}
const fruit=['#db4e2c','#dcb541','#8faa39','#a52b2b','#639450','#ed8630','#71354e','#dbc687']
function orange(c:Context,x:number,y:number,r:number){
  oval(c,x,y,r,r,'#e98c23')
  oval(c,x,y,r*.91,r*.91,'#ffe2a7')
  for(let i=0;i<10;i++){
    const a=i*.2*Math.PI
    c.fillStyle=i%3?'#f6a228':'#ffba39';c.beginPath();c.moveTo(x,y)
    c.arc(x,y,r*.86,a+.035,a+.597);c.fill()
  }
  oval(c,x,y,r*.096,r*.096,'#ffe9b7')
}
export function marketSign(c:Context,w:number,s:Sign){
  if(!s.shopBay||s.site===undefined)return false
  const p=mercados.get(s.site)
  if(!p)return false
  const {stock,art}=p,m=w*.5,cream='#fff5de'
  function line(text:string,x:number,y:number,size:number,width:number,color=s.ink,font='bold Arial'){
    c.fillStyle=color;c.font=font.replace(' ', ' '+size+'px ');c.fillText(text,x,y,width)
  }
  const name=s.name
  if(art==='perales'){
    line('M A Y O R I S T A',w*.158,27,15,w*.263)
    line('M I N O R I S T A',w*.842,27,15,w*.263)
    line('FIAMBRES    ·    QUESOS    ·    ENCURTIDOS',w*.158,55,9,w*.294)
    line('BEBIDAS    ·    VINOS    ·    FRUTOS SECOS',w*.842,55,9,w*.294)
    c.transform(1,0,-.28,1,10,0)
    line('Finca',m+7,11,17,w*.096,cream,'bold Georgia')
    line('Los Perales',m,40,46,w*.362,cream,'bold Georgia')
  }else if(art==='tropa'){
    oval(c,m,32,31,31,'#fbf8ec');oval(c,m,32,27,27,'#383538');oval(c,m,32,26,26,'#fbf8ec')
    line('TROPA',m,32,22,50,'#272629')
    for(const d of [-1,1])oval(c,m,32+d*17,2.4,2.4,'#29282b')
  }else if(art==='mercedes'){
    oval(c,m,32,32,32,'#666660');oval(c,m,32,30,30,'#acaaa3')
    line('LAS MERCEDES',m,34,28,165,cream,'700 Georgia')
  }else if(art==='latia'||art==='vision'||art==='fruit'){
    const vision=art==='vision',latia=art==='latia'
    for(const d of [-1,1]){
      const x=d<0?0:w
      if(latia){
        for(let j=0;j<6;j++){
          const x0=x-d*(.055+(j%3)*.054)*w
          oval(c,x0,17+(j%2)*31,13,8,j%3?'#eab555':'#e7a37e',d*(.3+j*.47))
        }
        continue
      }
      orange(c,x-d*.088*w,27,Math.min(34,w*.105))
      for(let i=0;i<9;i++){
        const u=x-d*(.015+(i*7%9)*.021)*w,y=7+(i*41)%58
        oval(c,u,y,10,12,fruit[(i*3+p.seed)%8],i*.7)
        oval(c,u-3,y-4,3,4,'#ffffff54',.52)
        oval(c,u+4,y-10,7,3,'#406332',-.4)
      }
    }
    if(latia)c.transform(1,0,-.28,1,9,0)
    const font=latia?'bold Georgia':vision?'900 Georgia':'bold Arial'
    line(name,m+1.2,27.4,39,w*.58,vision?'#fff9cd':'#352216',font)
    line(name,m,26,39,w*.58,s.ink,font)
    line(latia?'Quesos y fiambres':'FRUTAS Y VERDURAS',m,53,12,w*.53)
  }else if(art==='red'){
    line('Rëd',m,23,42,w*.59,cream,'400 Georgia')
    line('B O U T I Q U E',m,52,12,w*.54)
  }else if(art==='market'){
    line(name,m,33,31,w*.84,cream,'bold Georgia')
  }else{
    const framed=art==='frame',script=art==='script',short=w<172
    if(framed){
      c.lineWidth=1.5;c.strokeStyle=s.ink;c.strokeRect(6,5,w-12,54)
      c.lineWidth=.7;c.strokeRect(9,8,w-18,48)
    }
    const sub=stock==='fruta'?'Frutas y verduras':stock==='granja'?'Granja':stock==='carne'?'Carnicería':'Quesos y fiambres'
    const detail=!short&&!(/carnicer|granja|verduler|queso|fiambre|frutas/i.test(name))
    if(script)c.transform(1,0,-.23,1,7,0)
    if(!framed&&!script){
      for(const y of [2,60]){c.fillStyle=p.colors[3];c.fillRect(0,y,w,2)}
    }
    line(script||framed?name:name.toLocaleUpperCase('es'),m,detail?25:33,detail?34:40,w*.854,s.ink,script?'bold Georgia':framed?'700 Georgia':'900 Arial')
    if(detail)line(sub.toUpperCase(),m,49,10,w*.55)
  }
  return true
}

export const marketTiles=['feria-aisle','feria-orchard','feria-greens','feria-cava',
  'feria-cheese','feria-cuts','feria-granja','feria-poster'] as const
export type MarketTile=typeof marketTiles[number]

// Perspective paintings shared across the city. Reserve the near side of
// the shop for solid mullions, crates, angled stands and loading doors.
export function marketRoom(c:Context,t:MarketTile){
  const r=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const e=(x:number,y:number,a:number,b:number,col:string,angle=0)=>oval(c,x,y,a,b,col,angle)
  function polygon(color:string,...xy:number[]){
    c.beginPath();c.moveTo(xy[0],xy[1])
    for(let j=2;j<xy.length;j+=2)c.lineTo(xy[j],xy[j+1])
    c.closePath();c.fillStyle=color;c.fill()
  }
  function light(x:number,y:number,a:number){
    const glow=c.createRadialGradient(x,y,.1,x,y,a)
    glow.addColorStop(0,'#fffde0a2');glow.addColorStop(1,'#ffcd7d00')
    c.fillStyle=glow;c.fillRect(x-a,y-a,2*a,2*a);e(x,y,a*.5,a*.108,'#fff6cc')
  }
  const cream='#f4e1b7',iron='#302a25',brass='#c58d43'
  const produce=t==='feria-orchard'||t==='feria-greens',butcher=t==='feria-cuts'||t==='feria-granja'
  const dim=t==='feria-cava'||t==='feria-cheese'
  const lower=c.createLinearGradient(0,0,0,256)
  lower.addColorStop(0,iron);lower.addColorStop(.5,dim?'#745337':'#524b3f');lower.addColorStop(1,'#a19680')
  c.fillStyle=lower;c.fillRect(0,0,256,256)
  if(t==='feria-poster'){
    r(0,0,256,256,'#515751');r(0,28,256,191,'#faf8ed')
    for(let i=0;i<3;i++){
      r(11,37+i*59,234,55,i===1?'#efe0c0':'#efe4d4')
      e(56,65+i*59,29,18,'#c75740',-.13);e(51,62+i*59,16,11,'#95372e',-.18)
      r(100,52+i*59,113,6,'#36302d');r(100,63+i*59,77,3,'#86776b')
      r(100,73+i*59,56,4,'#cb4a26')
    }
    return
  }
  if(t==='feria-aisle'){
    polygon('#998d78',92,155,164,155,231,256,18,256)
    for(let j=-3;j<=3;j++)polygon('#534b40',128+j*13,155,129+j*13,155,130+j*50,256,128+j*50,256)
    for(const y of [166,184,211,251])r(18,y,222,1.7,'#574e43')
    for(let k=0;k<2;k++){
      c.save();if(k)c.transform(-1,0,0,1,256,0)
      for(let j=7;j>=0;j--){
        const x=j*13,y=55+j*5
        r(x,y,13,185-j*15,'#3d3225')
        for(let i=0;i<5;i++){
          const v=y+i*(36-3*j)
          r(x,v+8,11,21-j*1.64,fruit[(i*7+j*11+k)%8]);r(x,v,13,4,'#af956b')
          r(x+1,v+11,7,3,cream)
        }
      }
      c.restore()
    }
    for(let j=0;j<5;j++)light(128,24+j*18,52-j*9)
    return
  }
  if(butcher){
    for(let j=0;j<9;j++)for(let i=0;i<12;i++)r(24*i-(j%2)*12,j*14+34,23,13,i%3?'#c2b9a8':'#b9b4a9')
    r(0,53,256,9,'#842a27');r(0,29,256,3,'#a7a597')
    for(let j=0;j<7;j++){
      const x=14+j*39,h=20+(j*79)%19
      r(x,31,1,23,iron);r(x-3,51,7,9,'#873e27')
      e(x,h+57,9,h,'#974032',-.14);e(x+2,h+53,6,h*.82,'#c76b4a',-.14)
      r(x-7,h+49,14,11,cream)
    }
    r(0,143,256,104,'#686362')
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      const x=i*52-1,y=144+j*32
      r(x,y,51,30,'#ded1bb');r(x+2,y+2,46,25,'#73544b')
      for(let k=0;k<4;k++){
        const u=x+11+k*9
        e(u,y+14,8,11,t==='feria-granja'?'#d29659':i%2?'#a44134':'#bd5a55',.49)
        e(u-3,y+10,2.3,7,'#f1c4a2',.5)
      }
      r(x+28,y+19,18,8,cream);r(x+30,y+21,11,2,iron)
    }
    for(const y of [136,142,240])r(0,y,256,3,'#beb6ab')
    polygon('#c4d6dd4a',0,136,152,136,81,240,0,240)
  }else if(produce){
    const green=t==='feria-greens'
    for(let j=0;j<6;j++){
      const y=36+j*37
      for(let i=0;i<4;i++){
        const x=64*i,idx=(j*5+i*3+(green?3:0))%8
        r(x,y,63,35,green?'#27251f':'#6d472d')
        for(let a=0;a<3;a++)for(let k=0;k<6;k++){
          const u=x+5+10*k+Math.sin(k+j*7+a)*2,v=y+5+a*10+Math.cos(k+j+a)*3
          e(u,v,5.7,green?8:6,fruit[idx],(k+a)*.8)
          e(u-1,v-2,2.1,2.1,'#fff8c543')
        }
        r(x,y+31,62,4,green?'#684d37':'#c79359')
        r(x+36,y+22,21,11,idx%2?'#eae141':'#e8d7b7')
        r(x+39,y+25,12,2,iron);r(x+41,y+28,8,1,iron)
      }
    }
  }else{
    for(let j=0;j<5;j++){
      const y=36+j*42
      r(0,y,256,35,iron)
      if(t==='feria-cheese'&&j!==1){
        for(let i=0;i<6;i++){
          const x=21+43*i
          const col=[brass,'#902a24','#e2b95d','#e6d18a'][(i+j*7)%4]
          r(x-18,y+14,36,16,col);e(x,y+14,18,6,'#f9d679');e(x,y+29,18,5,col)
          e(x,y+14,9,3,'#b14225')
        }
      }else for(let i=0;i<17;i++){
        const x=i*15+1
        r(x+4,y+2,5,18,'#362b21');r(x+4,y+3,5,6,i%3?'#993b2d':brass)
        r(x+1,y+11,11,25,i%4?'#1b2118':'#4a2b1d');r(x+1,y+18,11,12,i%3?cream:'#a73930')
        r(x+3,y+21,7,2,'#765427')
      }
      r(0,y+36,256,5,'#985b36')
      for(let k=0;k<5;k++)r(20+k*54,y+36,17,4,'#eee3c5')
    }
  }
  for(const x of [34,128,222])light(x,19,39)
  const vignette=c.createLinearGradient(0,0,256,0)
  vignette.addColorStop(0,'#15131366');vignette.addColorStop(.35,'#15131305')
  vignette.addColorStop(.72,'#15131308');vignette.addColorStop(1,'#15131366')
  c.fillStyle=vignette;c.fillRect(0,0,256,256)
}
