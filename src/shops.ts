// Shop names come from the directory. Draw small original signs in the
// shared vector atlas so even dense commercial streets use a single batch.
import {arches} from './arches.ts'
import type {Finish} from './displays'

// A surveyed parcel can contain several different businesses or an older
// tenant. Use its land use only when the place has no specific category.
export function shopTag(name:string,category:string,parcel:string){
  return name+' '+(!category||/^(yes|shop|retail|shopping|store|business)$/.test(category)?parcel:category)
}
// A named tenant's type takes precedence over words in its trading name.
// In particular a barrio or surname such as Flores is not a florist.
const specialty:Record<string,Finish>={
  hairdresser:'salon',barber:'salon',hair_salon:'salon',beauty_salon:'salon',beauty:'salon',nail_salon:'salon',
  car_repair:'workshop',tyres:'workshop',automotive_repair:'workshop',car_wash:'workshop',motorcycle_repair:'workshop',
  furniture:'furniture',furniture_store:'furniture',bed:'furniture',interior_decoration:'furniture',
  gym:'fitness',fitness_centre:'fitness',fitness_center:'fitness',
  car:'showroom',car_dealer:'showroom',auto_dealer:'showroom',used_car_dealer:'showroom',
  car_parts:'hardware',auto_parts_store:'hardware',hardware:'hardware',hardware_store:'hardware',locksmith:'hardware',electrical:'hardware',building_supply_store:'hardware',
  butcher:'deli',butcher_shop:'deli',cheese:'deli',deli:'deli',delicatessen:'deli',seafood:'deli',fishmonger:'deli',
  optician:'optics',eyewear_store:'optics',optical_store:'optics',
  hotel:'hotel',hostel:'hotel',motel:'hotel',guest_house:'hotel',bed_and_breakfast:'hotel',apartment_hotel:'hotel',
  laundry:'laundry',dry_cleaning:'laundry',laundromat:'laundry',
  real_estate_service:'property',estate_agent:'property',real_estate_agent:'property',
  bicycle:'bikes',bicycle_store:'bikes',bike_store:'bikes',bicycle_repair:'bikes',
  florist:'flowers',garden_centre:'flowers',flowers_and_gifts_store:'flowers',
  paint:'paint',paint_store:'paint',pet:'pets',pet_store:'pets',pet_supplies:'pets',
  kiosk:'kiosk',newsagent:'kiosk',pasta:'pasta',toys:'toys',toy_store:'toys',
  alcohol:'wine',wine:'wine',liquor_store:'wine',wine_store:'wine',beverages:'wine',
  shoes:'shoes',shoe_store:'shoes',electronics:'electronics',electronics_store:'electronics',
  stationery:'books',copyshop:'books',health_food:'market',health_food_store:'market',
  cosmetics:'chemist',chemist:'chemist',pastry:'bread',confectionery:'bread',pub:'coffee'
}
export function merchandise(tag:string,category=''):Finish{
  if(/^(?:credicoop|banco |icbc |bbva |macro |santander |galicia |supervielle )/.test(tag)&&/bank|credit union|money lender/.test(tag))return 'bank'
  if(/^365 (?:kiosk|convenience)$/.test(tag))return 'kiosk'
  if(/^sport ?club\b/.test(tag))return 'fitness'
  if(/^fravega\b/.test(tag))return 'electronics'
  if(Object.hasOwn(specialty,category))return specialty[category]
  if(/\b(?:peluqueria|barberia|barber|hairdresser|hair salon|beauty salon|salon de belleza)\b/.test(tag))return 'salon'
  if(/\b(?:car repair|automotive repair|gomeria|tyres|taller mecanico|taller automotor|lavadero de autos|chapa y pintura)\b/.test(tag))return 'workshop'
  if(/\b(?:muebles|colchones|muebleria)\b/.test(tag))return 'furniture'
  if(/\b(?:gimnasio|gym|fitness centre|fitness center|pilates)\b/.test(tag))return 'fitness'
  if(/\b(?:auto dealer|concesionaria|venta de automotores)\b/.test(tag))return 'showroom'
  if(/\b(?:ferreteria|hardware|cerrajeria|repuestos|materiales electricos|accesorios automotor|bulonera|auto parts)\b/.test(tag))return 'hardware'
  if(/\b(?:carniceria|butcher|fiambreria|queseria|pescaderia|charcuteria)\b/.test(tag))return 'deli'
  if(/\b(?:optica|optician|eyewear)\b/.test(tag))return 'optics'
  if(/\b(?:lavadero de ropa|lavanderia|tintoreria|laundry|laverap|dry cleaning)\b/.test(tag))return 'laundry'
  if(/\b(?:inmobiliaria|real estate|estate agent|propiedades)\b/.test(tag))return 'property'
  if(/\b(?:bicicleteria|bicicletas|bike store|bicycle)\b/.test(tag))return 'bikes'
  if(/\b(?:floreria|floristeria|flores y plantas|florist|vivero)\b/.test(tag))return 'flowers'
  if(/\b(?:hotel|hostel|hosteria|hospedaje)\b/.test(tag))return 'hotel'
  if(/\b(?:jugueteria|juguetes|toys|toy store)\b/.test(tag))return 'toys'
  if(/\b(?:vinoteca|vinos|bebidas alcoholicas|liquor store)\b/.test(tag))return 'wine'
  if(/\b(?:pet shop|pet store|alimento para mascotas)\b/.test(tag))return 'pets'
  if(/\b(?:pintureria|pinturas|paint store)\b/.test(tag))return 'paint'
  if(/\b(?:pastas frescas|fabrica de pastas)\b/.test(tag))return 'pasta'
  if(/\b(?:zapateria|calzado|zapatos|shoe store)\b/.test(tag))return 'shoes'
  if(/\b(?:(?:maxi ?)?kiosco|maxikiosko|kiosk|open 25|el jevi|kiosko)\b/.test(tag))return 'kiosk'
  if(/\b(bank|banco|bbva|santander|credicoop|banking)\b/.test(tag))return 'bank'
  if(/helader|helados|ice cream|grido|freddo|gelato/.test(tag))return 'gelato'
  if(/electrodom|celular|telefonia|appliance|electronica|mobile phone|electronic store|computer|fravega/.test(tag))return 'electronics'
  if(/librer|books|papeler|libros|revistas/.test(tag))return 'books'
  if(/pharmac|farmac|perfum|veterinar|droguer/.test(tag))return 'chemist'
  if(/cloth|fashion|calzado|vestir|zapato|boutique|indument|lenceria|shoes|sportswear|deportiv/.test(tag))return 'clothes'
  if(/verduler|greengrocer|fruter|frutas|granja/.test(tag))return 'grocer'
  if(/panader|bakery|confite|pasteler/.test(tag))return 'bread'
  if(/coffee|cafe|\bbar\b|parrill|restaura|dining|pizza|fast food|comida|cervec|helad|ice cream|mostaza|mcdonald|burger king|havanna|bonafide|starbucks/.test(tag))return 'coffee'
  if(/market|grocery|kios|convenience|almacen|supermerc|minimerc|carnice|dietetic|ferreter|bebidas|lottery|loteria|carrefour|coto\b|sandwich|pet shop|bazar|fiambr|dieteti|dietetica|health food/.test(tag))return 'market'
  return 'lounge'
}

