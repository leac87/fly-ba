// Twelve adjoining views into a pizzería. No baked words in the windows,
// so opposite sides of a dining room can share their perspective.
export const pizzaTiles=['pizza-molde','pizza-horno','pizza-barra','pizza-salon',
  'pizza-pala','pizza-caja','pizza-futbol','pizza-copas','pizza-grifo','pizza-despacho','pizza-verde','pizza-puerta'] as const
export type PizzaTile=typeof pizzaTiles[number]
export function pizzaRoom(c:CanvasRenderingContext2D,kind:PizzaTile){
  const sand='#dbb47d',lit='#ffe0a0',walnut='#5f3020',dark='#24191a',tile='#e7cfaf',metal='#a9a49a'
  const oven=kind==='pizza-horno'||kind==='pizza-pala',brick=kind==='pizza-pala'
  const salon=kind==='pizza-salon'||kind==='pizza-futbol'||kind==='pizza-copas'
  const deck=kind==='pizza-molde'||kind==='pizza-caja'
  function rect(x:number,y:number,w:number,h:number,t:string){
    c.fillStyle=t;c.fillRect(x,y,w,h)
  }
  function oval(x:number,y:number,w:number,h:number,t:string){
    c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  function poly(p:number[],t:string){
    c.fillStyle=t;c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fill()
  }
  function line(x:number,y:number,u:number,v:number,t:string,r=1){
    c.strokeStyle=t;c.lineWidth=r;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  function pie(x:number,y:number,r:number,j:number){
    oval(x+1,y+3,r+3,r*.287,'#30201b')
    oval(x,y,r+2,r*.28,metal)
    oval(x,y-2,r,r*.27,'#a4481c')
    oval(x,y-4,r,r*.255,'#ed9c40')
    oval(x,y-5,r*.91,r*.212,j%2?'#fcd775':'#f7e4a6')
    for(let i=0;i<32;i++){
      const a=i*2.4,s=Math.sqrt(i/33)*r
      oval(x+s*.82*Math.cos(a),y-5+s*.183*Math.sin(a),r*(i%4?.044:.078),r*.029,
        i%7===0?'#46452a':i%4===0?'#b54125':i%3?'#e5a632':'#fcf0ae')
    }
    for(let i=0;i<3;i++)line(x-r*.82*Math.cos(i),y-5-r*.19*Math.sin(i),x+r*.82*Math.cos(i),y-5+r*.19*Math.sin(i),'#91532868')
  }
  function bottle(x:number,y:number,h:number,t:string){
    rect(x-2,y-h,4,h,t);rect(x-4,y-h*.71,8,h*.71,t)
    rect(x-4,y-h*.47,8,h*.29,sand);rect(x-2,y-h*.9,1,h*.87,'#fff5d363')
  }
  function lamp(x:number,h:number,r:number){
    rect(x-1,0,2,h,dark)
    const g=c.createRadialGradient(x,h+3,0,x,h+3,r*2.6)
    g.addColorStop(0,'#ffd474ba');g.addColorStop(1,'#f0a03600')
    c.fillStyle=g;c.fillRect(x-r*2.6,h-r*2.6,r*5.2,r*5.2)
    oval(x,h+4,r*.36,5,'#fff7c5')
    poly([x-5,h-12,x+5,h-12,x+r,h,x-r,h],kind==='pizza-copas'?'#4a5d41':'#9a3820')
    oval(x,h,r,2,lit)
  }
  const porte=kind==='pizza-puerta',bar=kind==='pizza-grifo',verde=kind==='pizza-verde',bright=kind==='pizza-despacho'
  if(porte||bar||verde||bright){
    // Street light gives the stainless counter a very different value
    // from the deeper, lamp-lit dining rooms on either side.
    const steel=bright?'#b9c5bf':verde?'#7a9a78':bar?'#46606a':'#67524a'
    const deep=bright?'#38444a':verde?'#183e35':bar?'#172b39':'#291d20'
    const trim=bright?'#bb3826':verde?'#6f9354':bar?'#9d7135':'#924032'
    rect(0,0,256,256,deep)
    poly([0,0,256,0,174,65,85,65],steel)
    poly([0,0,87,63,87,161,0,202],trim)
    poly([256,0,169,63,169,161,256,202],steel)
    for(let i=0;i<4;i++){
      const y=9+i*15
      rect(94+i*3,y,68-i*6,4-i*.6,bright?'#fffbdb':'#f4d9a3')
    }
    for(let r=0;r<9;r++){
      const y=143+r*r*1.54,d=1.54*(r*2+1)
      for(let j=-10;j<10;j++){
        const a=10+(y-143)*.37,b=a+d*.37
        poly([128+j*a,y,128+(j+1)*a,y,128+(j+1)*b,y+d,128+j*b,y+d],(r+j)%2?steel:deep)
      }
    }
    rect(75,64,103,82,deep)
    for(let i=0;i<4;i++){
      const x=75+i*27
      rect(x,73,22,37,steel);rect(x+2,76,18,24,deep)
      rect(x+4,80,14,2,lit);rect(x+4,95,14,3,trim)
    }
    rect(74,106,105,9,tile);rect(81,115,95,27,trim)
    if(bright||bar){
      rect(13,46,230,75,deep)
      if(bar){
        for(let row=0;row<2;row++){
          rect(14,80+row*30,228,4,sand)
          for(let i=0;i<16;i++)bottle(23+i*14,80+row*30,20+i%4*2,['#76722b','#823623','#213727'][i%3])
        }
        for(let i=0;i<3;i++){
          const x=48+i*22
          rect(x,113,7,40,sand);rect(x-3,106,13,17,metal)
          oval(x+3,107,8,8,'#af661f');oval(x+3,107,4,4,lit)
        }
      }else{
        for(let row=0;row<5;row++)for(let i=0;i<15;i++)rect(14+i*15,49+row*13,14,12,steel)
        for(let i=0;i<4;i++){
          rect(15+i*55,33,53,46,deep);rect(19+i*55,38,45,4,lit)
          for(let j=0;j<5;j++)rect(20+i*55,47+j*6,41-(j%3)*5,1.7,'#adbbb7')
        }
        rect(134,86,84,59,metal);rect(139,92,70,23,deep);rect(139,106,70,5,'#ffc770')
        for(let i=0;i<7;i++)rect(23+i%2*3,125-i*6,75,5,sand)
      }
      rect(0,152,256,104,trim)
      for(let j=0;j<12;j++)rect(2+j*22,158,18,97,bar?'#76442b':'#912c24')
      rect(0,148,256,11,metal);rect(0,149,256,3,'#f9f6de')
      pie(177,141,44,1)
      lamp(34,41,21);lamp(222,41,21)
    }else{
      for(let j=0;j<3;j++){
        const x=24+j*31
        rect(x-14,33+j*16,26,64-j*8,deep)
        rect(x-12,36+j*16,22,59-j*8,steel)
        rect(x-10,44+j*16,18,42-j*8,deep)
        for(let k=0;k<6;k++)rect(x-7,46+j*16+k*4,12-(k%3)*2,1.4,lit)
      }
      poly([0,124,94,114,94,159,0,223],deep)
      poly([0,117,94,111,94,121,0,138],tile)
      for(let i=0;i<4;i++){
        const x=21+i*21
        rect(x,142-i*3,3,61-i*11,'#241f20');oval(x,142-i*3,14-i*2,6-i*.8,'#a53526')
      }
      if(verde){
        rect(180,115,76,8,sand)
        for(let j=0;j<19;j++){
          const x=183+j*19%71
          line(x,22,x,59+17*(j%5),'#22462c',2)
          for(let k=0;k<5;k++)oval(x-4+8*(k%2),48+14*(j%5)+k*7,6,7,['#264531','#70834c','#52773d'][k%3])
        }
      }else{
        rect(191,66,65,93,deep)
        for(let j=0;j<4;j++)for(let i=0;i<4;i++)bottle(202+i*14,90+j*21,17,i%2?'#994221':'#493f22')
      }
      lamp(57,46,15);lamp(171,60,10)
    }
    poly([0,23,179,0,85,256,0,256],'#caeafe10')
    poly([168,0,224,0,120,256,97,256],'#edfaff12')
    return
  }
  rect(0,0,256,256,'#301f1b')
  poly([0,7,256,7,197,53,63,53],'#51382b')
  for(let i=0;i<5;i++)rect(0,8+i*9,256,3+i*.35,'#392217')
  poly([0,10,68,51,68,172,0,226],brick?'#935133':'#926142')
  poly([256,10,188,51,188,172,256,226],'#674632')
  rect(64,51,128,117,'#876047')
  rect(0,129,256,127,'#41251e')
  for(let i=0;i<33;i++)rect(8*i,129,2,87,'#af73495f')
  if(!salon){
    rect(32,52,192,76,'#987459')
    for(let i=0;i<6;i++)for(let j=0;j<13;j++)rect(33+j*15,54+12*i,14,11,(i+j)%6?'#bc9571':'#a4815f')
    if(oven){
      if(brick){
        rect(29,38,198,92,'#7c3e28')
        for(let j=0;j<7;j++)for(let i=0;i<9;i++)rect(30+i*22+(j%2)*7,40+j*13,20,11,(i+j)%3?'#a65732':'#c17343')
        oval(131,111,74,48,'#542519')
        oval(131,113,68,44,'#281e1a')
        rect(48,113,171,23,dark)
        for(let i=0;i<15;i++){
          const x=80+i*6,h=10+(i*13)%27
          poly([x,113,x+9,113,x+4,102-h,x-1,107],i%2?'#de5424':'#f39322')
          oval(x,111,5,5,'#ffdc68')
        }
      }else{
        rect(42,33,174,102,'#857d71')
        for(let i=0;i<3;i++){
          const y=39+i*31
          rect(46,y,166,28,'#49423c');rect(51,y+5,119,18,'#42251b')
          rect(53,y+16,115,5,'#cd6c27');rect(54,y+4,117,3,metal)
          rect(72,y+2,87,4,dark);oval(184,y+14,6,6,dark);oval(200,y+13,3,3,i?'#ffb325':'#802416')
        }
      }
      rect(22,122,211,10,'#d4cabb')
      rect(45,131,167,36,'#605044')
      rect(48,133,160,3,metal)
      pie(106,122,34,1)
      line(124,124,214,188,'#5e351d',8);line(124,123,214,186,'#d5944e',4)
    }else{
      for(let i=0;i<3;i++){
        const y=70+i*24
        rect(37,y,182,6,'#69462e');rect(38,y,181,2,sand)
        for(let j=0;j<14;j++)bottle(43+j*13,y,16+((i+3)*j)%7,['#59301f','#5a5220','#232e27','#852a1d'][(i+j)%4])
      }
      if(kind==='pizza-caja'){
        for(let j=0;j<9;j++){
          rect(17+j%3,123-j*6,71,5,j%2?'#b9814e':'#d2a978')
          rect(36,124-j*6,29,2,'#9b3621')
        }
        rect(153,88,59,42,'#342d27');rect(157,91,50,30,'#456567');rect(178,129,8,10,metal)
      }
    }
    if(deck){
      rect(0,128,256,57,'#47221c');rect(0,170,256,5,metal)
      for(let j=0;j<2;j++)for(let i=0;i<3;i++)pie(42+i*85,143+28*j,35,j*3+i)
      rect(0,152,256,3,metal);rect(0,121,256,4,'#c2b9ae')
      for(let i=0;i<3;i++)rect(2+i*124,121,4,63,metal)
      poly([47,123,78,123,30,181,0,181],'#e0fff927')
    }else if(!oven){
      pie(69,167,50,0);pie(180,168,46,1)
      for(let i=0;i<4;i++)rect(67,132-i*4,47-i*3,3,tile)
    }
    rect(0,182,256,74,walnut)
    for(let i=0;i<26;i++)rect(i*10,191,7,65,i%3?'#844129':'#66341f')
    rect(0,178,256,11,tile);rect(0,186,256,3,sand)
    rect(0,204,256,4,'#b8874a')
    lamp(23,53,15);lamp(232,53,15)
  }else{
    // Floor tiles narrow towards the back wall. Offset tables and pennants
    // separate a fútbol dining room from a quieter wood-panelled sala.
    for(let r=0;r<7;r++){
      const y=155+r*r*2.8,d=(2*r+1)*2.8
      for(let j=-8;j<8;j++){
        const a=10+(y-155)*.31,b=a+d*.31
        poly([128+j*a,y,128+(j+1)*a,y,128+(j+1)*b,y+d,128+j*b,y+d],(r+j)%2?'#bc906a':'#634637')
      }
    }
    for(let i=0;i<7;i++){
      const x=3+i*36,y=52-Math.abs(i-3)*7
      if(kind==='pizza-copas'){
        rect(x,y,32,64,'#243940');rect(x+3,y+3,26,47,'#496063')
        rect(x+3,y+16,26,2,walnut);rect(x+15,y+3,2,47,walnut)
        oval(x+15,y+43,12,14,i%2?'#4a6434':'#6e7831')
        continue
      }
      rect(x,y,31,52,dark);rect(x+2,y+3,27,46,sand)
      rect(x+5,y+7,21,30,['#844f3d','#59615b','#64473c'][i%3])
      oval(x+16,y+18,6,7,'#c79767');rect(x+9,y+25,15,10,'#433632')
      if(kind==='pizza-futbol'){
        const color=['#569eca','#b72532','#154378','#f1ecd8'][i%4]
        poly([x,y+8,x+31,y+8,x+16,y+57],color)
        poly([x+5,y+13,x+26,y+13,x+16,y+43],i%2?'#fff5dc':'#edc24a')
        oval(x+16,y+22,5,6,color)
      }
    }
    for(let k=0;k<3;k++)for(let j=0;j<2;j++){
      const r=20+k*12,x=83+(j?1:-1)*k*16+j*90,y=144+k*33
      for(const f of [-1,1]){
        const u=x+f*r*.8
        rect(u-2,y-r*.4,4,r*1.42,walnut);rect(u-r*.24,y+r*.27,r*.5,7,'#59291c')
      }
      rect(x-4,y,8,r,walnut);oval(x,y+4,r,8,'#7b3723')
      oval(x,y,r,8,kind==='pizza-salon'?'#c9573f':'#e9cfa1')
      bottle(x+6,y,r*.59,'#373924')
      if(k===2)pie(x-9,y,23,j)
    }
    lamp(119,69,14);lamp(44,47,25);lamp(218,47,25)
  }
  const shadow=c.createLinearGradient(0,0,0,256)
  shadow.addColorStop(0,'#120f1849');shadow.addColorStop(.44,'#4c2b1000');shadow.addColorStop(1,'#150f1b73')
  c.fillStyle=shadow;c.fillRect(0,0,256,256)
  rect(0,0,256,256,kind==='pizza-copas'?'#12334455':kind==='pizza-futbol'?'#1d203343':'#18304a2b')
  poly([0,57,123,0,189,0,0,113],'#aad2ef19')
  poly([23,256,182,0,229,0,70,256],'#e1f6ff0f')
}
