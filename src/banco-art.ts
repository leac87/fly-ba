import {banks,type Banco} from './bancos.ts'
import {emblem,signFace} from './shops.ts'
import type {Sign} from './fronts.ts'

const white='#faf9f2',charcoal='#292d30',red='#bd292e'
const palette:Record<string,string[]>={
  galicia:['#e45524',white,'#aa2228'],galiciaMas:['#ed5c23',white,'#b42623'],
  bbva:['#092957',white,'#32a4cc'],santander:['#d72431',white,'#b11021'],
  provincia:['#09705e',white,'#95be55'],ciudad:['#1659a1',white,'#36b9e3'],
  nacion:['#176380',white,'#5aace2'],patagonia:['#17346a','#fff9e2','#97b6cd'],
  icbc:['#e7e7df',charcoal,'#b6202b'],macro:['#142b50',white,'#5bc3e7'],
  comafi:['#e5e4df','#45582e','#80a746'],piano:['#4d526c',white,'#8fbecd'],
  credicoop:['#444742',white,'#7ebf43'],supervielle:['#b51f39',white,'#882033'],
  itau:['#eb7421',white,'#123e81'],citi:['#174c7b',white,'#df3537'],
  hsbc:['#eeeae3',charcoal,red],columbia:['#552c79',white,'#a0bc53'],
  hipotecario:['#1666a1',white,'#7aced1'],rimedio:['#202125',white,'#a3232a'],
  griego:['#ac2030',white,'#db393f'],toys:['#c3242d',white,'#e3a737'],
  rapipago:['#262154',white,'#e4293a'],seguros:['#215698',white,'#f3e9dd'],
  secon:['#cbcdd0','#222b54','#2473a0']
}
export function bankColors(p:Banco){
  // Q071 and Q106 have individually studied fascia colours.
  if(p.site===10043)return ['#333940',white,'#8fbecd']
  if(p.site===27851)return ['#b02332',white,'#a0bc53']
  if(p.skin==='silver')return ['#d4d4d0','#606364','#929793']
  if(p.skin==='hall')return ['#7f8fa1',white,'#255695']
  return palette[p.brand]
}

