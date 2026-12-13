import type {Finish} from './displays.ts'

// The counter sheet already carries the glass shader. Ten more paintings
// share that material across the city, including otherwise unnamed parcels.
export const tradeRooms=['vid-clinic','vid-wait','vid-keys','vid-parts','vid-tyres',
  'vid-motos','vid-pub','vid-tattoo','vid-sports','vid-groom'] as const
export type TradeRoom=typeof tradeRooms[number]
const business:Record<string,TradeRoom>={
  veterinarian:'vid-clinic',animal_hospital:'vid-clinic',veterinary_clinic:'vid-clinic',
  pet_groomer:'vid-groom',pet_grooming:'vid-groom',locksmith:'vid-keys',key_and_locksmith:'vid-keys',
  auto_parts_store:'vid-parts',car_parts:'vid-parts',tyres:'vid-tyres',tire_shop:'vid-tyres',
  motorcycle:'vid-motos',motorcycle_repair:'vid-motos',motorcycle_dealer:'vid-motos',
  beer_bar:'vid-pub',brewery:'vid-pub',pub:'vid-pub',brewpub:'vid-pub',
  tattoo_and_piercing:'vid-tattoo',tattoo:'vid-tattoo',tattoo_shop:'vid-tattoo',
  sporting_goods_store:'vid-sports',sports:'vid-sports'
}
const uses:Record<string,TradeRoom>={
  'VETERINARIA (ATENCION)':'vid-clinic','PELUQUERIA CANINA':'vid-groom','CERRAJERIA':'vid-keys',
  'REPUESTOS AUTOMOTOR':'vid-parts','ACCESORIOS AUTOMOTOR':'vid-parts','GOMERIA':'vid-tyres',
  'MOTOS, REPUESTOS Y ACCESORIOS':'vid-motos','REPARACION DE MOTOS':'vid-motos',
  'CERVECERIA':'vid-pub','TATUAJES':'vid-tattoo','ARTICULOS DEPORTIVOS':'vid-sports'
}
export function tradeRoom(category:string|undefined,use:string,tag:string):TradeRoom|undefined{
  if(category&&Object.hasOwn(business,category))return business[category]
  if(!category||/^(?:yes|retail|trade|store|shop|shopping|business)$/.test(category)){
    if(Object.hasOwn(uses,use))return uses[use]
  }
  if(/^(?:car_repair|automotive_repair|auto_repair_shop)$/.test(category||'')&&/\bgomeria\b/.test(tag))return 'vid-tyres'
  if(category==='bar'&&/\b(?:cerveceria|brew|birr[a-z]*)\b/.test(tag))return 'vid-pub'
  if(category==='animal_or_pet_service'&&/\b(?:vet|veterinaria)\b/.test(tag))return 'vid-clinic'
}
export function shopPane(room:TradeRoom,entry:boolean,count:number,alternate:boolean,normal:Finish):Finish{
  if(room==='vid-clinic')return entry&&count>1?'vid-wait':room
  if(count===1)return room
  if(entry)return room==='vid-pub'?'salon-cafe':room==='vid-groom'?'pets':'entry'
  if(alternate&&count>3){
    if(room==='vid-parts')return 'vid-tyres'
    if(room==='vid-pub')return 'wine'
    if(room==='vid-groom')return 'pets'
    if(room==='vid-sports')return 'shoes'
    if(room==='vid-keys')return 'hardware'
    if(normal!=='lounge'&&normal!=='chemist')return normal
  }
  return room
}

