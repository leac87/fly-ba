// Categories printed on a window are descriptions of the surveyed
// activity. They never become business names, search hits or brands.
export type Group='atelier'|'bread'|'dining'|'produce'|'counter'|'barber'|'repair'|'optic'|'deli'|'wash'|'books'|'classic'|'services'|'health'|'pet'|'lottery'|'coffee'|'watch'|'home'|'cycle'|'cloth'
export type ShopCard={group:Group;line:string;seed:number}
const lines:Partial<Record<string,[Group,string]>>={
  'INDUMENTARIA':['atelier','Indumentaria'],'LENCERIA':['atelier','Lencería'],'TELAS (VENTA)':['cloth','Telas'],
  'BLANCO':['cloth','Blanquería'],'MERCERIA':['cloth','Mercería'],'ARREGLO DE ROPA':['cloth','Arreglos de ropa'],
  'ACCESORIOS DE VESTIR':['atelier','Accesorios'],'CALZADO':['classic','Calzados'],'MARROQUINERIA':['classic','Marroquinería'],
  'RELOJERIA':['watch','Relojería'],'JOYERIA':['watch','Joyería'],'BIJOUTERIE':['watch','Bijouterie'],
  'LIBRERÍA':['books','Librería'],'LIBROS (VENTA)':['books','Libros'],'PAPELERIA':['books','Papelería'],
  'PIZZERIA':['dining','Pizzería'],'RESTAURANTE':['dining','Restaurante'],'PARRILLA':['dining','Parrilla'],
  'ROTISERIA':['dining','Rotisería'],'FABRICA DE PASTAS':['dining','Pastas frescas'],'COMIDAS PARA LLEVAR':['dining','Comidas para llevar'],
  'EMPANADAS':['dining','Empanadas'],'COMIDA RAPIDA':['dining','Comida rápida'],
  'PANADERIA':['bread','Panadería'],'CONFITERIA':['bread','Confitería'],'CAFÉ':['coffee','Café'],'BAR':['coffee','Bar'],
  'HELADERIA':['classic','Heladería'],'CERVECERIA':['classic','Cervecería'],'VINOS (VENTA)':['classic','Vinoteca'],
  'VERDULERIA':['produce','Verdulería'],'FRUTERIA':['produce','Frutería'],'DIETETICA':['produce','Dietética'],
  'CARNICERIA':['deli','Carnicería'],'GRANJA':['deli','Granja'],'FIAMBRERIA Y QUESERIA':['deli','Fiambrería y quesería'],
  'KIOSCO':['counter','Kiosco'],'MAXIKIOSCO':['counter','Maxikiosco'],'GOLOSINAS':['counter','Golosinas'],
  'LOTERIA':['lottery','Lotería'],'COBRO DE FACTURAS':['services','Pago de servicios'],
  'ALMACEN':['classic','Almacén'],'MINIMERCADO':['services','Minimercado'],'SUPERMERCADO':['services','Supermercado'],
  'BAZAR':['home','Bazar'],'PINTURERIA':['repair','Pinturería'],'FERRETERIA':['repair','Ferretería'],
  'CERRAJERIA':['repair','Cerrajería'],'REPUESTOS AUTOMOTOR':['repair','Repuestos'],'LAVADERO DE AUTOS':['wash','Lavadero'],
  'COMPOSTURA DE CALZADO':['repair','Reparación de calzado'],'VIDRIERIA':['services','Vidriería'],
  'TALLER MECANICO DE AUTOMOTORES':['repair','Taller mecánico'],'ACCESORIOS AUTOMOTOR':['repair','Accesorios del automotor'],
  'BICICLETAS':['cycle','Bicicletas'],'ARTICULOS DEPORTIVOS':['services','Deportes'],
  'LAVADERO DE ROPA':['wash','Lavandería'],'TINTORERIA':['wash','Tintorería'],
  'OPTICA':['optic','Óptica'],'PERFUMERIA':['classic','Perfumería'],'FARMACIA Y PERFUMERIA':['health','Farmacia'],
  'VETERINARIA (ATENCION)':['pet','Veterinaria'],'PRODUCTOS VETERINARIOS':['pet','Productos veterinarios'],
  'ALIMENTOS PARA MASCOTAS':['pet','Alimento para mascotas'],'MUEBLES (VENTA)':['home','Muebles'],
  'ANTIGUEDADES':['classic','Antigüedades'],'TAPICERIA':['home','Tapicería'],'ILUMINACION':['home','Iluminación'],
  'COLCHONES':['home','Colchones'],'ARTICULOS DE LIMPIEZA':['wash','Limpieza'],'FLORERIA':['produce','Florería'],
  'VIVERO':['produce','Vivero'],'INMOBILIARIA':['home','Inmobiliaria'],'AGENCIA DE VIAJES Y TURISMO':['services','Viajes y turismo'],
  'PILATES':['classic','Pilates'],'GIMNASIO':['services','Gimnasio'],
  'PELUQUERIA':['barber','Peluquería'],'BARBERIA':['barber','Barbería'],'CENTRO DE ESTETICA CORPORAL':['classic','Estética'],
  'MANICURIA Y PEDICURIA':['classic','Manicuría'],'DEPILACION':['classic','Depilación'],
  'ARTICULOS ELECTRONICOS':['services','Electrónica'],'ACCESORIOS PARA CELULARES':['services','Accesorios para celulares'],
  'REPARACION CELULARES':['repair','Reparación de celulares'],'ELECTRODOMESTICOS':['services','Electrodomésticos'],
  'IMPRENTA':['services','Imprenta'],'SERVICIOS GRAFICOS':['services','Gráfica'],
  'FOTOCOPIAS, COPIADO, IMPRESIONES':['services','Fotocopias'],'JUGUETERIA':['counter','Juguetería'],
  'REGALOS':['classic','Regalos'],'COTILLON':['counter','Cotillón'],'PAÑALERA':['classic','Pañalera']
}
export function shopCard(use:string,seed:number):ShopCard|undefined{
  const card=lines[use]
  if(card)return {group:card[0],line:card[1],seed}
}
const bone='#f9eed6',charcoal='#29262a'
const colors:Partial<Record<Group,string[][]>>={
  atelier:[['#f0e9dd','#382f2c'],['#1d242b',bone],['#ba8079','#fff8ed'],['#594c50','#f5d9ab'],['#304459','#ffffff']],
  watch:[['#192534','#f3ce87'],['#311c23','#e9c587'],['#f0e4cc','#614321']],
  coffee:[['#342726',bone],['#273938','#edcf87'],['#96493b','#fff1cd']],
  bread:[['#9b4632',bone],['#f7d988','#542b1c'],['#53312b','#ffe5ac'],['#305454',bone]],
  produce:[['#38603b','#ffe3a4'],['#efce64','#164c3d'],['#206651',bone],['#eee2bf','#215a31']],
  health:[['#167253','#fffdf3'],['#fffdf3','#136554'],['#165953','#edfae1'],['#e2efea','#114761'],['#176982','#ffffff']],
  lottery:[['#106095','#fffdf3'],['#16467a','#edf8ff']],
  dining:[['#962d2d',bone],['#2a4b43',bone],['#302a2a','#f1d18c'],['#f0d7af','#782c29']],
  cloth:[['#24282e','#e9b788'],['#d8c6a7',charcoal],['#633044',bone]],
  pet:[['#2c6476',bone],['#70b186','#0f322d'],['#f0b852',charcoal]]
}
export function shopPalette(card:ShopCard){
  const choices=colors[card.group]
  return choices?.[(card.seed>>>4)%choices.length]
}