// Two scenes in the last pair of cells on the shared storefront page.
// A staffed lobby with a view into the hall, and a self-service vestibule.
export function branchGlass(c:CanvasRenderingContext2D,atm:boolean){
  const rect=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const poly=(col:string,...xy:number[])=>{
    c.beginPath();c.moveTo(xy[0],xy[1])
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
    c.closePath();c.fillStyle=col;c.fill()
  }
  rect(0,0,320,320,'#293641')
  poly('#575c5e',0,0,320,0,255,77,62,77)
  poly('#536268',0,0,62,77,62,226,0,320)
  poly('#3c4548',320,0,255,77,255,226,320,320)
  for(const x of [22,116,208,301]){
    poly('#2e373b',x,0,x+3,0,160+(x-157)*.59,77,160+(x-160)*.59,77)
    poly('#434745',x,320,x+3,320,160+(x-157)*.63,226,160+(x-160)*.63,226)
  }
  const floor=c.createLinearGradient(0,216,0,320)
  floor.addColorStop(0,'#837e71');floor.addColorStop(1,'#b2a993')
  c.fillStyle=floor;c.fillRect(0,224,320,96)
  for(const i of [231,247,273,314])rect(0,i,320,1.4,'#626059')
  for(let x=-80;x<430;x+=67)poly('#6b6c62',x,320,x+2,320,160+(x-158)*.55,224,160+(x-160)*.55,224)
  for(const y of [12,48,68]){
    const w=48-y*.34
    for(const side of [-1,1]){
      const x=160+side*(83-y*.58)
      c.shadowColor='#ffeecb85';c.shadowBlur=8
      poly('#eee9cf',x-w/2,y,x+w/2,y,x+w*.46-side*4,y+w*.24,x-w*.46-side*4,y+w*.24)
      c.shadowBlur=0
    }
  }
  if(atm){
    rect(36,76,248,183,'#6c797a')
    for(const x of [45,163]){
      rect(x,85,108,182,'#25323a');rect(x+5,90,98,171,'#a0a19a')
      rect(x+10,97,88,17,'#344452');rect(x+15,117,78,56,'#29343a')
      rect(x+21,121,56,42,'#517f9e');rect(x+24,125,49,5,'#c3dbe6')
      for(let i=0;i<3;i++){
        rect(x+80,130+10*i,7,4,'#83a9bb');rect(x+25,135+8*i,25-i*5,3,'#98c4dc')
      }
      rect(x+12,173,84,12,'#747b79')
      rect(x+11,188,86,3,'#afb4ab');rect(x+19,200,61,7,'#303539')
      rect(x+23,201,54,2,'#89ac96');rect(x+12,243,84,6,'#5d696e')
      rect(x+3,260,103,5,'#373c3d')
    }
  }else{
    for(let i=0;i<5;i++){
      const x=65+38*i
      rect(x,81,33,122,i%2?'#61625b':'#706f64')
      for(let j=0;j<17;j++)rect(x,85+6*j,32,1.5,'#a0a49a')
    }
    rect(67,178,213,51,'#625543');rect(63,174,223,7,'#aaa597')
    for(const x of [78,151,226]){
      rect(x,149,33,23,'#17232a');rect(x+13,171,6,6,'#303338')
      rect(x-4,181,1,48,'#413f33')
    }
    for(const x of [37,139,275]){
      rect(x,174,4,80,'#a3a597');rect(x-9,251,23,4,'#6c7169')
    }
    rect(39,183,238,6,'#243445')
  }
  poly('#b6ddf426',0,45,320,18,320,127,0,158)
  poly('#c4e1fa19',0,240,320,87,320,138,0,294)
  rect(0,0,320,320,'#1b364844')
  for(const x of [8,303])rect(x,0,6,320,'#daf1ff2c')
}

