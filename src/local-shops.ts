// Tenant names are normalized by atlas.simplify. A match needs both a
// complete trading name and the right registry category. A bare Rex,
// Daniel or El Puente is also the name of unrelated businesses in CABA.
import type {Finish} from './displays'

type Profile={
  id:string;base:string;ink:string;finish:Finish
  joinery:'enamel'|'timber'|'canvas'|'tile'|'glass'|'metal'
}
const profiles=new Map<string,Profile>()
const directory=new Map<string,{uses:string[];profile:Profile}>()
function add(id:string,names:string,uses:string,base:string,ink:string,finish:Finish,joinery:Profile['joinery']){
  const profile={id,base,ink,finish,joinery}
  profiles.set(id,profile)
  for(const key of names.split('|'))directory.set(key,{uses:uses.split(' '),profile})
}
const white='#fffaf2',coal='#28252a',gold='#edb653',red='#cf2134',rose='#c31643'
const ice='ice_cream ice_cream_shop gelato_shop'
add('daniel','daniel|daniel helados|helados daniel',ice,'#424043',white,'gelato','glass')
add('nicolo','nicolo|nicolo helados|helados nicolo',ice,'#25222e',white,'gelato','enamel')
add('chungo','chungo|chungo helados cafe',ice+' restaurant cafe','#e99838',white,'gelato','metal')
add('persicco','persicco',ice+' cafe','#583b2c',white,'gelato','timber')
add('faricci','faricci|faricci congreso',ice+' cafe','#f6f3eb','#30252a','gelato','enamel')
add('alessandro','alessandro',ice,'#e96525',white,'gelato','tile')
add('vacalin','vacalin','dairy deli cheese convenience ice_cream confectionery variety_store grocery_store','#fffcf5','#11487d','deli','enamel')
add('bakery','buenos aires bakery','bakery pastry','#be1b2a','#ffe3ad','bread','glass')
add('nucha','nucha','cafe restaurant bakery coffee_shop dessert_shop','#c42132',white,'bread','canvas')
add('abuelo','las medialunas del abuelo','cafe bakery restaurant','#b01d28',white,'bread','canvas')
add('hausbrot','hausbrot','cafe bakery','#faf6ee','#db632a','bread','timber')
add('rincon','rincon norteno|rincon norteno barracas','restaurant fast_food latin_american_restaurant argentine_restaurant empanada_restaurant','#262427',white,'empanadas','tile')
add('sabores','sabores express','fast_food fast_food_restaurant','#201f21',white,'empanadas','tile')
add('estancia','estancia san francisco|estancia san francisco floresta','cheese deli delicatessen grocery_store','#81232b','#ffefd6','deli','timber')
add('puente','el puente','cheese cheese_shop grocery_store','#184584',white,'deli','enamel')
add('dr','farmacias dr ahorro|dr ahorro|farmacia del dr ahorro','pharmacy','#173e84',white,'chemist','metal')
add('pigmento','pigmento|perfumerias pigmento','cosmetics perfumery chemist shopping cosmetics_and_fragrance_store','#f5f3f1','#264388','chemist','glass')
add('rex','rex|pinturerias rex|pintureria rex','paint hardware_store building_supply_store shopping shopping_mall','#ffcc23','#522980','paint','metal')
add('prestigio','prestigio|pinturerias prestigio','paint','#ee641e',white,'paint','metal')
add('galiciaMas','galicia mas','bank','#ed5d23',white,'bank','glass')
add('cebra','cebra','toys shopping toy_store','#09559a',white,'toys','metal')
add('m24','m24|m24 market','kiosk convenience','#cd2028','#ffd440','kiosk','metal')
add('tendy','tendy','supermarket convenience','#15763c',white,'market','enamel')
add('granja','la boutique del pollo','butcher','#f5ae26','#852222','granja','enamel')
add('capille','capillemania','hairdresser','#b52d22','#fff2db','salon','glass')
add('vitalcer','vitalcer|vitalcer le panem|vitalcer sucursal congreso|dietetica vitalcer beiro','health_food health_food_store convenience_store','#204335','#dfeb74','dry-goods','timber')
add('todomoda','todomoda|todo moda','fashion_accessories clothing_store','#faf7f4','#e53254','jewels','glass')
add('isadora','isadora','clothes fashion_accessories cosmetics jewelry fashion_accessories_store fashion_boutique','#262328','#dbbb83','handbags','glass')
add('brozziano','brozziano|brozziano empanadas','fast_food bakery food_and_beverage_store fast_food_restaurant convenience_store','#232226',white,'empanadas','tile')
add('tostado','tostado|tostado cafe club|tostado obelisco|tostado corrientes','cafe restaurant coffee_shop','#252426',white,'cafeteria','timber')
add('teaconnection','tea connection','restaurant cafe tea','#514237',white,'cafeteria','canvas')
add('milanesa','club milanesa|el club de la milanesa','restaurant','#3c302a',white,'comedor','timber')
add('frappe','frappe|vinoteca frappe','wine alcohol wine_store liquor_store beer_wine_spirits_store','#9b1735',white,'wine','glass')