type Ctx=CanvasRenderingContext2D
// Original pictograms for projecting signs and small cut vinyl transfers.
function mark(c:Ctx,key:Group){
  const path=(...v:number[])=>{
    c.beginPath()
    for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1])
    c.stroke()
  }
  const ring=(x:number,y:number,w:number,h=w,solid=false,angle=0)=>{
    c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);solid?c.fill():c.stroke()
  }
  c.lineCap='round';c.lineJoin='round';c.lineWidth=2.46
  switch(key){
    case 'watch':
      path(-19,-7,-10,-16,10,-16,19,-7,0,15,-19,-7,19,-7)
      c.lineWidth=1.35;path(0,15,-8,-7,0,-16,8,-7,0,15);break
    case 'atelier':
      c.beginPath();c.arc(0,-12,4.6,-Math.PI,Math.PI/2);c.stroke()
      path(0,-7,0,-3,-21,9,-21,11,21,11,21,9,0,-3);break
    case 'produce':
      ring(-5,3,10.4,13,true,-.34);ring(5,3,10.4,13,true,.34)
      path(0,-4,-3,-17);ring(6,-14,6.5,2.9,true,-.41);break
    case 'bread':
      path(0,16,0,-13)
      for(const side of [-1,1])for(let y=9;y>=-7;y-=8)ring(side*5,y-4,2.49,7,true,side*.8)
      ring(0,-13,2.9,6,true);break
    case 'wash':
      c.strokeRect(-15,-18,30,36);ring(0,3,10)
      path(-14,-10,14,-10);ring(-9,-14,1.6,1.6,true);path(-7,3,-3,1,4,4,8,3);break
    case 'dining':
      for(const t of [-1,1])path(t*7,16,t*7,-15)
      path(-12,-15,-12,-6,-7,-2,-2,-6,-2,-15);ring(7,-8,4,9,true);break
    case 'pet':
      for(let i=0;i<4;i++)ring((i-1.5)*9,Math.abs(i-1.5)*6-14,3.6,5.3,true)
      ring(0,7,9,8.7,true);for(const s of [-1,1])ring(s*7,10,5,5.68,true);break
    case 'barber':
      for(const s of [-1,1]){ring(10*s,11,5);path(7*s,7,-10*s,-16)}ring(0,-2,2,2,true);break
    case 'repair':
      path(-16,14,6,-9,6,-14,10,-18,10,-10,16,-10,20,-14,20,-7,15,-3,9,-3,-11,18,-16,14);break
    case 'optic':
      ring(10,3,8.86,7.9);ring(-10,3,8.86,7.9);path(-2,1,2,1);path(-20,-1,-15,-10);path(20,-1,15,-10);break
    case 'health':c.fillRect(-16,-5,32,10);c.fillRect(-5,-16,10,32);break
    case 'counter':
      path(-17,-4,-13,14,13,14,17,-4,-17,-4)
      path(-10,-3,-4,-15);path(10,-3,4,-15)
      for(const u of [-7,0,7])path(u,1,u,9)
      break
    case 'home':path(-18,0,0,-15,18,0,13,0,13,14,-13,14,-13,0,-18,0);c.fillRect(-4,2,8,12);break
    case 'books':
      for(const s of [-1,1])path(0,14,0,-10,s*15,-15,s*15,9,0,14);break
    case 'coffee':
      path(-15,-4,10,-4,8,8,3,12,-8,12,-13,7,-15,-4);path(-16,16,14,16)
      path(10,-1,16,-1,16,4,9,7)
      for(let j=-8;j<=5;j+=6)path(j,-9,j-1,-13,j+1,-17);break
    case 'cycle':
      ring(-12,6,8);ring(12,6,8);path(-12,6,-7,-7,0,6,8,-5,12,6,8,-5,-7,-5);path(-12,6,0,6);break
    case 'cloth':
      c.strokeRect(-9,-12,18,24);path(-13,-15,13,-15);path(-13,15,13,15)
      for(let i=-8;i<=10;i+=5)path(-9,i,9,i-3);break
    default:
      ring(0,0,15);c.fillRect(-2,-10,4,20);c.fillRect(-10,-2,20,4);c.rotate(.785);c.fillRect(-1,-9,2,18);c.fillRect(-9,-1,18,2)
  }
}