type Ctx=CanvasRenderingContext2D
const cream='#fffaf0'
const styles:Record<string,[string,string]>={
  farmacity:['#fffef4','#f46436'],carrefour:['#002e6b','#f2f8f6'],dia:['#d51e25',cream],
  coto:['#d8202f',cream],disco:['#d1202a',cream],loteria:['#126da2',cream],
  havanna:['#f1bc36','#4b281d'],bonafide:['#462520','#f7ded1'],cafe:['#422a24',cream],
  mostaza:['#252225',cream],army:['#473631',cream],res:['#c4222b',cream],
  galicia:['#ee6928','#fff'],santander:['#df2025','#fff'],bbva:['#073364','#fff'],
  ciudad:['#0098c9',cream],nacion:['#12677b','#fff'],correo:['#ffce24','#003972'],
  open:['#862439','#fff6e7'],grido:['#f3faf9','#1c5192'],freddo:['#211f22',cream],
  kentucky:['#262023','#f34b46'],starbucks:['#133829',cream],subway:['#007543',cream],
  ypf:['#1157a0','#fff'],
  mcd:['#292729','#fffdf5'],
  burger:['#632a1f','#fff7d5'],
  credicoop:['#47474a','#ffffff'],
  macro:['#102e56','#fffefe'],
  icbc:['#f4f1ed','#242022'],
  provincia:['#69a939','#ffffff'],
  patagonia:['#1a3561','#fffefe'],
  supervielle:['#cc1832','#fffefe'],
  jevi:['#f6ae23','#93201c'],
  k365:['#414247','#fffdee'],
  laverap:['#176ab6','#ffffff'],
  big:['#1e1c20','#fffbee'],
  ugis:['#c7252e','#fffaed'],
  tomasso:['#333235','#fdf1df'],
  sport:['#1d1d21','#fefdf6'],
  farmaplus:['#f4f7f7','#1960a0'],
  juvenil:['#af232c','#fef9e9'],
  costumbres:['#efbd23','#1a1717'],
  tienda:['#282425','#fffbee'],
  leble:['#272527','#fcf6e6'],
  coffeestore:['#3b2e29','#eee5d8'],
  cremolatti:['#20344f','#fafaf4'],
  lucciano:['#e8dfd4','#242121'],
  movistar:['#019cda','#ffffff'],
  fravega:['#762481','#ffffff'],
  shell:['#fffdf3','#c71e24'],
  axion:['#f9f6f4','#b32156'],
  puma:['#00844e','#fffff5'],
  aca:['#21486c','#f3dd9e'],
  gulf:['#f0f2ec','#17366b']
}
const matches:Record<string,string>={
  'farmacity':'farmacity','carrefour express':'carrefour','carrefour market':'carrefour','carrefour':'carrefour',
  'dia':'dia','dia market':'dia','dia argentina':'dia','supermercados dia':'dia','coto':'coto',
  'disco':'disco','loteria de la ciudad':'loteria','havanna':'havanna','cafe martinez':'cafe',
  'bonafide':'bonafide','mostaza':'mostaza','army':'army','res':'res','santander':'santander',
  'santander rio':'santander','banco santander':'santander','galicia':'galicia','banco galicia':'galicia',
  'bbva':'bbva','bbva argentina':'bbva','bbva frances':'bbva','banco ciudad':'ciudad','banco nacion':'nacion',
  'correo argentino':'correo','open 25':'open','open 25 hs':'open','grido':'grido','freddo':'freddo',
  'kentucky':'kentucky','starbucks':'starbucks','subway':'subway','ypf':'ypf',
  'mcdonald s':'mcd','mcdonalds':'mcd',
  'burger king':'burger',
  'credicoop':'credicoop','banco credicoop':'credicoop',
  'banco macro':'macro','macro':'macro',
  'icbc':'icbc','banco icbc':'icbc',
  'banco provincia':'provincia',
  'banco patagonia':'patagonia',
  'supervielle':'supervielle','banco supervielle':'supervielle',
  'el jevi':'jevi',
  '365':'k365','kiosco 365':'k365',
  'laverap':'laverap',
  'big pizza':'big','bigpizza':'big',
  'ugi s':'ugis','ugis':'ugis',
  'tomasso':'tomasso',
  'sportclub':'sport','sport club':'sport',
  'farmaplus':'farmaplus','farma plus':'farmaplus',
  'la juvenil':'juvenil',
  'costumbres argentinas':'costumbres',
  'tienda de cafe':'tienda',
  'le ble':'leble',
  'the coffee store':'coffeestore',
  'cremolatti':'cremolatti',
  'lucciano s':'lucciano','luccianos':'lucciano',
  'movistar':'movistar',
  'fravega':'fravega',
  'shell':'shell',
  'axion':'axion','axion energy':'axion',
  'puma energy':'puma',
  'aca':'aca',
  'gulf':'gulf'
}
export function shopStyle(key:string,category=''){
  if(category==='fuel'){
    if(key==='puma')key='puma energy'
    if(/^shell \d+$/.test(key))key='shell'
    if(key==='aca u s once')key='aca'
  }
  if(category&&category!=='fuel'&&['shell','puma energy','aca','gulf','axion','ypf'].includes(key))return
  if(category&&key==='365'&&!['kiosk','convenience'].includes(category))return
  if(!Object.hasOwn(matches,key))return
  const id=matches[key], [base,ink]=styles[id]
  return {id,base,ink}
}
function disc(c:Ctx,x:number,y:number,r:number,fill:string){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function poly(c:Ctx,color:string,...p:number[]){
  c.beginPath();c.moveTo(p[0],p[1])
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
  c.closePath();c.fillStyle=color;c.fill()
}
function text(c:Ctx,value:string,x:number,y:number,size:number,max:number,color:string,font='Arial',weight='bold'){
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font=weight+' '+size+'px '+font
  c.fillText(value,x,y,Math.max(1,max))
}
function drawCross(c:Ctx,x:number,y:number,s:number,color:string){
  c.fillStyle=color
  c.fillRect(x-s/2,y-s/6,s,s/3)
  c.fillRect(x-s/6,y-s/2,s/3,s)
}
export function emblem(c:Ctx,id:string,x:number,y:number){
  c.save();c.translate(x,y)
  const ink=styles[id]?.[1]||'#ffffff'
  switch(id){
    case 'farmacity':
      disc(c,0,0,24,'#b7c62f')
      drawCross(c,0,0,29,'#ffffff')
      break
    case 'chemist':
      drawCross(c,0,0,55,'#0d4931')
      drawCross(c,0,0,49,'#16c168')
      drawCross(c,0,0,42,'#e9ffef')
      drawCross(c,0,0,34,'#16be69')
      break
    case 'carrefour':
      c.fillStyle='#fff';c.beginPath();c.roundRect(-31,-23,62,46,11);c.fill()
      poly(c,'#e42b34',-27,0,-5,-19,-10,0,-5,19)
      poly(c,'#154f9f',27,0,4,-19,-3,-18,-1,0,-3,18,4,19)
      disc(c,5,0,6,'#fff')
      break
    case 'dia':
      poly(c,ink,-26,-15,-11,-23,24,-23,24,23,-11,23,-26,10)
      disc(c,-18,-4,2.7,'#c8242d')
      text(c,'%',4,2,36,33,'#cc1924','Arial','900')
      break
    case 'loteria':
      for(let j=0;j<8;j++){
        c.rotate(Math.PI/4)
        poly(c,j%2?'#effafb':'#63c9f4',-4,7,-8,22,0,27,8,22,4,7)
      }
      disc(c,0,0,6.6,'#ffcc28')
      break
    case 'santander':
      c.fillStyle='#fff';c.beginPath();c.ellipse(0,9,25,10,0,0,7);c.fill()
      for(let i=-1;i<=1;i++){
        c.save();c.translate(8*i,Math.abs(i)*8)
        c.beginPath();c.moveTo(0,-26);c.bezierCurveTo(-17,-7,5,-6,1,11);c.bezierCurveTo(16,-5,-5,-12,0,-26);c.fill();c.restore()
      }
      break
    case 'galicia':
      for(let i=-1;i<=1;i++){
        c.save();c.translate(i*14,0)
        poly(c,'#fff',-8,-17,-2,-21,7,-7,7,15,2,21,-8,6)
        c.restore()
      }
      break
    case 'nacion':
      poly(c,ink,-25,-9,0,-23,25,-9)
      for(let x=-17;x<22;x+=8.5)c.fillRect(x-2.2,-6,4.4,20)
      c.fillRect(-24,16,48,4)
      break
    case 'cafe':case 'bonafide':case 'havanna':
      disc(c,0,0,25,ink);disc(c,0,0,23,styles[id][0]);disc(c,0,0,20,ink)
      text(c,id==='cafe'?'M':id==='bonafide'?'B':'H',0,2,33,31,styles[id][0],'Georgia','italic bold')
      break
    case 'open':
      disc(c,0,0,25,'#fff8e9');disc(c,0,0,23,'#cc2334')
      text(c,'25',0,2,35,41,'#fff')
      break
    case 'coto':case 'bbva':case 'ypf':
      text(c,id.toUpperCase(),0,1,24,56,'#fff','Arial','900')
      break
  }
  c.restore()
}

export const blades=new Set(['chemist','farmacity','carrefour','dia','loteria','nacion','coto','bbva','santander','galicia','havanna','cafe','bonafide','open','ypf'])
export function signFace(c:Ctx,id:string,width:number,name:string){
  const [base,ink]=styles[id]
  const center=width/2
  c.save()
  c.translate(center,0)
  if(width<212)c.scale(width/212,1)
  width=Math.max(212,width)
  const span=Math.min(width-14,351)
  const word=(s:string,size:number,limit=275,font='Arial',weight='bold',color=ink)=>text(c,s,0,34,size,Math.min(limit,span),color,font,weight)
  const logo=(s:string,size:number,limit:number,font='Arial',weight='bold')=>{
    const w=Math.min(limit,span-63)
    emblem(c,id,-w*.5-3,32)
    text(c,s,31,34,size,w,ink,font,weight)
  }
  c.shadowColor='#13101942';c.shadowOffsetY=1.4
  switch(id){
    case 'farmacity':logo('farmacity',48,227,'Arial','900');break
    case 'carrefour':{
      const express=/express/i.test(name),market=/market/i.test(name)
      const band=express?'#60a53b':market?'#d63643':base
      if(express||market){
        const w=Math.min(span,296)
        c.fillStyle=band;c.fillRect(26,0,center,64)
        poly(c,band,6,64,27,0,32,64)
        emblem(c,id,-w*.5+33,32)
        text(c,'Carrefour',-w*.25+37,34,29,w*.5-64,ink,'Georgia')
        text(c,express?'express':'market',w*.25+11,34,35,w*.5-33,ink,'Arial','italic bold')
      }else logo('Carrefour',43,226,'Georgia')
      break
    }
    case 'dia':logo('DIA',55,104,'Arial','900');break
    case 'coto':
      c.fillStyle=cream
      for(const d of [-1,1])for(const y of [20,30,40])c.fillRect(d===1?91:-center,y,Math.max(0,center-91),4)
      word('COTO',53,159,'Arial','900');break
    case 'disco':word('DISCO',47,182,'Arial','italic bold');break
    case 'loteria':
      emblem(c,id,-Math.min(98,span/2-28),32)
      text(c,'LOTERÍA',31,24,32,Math.min(158,span-69),ink,'Arial','900')
      text(c,'DE LA CIUDAD',31,46,17,Math.min(152,span-69),ink)
      break
    case 'havanna':
      for(const y of [6,56]){c.fillStyle='#70411d';c.fillRect(-center,y,width,1.5)}
      word('HAVANNA',43,284,'Georgia')
      break
    case 'cafe':
      logo('Café Martínez',40,251,'Georgia','italic bold')
      break
    case 'bonafide':word('Bonafide',53,237,'Georgia','italic bold');break
    case 'mostaza':case 'army':
      c.fillStyle='#8c847b36'
      for(let x=-center;x<center;x+=4.6)c.fillRect(x,0,1.2,64)
      c.fillStyle='#d5d3cc';c.fillRect(-center,4,width,2);c.fillRect(-center,58,width,2)
      word(id.toUpperCase(),50,297,'Georgia');break
    case 'res':word('RES',55,130,'Arial','900');break
    case 'santander':logo('Santander',43,199,'Georgia');break
    case 'galicia':logo('Galicia',45,146);break
    case 'bbva':word('BBVA',53,173,'Arial','900');break
    case 'nacion':logo('Banco Nación',41,286,'Georgia','normal');break
    case 'ciudad':word('Banco Ciudad',43,281);break
    case 'correo':word('Correo Argentino',39,302,'Arial','italic bold');break
    case 'open':{
      const w=Math.min(121,(span-65)*.61)
      text(c,'OPEN',-46,34,40,w,ink,'Arial','900')
      emblem(c,id,w*.5-14,32);text(c,'HS!',w*.5+35,35,26,40,ink)
      break
    }
    case 'grido':
      c.fillStyle='#1666af';c.beginPath();c.ellipse(0,32,Math.min(97,span*.47),28,-.05,0,2*Math.PI);c.fill()
      c.rotate(-.037);word('Grido',46,149,'Arial','italic bold','#ffffff');break
    case 'freddo':word('Freddo',51,201,'Georgia','normal');break
    case 'kentucky':word('Kentucky',49,251,'Georgia','italic bold');break
    case 'starbucks':word('STARBUCKS',42,296,'Arial','900');break
    case 'subway':
      text(c,'SUB',-Math.min(span*.24,58),34,49,Math.min(111,span*.46),'#ffcd26','Arial','italic bold')
      text(c,'WAY',Math.min(span*.245,61),34,49,Math.min(121,span*.49),ink,'Arial','italic bold')
      break
    case 'ypf':word('YPF',55,131,'Arial','900');break
  }
  c.restore()
}
