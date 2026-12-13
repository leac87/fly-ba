import {branchGlass} from './banco-art.ts'
import type {Boutique} from './boutiques'
import {paintRoom,shopRooms,type ShopRoom} from './barrio-rooms'
import {paintTradeRoom,tradeRooms,type TradeRoom} from './trade-rooms'
import {gelatoWindows,gelatoArt,type GelatoWindow} from './gelato-windows'
import {pastryWindows,bakeryWindow,type PastryWindow} from './bakery-windows'
import {rooms,diningRoom,type Room} from './dining'
import {homePlates,homePlate,homeGlass,type HomePlate} from './home-art'
import {stallPanels,stallPanel,type StallPanel} from './press-rack'
import {foodCase} from './local-food'
import {foodWindow} from './food-windows'
import {shopScenes,shoppingWindow,type ShopScene} from './retail-windows'
import {schoolPanel,schoolPanels,type SchoolPanel} from './classrooms'
import {saloon} from './cafes'
import * as T from 'three'
import {paint,random} from './shapes'
import {windowGrain} from './window-grain.ts'
import {fill} from './signage'
import {specialWindow,windowTypes,type WindowStyle} from './shop-windows'
import {prints,drawPrint,type Print} from './counter-art'
import {schoolPrints,schoolPrint,type SchoolPrint} from './school-art'
import {schoolTiles,schoolTile,type SchoolTile} from './colegio-art'
import {dispensaryTiles,dispensary,type Dispensary} from './botica-art'
import {marketTiles,marketRoom,type MarketTile} from './mercado-art'
import {coffeeTiles,coffeeRoom,type CoffeeTile} from './coffee-rooms'
import {pizzaTiles,pizzaRoom,type PizzaTile} from './pizzeria-rooms'