export function localMatch(key:string,category:string){
  const entry=directory.get(key)
  if(entry?.uses.includes(category))return entry.profile
}
export function localProfile(id?:string){return id?profiles.get(id):undefined}
export const discSigns=new Set(['daniel','bakery','nucha','sabores','rincon','vacalin'])
type Ctx=CanvasRenderingContext2D
const serif='Georgia',sans='Arial',script='"Brush Script MT", "Segoe Script", Georgia'
function paint(c:Ctx){
  function box(x:number,y:number,w:number,h:number,tint:string){
    c.fillStyle=tint;c.fillRect(x,y,w,h)
  }
  function dot(x:number,y:number,r:number,tint:string){
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=tint;c.fill()
  }
  function word(label:string,x:number,y:number,size:number,w:number,tint:string,font=sans,style='bold'){
    c.font=style+' '+size+'px '+font
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=tint
    c.fillText(label,x,y,Math.max(1,w))
  }
  function line(tint:string,r:number,...pts:number[]){
    c.beginPath();c.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.strokeStyle=tint;c.lineWidth=r;c.lineCap='round';c.lineJoin='round';c.stroke()
  }
  return {box,dot,word,line}
}

// Projecting discs and the larger pendant at the corner share one drawing.
// Extra border room accounts for the small crop of each atlas cell.
export function roundShop(c:Ctx,id:string,x:number,y:number){
  if(!discSigns.has(id))return false
  const {base,ink}=profiles.get(id)!
  const {word,dot,line}=paint(c)
  c.save();c.translate(x,y)
  const face=id==='daniel'?rose:base
  dot(0,0,28.8,'#231e24');dot(0,0,27.6,face)
  if(id==='daniel'){
    c.rotate(-.066)
    word('Daniel',.35,-1,19,45,white,script,'italic bold')
    line(white,1.2,-21,4,-20,8,-16,9,-8,8,5,7,13,7,19,9)
    word('HELADOS',9,12,4.1,20,white)
  }else if(id==='bakery'){
    word('BUENOS AIRES',0,-7,4.6,32,ink)
    word('Bakery',0,3,15,44,ink,sans,'900')
  }else if(id==='nucha')word('nucha',0,0,18,46,white,serif,'bold')
  else if(id==='vacalin'){
    dot(0,0,25,ink);dot(0,0,23.5,white)
    word('VACALIN',0,-1,13,43,ink,serif)
    word('COMO EN CASA',0,8,4.3,32,ink)
  }else if(id==='rincon'){
    line('#ed7734',2,-14,-8,-10,-13,-5,-16,1,-18,7,-15,13,-10)
    word('RINCÓN',0,-1,11,41,ink,serif);word('NORTEÑO',0,10,10,41,ink,serif)
  }else{
    dot(0,0,24,gold);dot(0,0,22,base)
    word('Sabores',0,-3,12,42,ink,serif,'italic bold')
    word('EXPRESS',0,8,7,33,gold)
  }
  c.restore();return true
}

