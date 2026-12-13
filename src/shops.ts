// Shop names come from the directory. Draw small original signs in the
// shared vector atlas so even dense commercial streets use a single batch.
import {arches} from './arches.ts'
import {discSigns,localMatch,localPanel,roundShop} from './local-shops.ts'
import type {Finish} from './displays'

// A surveyed parcel can contain several different businesses or an older
// tenant. Use its land use only when the place has no specific category.
export function shopTag(name:string,category:string,parcel:string){
  return name+' '+(!category||/^(yes|shop|retail|shopping|store|business)$/.test(category)?parcel:category)
}
// A named tenant's type takes precedence over words in its trading name.
// In particular a barrio or surname such as Flores is not a florist.
const specialty:Record<string,Finish>={
  veterinarian:'pets',animal_hospital:'pets',veterinary_clinic:'pets',animal_or_pet_service:'pets',
  pet_grooming:'pets',pet_groomer:'pets',aquatic_pet_store:'pets',
  musical_instrument_store:'music',musical_instrument:'music',lighting_store:'lighting',party_supply_store:'party',gift_shop:'party',printing_service:'print',
  antiques:'antiques',antique_store:'antiques',travel_agency:'travel',dance_school:'dance',dance_studio:'dance',
  fabric:'bolts',fabric_store:'bolts',sewing:'notions',wool:'notions',
  jewelry:'jewels',jewellery:'jewels',jewelry_store:'jewels',watches:'jewels',
  leather:'handbags',bag:'handbags',leather_goods_store:'handbags',luggage_store:'handbags',
  art_gallery:'frames',art:'frames',lottery:'ticket',candy_store:'sweets',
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
  if(category==='empanada_restaurant'||tag==='empanadas'||/\bempanadas\b/.test(tag)&&/^(?:fast_food|restaurant|bakery|fast_food_restaurant)$/.test(category))return 'empanadas'
  if(tag==='granja'||/\b(?:granja|polleria|pollos)\b/.test(tag)&&/^butcher(?:_shop)?$/.test(category))return 'granja'
  if(Object.hasOwn(specialty,category))return specialty[category]
  if(/\b(?:imprenta|servicios graficos|fotocopias|impresiones)\b/.test(tag))return 'print'
  if(/\b(?:cotillon|regalos)\b/.test(tag))return 'party'
  if(/\binstrumentos musicales\b/.test(tag))return 'music'
  if(/\biluminacion\b/.test(tag))return 'lighting'
  if(/\bcobro de facturas\b/.test(tag))return 'ticket'
  if(tag==='blanco'||tag==='tapiceria')return 'bolts'
  if(tag==='arreglo de ropa')return 'tailor'
  if(tag==='vidrieria')return 'frames'
  if(tag==='panalera')return 'market'
  if(/\b(?:antiguedades|antique store)\b/.test(tag))return 'antiques'
  if(/\b(?:agencia de viajes|travel agency)\b/.test(tag))return 'travel'
  if(/\b(?:escuela de danzas|dance studio)\b/.test(tag))return 'dance'
  if(/\b(?:joyeria|relojeria|bijouterie|jewel(?:ry|lery))\b/.test(tag))return 'jewels'
  if(/\b(?:marroquineria|carteras|handbags)\b/.test(tag))return 'handbags'
  if(/\b(?:telas venta|blanqueria|fabric store|textiles)\b/.test(tag))return 'bolts'
  if(/\b(?:merceria|botoneria|hilos y lanas)\b/.test(tag))return 'notions'
  if(/\b(?:galeria de arte|marqueria|art gallery)\b/.test(tag))return 'frames'
  if(/\b(?:golosinas|caramelos)\b/.test(tag))return 'sweets'
  if(/\b(?:dietetica|dietetic|health food store)\b/.test(tag))return 'dry-goods'
  if(/\b(?:loteria|lottery)\b/.test(tag))return 'ticket'
  if(/\b(?:articulos de limpieza|bazar)\b/.test(tag))return 'baskets'
  if(/\b(?:productos veterinarios|alimentos para mascotas)\b/.test(tag))return 'pets'
  if(/\b(?:manicuria|estetica corporal|depilacion)\b/.test(tag))return 'salon'
  if(/\b(?:rotiseria|empanadas)\b/.test(tag))return 'coffee'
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
  if(/electrodom|celular|telefonia|appliance|electronic[ao]|mobile phone|electronic store|computer|fravega/.test(tag))return 'electronics'
  if(/librer|books|papeler|libros|revistas/.test(tag))return 'books'
  if(/veterinar/.test(tag))return 'pets'
  if(/pharmac|farmac|perfum|droguer/.test(tag))return 'chemist'
  if(/cloth|fashion|calzado|vestir|zapato|boutique|indument|lenceria|shoes|sportswear|deportiv/.test(tag))return 'clothes'
  if(/verduler|greengrocer|fruter|frutas|granja/.test(tag))return 'grocer'
  if(/panader|bakery|confite|pasteler/.test(tag))return 'bread'
  if(/coffee|cafe|\bbar\b|parrill|restaura|dining|pizz|fast food|comida|cervec|helad|ice cream|mostaza|mcdonald|burger king|havanna|bonafide|starbucks/.test(tag))return 'coffee'
  if(/market|grocery|kios|convenience|almacen|supermerc|minimerc|carnice|dietetic|ferreter|bebidas|lottery|loteria|carrefour|coto\b|sandwich|pet shop|bazar|fiambr|dieteti|dietetica|health food/.test(tag))return 'market'
  return 'lounge'
}

