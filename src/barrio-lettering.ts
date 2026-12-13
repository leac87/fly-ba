import type {Finish} from './displays'
import type {Sign} from './fronts'

// Draw each sign once in its existing texture page. Use only the public
// display name and its trade. A generic window is not evidence for a logo.
type Ink=CanvasRenderingContext2D
type Mark='knife'|'cup'|'slice'|'loaf'|'cone'|'bottle'|'cycle'|'pet'|'book'|'key'|'shears'|'specs'|'flower'|'needle'|'wheel'|'wheat'|'fruit'|'ring'|'bulb'|'hanger'|'shoe'|'grapes'|'wash'
const marks:Partial<Record<Finish,Mark>>={
  'vid-clinic':'pet','vid-groom':'pet','vid-parts':'wheel','vid-tyres':'wheel','vid-motos':'wheel',
  'vid-keys':'key','vid-pub':'bottle','vid-sports':'shoe',
  pasta:'wheat',bread:'loaf',books:'book',wine:'grapes',gelato:'cone',flowers:'flower',pets:'pet',bikes:'cycle',
  grocer:'fruit',hardware:'key',optics:'specs',workshop:'wheel',lighting:'bulb',bolts:'needle',notions:'needle',
  tailor:'needle',clothes:'hanger',shoes:'shoe',jewels:'ring',laundry:'wash','dry-goods':'wheat'
}
export function tradeMark(trade:Finish,name:string):Mark|undefined{
  if(trade==='coffee'||trade==='comedor'){
    if(/pizz/i.test(name))return 'slice'
    if(/caf[eé]|coffee|espresso|cafeter[ií]a/i.test(name))return 'cup'
    if(/bodega|vino|birra|cervecer/i.test(name))return 'bottle'
    if(/helad|gelat/i.test(name))return 'cone'
    if(/parrill|rest[oó]|comedor|restaurant|cantina|bodeg[oó]n/i.test(name))return 'knife'
  }
  if(trade==='salon'&&/pel[uú]|coiffeur|barber|cabell|hair/i.test(name))return 'shears'
  return marks[trade]
}
function mark(c:Ink,id:Mark){
  c.lineWidth=2.35;c.lineCap='round';c.lineJoin='round'
  function path(...v:number[]){
    c.beginPath();c.moveTo(v[0],v[1])
    for(let j=2;j<v.length;j+=2)c.lineTo(v[j],v[j+1])
    c.stroke()
  }
  function oval(x:number,y:number,w:number,h=w,t=0,fill=false){
    c.beginPath();c.ellipse(x,y,w,h,t,0,Math.PI*2)
    if(fill)c.fill()
    else c.stroke()
  }
  switch(id){
    case 'loaf':
      c.rotate(-.33);oval(0,0,19,10)
      for(let x=-10;x<=10;x+=9)path(x-1,-8,x+2,-5,x+3,-1)
      break
    case 'slice':
      path(-16,-10,-9,-14,0,-15,9,-14,16,-10,1,17,-16,-10)
      path(-13,-6,-7,-9,0,-10,7,-9,13,-6)
      oval(-4,-3,2);oval(5,-2,1.7);oval(1,6,1.6);break
    case 'cone':
      oval(-7,-4,6.6);oval(7,-4,6.6);oval(0,-14,5.4)
      path(-10,3,0,20,10,3,-10,3);path(-5,4,3,12);path(5,4,-3,12);break
    case 'cup':
      path(-15,-3,9,-3,8,6,4,11,-8,11,-13,6,-15,-3)
      path(9,-2,14,-2,17,1,15,5,9,6);path(-17,15,14,15)
      for(const x of [-8,0])path(x,-8,x-2,-12,x+1,-16)
      break
    case 'knife':
      path(-8,17,-8,-17);path(-13,-17,-13,-7,-8,-3,-3,-7,-3,-17)
      path(9,17,9,-17,6,-13,4,-6,4,2,9,2);break
    case 'grapes':
      for(let r=0;r<3;r++)for(let j=0;j<3-r;j++)oval(9*(j-1+r*.5),r*8-4,3.7)
      path(0,-7,3,-14,10,-18);oval(-6,-13,6,2.66,.56,true);break
    case 'bottle':
      c.rotate(.33);path(-4,-18,4,-18,4,-8,8,-3,8,17,-8,17,-8,-3,-4,-8,-4,-18)
      path(-8,0,8,0);path(-8,11,8,11);break
    case 'cycle':
      oval(-12,6,8);oval(12,6,8);path(-12,6,0,6,-7,-8,-12,6)
      path(-7,-7,8,-7,0,6);path(12,6,5,-14,12,-14);path(-12,-11,-6,-11);break
    case 'pet':
      oval(0,6,11,8,0,true)
      for(const x of [-14,-5,5,14])oval(x,Math.abs(x)>10?-4:-12,3.7,5.1,x*.028,true)
      break
    case 'book':
      for(const d of [-1,1]){
        path(0,-9,8*d,-13,17*d,-13,17*d,11,8*d,11,0,15,0,-9)
        for(let y=-6;y<10;y+=6)path(d*5,y+1,d*12,y-1)
      }
      break
    case 'key':
      c.rotate(-.72);oval(10,0,8);oval(13,0,1.63)
      path(2,0,-19,0,-19,7,-14,7,-14,4,-9,4,-9,0);break
    case 'shears':
      for(const d of [-1,1]){oval(8*d,11,5.3);path(5*d,6,-11*d,-16)}
      oval(0,0,2);break
    case 'specs':
      oval(-10,1,8.3,7.4);oval(10,1,8.3,7.4);path(-2,0,2,0)
      for(const d of [-1,1])path(18*d,0,16*d,-8,10*d,-10)
      break
    case 'flower':
      for(let j=0;j<6;j++){c.rotate(Math.PI/3);oval(0,11,4,6.5)}
      oval(0,0,3);break
    case 'needle':
      c.rotate(.66);path(-2,-9,0,21,2,-9);oval(0,-14,2.5,5.5)
      path(-12,-2,-9,-7,0,-14,5,-15,11,-9,13,-10);break
    case 'wheel':
      oval(0,0,16);oval(0,0,10);oval(0,0,3)
      for(let j=0;j<5;j++){c.rotate(Math.PI*.4);path(0,3,0,10)}
      break
    case 'wheat':
      path(0,17,0,-13);oval(0,-15,2,4,0,true)
      for(let y=-7;y<14;y+=7)for(const d of [-1,1])oval(d*5,y,2.54,6.1,.88*d,true)
      break
    case 'fruit':
      oval(-6,3,9,12,-.42,true);oval(6,3,9,12,.42,true)
      oval(6,-13,6.6,3,-.54,true);path(0,-6,-3,-15);break
    case 'ring':
      oval(0,6,10);path(0,-4,-9,-12,-6,-17,6,-17,9,-12,0,-4)
      path(-7,-12,7,-12);break
    case 'bulb':
      oval(0,-6,11);path(-5,7,5,7);path(-4,12,4,12);path(-2,16,2,16)
      path(0,4,0,-4,-4,-7,0,-4,4,-7);break
    case 'hanger':
      path(-5,-10,-4,-14,2,-15,5,-11,4,-7,0,-4,0,0,18,10,18,12,-18,12,-18,10,0,0);break
    case 'shoe':
      path(-17,8,-17,-7,-11,-5,-5,-6,-3,-11,8,0,17,3,18,9,-17,9)
      path(-16,5,17,5);path(0,-6,-4,-3);path(4,-2,1,0);break
    case 'wash':
      c.strokeRect(-13,-17,26,34);oval(0,4,8.7)
      path(-12,-8,12,-8);path(-8,-13,-4,-13);oval(7,-13,1.1);break
  }
}