// Preserve the aspect of the lettering when the available bay is narrow.
// The layout pass suppresses repeated trade labels on adjoining bays.
export function paintCard(c:Ctx,width:number,card:ShopCard,theme:string,ink:string,brand?:string){
  const {group,seed,line}=card
  const style=(seed>>>8)%7
  const elegant=['atelier','classic','watch','coffee','bread','home','barber','books','cloth'].includes(group)
  const bold=['repair','deli','counter','services','lottery'].includes(group)
  const printed=brand||line,upper=bold||style===2||style===4||style===5||group==='watch'
  const text=upper?printed.toLocaleUpperCase('es'):printed
  const gold=elegant&&ink.startsWith('#f')?'#deb87b':ink
  const showIcon=(!brand||style%2===0)&&width>143&&width>text.length*12+32&&style!==4
  const pad=showIcon?62:10
  const copy=width-pad-10
  const center=pad+copy/2
  c.save()
  c.fillStyle=ink;c.strokeStyle=ink;c.textAlign='center';c.textBaseline='middle'
  if(style===1||style===5){
    c.strokeStyle=gold;c.lineWidth=1.4;c.strokeRect(5,5,width-10,54)
    if(elegant)c.strokeRect(8,8,width-16,48)
  }else if(style===4||style===6){
    c.fillRect(0,1,width,2.1);c.fillRect(0,60.9,width,2.1)
  }
  if(showIcon){
    c.save();c.translate(33,32)
    if(style%3===0){
      c.fillStyle=ink;c.beginPath();c.arc(0,0,23,0,Math.PI*2);c.fill()
      c.fillStyle=c.strokeStyle=theme;c.scale(.86,.86)
    }else c.fillStyle=c.strokeStyle=gold
    mark(c,group)
    c.restore()
  }
  const line2=brand&&copy>174&&brand.length<23&&!brand.toLocaleLowerCase('es').includes(line.toLocaleLowerCase('es'))
  const face=elegant&&style!==2?'Georgia':'Arial'
  const font=(italic:boolean,weight:string,size:number,type:string)=>{c.font=(italic?'italic ':'')+weight+' '+size+'px '+type}
  const script=elegant&&(style===0||style===1||style===3||style===6)
  const ty=line2?26:34
  const size=line2?(upper?28:32):upper?34:39
  font(script||bold&&style===3,bold?'900':elegant&&upper?'normal':'bold',size,face)
  const max=copy-(style===1||style===5?10:1)
  c.save()
  c.translate(center,ty)
  const scale=Math.max(.08,Math.min(1,max/(c.measureText(text).width||1)))
  c.scale(scale,Math.max(scale,.667))
  if(style===3||style===6){
    c.fillStyle='#15162655';c.fillText(text,1.2,2.3)
  }
  c.fillStyle=ink;c.fillText(text,0,0)
  c.restore()
  if(line2){
    font(false,'bold',12,'Arial')
    c.fillStyle=gold
    c.fillText(line.toLocaleUpperCase('es'),center,48,copy*.89)
  }else if(elegant){
    const len=c.measureText(text).width*scale
    const side=(max-len)/2-18
    if(side>11){
      c.fillStyle=gold
      for(const s of [-1,1]){
        c.save();c.translate(center+s*(len/2+11),32);c.scale(s,1)
        c.fillRect(2,0,side,1.44);c.rotate(.785);c.fillRect(-2.4,-2.4,4.8,4.8)
        c.restore()
      }
    }
  }
  c.restore()
}