type Ctx=CanvasRenderingContext2D
const cream='#fffaf0'
const styles:Record<string,[string,string]>={
  farmacity:['#faf9f3','#e04b25'],carrefour:['#002e6b','#f2f8f6'],dia:['#e12630',cream],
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
  jevi:['#f5a334','#472e55'],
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
  if(/^(?:kiosk|convenience|convenience_store|grocery_store|candy_store|shopping|supermarket)$/.test(category)){
    if(/^open ?25(?: ?hs?)?(?: market| drugstore)?$/.test(key))key='open 25'
    if(key==='365 kioscos argentinos')key='kiosco 365'
    if(key==='supermercado coto')key='coto'
    if(/^dia (supermarket|maxi|express)$/.test(key))key='dia'
  }
  if(category==='fuel'){
    if(key==='puma')key='puma energy'
    if(/^shell \d+$/.test(key))key='shell'
    if(key==='aca u s once')key='aca'
  }
  if(category&&category!=='fuel'&&['shell','puma energy','aca','gulf','axion','ypf'].includes(key))return
  if(category&&key==='365'&&!['kiosk','convenience'].includes(category))return
  if(category==='bank'&&key==='patagonia')key='banco patagonia'
  if((category==='laundry'||category==='laundromat')&&key==='lave rap')key='laverap'
  if(!Object.hasOwn(matches,key))return localMatch(key,category)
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
  if(roundShop(c,id,x,y))return
  c.save();c.translate(x,y)
  const ink=styles[id]?.[1]||'#ffffff'
  switch(id){
    case 'mcd':arches(c,0,0,48);break
    case 'burger':
      disc(c,0,0,28,'#fff3dc');disc(c,0,0,25,'#ed8e23')
      c.fillStyle='#fff3dc';c.fillRect(-27,-14,54,28)
      text(c,'BURGER',0,-6,15,50,'#b8281d','Arial','900')
      text(c,'KING',0,8,17,49,'#b8281d','Arial','900')
      break
    case 'icbc':
      disc(c,0,0,25,'#bd1a25');disc(c,0,0,19,styles.icbc[0])
      c.fillStyle='#bd1a25';c.fillRect(-3,-22,6,43);c.fillRect(-11,-11,22,22)
      c.fillStyle=styles.icbc[0];c.fillRect(-6.5,-6.5,13,13)
      break
    case 'macro':
      c.strokeStyle=ink;c.lineWidth=6.3;c.beginPath()
      c.moveTo(-23,14);c.lineTo(-23,-13);c.quadraticCurveTo(-23,-24,-12,-14)
      c.lineTo(0,-2);c.lineTo(12,-14);c.quadraticCurveTo(23,-24,23,-13)
      c.lineTo(23,14);c.stroke()
      poly(c,'#3bbae6',-12,2,0,15,12,2,12,13,0,25,-12,13)
      break
    case 'credicoop':{
      const bands=['#de282e','#eb7430','#ffdc29','#7bb13e','#409dc7','#354d9c','#983988']
      for(let j=0;j<7;j++){c.fillStyle=bands[j];c.fillRect(-26,j*7-24,52,7)}
      break
    }
    case 'farmaplus':drawCross(c,0,0,47,'#3bb7b2');drawCross(c,0,0,34,'#ffffff');drawCross(c,0,0,25,'#155490');break
    case 'leble':
      disc(c,0,0,26,ink);disc(c,0,0,24,styles.leble[0])
      text(c,'Le',0,-8,16,29,ink,'Georgia','italic')
      text(c,'Blé',0,8,22,39,ink,'Georgia')
      break
    case 'ugis':case 'big':case 'k365':
      text(c,id==='ugis'?'Ugi’s':id==='big'?'BIG':'365',0,1,27,57,ink,'Arial','900')
      break
    case 'shell':
      poly(c,'#c91d23',-15,22,-24,10,-26,-5,-23,-15,-14,-22,0,-26,14,-22,23,-15,26,-5,24,10,15,22)
      for(let j=-3;j<=3;j++){
        const t=j*.423
        poly(c,'#ffd525',j*4,18,21*Math.sin(t-.194),-2-20*Math.cos(t-.194),21*Math.sin(t+.194),-2-20*Math.cos(t+.194))
      }
      break
    case 'gulf':
      disc(c,0,0,26,'#163b76');disc(c,0,0,23,'#f48135')
      c.fillStyle='#eee9df';c.fillRect(-29,-12,58,24)
      text(c,'Gulf',0,2,24,52,ink)
      break
    case 'axion':
      disc(c,0,0,26,'#bd1f5c');disc(c,0,0,14,'#f9f7f6')
      disc(c,18,-14,6,'#21a2ae');break
    case 'puma':text(c,'PUMA',0,1,24,57,ink,'Arial','italic bold');break
    case 'aca':disc(c,0,0,26,ink);disc(c,0,0,23,styles.aca[0]);text(c,'ACA',0,0,19,39,ink,'Georgia');break
    case 'farmacity':
      c.fillStyle='#9dac30'
      c.beginPath();c.moveTo(-22,-25);c.lineTo(22,-25);c.lineTo(22,4)
      c.bezierCurveTo(22,31,-22,31,-22,4);c.closePath();c.fill()
      drawCross(c,0,-3,33,'#ffffff')
      c.fillStyle='#9dac30';c.fillRect(-3,-14,6,24)
      c.fillStyle='#fbf9de';c.fillRect(-1.5,-13,3,24)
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
      text(c,'Dia',0,2,38,55,ink,'Arial','900')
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

export const blades=new Set(['chemist','farmacity','carrefour','dia','loteria','nacion','coto','bbva','santander','galicia','havanna','cafe','bonafide','open','ypf','mcd','burger','icbc','macro','credicoop','farmaplus','leble','ugis','big','k365','shell','axion','gulf','aca','puma'])
for(const id of discSigns)blades.add(id)
export function signFace(c:Ctx,id:string,width:number,name:string,site?:number){
  if(localPanel(c,id,width,site))return
  const [base,ink]=styles[id]
  const center=width/2
  if(id==='dia'){
    text(c,'Dia',center,34,39,Math.min(width*.79,116),ink,'Arial','900')
    return
  }
  if(id==='carrefour'&&site===2142){
    c.save()
    for(let y=0;y<64;y+=6){
      c.fillStyle=y%12?'#706359':'#7d7163';c.fillRect(0,y,width,5.44)
    }
    c.shadowColor='#3a120d';c.shadowOffsetX=2;c.shadowOffsetY=3
    const span=Math.min(width-18,326)
    emblem(c,id,center-span/2+32,32)
    text(c,'express',center+29,34,55,span-69,cream,'Arial','italic bold')
    c.restore()
    return
  }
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
    case 'mcd':logo('McDonald’s',43,253,'Arial','900');break
    case 'burger':logo('BURGER KING',41,245,'Arial','900');break
    case 'icbc':logo('ICBC',48,135);break
    case 'macro':logo('Macro',49,168);break
    case 'credicoop':{
      const bands=['#de282e','#eb7430','#ffdc29','#7bb13e','#409dc7','#354d9c','#983988']
      for(let j=0;j<7;j++){c.fillStyle=bands[j];c.fillRect(-width/2+j*width/7,2,width/7+1,9)}
      text(c,'Banco Credicoop',0,39,38,span,ink)
      break
    }
    case 'provincia':word('Banco Provincia',40,284);break
    case 'patagonia':word('BANCOPATAGONIA',38,327);break
    case 'supervielle':word('Supervielle',44,249,'Georgia','normal');break
    case 'jevi':
      c.fillStyle='#ffd676';c.fillRect(-width/2,26,width,18)
      c.shadowColor='#f57351';c.shadowOffsetY=2
      word('EL JEVI',47,202,'Arial','900')
      break
    case 'k365':
      text(c,'365',-Math.min(span*.216,65),33,54,Math.min(102,span*.417),ink,'Arial','900')
      text(c,'KIOSCOS',Math.min(62,span*.226),24,22,Math.min(120,span*.47),ink)
      text(c,'ARGENTINOS',Math.min(62,span*.226),44,16,Math.min(120,span*.47),ink)
      break
    case 'laverap':word('LAVERAP',48,263,'Arial','italic bold');break
    case 'big':word('BIG PIZZA',49,234,'Arial','900');break
    case 'ugis':word('Ugi’s',53,159,'Georgia','italic 900');break
    case 'tomasso':word('TOMASSO',41,259,'Georgia');break
    case 'sport':
      text(c,'Sport',-Math.min(span*.22,56),33,47,Math.min(132,span*.5),ink,'Arial','italic 900')
      text(c,'Club',Math.min(span*.26,67),33,47,Math.min(108,span*.43),'#ff343e','Arial','italic 900')
      break
    case 'farmaplus':logo('FarmaPlus',45,241);break
    case 'juvenil':word('LA JUVENIL',44,264);break
    case 'costumbres':
      text(c,'COSTUMBRES',0,24,34,Math.min(span,273),ink,'Arial','900')
      text(c,'ARGENTINAS',0,47,19,Math.min(span*.77,207),ink)
      break
    case 'tienda':word('TIENDA DE CAFÉ',39,306);break
    case 'leble':word('Le Blé',51,172,'Georgia','normal');break
    case 'coffeestore':word('THE COFFEE STORE',37,299,'Georgia','normal');break
    case 'cremolatti':word('Cremolatti',45,266,'Georgia','normal');break
    case 'lucciano':word('LUCCIANO’S',43,272,'Georgia','normal');break
    case 'movistar':word('movistar',48,215,'Arial','normal');break
    case 'fravega':word('FRÁVEGA',46,254,'Arial','900');break
    case 'shell':
      c.fillStyle='#ffd326';c.fillRect(-width/2,49,width,9)
      c.fillStyle=ink;c.fillRect(-width/2,58,width,6)
      c.translate(0,-5);logo('Shell',39,135);break
    case 'axion':logo('AXION',45,164,'Arial','900');break
    case 'puma':word('PUMA',47,196,'Arial','italic 900');break
    case 'gulf':case 'aca':emblem(c,id,0,32);break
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