export function paintTradeRoom(c:CanvasRenderingContext2D,scene:TradeRoom,rng:()=>number){
  const ink='#242129',coal='#343338',ash='#777471',paper='#f5edd9',silver='#aeb9b5'
  const red='#ae3632',honey='#dda547',aqua='#307b81',green='#52856b',wood='#845336'
  const art=scene==='vid-tattoo',pub=scene==='vid-pub'
  const vet=scene==='vid-clinic'||scene==='vid-wait'||scene==='vid-groom'
  const wall=vet?'#cddbd3':art?'#493337':pub?'#583923':'#878584'
  const swatches=[aqua,red,'#2a5481',honey,paper,green,'#bc6a33',coal]
  const pick=()=>swatches[Math.floor(rng()*swatches.length)]
  function rect(x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function oval(x:number,y:number,rx:number,ry:number,tint:string,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.fillStyle=tint;c.fill()
  }
  function wire(tint:string,width:number,...points:number[]){
    c.beginPath();c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.strokeStyle=tint;c.lineWidth=width;c.stroke()
  }
  function wheel(x:number,y:number,r:number){
    oval(x,y,r,r,ink);oval(x,y,r*.84,r*.84,'#454347')
    oval(x,y,r*.65,r*.65,silver);oval(x,y,r*.56,r*.56,coal)
    for(let j=0;j<6;j++){
      const t=j*Math.PI/3
      wire(silver,3,x,y,x+Math.sin(t)*r*.59,y+Math.cos(t)*r*.59)
    }
    oval(x,y,r*.2,r*.2,ash)
  }
  rect(0,0,256,256,wall)
  rect(0,0,256,36,vet?'#adbdb6':coal)
  rect(0,177,256,79,pub?wood:'#918578')
  for(let i=-4;i<=4;i++)wire('#30282045',1.8,128+i*26,177,128+i*78,256)
  for(const y of [181,190,209,242])rect(0,y,256,1.8,'#231a1655')
  for(const x of [58,188]){
    rect(x-35,11,70,8,'#665f54');rect(x-33,16,66,5,'#fff5cc')
    rect(x-31,21,62,6,'#ffdc9625')
  }
  if(vet){
    rect(0,106,256,70,scene==='vid-groom'?'#548fa2':aqua)
    for(let i=0;i<15;i++)rect(i*18,106,1,70,'#c9e8d744')
    for(let i=0;i<4;i++)rect(0,106+i*18,256,1,'#c9e8d744')
    rect(11,41,63,126,'#406062');rect(14,45,57,117,'#81999a')
    for(let j=0;j<6;j++){
      const y=61+j*18
      rect(14,y,57,3,paper)
      for(let k=0;k<6;k++){
        const x=16+k*9,h=7+6*rng()
        rect(x,y-h,7,h,paper);rect(x,y-h*.74,7,4,pick())
      }
    }
    // Terrier and cat painted on the rear wall.
    rect(88,44,79,53,paper);rect(91,47,73,47,'#c4dfd7')
    oval(117,78,14,15,'#b0753d');oval(107,69,7,12,wood,.45);oval(128,69,7,12,wood,-.45)
    oval(117,83,9,7,paper);oval(117,80,4,2,ink)
    for(const u of [112,122])oval(u,74,1.8,2,ink)
    wire(coal,5,137,78,136,67,144,74,153,67,152,81);oval(145,84,10,10,coal)
    for(const u of [141,149])oval(u,82,1.7,2.6,honey)
    if(scene==='vid-wait'){
      rect(179,52,62,129,paper);rect(184,55,52,126,'#496e74');rect(186,58,47,61,'#86a1a1')
      rect(219,125,10,3,paper)
      for(const x of [33,90,147]){
        for(const d of [-16,16])rect(x+d,167,4,39,coal)
        rect(x-23,127,47,33,ink);rect(x-22,128,45,29,'#678ba4')
        rect(x-24,163,49,11,'#537193');rect(x-23,174,46,3,silver)
      }
      oval(212,211,21,8,silver);oval(212,209,18,5,'#516568')
    }else{
      const wash=scene==='vid-groom'
      rect(181,41,62,83,paper);rect(185,45,54,75,'#729da0')
      rect(210,46,4,71,paper)
      rect(118,128,17,76,ash);rect(84,200,81,8,silver)
      oval(125,207,73,5,'#312d2f54')
      rect(44,121,159,14,silver);rect(42,117,163,9,wash?'#266080':'#f0eee3')
      rect(201,137,54,57,vet?paper:ash)
      for(let j=0;j<3;j++){rect(203,141+j*17,52,14,'#9ab4ad');rect(220,144+j*17,15,2,coal)}
      if(wash){
        wire(ash,5,54,121,54,65,111,65,111,75)
        oval(117,100,30,15,paper);oval(143,87,14,15,paper)
        for(const x of [98,132])rect(x,103,9,16,paper)
        oval(134,87,6,13,'#bf9072');oval(153,88,3.2,2.1,ink)
        wire(paper,6,91,96,81,88,85,81)
      }else{
        wire(ash,4,49,126,49,86,76,76);oval(79,78,11,5,paper,.35)
        rect(194,98,13,20,green);rect(196,93,9,6,paper)
      }
    }
  }else if(scene==='vid-keys'){
    rect(14,41,229,129,wood);rect(17,43,222,122,'#533e32')
    for(let j=0;j<3;j++)for(let k=0;k<12;k++){
      const x=27+k*18,y=53+j*35+2*rng()
      const tint=rng()>.45?'#deb065':silver
      rect(x-5,y-7,11,2,ink);oval(x,y,5.5,5.5,tint);oval(x,y,2,2,ink)
      rect(x-1.5,y+3,3,15,tint);rect(x-1,y+15,6,3,tint);rect(x-1,y+11,5,2,tint)
    }
    rect(0,168,256,88,wood);rect(0,162,256,9,honey)
    for(let i=0;i<6;i++){
      rect(6+i*41,178,37,34,coal);rect(8+i*41,180,33,30,'#925c37');rect(18+i*41,192,13,4,silver)
    }
    rect(80,128,85,34,'#376674');rect(90,120,36,16,red)
    oval(148,137,17,17,ash);oval(148,137,10,10,silver);rect(65,152,130,9,ink)
  }else if(scene==='vid-tyres'){
    rect(0,42,256,134,'#484649')
    for(const x of [33,96,159,222]){
      wheel(x,80,29);wheel(x,146,30)
    }
    for(const y of [43,109,175])rect(0,y,256,7,red)
    for(let j=0;j<4;j++){
      const x=12+j*61,n=j===1?3:5
      for(let k=0;k<n;k++){
        const y=218-k*17
        rect(x,y,54,17,ink);oval(x+27,y,27,5,'#434348');oval(x+27,y,18,3,ink)
        for(let i=0;i<9;i++)wire('#524f51',1.4,x+i*6,y+6,x+i*6+4,y+12)
        if((j+k)%3===0)rect(x+12,y+5,12,9,paper)
      }
    }
  }else if(scene==='vid-parts'){
    rect(0,38,256,146,'#4e4842')
    for(let j=0;j<5;j++)for(let i=0;i<10;i++){
      const x=i*25+3,y=j*28+42
      rect(x,y,23,25,pick());rect(x,y+2,23,5,'#22283077');rect(x+3,y+11,14,9,paper);rect(x+5,y+14,7,1,ink)
    }
    for(let j=0;j<=5;j++)rect(0,39+j*28,256,4,coal)
    rect(0,162,256,65,'#53545b');rect(0,161,256,8,red)
    for(const x of [32,101,172]){oval(x,184,28,11,silver,.08);oval(x,184,20,7,ink);oval(x,186,13,6,ash)}
    for(let i=0;i<4;i++){
      rect(7+i*23,139,18,23,i%2?honey:red);rect(10+i*23,146,13,8,paper);rect(11+i*23,133,10,7,ink)
    }
  }else if(scene==='vid-motos'){
    rect(0,63,256,93,'#46474b')
    for(let j=0;j<2;j++)for(let k=0;k<6;k++){
      const x=23+k*42,y=79+j*41
      oval(x,y,17,16,pick());rect(x-15,y-4,23,10,ink)
      rect(x-12,y-2,16,2,silver);rect(x-21,y+16,42,4,ash)
    }
    wheel(58,206,32);wheel(198,206,32)
    wire(silver,9,57,207,123,192,158,156,201,206)
    wire(ink,6,59,206,90,167,128,195,149,157,164,132,183,129)
    rect(76,158,58,9,ink);oval(142,154,25,14,red,-.2)
    oval(126,184,28,17,ash);rect(102,181,47,5,coal)
    oval(176,152,10,12,paper);wire(silver,8,52,184,89,199,124,202)
    wire(red,11,35,167,68,160,81,164)
  }else if(pub){
    rect(32,44,192,110,ink)
    for(let j=0;j<3;j++)for(let k=0;k<15;k++){
      const x=k*12+42,y=73+j*30,h=17+4*rng()
      rect(x-4,y-h,8,h,j%2?'#625528':'#595945');rect(x-2,y-h-5,4,6,honey)
      rect(x-4,y-h+6,8,8,pick());rect(x-6,y,12,4,wood)
    }
    rect(0,152,256,66,'#573823')
    for(let i=0;i<27;i++)rect(i*10,152,8,66,'#84512e')
    rect(0,146,256,12,'#bb854c');rect(0,151,256,4,'#e0ad62')
    for(let i=0;i<5;i++){
      const x=76+i*26
      wire(honey,6,x,147,x,122,x+9,122,x+9,134);oval(x,117,7,8,paper)
    }
    for(const x of [34,110,195]){
      rect(x,189,5,51,ink);rect(x-16,234,37,5,coal);oval(x+2,190,23,8,'#4a2416')
      wire(ink,2,x,0,x,56);oval(x,69,21,14,'#312621');oval(x,77,18,5,'#ffcd71')
    }
  }else if(art){
    rect(0,100,256,86,coal)
    for(let k=0;k<5;k++){
      const x=9+49*k,y=k%2?40:50
      rect(x,y,41,54,ink);rect(x+3,y+3,35,48,paper)
      for(let j=0;j<6;j++)oval(x+20+8*Math.sin(j),y+26+9*Math.cos(j),6,9,j%2?red:green,-j)
      oval(x+20,y+26,6,6,ink)
    }
    wire(silver,5,145,198,128,151,180,135)
    rect(128,194,55,8,ink);wire(ink,19,61,123,111,166,171,166,195,179)
    wire(red,4,62,115,115,156,171,156);wire(ash,4,210,183,210,118,165,94)
    oval(161,95,13,6,paper,-.46)
  }else{
    for(let j=0;j<2;j++)for(let k=0;k<4;k++){
      const x=16+k*61,y=45+j*73,tint=pick()
      rect(x+2,y,38,61,tint);rect(x-6,y+1,54,21,tint)
      for(const q of [7,29])rect(x+q,y+4,4,55,paper)
      oval(x+21,y,7,6,wall);rect(x+17,y+19,7,14,ink)
    }
    for(let j=0;j<6;j++){
      const x=18+j*44,y=196
      oval(x,y,20,20,j%2?paper:'#d58832')
      for(let k=0;k<5;k++)oval(x+12*Math.sin(k*1.256),y+12*Math.cos(k*1.256),4,4,ink)
      oval(x,y,6,6,coal)
    }
    rect(0,216,256,9,coal)
  }
  // Glazing reflection is completed by the existing view-angle shader.
  rect(0,0,256,256,'#121a2640')
  wire('#fff9e713',21,-4,126,113,-8);wire('#fffff610',7,78,270,265,61)
  rect(0,0,256,4,coal);rect(0,0,4,256,ink);rect(252,0,4,256,ink)
}
