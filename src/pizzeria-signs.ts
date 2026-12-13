import {pizzerias,pizzaColors} from './pizzerias.ts'
import type {Sign} from './fronts.ts'

const white='#fff9ef',gold='#ffcd64',red='#c8212b',black='#211f22'
export function pizzaSign(c:CanvasRenderingContext2D,w:number,s:Sign){
  if(s.site===undefined||!s.pizzaFace&&(!s.shopBay||s.h!==.91||s.site===30078||s.site===32789))return false
  const p=pizzerias.get(s.site)
  if(!p)return false
  const [base,ink,,trim]=pizzaColors(p),mid=w*.5,name=p.name,style=p.style
  const bar=(x:number,y:number,span:number,h:number,t:string)=>{
    c.fillStyle=t;c.fillRect(x,y,span,h)
  }
  function word(label:string,size:number,y=33,width=w-14,t=ink,type='900 @ Arial',x=mid){
    c.fillStyle=t;c.font=type.replace('@',size+'px')
    c.fillText(label,x,y,Math.max(2,width))
  }
  function line(x:number,y:number,u:number,v:number,t:string,width=1.5){
    c.strokeStyle=t;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  function oval(x:number,y:number,r:number,h:number,t:string){
    c.fillStyle=t;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill()
  }
  const script='italic bold @ Georgia',serif='bold @ Georgia',block='900 @ "Arial Black",Arial'
  const cursive='bold @ "Brush Script MT","Segoe Script",Georgia'
  const caps=name.toLocaleUpperCase('es')
  const trimLine=(t:string)=>{bar(4,3,w-8,1.5,t);bar(4,59,w-8,1.5,t)}
  const raised=(label:string,t:string,font:string,size=44,y=32,wide=w-17)=>{
    word(label,size,y+2.2,wide,'#17111699',font,mid+1.9)
    word(label,size,y,wide,t,font)
  }
  c.textAlign='center';c.textBaseline='middle'
  if(s.pizzaFace==='blade'){
    if(style==='guerrin'){
      // Lay out on the tall physical sign even though the texture page
      // provides a minimum-width slot for very narrow signs.
      c.save();c.scale(w/70,1)
      bar(0,0,70,64,'#b41025')
      for(const x of [3,67])bar(x,1,1.7,62,'#ffca77')
      c.scale(1,.177)
      for(const [i,ch] of [...'GÜERRÍN'].entries())word(ch,49,33+i*49.4,55,white,block,35)
      c.restore()
    }else{
      trimLine(gold)
      word('PIZZERÍA',8,11,w-7,white)
      const parts=style==='cuartito'?['EL','CUARTITO']:style==='imperio'?['EL','IMPERIO']:['','ANGELÍN']
      word(parts[0],12,22,w-5,gold,serif)
      raised(parts[1],white,block,20,37,w-6)
      if(style==='cuartito')word('1934',11,52,w-10,gold,serif)
      else bar(w*.22,51,w*.56,1.6,gold)
    }
    return true
  }
  if(s.pizzaFace==='balcony'){
    raised('Las Cuartetas','#bf2334',serif,51,32,w-29)
    return true
  }
  bar(0,0,w,64,base)
  if(style==='nogoya'){
    bar(0,0,w,64,'#302827')
    for(let i=0;i<4;i++)line(i*67,0,i*67-42,64,'#b4ced822',18)
    word('1908',54,34,w-15,'#d48468',block)
    c.strokeStyle='#ffe9d2';c.lineWidth=1.23;c.strokeText('1908',mid,34,w-15)
  }else if(style==='jose'){
    raised('Pizzería José',white,cursive,34,20,w*.45)
    word('Desde 1943',10,34,91,white,script,mid+67)
    bar(mid-104,41,208,1.1,white);bar(mid-104,59,208,1.1,white)
    word('PIZZA - BAR - POSTRES',17,50,196,white)
    for(const side of [-1,1]){
      const x=mid+side*w*.424
      oval(x,32,23,23,white);oval(x,32,20,20,'#204682')
      c.fillStyle=red;c.beginPath();c.arc(x,32,20,Math.PI,2*Math.PI);c.fill()
      bar(x-20,26,40,12,white);word('PEPSI',11,32,39,'#294985',block,x)
      word(side<0?'Pizzería José Villa Devoto':'DELIVERY',15,32,w*.223,white,'bold @ Arial',mid+side*w*.294)
    }
  }else if(style==='beiro'&&s.pizzaFace==='return'){
    word('LA FAROLA',31,32,w*.75,white,block)
    for(const side of [-1,1])bar(mid+side*w*.406-7,30,14,3,white)
  }else if(style==='beiro'||style==='farola'){
    const wide=style==='beiro'
    raised(p.site===43415?'LA FAROLA VIP':'LA FAROLA',ink,block,wide?26:38,21,wide?w*.38:w*.86)
    bar(mid-w*.177,36,w*.354,1.6,ink)
    word('Pizzería',19,49,w*.356,ink,script)
    if(wide)for(const sign of [-1,1])word('Coca-Cola',35,31,w*.243,white,cursive,mid+sign*w*.342)
  }else if(style==='simorini'){
    for(const k of [-1,1])for(let i=0;i<6;i++)bar(mid+k*(mid-13),7+i*9,7,4,black)
    raised('SIMORINI',black,block,39,34,w-41)
  }else if(style==='margaritas'){
    raised('Las Margaritas',white,cursive,42,31,w*.68)
    for(const dir of [-1,1]){
      const x=mid+dir*w*.405
      for(let i=0;i<8;i++)oval(x+Math.sin(i*.785)*12,32+Math.cos(i*.785)*12,5,5,white)
      oval(x,32,7,7,gold)
    }
  }else if(style==='devoto'){
    word('DEVOTO',37,23,w-16,white,block);word('A LA PIZZA',17,50,w-16,gold,serif)
  }else if(style==='guerrin'){
    trimLine('#feaf6a')
    word('PIZZERÍA',11,11,w-19,white,block)
    raised('Güerrín',white,script,49,37,w-14)
    for(const sign of [-1,1])for(let i=0;i<4;i++)oval(mid+sign*(mid-13),12+i*13,1.79,1.79,'#ffe093')
  }else if(style==='cuartito'){
    for(let j=0;j<w;j+=13)bar(j,0,.81,64,'#632e26')
    bar(mid-107,5,214,54,'#1b2247');trimLine('#cd9d60')
    word('PIZZERÍA',12,14,w-20,gold)
    raised('EL CUARTITO',white,serif,29,36,194)
    word('1934',10,54,w-20,gold)
  }else if(style==='cuartetas'){
    word('Coca-Cola',43,35,w*.389,white,cursive,w*.247)
    oval(w*.716,32,w*.175,27,'#902029')
    word('Las Cuartetas',23,32,w*.39,white,serif,w*.716)
    word('PIZZERÍA',10,50,w*.29,white,'bold @ Arial',w*.716)
  }else if(style==='banchero'){
    bar(4,57,w-8,1.5,white)
    raised('Banchero',white,cursive,42,30,w-19)
  }else if(style==='big'){
    word('BIG',48,33,w*.365,white,block,w*.257)
    word('PIZZA',38,35,w*.458,white,block,w*.69)
    bar(w*.452,10,3,44,red)
  }else if(style==='ugis'||style==='kentucky'||style==='hell'||style==='tomasso'){
    const label=style==='ugis'?'Ugi’s':style==='kentucky'?'Kentucky':style==='hell'?'HELL’S PIZZA':'TOMASSO'
    const t=style==='kentucky'&&p.paint==='coal'?'#ef473d':ink
    raised(label,t,style==='hell'?block:style==='tomasso'?serif:script,48)
  }else if(style==='continental'||style==='cedron'||style==='romario'||style==='inmortales'){
    trimLine(trim)
    const text=style==='continental'?'La Continental':style==='inmortales'?'Los Inmortales':name
    raised(text,ink,style==='inmortales'?serif:script,41)
  }else if(style==='americana'||style==='angelin'||style==='carlos'||style==='palacio'){
    const label=style==='palacio'?'El Palacio de la Pizza':style==='angelin'?'ANGELÍN':name
    word(style==='palacio'?'PIZZERÍA':'P I Z Z E R Í A',11,11,w-22,ink)
    raised(label,ink,serif,38,37)
  }else if(style==='pirilo'){
    bar(0,0,w,64,'#efe2bd')
    word('P I Z Z A',16,13,w*.55,black)
    raised('PIRILO',red,block,43,40,w*.57)
  }else if(style==='fortin'||style==='imperio'||style==='campeones'||style==='mazacote'){
    const label=style==='imperio'?'EL IMPERIO DE LA PIZZA':caps
    for(const k of [-1,1])for(let i=0;i<4;i++)line(mid+k*(mid-6),11+i*14,mid+k*(mid-w*.087),11+i*14,ink,3.5)
    raised(label,ink,block,39,33,w*.801)
  }else if(style==='guitarrita'){
    raised('La Guitarrita',red,script,39)
    for(let i=0;i<5;i++)bar(w*.224,51+i*1.6,w*.552,.71,'#67381f')
  }else if(style==='almacen'||style==='accademia'||style==='fabrica'||style==='central'||style==='vegana'){
    const [a,b]=style==='almacen'?['ALMACÉN','DE PIZZAS']:style==='accademia'?['ACCADEMIA','DELLA PIZZA']:
      style==='fabrica'?['FÁBRICA','DE PIZZAS']:style==='central'?['CENTRAL','PIZZAS Y EMPANADAS']:['PIZZA','VEGANA']
    word(a,34,22,w-19,ink,style==='accademia'?serif:block);word(b,18,50,w-19,ink)
  }else if(style==='mosaic'||style==='trattoria'){
    for(let j=0;j<w;j+=12)for(let k=0;k<2;k++)bar(j,2+k*54,6,5,ink)
    raised(name,ink,script,39)
  }else if(style==='sbarro'||style==='menu'||style==='stripe'){
    const accents=style==='sbarro'?['#21934b',white,red]:[trim,ink,trim]
    for(let i=0;i<3;i++)bar(w*i/3,56,w/3,5,accents[i])
    raised(caps,ink,block,38,29)
  }else if(style==='portena'||style==='serif'){
    c.strokeStyle=trim;c.lineWidth=1.3;c.strokeRect(4,4,w-8,56)
    word(name,38,33,w-26,ink,serif)
  }else if(style==='italic'){
    raised(name,ink,cursive,43,31)
  }else raised(caps,ink,block,40)
  return true
}