// Separate a trade already in the listing from the business name. Never add
// a speciality, opening time, date, endorsement or phone number to a sign.
const descriptor=/^(fábrica de pastas(?: frescas)?|heladería(?: artesanal)?|panadería y confitería|panadería|pizzería|parrilla|cantina|bodegón|confitería|restaurante?|vinoteca|veterinaria|florería|farmacia|ferretería|óptica|peluquería|barbería|bicicletería|taller mecánico|librería|zapatería|joyería|carnicería|verdulería|lavandería|cervecería|fiambrería|inmobiliaria|juguetería)\s+(.{3,})$/i
export function shopLettering(c:Ink,w:number,s:Sign){
  const {name,trade,site,theme,ink}=s
  if(!trade||site===undefined||!s.localCode&&(site<0||s.h!==.91)||!s.shopBay||s.subtitle||w<126||/mcdonald/i.test(name))return false
  const label=name.match(descriptor)
  const symbol=tradeMark(trade,name)
  const steak=trade==='coffee'&&/parrill|asador|bodeg[oó]n|cantina/i.test(name)
  const hospitality=trade==='coffee'||trade==='comedor'||trade==='wine'||trade==='bread'||trade==='gelato'
  const formal=trade==='property'||trade==='hotel'||trade==='books'||trade==='antiques'||trade==='jewels'
  const modern=trade==='clothes'||trade==='salon'||trade==='optics'||trade==='shoes'||trade==='handbags'
  const industrial=trade==='workshop'||trade==='hardware'||trade==='bikes'||trade==='paint'||trade==='electronics'
  if(!(label||symbol||formal||modern||hospitality||industrial))return false
  // Hash the legend so other branches of the same business use the same hand.
  let key=17
  for(let i=0;i<name.length;i++)key=(Math.imul(31,key)+name.charCodeAt(i))>>>0
  const motif=key%5
  const text=label?.[2]??name
  const space=w-(symbol?84:24)
  const side=symbol&&motif===4?-1:1
  const x=w*.5+(symbol?side*30:0)
  c.save();c.fillStyle=ink;c.strokeStyle=ink
  if(symbol){
    c.save()
    c.translate(side===1?36:w-36,32)
    if(motif===1||motif===2||industrial){
      c.beginPath();c.arc(0,0,24.5,0,Math.PI*2)
      if(motif===2||industrial){c.fill();c.strokeStyle=c.fillStyle=theme}
      else{c.lineWidth=1.54;c.stroke()}
    }
    if(motif===3)c.fillRect(side*31,-20,1.26,40)
    mark(c,symbol)
    c.restore()
  }
  const script=!steak&&(hospitality||trade==='flowers'||trade==='salon')&&motif!==4
  const style=script?'italic bold ':(formal||modern)&&motif===1?'':industrial?'900 ':'bold '
  const serif=steak||formal||script||modern&&motif===0||hospitality&&motif===4
  const font=serif?' Georgia':' Arial'
  const tall=label?33:modern?36:script?44:41
  const title=industrial||steak||formal||modern&&motif%2===0?text.toLocaleUpperCase('es'):text
  c.textAlign='center';c.textBaseline='middle'
  if(steak||formal||motif===0){
    c.lineWidth=1.2
    const inset=symbol?68:8
    for(const y of [5,59])c.fillRect(side===1?inset:8,y,w-inset-8,1.25)
  }
  if(label){
    c.font='bold 13px Arial'
    c.fillText(label[1].toLocaleUpperCase('es'),x,14,space*.86)
  }
  const baseline=label?39:33
  c.font=style+tall+'px'+font
  if(motif===2||steak){
    c.fillStyle='#0d0a1366'
    c.fillText(title,x+1.7,baseline+1.6,space)
    c.fillStyle=ink
  }
  c.fillText(title,x,baseline,space)
  const gap=(space-c.measureText(title).width)*.5
  if(gap>36&&(script||formal||motif===3)){
    for(const d of [-1,1]){
      const mid=x+d*(space-gap)*.5
      c.fillRect(mid-gap*.31,baseline,gap*.62,1.13)
      c.beginPath();c.arc(mid-d*gap*.31,baseline+.56,2.32,0,Math.PI*2);c.fill()
    }
  }
  c.restore()
  return true
}