export type Finish=MarketTile|CoffeeTile|PizzaTile|Dispensary|SchoolTile|PastryWindow|GelatoWindow|TradeRoom|ShopRoom|Boutique|'books'|'market'|'coffee'|'clothes'|'bread'|'chemist'|'lounge'|'grocer'|'metal'|'brick'|'shutter'|'wood'|'stone'|'window'|'tiles'|'lobby'|'aisle'|'bank'|'gelato'|'electronics'|'pharmacy-aisle'|'tool-aisle'|'fiambres'|'entry'|'pizza'|'grill'|'counter'|'saloon'|'leaded'|WindowStyle|SchoolPanel|ShopScene|StallPanel|HomePlate|Room|'empanadas'|'granja'
const types:Finish[]=['books','market','coffee','clothes','bread','chemist','lounge','grocer','metal','brick','shutter','wood','stone','window','tiles','lobby','aisle','bank','gelato','electronics',...windowTypes,'entry','pizza','grill','counter','saloon','leaded',...schoolPanels,...shopScenes,'fiambres','pharmacy-aisle','tool-aisle',...stallPanels,...homePlates,...rooms]
// Keep both axes under 4096 px while sharing one atlas across sectors.
const cols=14,rows=Math.ceil(types.length*2/cols)
let material:T.MeshLambertMaterial|undefined
let fixedMaterial:T.MeshLambertMaterial|undefined
// Both foundation modes need their own terrain shader, but use the same
// artwork. Keep just one canvas and one GPU texture for each atlas.
let windowAtlas:T.Texture|undefined
let printAtlas:T.Texture|undefined
let airMaterial:T.MeshLambertMaterial|undefined
function displays(low=false){
  if(windowAtlas)return glassMaterial(windowAtlas)
  const size=low?72:288
  if(size*Math.max(rows,cols)>4096)throw Error('Storefront artwork exceeds the shared texture budget')
  const grain=windowGrain(cols,rows,random)
  const tex=paint(size*cols,size*rows,c=>{
    for(let i=0;i<types.length*2;i++){
      const kind=types[i%types.length],rng=random(3339+(i%types.length+(i>=types.length?20:0))*1739)
      const box=(x:number,y:number,w:number,h:number,color:string)=>fill(c,color,x,y,w,h)
      const oval=(x:number,y:number,w:number,h:number,tint:string,rot=0)=>{
        c.beginPath();c.ellipse(x,y,w,h,rot,0,Math.PI*2);c.fillStyle=tint;c.fill()
      }
      const pick=(arr:string[])=>arr[Math.floor(rng()*arr.length)]
      const stock=['#955045','#cd9655','#b8c4cb','#cf7f70','#738563','#efdcb0','#345466','#923d35','#d7b474']
      c.save();c.translate(i%cols*size,Math.floor(i/cols)*size);c.scale(size/320,size/320)
      c.beginPath();c.rect(0,0,320,320);c.clip()
      if(rooms.includes(kind as Room))diningRoom(c,kind as Room,i>=types.length,rng)
      else if(homePlates.includes(kind as HomePlate))homePlate(c,kind as HomePlate,rng,i>=types.length)
      else if(stallPanels.includes(kind as StallPanel))stallPanel(c,kind as StallPanel,rng,i>=types.length)
      else if(kind==='gelato')foodCase(c,kind,rng,i>=types.length)
      else if(kind==='bread'||kind==='grocer'||kind==='fiambres')foodWindow(c,kind,rng,i>=types.length)
      else if(shopScenes.includes(kind as ShopScene))shoppingWindow(c,kind as ShopScene,rng,i>=types.length)
      else if(schoolPanels.includes(kind as SchoolPanel))schoolPanel(c,kind as SchoolPanel,i>=types.length)
      else if(kind==='saloon'||kind==='leaded')saloon(c,i>=types.length,rng,kind==='leaded')
      else if(kind==='stone'||kind==='brick'||kind==='tiles'){
        const brick=kind==='brick',tile=kind==='tiles'
        const colors=brick?(i>=types.length?['#a86952','#a36751','#985941','#945442']:['#8d4932','#99593f','#9e614b','#a55f46']):
          tile?['#aba69c','#b4aea4','#bfb6aa','#c9beb5']:['#a5856e','#a5846f','#bc9f85','#b49984','#9a7f6a']
        box(0,0,320,320,brick?'#cfb395':'#827565')
        const step=brick?8:tile?32:20
        for(let y=0;y<320;y+=step)for(let x=-48*(y/step%2)*.5;x<320;){
          const w=brick?24:tile?32:24+rng()*51
          box(x,y,w-.79,step-.97,pick(colors))
          box(x,y,w-.8,1.2,'#ffffff20')
          box(x,y+step-2,w-.8,1,'#201d1e33')
          x+=w
        }
      }else if(kind==='wood'||kind==='shutter'||kind==='metal'){
        const wood=kind==='wood',slats=kind==='shutter'
        box(0,0,320,320,wood?i<types.length?'#784931':'#513629':i<types.length?'#596369':'#979991')
        if(slats)for(let y=0;y<320;y+=7.5){
          box(0,y,320,1.1,'#2b292b9b');box(0,y+1.5,320,1.35,'#ffffff61')
        }else{
          for(let x=1;x<320;x+=wood?24:13){
            box(x,0,1.35,320,'#151417a6')
            box(x+2,0,1.75,320,'#fffde946')
            if(wood)for(let t=0;t<8;t++)box(x+rng()*22,320*rng(),.9,92,'#130e1027')
          }
          for(const y of [11,86,233,309]){
            box(0,y,320,5,'#27272566');box(0,y,320,1.3,'#ffffff42')
          }
        }
        box(0,0,320,4,'#29293480')
        if(!wood)for(let x=62;x<310;x+=75)box(x,306,32,2,'#262829ad')
      }else{
        const cafe=kind==='coffee',market=['books','market','chemist'].includes(kind)
        const dark=kind==='lobby'||kind==='lounge'||kind==='window'
        const light=kind==='chemist'||kind==='clothes'
        const glow=c.createLinearGradient(0,0,15,320)
        glow.addColorStop(0,dark?'#26313c':'#4c413c')
        glow.addColorStop(.47,dark?'#514b42':light?'#b9af99':cafe?'#885132':'#8b7256')
        glow.addColorStop(1,'#221b1a')
        c.fillStyle=glow;c.fillRect(0,0,320,320)
        const wood=kind==='books'?'#75452d':'#45352b'
        for(let j=0;j<4;j++){
          box(j*95-3,38,9,224,wood)
          box(j*95+6,38,3,224,'#130f1366')
        }
        if(i%types.length>=20&&i%types.length<20+windowTypes.length)specialWindow(c,kind as WindowStyle,rng,i>=types.length)
        if(market||cafe){
          const rows=cafe?3:5
          for(let row=0;row<rows;row++){
            const y=84+row*42
            for(let left=4;left<317;){
              const book=kind==='books',h=(book?27:17)+rng()*(book?12:19)
              const w=book?4+rng()*7:10+rng()*8
              const tint=kind==='chemist'?pick(['#eff1eb','#ccccb9','#a5b4b5']):pick(stock)
              if(cafe){
                box(left,y-h*.72,w-3,h*.72,pick(['#672f22','#323424','#4a3f29','#664c34']))
                box(left+w*.22,y-h,w*.34,h*.4,'#30271a')
                box(left,y-h*.54,w-3,h*.26,tint)
              }else{
                box(left,y-h,w-.7,h,tint)
                box(left,y-h+3,w-1,3,'#ffffff8c')
                box(left+2,y-10,w-4,5,kind==='chemist'?pick(['#557da6','#e48243','#6b9479']):'#1e1b272b')
              }
              left+=w+.61
            }
            box(0,y,320,6,wood);box(0,y+6,320,2,'#241d20a0')
            box(0,y,320,1.45,light?'#deebe8':'#c29b63')
          }
        }
        if(kind==='clothes'){
          for(const x of [81,231]){
            const cloth=pick(stock)
            oval(x,89,12.66,17.6,'#dfceac')
            box(x-6,101,12,19,'#d9c5a4')
            for(const t of [-1,1]){
              box(x+11*t-9.5,178,19,89,i>=types.length?'#454348':'#383644')
              oval(x+28*t,151,7.4,38,cloth,-t*.139)
              oval(x+t*34,194,6,13,'#dfceac')
            }
            oval(x,125,28,14,cloth);box(x-22,124,44,63,cloth)
            box(x-21,184,42,4,'#312421')
            box(x,125,1,53,'#fcf1c066')
          }
          box(18,268,284,37,'#817764')
          box(12,263,296,7,'#d5ba96')
        }
        if(kind==='pizza'||kind==='counter'||kind==='grill'){
          const accent=kind==='grill'?'#6e3a2c':kind==='pizza'?'#a7312a':'#c58539'
          box(0,0,320,320,'#45362e')
          for(let y=0;y<170;y+=11)for(let x=-19*(y/11%2);x<320;x+=38)box(x,y,37,10,pick(['#975339','#8e4d35','#6c382d','#ae6c44']))
          if(kind==='grill'){
            box(10,26,300,37,'#4b4b4d');box(10,63,300,80,'#301d18')
            for(let j=0;j<63;j++)oval(17+rng()*284,126-rng()*7,3+4*rng(),26*rng(),pick(['#e45417','#ab3614','#f5ba54']))
            for(let j=0;j<22;j++)box(j*14+7,120,2,58,'#383133')
            for(let j=0;j<8;j++)oval(25+j*38,141+rng()*8,17,8,pick(['#8c3a23','#d1814e','#d4a05a']),rng()*.75)
          }else if(kind==='pizza'){
            oval(130,128,121,88,'#c98a59')
            oval(130,128,98,66,'#281c1a')
            for(let j=0;j<39;j++)oval(47+rng()*157,115+rng()*19,4,7+rng()*22,pick(['#ba3712','#f7b536','#dc6328']))
            box(14,138,231,12,'#77726c')
            for(let j=0;j<13;j++){box(229,144-j*7,85,6,'#d5ba8d');box(251,145-j*7,36,4,accent)}
          }else{
            for(let j=0;j<3;j++){
              const x=j*106+2
              box(x,29,104,92,'#252229');box(x+5,34,94,82,j===1?'#8d2d24':'#ddc186')
              oval(x+49,63,31,16,'#d48a3d');box(x+18,67,65,5,'#66994b')
              box(x+16,72,68,9,'#502521');box(x+18,81,65,7,'#f3a854')
              box(x+15,99,48,5,'#eddebd')
            }
            box(0,130,320,39,'#65554a')
          }
          box(0,165,320,107,accent)
          box(0,166,320,11,'#c0b597');box(0,179,320,3,'#fff2bf')
          if(kind==='pizza'){
            for(let j=0;j<3;j++){
              const x=52+j*107
              oval(x,158,51,13.5,'#34363a');oval(x,156,47,12,'#dc9243');oval(x,155,43,10,'#fcd278')
              for(let k=0;k<9;k++)oval(x+rng()*62-31,150+rng()*9,4,2.7,pick(['#b23826','#a9472c','#45642a']))
            }
          }else for(const x of [41,201]){box(x,141,60,27,'#272932');box(x+3,145,54,19,'#426071')}
          for(let j=0;j<32;j++)box(j*10,184,3,83,'#1c17214d')
          box(0,271,320,49,'#887664')
          box(0,12,320,5,'#f8dc98')
        }
        if(kind==='entry'){
          const warm=i<types.length
          box(0,0,320,320,warm?'#6b4f3a':'#53616c')
          box(77,72,166,139,warm?'#362621':'#273340')
          box(85,88,90,83,warm?'#8d6e50':'#667e84')
          box(92,94,76,70,warm?'#524133':'#444f5a')
          box(94,94,2,69,'#dcc9a9')
          box(185,93,44,88,'#201f25')
          box(75,162,192,50,warm?'#7f543a':'#60666a')
          box(71,162,202,4,'#eeddbf')
          for(let j=1;j<17;j++)box(77+j*10,167,3,42,'#100e1c50')
          box(0,211,320,109,warm?'#8b7156':'#797e7b')
          for(const y of [216,226,244,271,309])box(0,y,320,1.6,'#29252a6b')
          for(let j=-4;j<=4;j++){
            c.strokeStyle='#2e2d2c88';c.lineWidth=1.5;c.beginPath()
            c.moveTo(160+j*32,211);c.lineTo(160+j*74,320);c.stroke()
          }
          for(const side of [-1,1]){
            c.save();c.translate(160,0);c.scale(side,1)
            for(let j=0;j<4;j++){
              const x=78+j**1.55*14,y=63-j**1.55*8,bottom=218+j**1.55*14
              box(x,y,19+j*4,bottom-y,warm?'#422d25':'#40454c')
              box(x+4,y+6,13+j*4,bottom-y-11,warm?'#624436':'#5e696b')
              box(x+3,y,2,bottom-y,'#e6ccaa65')
            }
            for(let j=0;j<3;j++)oval(41+j*23,62-j*j*12,6+j*3,2+j,'#fff9df')
            c.restore()
          }
          box(40,278,240,40,'#322e28')
          for(let x=45;x<279;x+=4)box(x,279,1,38,'#adaca22f')
        }
        if(kind==='aisle'||kind==='pharmacy-aisle'||kind==='tool-aisle'){
          // One-point perspective with a tiled floor and staggered shelves.
          const pharmacy=kind==='pharmacy-aisle',tools=kind==='tool-aisle'
          const items=pharmacy?['#f5efd8','#bcc9ca','#e3eee5','#c7e1de','#8dc7be']:tools?['#a94b37','#225478','#daa126','#648387','#5b6162']:stock
          const warm=i<types.length&&!pharmacy
          box(0,0,320,320,warm?'#725849':'#757c7c')
          box(97,83,126,119,warm?'#443126':'#37444a')
          for(let y=103;y<188;y+=20){
            for(let x=97;x<220;x+=7)box(x,y-8,6,15,pick(items))
            box(96,y+7,129,3,'#b59b77')
          }
          for(let y=0;y<8;y++){
            const t=(y/8)**1.9,b=((y+1)/8)**1.9
            box(0,194+126*t,320,126*(b-t),warm?'#a28872':'#b2b1a5')
            box(0,194+126*t,320,1,'#706c63')
          }
          for(let k=-3;k<=3;k++){
            c.strokeStyle='#716354';c.lineWidth=1;c.beginPath()
            c.moveTo(160+19*k,194);c.lineTo(160+97*k,322);c.stroke()
          }
          for(const side of [-1,1]){
            c.save();c.translate(160,0);c.scale(side,1)
            for(let j=0;j<16;j++){
              const t=j/15,x=48+t*111,y=78-46*t,h=128+108*t
              box(x,y,9.2,h,'#392f2a')
              for(let r=0;r<5;r++){
                const top=y+h*r*.189
                box(x+.3,top+5,7.2,h*.151,pick(items))
                if(pharmacy||tools){
                  box(x+.3,top+h*.11,7.2,h*.086,pick(items))
                  box(x+.3,top+h*.099,7.2,h*.017,pharmacy?'#478fa1':'#dad5bd')
                }
                box(x,top+h*.187,9,3+t*3,pharmacy?'#abc1bc':'#b19873')
                box(x+.33,top+h*.187,6,1,'#fff8df')
              }
            }
            c.restore()
          }
          for(const [y,w] of [[24,95],[54,61],[77,32]]){
            c.shadowBlur=15;c.shadowColor='#ffe2ae'
            box(160-w/2,y,w,w*.069,'#ffeec6');c.shadowBlur=0
          }
        }
        if(kind==='bank')branchGlass(c,i>=types.length)
        if(kind==='electronics'){
          box(0,0,320,320,'#2c3439')
          for(let j=0;j<2;j++)for(let k=0;k<2;k++){
            const x=j*156+8,y=k*93+28
            box(x,y,149,88,'#0d141b')
            const screen=c.createLinearGradient(x,y,x+132,y+75)
            screen.addColorStop(0,'#7acbdd');screen.addColorStop(.46,pick(['#235bac','#e15153','#ef9929','#317884']))
            screen.addColorStop(1,'#242953');c.fillStyle=screen;c.fillRect(x+4,y+4,141,79)
            oval(x+41,y+31,13.8,13.8,'#f4f1dd')
            box(x+112,y+72,34,18,'#f9e0a8')
          }
          for(let j=0;j<8;j++){
            box(14+j*39,229,23,44,'#141b22')
            box(16+j*39,232,19,36,pick(stock))
          }
          box(0,273,320,9,'#d6d5d1')
        }
        if(kind==='lobby'){
          box(37,39,249,228,'#192429')
          for(let j=0;j<14;j++){
            box(40+3*j,258-8*j,234-7*j,6,'#8a8781')
            box(40+3*j,255-8*j,234-7*j,2,'#b7ac96')
          }
          for(const x of [51,265]){
            box(x,49,5,221,'#625748');box(x-8,85,22,39,'#d8c093')
          }
          box(112,66,92,86,'#443931')
          box(116,69,37,76,'#71513a');box(163,69,37,76,'#71513a')
          box(155,39,4,23,'#9d8771')
          oval(157,66,17,6,'#fde6b2')
        }
        if(cafe||kind==='lounge'){
          if(!cafe){
            box(60,62,204,152,'#282d35');box(69,69,187,143,'#657279')
            for(let v=0;v<7;v++)box(70,v*17+73,187,8,'#1f2430a6')
            box(46,213,242,12,'#554c40')
          }
          box(6,204,311,48,'#3b2921')
          for(let k=0;k<24;k++)box(11+13*k,204,9,48,'#d69e7138')
          box(0,200,320,6,'#deb681')
          for(const x of [49,151,243]){
            box(x,0,1.6,76,'#312820')
            c.shadowColor='#ffc57e';c.shadowBlur=22
            oval(x,83,13.59,11.74,'#ffe4a6');c.shadowBlur=0
            oval(x,76,20,7,'#4a2a21')
            box(x-3,237,6,69,'#342723')
            oval(x,237,38,3.8,'#b38c66')
            oval(x-2,232,6,5,'#d9d3bd')
            box(x+23,250,26,5,'#2f201c')
            box(x+43,217,6.8,80,'#392b24')
            box(x+24,252,3.59,51,'#352621')
          }
        }
        if(kind==='window'){
          for(let x=0;x<320;x+=8){
            const gap=i<types.length?115:33
            if(Math.abs(160-x)>gap)box(x,6,8,310,x%16?'#918c7e':'#aca895')
          }
          box(0,0,320,10,'#dbd6c0')
          box(156,0,8,320,'#7c8583')
          box(0,95,320,8,'#b6b9b0')
        }
        box(0,0,320,320,'#345d822b')
        box(0,0,320,93,'#96b8d424')
        if(i>=types.length){
          c.fillStyle='#d9ebff1a';c.beginPath();c.moveTo(184,0);c.lineTo(313,0);c.lineTo(157,320);c.lineTo(28,320);c.fill()
        }
      }
      grain(c,i)
      const shade=c.createLinearGradient(0,0,0,320)
      shade.addColorStop(0,'#211c2282');shade.addColorStop(.21,'#211c2216')
      shade.addColorStop(.63,'#f6e8d509');shade.addColorStop(1,'#15151755')
      c.fillStyle=shade;c.fillRect(0,0,320,320)
      c.restore()
    }
  })
  if(!low)windowAtlas=tex
  return glassMaterial(tex)
}
let printMaterial:T.MeshLambertMaterial|undefined
let fixedPrintMaterial:T.MeshLambertMaterial|undefined
const roomStart=prints.length+schoolPrints.length
const tradeStart=roomStart+shopRooms.length
const iceStart=tradeStart+tradeRooms.length
const bakeryStart=iceStart+gelatoWindows.length
const schoolStart=bakeryStart+pastryWindows.length
const dispensaryStart=schoolStart+schoolTiles.length
const pizzaStart=dispensaryStart+dispensaryTiles.length
const coffeeStart=pizzaStart+pizzaTiles.length
const marketStart=coffeeStart+coffeeTiles.length
const across=7,down=Math.ceil((marketStart+marketTiles.length)/across)
function counterWindows(){
  if(printAtlas)return glassMaterial(printAtlas)
  const width=256
  if(width*down>4096)throw Error('Street print sheet exceeds 4096 px')
  const map=paint(width*across,width*down,c=>{
    for(const [n,kind] of marketTiles.entries()){
      const i=marketStart+n
      c.save();c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      marketRoom(c,kind)
      c.restore()
    }
    for(const [n,kind] of coffeeTiles.entries()){
      const i=coffeeStart+n
      c.save();c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      coffeeRoom(c,kind)
      c.restore()
    }
    for(const [n,kind] of pizzaTiles.entries()){
      const i=pizzaStart+n
      c.save();c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      pizzaRoom(c,kind)
      c.restore()
    }
    for(const [n,kind] of dispensaryTiles.entries()){
      const i=dispensaryStart+n
      c.save();c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      dispensary(c,kind)
      c.restore()
    }
    for(const [n,kind] of schoolTiles.entries()){
      const i=schoolStart+n
      c.save();c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      schoolTile(c,kind)
      c.restore()
    }
    for(const [i,kind] of prints.entries()){
      c.save()
      c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      drawPrint(c,kind,random(829+i*1977))
      c.restore()
    }
    for(const [n,kind] of schoolPrints.entries()){
      const i=n+prints.length
      c.save()
      c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      schoolPrint(c,kind)
      c.restore()
    }
    for(const [n,kind] of shopRooms.entries()){
      const i=n+roomStart
      c.save()
      c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      paintRoom(c,kind,random(881+n*457))
      c.restore()
    }
    for(const [n,kind] of tradeRooms.entries()){
      const i=tradeStart+n
      c.save()
      c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      paintTradeRoom(c,kind,random(7741+n*541))
      c.restore()
    }
    for(const [n,kind] of gelatoWindows.entries()){
      const i=iceStart+n
      c.save();c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      gelatoArt(c,kind)
      c.restore()
    }
    for(const [n,kind] of pastryWindows.entries()){
      const i=bakeryStart+n
      c.save();c.translate(i%across*width,Math.floor(i/across)*width)
      c.beginPath();c.rect(0,0,width,width);c.clip()
      bakeryWindow(c,kind)
      c.restore()
    }
  })
  printAtlas=map
  return glassMaterial(map)
}
function glassMaterial(tex:T.Texture){
  const m=new T.MeshLambertMaterial({map:tex})
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float pane; varying float glazing; varying vec3 look;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      glazing=pane;
      look=position-cameraPosition;
    `)
    shader.fragmentShader='varying float glazing; varying vec3 look;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      if(glazing>.5){
        float edge=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
        vec3 ray=normalize(look);
        float az=atan(ray.x,ray.z)*2.9;
        float lip=.035+.09*fract(sin(floor(az)*12.3)*4389.1);
        vec3 reflected=mix(vec3(.06,.121,.168),vec3(.34,.53,.69),smoothstep(lip-.005,lip+.012,ray.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,reflected,.111+edge*edge*.46);
      }
    `)
  }
  return m
}