export function bankLettering(c:CanvasRenderingContext2D,w:number,s:Sign){
  const p=s.shopBay&&s.site!==undefined?banks.get(s.site):undefined
  const mid=w/2
  function line(t:string,x:number,y:number,size:number,width:number,ink=white,font='bold Arial'){
    const split=font.indexOf(' ')
    c.fillStyle=ink;c.font=font.slice(0,split)+' '+size+'px '+font.slice(split+1)
    c.fillText(t,x,y,Math.max(1,width))
  }
  if(!p){
    if(s.name==='New Concept School of English'){
      c.fillStyle=white;c.beginPath();c.arc(37,32,29,0,Math.PI*2);c.fill()
      line('NC',38,33,32,47,red,'bold Georgia')
      line('NEW CONCEPT',mid+24,18,31,w-92)
      line('School of English',mid+24,46,22,w-110,'#ebd99f','normal Georgia')
    }else if(s.name==='Rapipago'&&s.site===-1){
      line('rapipago',mid,31,47,w*.83)
      c.fillStyle='#e12b43';c.fillRect(w*.86,16,6,9)
    }else if(s.name==='SEGUROS'&&s.site===-1){
      line('S E G U R O S',mid,18,31,w*.88)
      c.fillStyle=white;c.fillRect(0,36,w,28);line('SEGUROS  GENERALES',mid,50,14,w*.84,'#275180')
    }else if(s.name==='El Griego'&&s.site===-1){
      for(const x of [.155,.845])line('Coca-Cola',w*x,32,42,w*.254,white,'italic Georgia')
      line('EL GRIEGO',mid,25,31,w*.34,white,'normal Georgia')
      line('CLASSIC PIZZA',mid,49,15,w*.29)
    }else return false
    return true
  }
  const {brand,skin}=p
  const [,ink,accent]=bankColors(p)
  if(skin==='hall'||skin==='silver'){
    line('Banco de la Nación Argentina',w*(skin==='hall'?.242:.677),32,26,w*(skin==='hall'?.44:.589),ink,'normal Georgia')
    if(skin==='hall'){
      line('BNA',w*.874,31,37,w*.11,ink,'normal Georgia')
      c.fillStyle=accent;c.beginPath();c.arc(w-33,32,30,0,Math.PI*2);c.fill()
      c.save();c.translate(w-33,32);c.scale(.728,.728);emblem(c,'nacion',0,0);c.restore()
    }
  }else if(brand==='icbc'){
    const d=Math.min(1,w/186)
    c.save();c.translate(mid,32);c.scale(d,d)
    line('ICBC',-31,1,42,108,ink)
    emblem(c,'icbc',58,0);c.restore()
  }else if(brand==='credicoop'){
    line('CREDICOOP',mid,27,38,w*.89,ink,'bold Georgia')
    const colors=['#ce2434','#e97624','#f8d52f','#48a64a','#24a9cd','#493c91','#862778']
    for(let i=0;i<28;i++){c.fillStyle=colors[i%7];c.fillRect(i*w/28,53,w/28+1,11)}
  }else if(brand==='ciudad'){
    c.fillStyle=accent;c.beginPath();c.moveTo(0,0);c.lineTo(w*.24,0);c.lineTo(w*.115,64);c.lineTo(0,64);c.fill()
    line('BancoCiudad',w*.584,34,37,w*.657,ink,'normal Arial')
  }else if(brand==='galicia'&&p.seen){
    const x=skin==='mosconi'?mid:w*.335
    const d=Math.min(1,w/332)
    c.save();c.translate(x,32);c.scale(d,d)
    c.fillStyle=accent;c.beginPath();c.arc(-91,0,31,0,2*Math.PI);c.fill()
    c.fillStyle=white;c.fillRect(-92,-23,3.5,46);c.fillRect(-103,-9,25,2.9)
    line('Galicia',13,1,49,136,ink,'normal Arial')
    c.restore()
    if(skin==='arch')line('24',w*.937,31,36,w*.092)
  }else if(brand==='comafi'){
    line('BANCO COMAFI',mid-22,33,36,w*.68,ink,'normal Arial')
    const x=Math.min(w-32,mid+Math.min(144,w*.34)+14)
    const g=c.createRadialGradient(x-9,20,2,x,32,25)
    g.addColorStop(0,'#adbb7f');g.addColorStop(1,'#40522b');c.fillStyle=g
    c.beginPath();c.arc(x,32,24,0,Math.PI*2);c.fill();c.fillStyle=ink
    c.fillRect(x,8,1.9,48);c.fillRect(x,31,23,1.9)
  }else if(brand==='piano'){
    line('BP',w*.114,30,42,w*.142)
    line('BANCO',w*.35,33,39,w*.269,'#aed5df');line('PIANO',w*.618,33,39,w*.257)
    if(skin==='piano')line('ANSES',w*.884,41,17,w*.147)
  }else if(brand==='rimedio'){
    line('AR',w*.075,31,45,w*.11,'#c23736')
    line('A U T O M O T O R E S   R I M E D I O',w*.555,33,25,w*.803,ink,'normal Arial')
    c.fillStyle='#b3252d';c.fillRect(0,60,w,4)
  }else if(brand==='toys'){
    line('Carrousel',mid,32,55,w*.585,white,'900 Arial')
    line('Carrousel',mid,33,49,w*.55,'#f8ae28','900 Arial')
    for(const x of [.103,.897])line('TOYS & BABY',w*x,34,16,w*.177)
  }else if(brand==='hsbc'){
    line('HSBC',mid-28,33,42,w*.54,ink,'bold Georgia')
    c.fillStyle=accent;c.save();c.translate(mid+w*.312,32);c.rotate(Math.PI/4);c.fillRect(-15,-15,30,30);c.restore()
  }else if(['itau','citi','hipotecario','columbia'].includes(brand))line(p.label,mid,33,39,w*.88)
  else signFace(c,brand,w,s.name,p.site)
  return true
}