export function doorNumerals(c:Ink,w:number,s:Sign){
  if(!/^\d{1,5}$/.test(s.name)||w<85)return false
  // The blue municipal plate is common. Brass, individual metal numerals
  // and glazed ceramic are variations for residential entrances.
  const home=s.site===-1
  const variety=home?Math.abs(Math.round(s.x*23+s.z*11))%12:0
  const glazed=variety===3,brass=variety===7,relief=variety===5
  const ink=glazed?'#17457a':brass?'#382e22':relief?'#e5d2a9':s.ink
  if(glazed||brass){
    c.fillStyle=brass?'#dfbd82':'#fff2d2';c.fillRect(0,0,w,64)
  }
  c.fillStyle=c.strokeStyle=ink
  if(!relief){
    c.lineWidth=1.63;c.strokeRect(4.2,5,w-8.4,54)
    if(glazed||brass){
      c.lineWidth=.93;c.strokeRect(8.2,8.5,w-16.4,47)
      for(const x of [12,w-12])for(const y of [12,52])c.fillRect(x-2,y-2,4,4)
    }else for(const x of [9.4,w-9.4]){
      c.beginPath();c.arc(x,32,1.9,0,Math.PI*2);c.fill()
    }
  }
  c.font=glazed||brass?'bold 39px Georgia':relief?'bold 48px Arial':'bold 43px Arial'
  if(relief){
    c.fillStyle='#040a12';c.fillText(s.name,w/2+2,35,w-12)
    c.fillStyle=ink
  }
  c.fillText(s.name,w/2,33,w-(relief?12:25))
  return true
}