// One mesh per sector, shared material. Add depth with door frames, railings,
// cornices and awnings in front of these illustrated window and masonry panels.
export class Displays{
  private posters?:Displays
  foundation?:number
  ground?:import('./terrain').GroundLevel
  pos:number[]=[]
  indices:number[]=[]
  uv:number[]=[]
  pane:number[]=[]
  add(x:number,y:number,z:number,a:number,w:number,h:number,kind:Finish,alt=false){
    if(w<=.08||h<=.08)return
    // Special trades use the shared 256 px counter sheet. Keep both
    // foundation modes and the same glazing shader as the full-size atlas.
    if(kind==='shoe-back'||kind==='fragrance-aisle')return this.print(x,y,z,a,w,h,kind)
    if(kind==='shoe-aisle')return this.print(x,y,z,a,w,h,alt?'shoe-aisle-B':'shoe-aisle-A')
    if(kind==='fragrance')return this.print(x,y,z,a,w,h,alt?'fragrance-B':'fragrance-A')
    if(kind==='granja')return this.print(x,y,z,a,w,h,alt?'granja-B':'granja-A')
    if(kind==='empanadas')return this.print(x,y,z,a,w,h,alt?'empanadas-B':'empanadas-A')
    if(kind.startsWith('salon-'))return this.print(x,y,z,a,w,h,kind as ShopRoom)
    if(kind.startsWith('vid-'))return this.print(x,y,z,a,w,h,kind as TradeRoom)
    if(kind.startsWith('ice-'))return this.print(x,y,z,a,w,h,kind as GelatoWindow)
    if(kind.startsWith('pan-'))return this.print(x,y,z,a,w,h,kind as PastryWindow)
    if(kind.startsWith('aula-'))return this.print(x,y,z,a,w,h,kind as SchoolTile)
    if(kind.startsWith('botica-'))return this.print(x,y,z,a,w,h,kind as Dispensary)
    if(kind.startsWith('feria-'))return this.print(x,y,z,a,w,h,kind as MarketTile)
    if(kind.startsWith('taza-'))return this.print(x,y,z,a,w,h,kind as CoffeeTile)
    if(kind.startsWith('pizza-'))return this.print(x,y,z,a,w,h,kind as PizzaTile)
    const i=types.indexOf(kind)+(alt?types.length:0)
    const v=1-(Math.floor(i/cols)+.008)/rows,u=(i%cols+.008)/cols
    const glass=homePlates.includes(kind as HomePlate)?Number(homeGlass(kind)):schoolPanels.includes(kind as SchoolPanel)?Number(kind==='classroom'):i%types.length<8||i%types.length>=16||kind==='window'||kind==='lobby'?1:0
    this.plane(x,y,z,a,w,h,u,v,.984/cols,.984/rows,glass)
  }
  print(x:number,y:number,z:number,a:number,w:number,h:number,kind:Print|SchoolPrint|ShopRoom|TradeRoom|GelatoWindow|PastryWindow|SchoolTile|Dispensary|PizzaTile|CoffeeTile|MarketTile){
    if(w<=.08||h<=.08)return
    const posters=this.posters??=new Displays(),k=prints.indexOf(kind as Print)
    const i=k>=0?k:kind.startsWith('feria-')?marketStart+marketTiles.indexOf(kind as MarketTile):
      kind.startsWith('taza-')?coffeeStart+coffeeTiles.indexOf(kind as CoffeeTile):
      kind.startsWith('pizza-')?pizzaStart+pizzaTiles.indexOf(kind as PizzaTile):
      kind.startsWith('botica-')?dispensaryStart+dispensaryTiles.indexOf(kind as Dispensary):
      kind.startsWith('aula-')?schoolStart+schoolTiles.indexOf(kind as SchoolTile):
      kind.startsWith('pan-')?bakeryStart+pastryWindows.indexOf(kind as PastryWindow):
      kind.startsWith('ice-')?iceStart+gelatoWindows.indexOf(kind as GelatoWindow):
      kind.startsWith('vid-')?tradeStart+tradeRooms.indexOf(kind as TradeRoom):
      kind.startsWith('salon-')?roomStart+shopRooms.indexOf(kind as ShopRoom):prints.length+schoolPrints.indexOf(kind as SchoolPrint)
    posters.ground=this.ground
    posters.foundation=this.foundation
    const glazing=k>=0||i>=roomStart&&i<schoolStart+7||i>=dispensaryStart
    posters.plane(x,y,z,a,w,h,(i%across+.012)/across,1-(Math.floor(i/across)+.012)/down,.976/across,.976/down,Number(glazing))
  }
  private plane(x:number,y:number,z:number,a:number,w:number,h:number,u:number,v:number,du:number,dv:number,glass:number){
    const base=this.pos.length/3
    y+=this.foundation??this.ground?.height(x,z)??0
    const dx=Math.cos(a)*w/2,dz=-Math.sin(a)*w/2
    this.pos.push(x-dx,y-h/2,z-dz,x+dx,y-h/2,z+dz,x+dx,y+h/2,z+dz,x-dx,y+h/2,z-dz)
    this.pane.push(glass,glass,glass,glass)
    this.uv.push(u,v-dv,u+du,v-dv,u+du,v,u,v)
    this.indices.push(base,base+1,base+2,base,base+2,base+3)
  }
  mount(group:T.Group,posters=false,low=false){
    this.posters?.mount(group,true)
    if(!this.indices.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('pane',new T.Float32BufferAttribute(this.pane,1))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    const mat=low?(airMaterial??=displays(true)):
      posters?(this.ground?(fixedPrintMaterial??=counterWindows()):(printMaterial??=counterWindows())):
      this.ground?(fixedMaterial??=displays()):(material??=displays())
    const m=new T.Mesh(g,mat)
    m.userData.founded=!!this.ground
    m.userData.unique=m.receiveShadow=true
    group.add(m)
  }
}