export function localPanel(c:Ctx,id:string,width:number,site?:number){
  if(id==='clerestory'){
    const {box,dot}=paint(c)
    // Only the ceiling and reflected buildings are visible above the
    // transom. A second complete showroom here would read as a mezzanine.
    const sky=c.createLinearGradient(0,0,0,64)
    sky.addColorStop(0,'#756e60');sky.addColorStop(.56,'#bdab8a');sky.addColorStop(1,'#877965')
    c.fillStyle=sky;c.fillRect(0,0,width,64)
    for(let i=0;i<7;i++)box(width*.64+i*8,25+i%3*5,5,45,i%2?'#d7c2ae':'#a34646')
    for(let i=0;i<width;i+=54){
      box(i,0,51,64,i%4?'#27384742':'#48576340')
      for(let k=0;k<5;k++)box(i,k*13,51,2.5,'#41352b21')
      dot(i+17,43,1.46,'#fff2c5')
    }
    c.save();c.transform(1,0,-.49,1,0,0)
    for(let x=43;x<width+33;x+=121)box(x,0,32,64,'#fff6d51f')
    c.restore();return true
  }
  if(id==='pan'){
    const {word}=paint(c)
    ;['pan','del','nuestro'].forEach((s,i)=>word(s,width/2,17+i*15,18,width-9,white,script,'italic'))
    return true
  }
  if(id==='charcasGlass'){
    const {word,box,dot}=paint(c)
    c.save()
    // Black D-shaped vinyl decals, staggered across the clerestory.
    for(let j=0;j<4;j++)for(let i=0;i<=width/18+1;i++){
      c.save();c.translate(i*18+(j%2)*9,8+16*j)
      c.rotate(((i*7+j*11)%13-6)*.088)
      const r=(i+j)%3===0?5.6:8.5
      dot(.8,0,r,coal);box(-r,-r,r,r*2,coal)
      word('D',-.4,1,r*1.5,r*1.3,white,sans,'900')
      c.restore()
    }
    c.restore();return true
  }
  const profile=profiles.get(id)
  if(!profile)return false
  const {ink,base}=profile,{word,box,dot,line}=paint(c)
  c.save();c.translate(width*.5,0)
  // Compact bays squeeze the composition as a unit. On long panels keep
  // the lettering close to its natural scale and expose the cladding.
  const w=Math.max(210,width)
  c.scale(width/w,1)
  const span=Math.min(320,w-22)
  const type=(str:string,size:number,color=ink,font=sans,style='bold')=>word(str,0,34,size,span,color,font,style)
  const spaced=(str:string,y:number,size:number,color=ink)=>word(str.split('').join(' '),0,y,size,span-35,color)
  switch(id){
    case 'teaconnection':
      type('tea connection',35,ink,sans,'normal');break
    case 'milanesa':
      word('EL CLUB DE LA',0,18,17,span,ink,serif)
      word('MILANESA',0,41,31,span,ink,serif,'900');break
    case 'frappe':
      word('FRAPPÉ',0,26,38,span,white,serif,'normal')
      spaced('WINE STORE',51,10);break
    case 'vitalcer':
      for(let j=0;j<3;j++){
        c.beginPath();c.ellipse(-span*.349+7*j,26,5,11,(j-1)*.65,0,Math.PI*2)
        c.fillStyle=['#bdcf69','#87af66','#aed25c'][j];c.fill()
      }
      word('Vitalcer',16,33,42,span*.607,ink,sans,'italic bold');break
    case 'todomoda':
      word('todo',-Math.min(49,span*.215),34,42,span*.359,ink,sans,'900')
      word('moda',Math.min(47,span*.201),34,42,span*.443,ink,sans,'normal');break
    case 'isadora':
      spaced('ISADORA',34,33);break
    case 'brozziano':
      word('Brozziano',0,26,36,span,white,serif,'italic bold')
      spaced('EMPANADAS ARTESANALES',51,10,'#fe7b60');break
    case 'tostado':
      word('TOSTADO',0,26,37,span,white,sans,'900')
      spaced('CAFÉ CLUB',50,12);break
    case 'granja':
      word('GRANJA',0,15,14,span,ink)
      word('La Boutique del Pollo',0,39,31,span,ink,serif,'italic bold');break
    case 'capille':
      type('Capillemania',37,ink,serif,'italic bold');break
    case 'cebra':{
      box(-w/2,55,w,6,'#fb861f')
      const dx=span*.148,x=-span*.396
      dot(x,30,21,white)
      for(let i=-1;i<=1;i++)line(coal,4.7,x-8+i*8,18,x-5+i*8,27,x-9+i*8,40)
      const fills=['#ec5531','#f5bc38','#74b638','#ed4669','#fc8c29']
      fills.forEach((color,i)=>{
        const pos=(i-1.29)*dx
        word('CEBRA'[i],pos,32,42,dx,white,sans,'900')
        word('CEBRA'[i],pos,32,37,dx-4,color,sans,'900')
      })
      break
    }
    case 'm24':
      box(-w/2,55,w,5,ink)
      word('M',-33,32,52,55,white,sans,'italic 900')
      word('24',25,31,50,61,ink,sans,'italic 900')
      if(w>282)word('MARKET',Math.min(121,w*.36),41,14,66,white)
      break
    case 'tendy':
      box(-w/2,42,w,22,'#11548c')
      word('Tendy',0,23,41,span,ink,sans,'italic 900')
      spaced('SUPERMERCADOS',52,11);break
    case 'daniel':{
      for(let y=7;y<63;y+=7)box(-w/2,y,w,.9,'#2e2e30')
      const side=Math.min(88,span*.315)
      // A waffle cone on the left and channel letters on the right.
      line(white,1.4,-side-11,29,-side,52,-side+11,29,-side-11,29)
      for(let j=0;j<3;j++)line(white,1,-side-7+j*3,30,-side+1+j*2,42-j*4)
      dot(-side,22,9,white);dot(-side+6,25,5,white);dot(-side-6,25,5,white)
      roundShop(c,id,0,32)
      word('HELADOS',side,34,20,side*.93,white,'"Arial Narrow", Arial')
      break
    }
    case 'nicolo':{
      const half=Math.min(span*.5,150)
      word('NICOLO',-half*.528,34,36,half*.87,ink,sans,'900')
      word('HELADOS',half*.475,34,35,half,ink,'Arial','300')
      break
    }
    case 'chungo':
      if(site!==22612)for(let x=-w/2+5;x<w/2;x+=7)for(let j=0;j<7;j++)dot(x+(j%2)*3,8+j*8,.95,'#ad4d1f77')
      type('CHUNGO.',45,white,'"Arial Black", Arial','900');break
    case 'persicco':
      for(let x=-w/2;x<w/2;x+=9){box(x,0,1,64,'#39251e');box(x+1,0,1,64,'#97684b')}
      type('Persicco',43,white,serif,'normal');break
    case 'faricci':
      for(const k of [-1,1])line('#aa8658',2,k*span*.37,32,k*span*.485,32)
      word('Faricci',0,29,37,span*.68,ink,serif,'italic')
      spaced('GELATO',51,9,'#8a623d');break
    case 'alessandro':
      spaced('HELADOS',14,11)
      word('ALESSANDRO',0,39,33,span,white,sans,'italic 900');break
    case 'vacalin':
      box(-w/2,4,w,3,ink);box(-w/2,57,w,3,ink)
      word('VACALIN',0,27,36,span,ink,serif,'900');spaced('COMO EN CASA',49,9);break
    case 'bakery':
      if(site!==9969)word('BUENOS AIRES',0,12,10,span,ink)
      c.shadowColor='#600c12';c.shadowOffsetY=2;c.shadowOffsetX=1
      word('Bakery',0,site===9969?31:37,site===9969?50:44,span,ink,'"Arial Black", Arial','900')
      break
    case 'nucha':
      type('nucha',49,ink,serif)
      if(w>325)for(const k of [-1,1])word('Bakery',k*w*.355,35,18,w*.21,ink,serif,'italic')
      break
    case 'abuelo':
      word('Las Medialunas',0,22,29,span,ink,script,'italic bold')
      word('del Abuelo',0,46,25,span*.78,ink,script,'italic bold')
      break
    case 'hausbrot':
      type('Hausbrot',46,ink,serif);box(-w/2,57,w,3,ink);break
    case 'rincon':
      line('#e77133',2.4,-39,14,-26,9,-8,7,0,5,8,7,29,10,39,14)
      word('RINCÓN NORTEÑO',0,30,29,span,ink,serif,'900')
      spaced('EMPANADAS TUCUMANAS',50,10);break
    case 'sabores':
      word('Sabores',-span*.195,27,33,span*.57,white,serif,'italic bold')
      word('EXPRESS',span*.295,30,23,span*.382,gold,sans,'italic 900')
      spaced('ARTESANOS DEL SABOR',50,10)
      for(const k of [-1,1])line(gold,1.4,k*span*.43,49,k*(w*.5-10),49)
      break
    case 'estancia':
      box(-w/2,5,w,1.8,'#e6a367');box(-w/2,57,w,1.8,'#e6a367')
      spaced('ESTANCIA',15,11);word('San Francisco',0,38,36,span,ink,serif,'italic bold');break
    case 'puente':
      box(-w/2,55,w,5,red);word('EL PUENTE',0,32,41,span,white,sans,'italic 900');break
    case 'dr':{
      const half=span*.46
      word('Farmacias Dr. Ahorro',-19,33,30,half*2-39,white,'"Arial Narrow", Arial','italic bold')
      box(half-32,10,37,44,'#d9e2ee')
      // Small framed portrait with round glasses.
      dot(half-14,26,11,'#ecc69d')
      for(const k of [-1,1]){
        dot(half-14+k*10,22,4,'#faf7e8')
        dot(half-14+k*5,26,4.5,coal);dot(half-14+k*5,26,3,white)
      }
      line(coal,1.8,half-18,32,half-14,34,half-10,32)
      box(half-28,38,28,15,white);box(half-16,38,4,11,base);break
    }
    case 'pigmento':
      word('Pigmento',0,25,39,span,ink,sans,'bold')
      word('cosmética y fragancias',0,49,13,span,ink,sans,'normal');break
    case 'rex':
      box(-w/2,54,w,6,ink)
      word('REX',0,31,52,span,ink,'"Arial Black", Arial','italic 900');break
    case 'prestigio':
      word('Prestigio',0,33,46,span,white,sans,'italic bold');break
    case 'galiciaMas':
      word('Galicia',-19,34,43,span-41,white)
      word('Más',Math.min(76,span/2-22),26,22,42,white);break
  }
  c.restore();return true
}
