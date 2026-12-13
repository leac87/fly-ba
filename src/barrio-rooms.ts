import type {Finish} from './displays'

// Small, shared perspective paintings behind real door geometry. The
// perspective vanishes at the back wall. The existing shader supplies glare.
export const shopRooms=['salon-pizza','salon-cafe','salon-grill','salon-panes','salon-helado',
  'salon-ropa','salon-corte','salon-libros','salon-vinos','salon-taller','salon-rapido'] as const
export type ShopRoom=typeof shopRooms[number]
export function shopInterior(stock:Finish,tag:string):ShopRoom|'entry'{
  switch(stock){
    case 'coffee':
    case 'comedor':
      if(/pizz/.test(tag))return 'salon-pizza'
      if(/hamburgues|burger|fast food|comida rapida/.test(tag))return 'salon-rapido'
      if(/asador|parrill|grill/.test(tag))return 'salon-grill'
      if(/caf[eé]|coffee|espresso|tea house/.test(tag))return 'salon-cafe'
      return 'entry'
    case 'pizza':return 'salon-pizza'
    case 'cafeteria':return 'salon-cafe'
    case 'grill':return 'salon-grill'
    case 'bread':case 'pasta':return 'salon-panes'
    case 'gelato':return 'salon-helado'
    case 'tailor':case 'clothes':case 'denim':case 'dress':return 'salon-ropa'
    case 'salon':return /coiffeur|barber|peluqu|hair/.test(tag)?'salon-corte':'entry'
    case 'books':return 'salon-libros'
    case 'wine':return 'salon-vinos'
    case 'print':case 'hardware':return 'salon-taller'
    default:return 'entry'
  }
}
type Paint=CanvasRenderingContext2D
const colors:Record<ShopRoom,[string,string,string]>={
  'salon-pizza':['#462920','#862824','#ceb286'],
  'salon-cafe':['#3c3730','#435447','#b5835d'],
  'salon-grill':['#51362d','#702c20','#b07a51'],
  'salon-panes':['#765036','#a0673b','#f1d3a2'],
  'salon-helado':['#516469','#519298','#dbe0cf'],
  'salon-ropa':['#535552','#5e4e45','#d0b9a1'],
  'salon-corte':['#383636','#73383a','#bcae9d'],
  'salon-libros':['#543528','#773d26','#d9b887'],
  'salon-vinos':['#3b2724','#44202a','#b48855'],
  'salon-taller':['#474c52','#294660','#bcab8d'],
  'salon-rapido':['#412e24','#934335','#d8c5a2']
}
export function paintRoom(c:Paint,room:ShopRoom,rng:()=>number){
  const [shade,accent,floor]=colors[room]
  const ink='#1c1b1a',light='#fff4c9',metal='#c4c1ad'
  const tones=['#aa4d37','#6c8b89','#dbbf83','#e9e1c8','#433b38','#646857','#426584']
  const pick=()=>tones[Math.floor(rng()*tones.length)]
  const rect=(x:number,y:number,w:number,h:number,t:string)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
  const oval=(x:number,y:number,w:number,h:number,t:string)=>{
    c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  const path=(points:number[],t:string)=>{
    c.beginPath();c.moveTo(points[0],points[1])
    for(let j=2;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
    c.closePath();c.fillStyle=t;c.fill()
  }
  const cafe=room==='salon-cafe',pizza=room==='salon-pizza',ice=room==='salon-helado'
  const grill=room==='salon-grill',bread=room==='salon-panes',hair=room==='salon-corte'
  const clothing=room==='salon-ropa',books=room==='salon-libros',wine=room==='salon-vinos'
  rect(0,0,256,256,shade)
  path([0,0,256,0,182,66,74,66],ice||clothing?'#a7a698':'#695646')
  rect(66,59,124,113,ink)
  rect(70,64,116,104,shade)
  rect(0,168,256,89,floor)
  const depth=c.createLinearGradient(0,162,0,255)
  depth.addColorStop(0,'#16111a80');depth.addColorStop(1,'#1a17192d')
  c.fillStyle=depth;c.fillRect(0,166,256,90)
  for(let i=-5;i<=5;i++){
    path([128+i*17,168,129+i*17,168,130+i*57,256,128+i*57,256],'#34282174')
  }
  for(const y of [169,175,186,207,243])rect(0,y,256,1.36,'#2e241f72')
  const board=(x:number,y:number,w:number,h:number)=>{
    rect(x-2,y-2,w+4,h+4,metal);rect(x,y,w,h,'#29312c')
    for(let i=0;i<4;i++)rect(x+4,y+3+i*h/4,w*(.45+.36*rng()),1.17,i?'#e9d4ac':'#df9b64')
  }
  const bottle=(x:number,y:number,h:number)=>{
    rect(x-2,y-h,4,h,ink);rect(x-.83,y-h-3,1.66,4,'#342019')
    rect(x-1.61,y-h*.76,3.22,h*.44,rng()>.5?floor:light)
  }
  const quick=room==='salon-rapido'
  if(quick){
    // Light boxes behind the tills, a pass through to the kitchen and
    // wood slats lit by the red strip under the stainless counter.
    rect(68,64,120,46,'#312925')
    for(let k=0;k<4;k++){
      const u=70+k*29
      rect(u,68,27,26,k%2?'#e5d59c':'#a62521')
      oval(u+12,83,9,5,'#a55421')
      rect(u+3,83,17,2,'#5e291c');rect(u+4,82,16,1,'#f7be2c')
      oval(u+12,80,8,3,'#f0b837')
      rect(u+4,72,19,2,k%2?ink:light)
      rect(u+4,90,11,1,light)
    }
    rect(78,103,90,21,'#826a52')
    rect(78,104,90,2,'#ffe7ab')
    rect(78,115,90,2,metal)
    for(let k=0;k<12;k++){
      const x=81+k*7
      rect(x,122,6,3,k%3?'#e3a02d':accent)
      rect(x,112,5,3,k%2?'#c13520':light)
    }
    rect(66,128,124,40,'#733924')
    for(let k=0;k<26;k++)rect(67+k*4.7,131,3,35,'#b17944')
    rect(66,128,125,5,metal);rect(67,133,122,2,'#e14624')
    for(const x of [86,151]){
      rect(x,121,18,9,ink);rect(x+6,125,6,6,ink);rect(x+2,123,14,4,'#446461')
    }
  }else if(grill||pizza){
    rect(79,66,97,21,accent);rect(84,87,75,55,'#171619')
    for(let j=0;j<28;j++)oval(88+rng()*64,126+rng()*4,1+rng()*2,1+rng()*3,j%3?'#c54a21':'#ed9f3a')
    if(grill)for(let i=0;i<7;i++){
      rect(88+i*9,94,1,26,metal);rect(86+i*9,98+rng()*5,5,16,'#8e4d34')
    }
    else for(let j=0;j<3;j++){
      rect(88,92+j*12,66,10,'#706658');rect(94,94+j*12,53,6,'#362a24');rect(93,102+j*12,54,1,metal)
    }
    board(161,88,20,31)
    rect(74,133,112,36,accent);rect(72,131,116,5,metal)
  }else if(cafe||ice||bread){
    rect(76,69,102,64,accent)
    board(86,76,41,27);board(134,76,35,27)
    for(let j=0;j<14;j++)bottle(81+j*7,127,7+rng()*5)
    rect(75,126,107,41,shade);rect(73,125,111,4,metal)
    for(let j=0;j<18;j++)rect(78+j*6,132,2,32,accent)
  }else{
    rect(82,72,90,91,accent);rect(91,76,50,86,ink)
    for(let i=0;i<6;i++){
      rect(146,83+i*12,21,3,shade)
      rect(146,85+i*12,19,2,floor)
    }
    rect(92,80,42,82,'#322e29');rect(94,80,4,82,floor)
  }
  for(const side of [-1,1]){
    c.save();c.translate(128,0);c.scale(side,1)
    path([56,61,128,0,128,256,56,168],shade)
    for(let i=0;i<3;i++){
      const x=58+i*i*8+i*4,y=64-(x-58)*.82,w=11+i*11,h=104+(x-58)*1.76
      rect(x,y,w,h,ink);rect(x+1,y+2,w-2,h-4,accent)
      if(books||wine||bread||room==='salon-taller'){
        for(let j=0;j<5;j++){
          const top=y+5+j*h*.191
          rect(x+1,top,w-2,h*.182,shade)
          rect(x,top+h*.166,w,2.6,floor)
          if(wine){
            for(let u=3;u<w;u+=5)bottle(x+u,top+h*.166,h*.112)
          }else if(bread){
            for(let k=0;k<5;k++)oval(x+w*.5+(rng()-.5)*w*.64,top+h*(.116+rng()*.036),w*.129,3,k%2?'#d58a45':'#e6b773')
          }else{
            for(let k=1;k<w-2;k+=books?3:7){
              const tall=h*(.075+rng()*.084)
              rect(x+k,top+h*.167-tall,books?2.56:6,tall,pick())
              rect(x+k,top+h*.113,books?2:4,1,metal)
            }
          }
        }
      }else if(hair||clothing){
        rect(x+2,y+9,w-4,h*.615,'#77918d');rect(x+2,y+h*.644,w-4,4,metal)
        if(clothing){
          for(let k=1;k<w-1;k+=5){
            const len=45+rng()*42
            rect(x+k,y+15,1,6,metal);rect(x+k-1,y+21,5,len,pick())
          }
          rect(x,y+13,w,3,ink)
        }else{
          rect(x,y+h*.679,w,3,ink)
          oval(x+w*.5,y+h*.929,w*.61,4,ink)
          rect(x+w*.46,y+h*.747,3,h*.178,metal);rect(x-2,y+h*.633,w+2,h*.171,ink)
          rect(x-2,y+h*.633,w+2,4,metal)
        }
      }else{
        rect(x+1,y+8,w-2,h*.62,'#2e3937')
        rect(x+3,y+11,w*.34,h*.58,'#7e8d7b')
        if(i===1)board(x+1,y+18,w-2,34)
      }
    }
    if(cafe||grill||pizza&&side===1||quick&&side===-1){
      for(let j=0;j<2;j++){
        const x=49+j*32,y=158+j*27
        rect(x+3,y,4,29,ink);rect(x-9,y+24,28,4,metal)
        oval(x+6,y,29,6,'#dac7a4');rect(x+3,y-9,7,10,accent)
        bottle(x-4,y-1,10)
        rect(x+21,y-11,4,44,ink);rect(x+8,y+6,17,5,ink)
      }
    }
    if(!(clothing||hair||books)){
      for(let j=0;j<3;j++){
        const x=9+j*17,y=53-j*j*8
        if(cafe||grill||wine||quick){
          rect(x,y,1,25,ink);oval(x,y+25,5+j*2,6+j,light);rect(x-6-j*2,y+21,12+j*4,5,accent)
        }else rect(x-4,y,12+j*4,3+j,light)
      }
    }else rect(14,24,6,29,light)
    c.restore()
  }
  if(quick){
    // A freestanding order screen just inside the glass.
    rect(199,116,9,105,metal);rect(184,219,38,4,ink)
    rect(181,80,44,82,'#eee9d6');rect(184,83,38,66,ink)
    rect(186,86,34,60,'#e0cc99');rect(186,86,34,9,accent)
    for(let k=0;k<6;k++){
      const x=195+k%2*16,y=103+Math.floor(k/2)*14
      oval(x,y,6,4,k%2?'#d59138':'#a65b28')
      rect(x-5,y+5,10,1,ink)
    }
    rect(189,139,28,5,'#587238');rect(196,154,14,2,ink)
  }else if(bread||ice||pizza){
    path([0,129,79,140,79,184,0,228],ice?'#bbcaca':'#663327')
    path([0,107,79,128,79,164,0,175],'#756456')
    for(let j=0;j<2;j++)for(let i=0;i<9;i++){
      const x=i*9+3,y=128+i*1.14+j*(29-i*2)
      oval(x,y,7,5.5-i*.26,ice?pick():j?'#d59948':'#efd6a0')
      rect(x-3,y+3,6,4,light)
    }
    path([0,106,79,127,79,131,0,110],metal)
    path([0,175,79,163,79,167,0,181],metal)
    rect(76,127,3,57,metal)
  }
  // Tempered glass, with the highlights clipped to each pane.
  rect(0,0,256,256,'#1925322e')
  path([0,37,94,0,127,0,0,95],'#d5eaff10')
  path([208,0,250,0,77,256,53,256],'#f6fdff0c')
  rect(12,0,2,256,'#eff6ff3b');rect(232,0,4,256,'#eff6ff24')
}
