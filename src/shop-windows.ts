// Interior vignettes behind the street glazing. Two variants per trade share
// a texture with all the city's door panels, so there are no per-shop textures.
export const windowTypes=[
  'salon','workshop','deli','fitness','optics','hardware','laundry','showroom',
  'property','flowers','bikes','furniture','toys','shoes','kiosk','wine','hotel',
  'pets','pasta','paint'
] as const
export type WindowStyle=typeof windowTypes[number]
export function specialWindow(c:CanvasRenderingContext2D,kind:WindowStyle,rand:()=>number,alt:boolean){
  const pick=(arr:string[])=>arr[Math.floor(rand()*arr.length)]
  const coal='#161b22',silver='#abb3b3',steel='#59656c',ivory='#f1e8d1',gold='#c49c52',walnut='#634331',red='#b44134'
  const colors=['#3d7387','#bd613b','#b44033','#e7af4e','#386546','#ede5d4','#933c5a','#6492a6']
  const block=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const disc=(x:number,y:number,rx:number,ry:number,color:string,a=0)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.fill()
  }
  const path=(color:string,w:number,...v:number[])=>{
    c.beginPath();c.moveTo(v[0],v[1])
    for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
    if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke()}
    else{c.fillStyle=color;c.fill()}
  }
  function light(x:number,y:number,width:number){
    c.shadowBlur=9;c.shadowColor='#ffc167'
    block(x-width/2,y,width,4,'#fff7d3');c.shadowBlur=0
  }
  function room(back:string,floor:string){
    const g=c.createLinearGradient(0,0,0,300)
    g.addColorStop(0,coal);g.addColorStop(.24,back);g.addColorStop(.8,back);g.addColorStop(1,coal)
    c.fillStyle=g;c.fillRect(0,0,320,320)
    block(0,237,320,83,floor)
    for(let j=-7;j<=7;j++)path('#00000026',1.37,160+j*41,237,160+j*75,320)
    for(const y of [240,251,268,293])block(0,y,320,1,'#110d153d')
    for(const x of [0,305])block(x,0,15,237,'#100c1e40')
  }
  function bottle(x:number,y:number,h:number,w:number,fill:string,label:string){
    block(x-w*.5,y-h*.72,w,h*.72,fill)
    disc(x,y-h*.71,w*.5,h*.132,fill)
    block(x-w*.163,y-h,w*.326,h*.36,fill)
    block(x-w*.172,y-h,w*.344,h*.072,label)
    block(x-w*.475,y-h*.6,w*.95,h*.358,label)
    block(x-w*.32,y-h*.71,1.3,h*.61,'#ffffff44')
  }
  function tire(x:number,y:number,r:number){
    disc(x,y,r,r,'#15181b');disc(x,y,r*.81,r*.81,'#343137')
    disc(x,y,r*.61,r*.61,silver);disc(x,y,r*.48,r*.48,'#2b343c')
    for(let j=0;j<6;j++)path(silver,2.75,x,y,x+Math.sin(j*1.0472)*r*.53,y+Math.cos(j*1.0472)*r*.53)
    disc(x,y,r*.212,r*.212,steel)
  }
  function motorcar(x:number,y:number,s:number,paint:string){
    c.save();c.translate(x,y);c.scale(s,s)
    disc(0,4,142,12,'#100d1288')
    path(paint,0,-139,-14,-134,-52,-112,-60,-81,-94,-5,-100,32,-94,75,-62,130,-51,143,-36,144,-15)
    path('#19232f',0,-99,-61,-75,-89,-9,-95,31,-89,66,-61)
    path('#66808c',0,-85,-65,-72,-85,-27,-90,-53,-65)
    path('#81929a',0,-12,-93,30,-86,58,-65,17,-65)
    block(-22,-94,8,36,coal);block(-118,-53,233,4,'#ffffff45')
    block(-133,-50,19,12,'#ff5546');block(116,-46,21,10,ivory)
    for(const u of [-68,13])block(u,-46,14,3.5,silver)
    block(-138,-23,278,7,'#22222a')
    for(const u of [-87,90])tire(u,-22,26)
    c.restore()
  }
  function cabinets(){
    for(let j=0;j<3;j++){
      const x=17+j*98
      block(x,48,88,187,coal);block(x+5,53,78,178,'#edf4eb')
      for(let k=0;k<4;k++){
        const y=k*41+92
        for(let i=0;i<7;i++)bottle(x+10+i*11,y,rand()*15+19,9,pick(colors),ivory)
        block(x+5,y,78,4,steel)
      }
      path('#c0def332',0,x+9,55,x+82,55,x+28,229,x+8,229)
    }
  }
  if(kind==='salon'){
    room(alt?'#cfb8a0':'#8d7e73','#a49985')
    for(const x of [78,238]){
      block(x-56,43,112,133,alt?walnut:coal)
      block(x-49,50,98,117,'#70868c')
      path('#a4b2b2',0,x-47,53,x+38,53,x-41,160,x-47,160)
      for(const side of [-1,1])for(let j=0;j<6;j++)disc(x+side*51,61+18*j,3,3,'#ffe5af')
      block(x-68,163,136,22,walnut);block(x-67,163,134,4,ivory)
      for(let j=0;j<4;j++)bottle(x-54+j*13,163,17+rand()*15,9,pick([coal,ivory,red]),gold)
      disc(x,257,41,8,'#332e2c');disc(x,254,35,7,silver)
      block(x-7,204,14,52,silver)
      const seat=alt?'#8b4a3d':coal
      block(x-38,151,76,61,seat);disc(x,153,38,8,seat)
      block(x-39,201,78,4,'#a9785d');block(x-19,144,38,7,seat)
      for(const d of [-1,1]){block(x+d*41-4,176,9,45,silver);block(x+d*42-8,172,16,8,seat)}
      light(x,29,88)
    }
  }else if(kind==='workshop'||kind==='showroom'){
    const repair=kind==='workshop'
    room(repair?'#495154':'#b9b5ae',repair?'#635e58':'#a59f93')
    block(0,127,320,9,repair?'#a1362e':'#c1d2d8')
    for(let j=0;j<4;j++){
      block(j*90+23,0,4,237,'#20202a42')
      light(36+84*j,repair?44:33,69)
    }
    if(repair){
      for(const x of [46,267]){
        block(x,62,19,187,'#194573');block(x+3,63,3,187,'#4081a8')
        block(x-6,238,31,12,steel)
      }
      for(let j=0;j<6;j++)block(86+j*26,102,15,31,pick(colors))
      block(82,132,149,4,silver)
      for(let j=0;j<7;j++){
        block(256,253-j*17,55,16,'#141418')
        block(260,254-j*17,47,2,'#3c3b40')
      }
      tire(266,243,26)
      motorcar(139,alt?177:255,.719,alt?'#a8a59d':'#22415d')
      if(alt){block(53,177,195,8,'#e59031');block(57,217,42,42,red)}
      for(let i=0;i<(alt?5:2);i++)block(0,i*9,320,8.8,i%2?'#484d50':'#636765')
    }else{
      motorcar(148,245,.931,alt?'#b9281f':'#d9d9d2')
      for(const x of [42,268]){block(x,202,5,64,steel);block(x-11,197,28,21,ivory)}
    }
  }else if(kind==='fitness'){
    room('#5b5d5b','#3b3b3c')
    for(const x of [52,259]){
      block(x-13,32,26,202,coal)
      for(let j=0;j<14;j++)block(x-7,j*12+48,3,5,silver)
    }
    const accent=alt?'#bf3232':'#d8a932'
    block(28,41,251,14,accent);block(15,111,291,6,silver)
    for(const x of [20,35,283,298]){block(x-6,79,12,70,coal);block(x-6,82,2.5,62,accent)}
    for(const y of [173,221]){
      block(7,y,305,7,steel)
      for(let j=0;j<6;j++){
        const x=14+j*51
        block(x,y-14,40,5,silver)
        for(const u of [x,x+28]){
          block(u,y-25,13,26,coal);block(u+3,y-23,2,21,accent)
        }
      }
    }
    block(88,240,149,13,accent)
    for(const x of [99,214])block(x,253,8,38,coal)
    light(157,22,176)
  }else if(kind==='optics'||kind==='shoes'){
    const glasses=kind==='optics'
    room(alt?'#b8ada6':'#aba794','#807b77')
    for(let j=0;j<5;j++){
      const y=j*45+78
      for(let k=0;k<4;k++){
        const x=47+k*75
        if(glasses){
          const rim=pick([walnut,coal,red,steel]),lens=rand()>.5?'#dad8cc':'#414247'
          for(const u of [x-15,x+15]){
            disc(u,y-15,14,10,rim);disc(u,y-15,11.5,7.5,lens);path('#ffffff87',1.3,u-7,y-12,u-2,y-19)
          }
          block(x-4,y-17,8,2.5,rim);block(x-2,y-12,4,12,steel)
        }else{
          const tint=pick(colors)
          path(tint,0,x-26,y-5,x-24,y-25,x-10,y-21,x-3,y-26,x+9,y-15,x+27,y-10,x+28,y-2,x-26,y-2)
          block(x-27,y-5,56,5,ivory)
          for(let n=0;n<4;n++)path(ivory,2,x+n*4-7,y-12,x+n*4-3,y-18)
        }
      }
      block(0,y,320,4,alt?walnut:steel);light(153,y+5,293)
    }
  }else if(kind==='laundry'){
    room('#b1d1d6','#a3aaaf')
    for(const x of [10,112,214])for(const y of [50,151]){
      block(x,y,96,97,'#dad9cf');block(x+3,y+5,90,13,alt?'#146fa5':'#3f9397')
      block(x+8,y+8,25,6,coal);disc(x+83,y+12,4,4,ivory)
      disc(x+48,y+57,35,35,silver);disc(x+48,y+57,31,31,coal)
      disc(x+48,y+57,26,26,'#506070')
      for(let j=0;j<4;j++)disc(x+40+rand()*13,y+67,12,8,pick([ivory,steel,'#908f99']),rand())
      disc(x+44,y+45,15,4,'#ffffff77',-.55)
    }
    light(160,27,263)
  }else if(kind==='property'){
    room(alt?walnut:steel,coal)
    for(let k=0;k<4;k++){
      const x=17+k*74
      for(const u of [x+4,x+60])block(u,0,1.5,270,silver)
      for(let j=0;j<4;j++){
        const y=36+j*59
        block(x,y,65,52,ivory);block(x+3,y+2,59,5,alt?red:'#215481')
        block(x+4,y+9,57,27,'#86b1c5')
        for(let a=0;a<3;a++){
          const v=x+5+a*18,h=12+rand()*14
          block(v,y+36-h,18,h,pick(['#807575','#aba293','#d2ba95']))
          for(let t=0;t<h-5;t+=5)block(v+2,y+31-t,12,3,'#394754')
        }
        block(x+4,y+39,36,3,steel);block(x+5,y+44,21,1.5,steel)
        block(x+44,y+42,15,4,coal)
      }
    }
  }else if(kind==='deli'||kind==='pasta'){
    const meat=kind==='deli'
    room(meat?'#c4b8aa':'#bb9565',coal)
    for(let x=0;x<320;x+=32)block(x,40,1,144,'#483b375c')
    for(let y=40;y<180;y+=16)block(0,y,320,1,'#483b375c')
    block(0,53,320,6,steel)
    for(let j=0;j<12;j++){
      const x=19+j*26
      if(meat){
        path(steel,2,x,51,x,71,x+4,74,x+6,69)
        disc(x,90+rand()*13,9,22,pick(['#8c3825','#a15341','#993127']),rand()*.29)
        for(let off=0;off<3;off++)block(x-6,86+off*9,14,1.7,'#dcaa96')
      }else{
        block(x-6,81,15,41,pick([red,ivory,'#62834b']))
        block(x-6,86,15,30,'#d7b16a')
        block(x-3,107,9,6,ivory)
      }
    }
    block(0,136,320,11,walnut);light(165,29,268)
    block(0,147,320,135,steel)
    for(let j=0;j<6;j++)for(const y of [156,198]){
      const x=j*53+3
      block(x,y,49,39,'#e6e0d1');block(x+2,y+2,45,35,'#826a5b')
      if(meat)for(let k=0;k<6;k++){
        disc(x+10+rand()*28,y+10+rand()*19,11,7,pick(['#b5403d','#b56c61','#993b3a','#d49068']),rand())
      }else for(let k=0;k<16;k++){
        const u=x+8+10.4*(k%4),v=y+7+7.6*Math.floor(k/4)
        block(u-4,v-3,9,7,ivory);disc(u,v,3.5,2.9,alt?'#819351':'#e4bc69')
      }
      block(x+28,y+3,16,9,coal);block(x+30,y+6,11,1.5,ivory)
    }
    block(0,149,320,94,'#b2e8e523');light(156,148,310)
    block(0,246,320,74,meat?(alt?'#872b27':ivory):walnut)
    for(let x=0;x<320;x+=9)block(x,249,2,71,'#2b1d2029')
  }else if(kind==='flowers'){
    room('#3c513e','#574432')
    for(let j=0;j<3;j++){
      const y=114+j*76
      block(0,y,320,10,walnut)
      for(let x=23+j%2*12;x<320;x+=46){
        block(x-15,y-39,30,39,pick(['#b06943','#a14e38',ivory,steel]))
        for(let k=0;k<23;k++){
          const u=x-31+rand()*62,v=y-43-rand()*39
          path('#425734',2,x,y-36,u,v)
          disc(u,v,4,12,pick(['#42632e','#649241','#7c903d','#1a4732']),rand()*4)
          if(rand()>.57)disc(u,v,6,5,pick(['#db7265','#dbb437','#ffeec7','#cd3e42','#f79a9b']))
        }
      }
    }
  }else if(kind==='bikes'){
    room(alt?'#77746e':'#b7a796',steel)
    for(const y of [99,218]){
      const frame=pick(['#ed7834','#afd542','#cd3526','#2d6891'])
      for(const x of [80,236]){
        disc(x,y,53,53,coal);disc(x,y,48,48,'#827f76')
        for(let k=0;k<16;k++)path(silver,1,x,y,x+48*Math.sin(k*.393),y+48*Math.cos(k*.393))
        disc(x,y,4,4,coal)
      }
      path(frame,6,80,y,151,y,207,y-61,131,y-54,80,y)
      path(frame,6,151,y,126,y-69);path(frame,6,236,y,201,y-76)
      path(coal,5,200,y-75,217,y-83,234,y-81)
      block(104,y-77,42,8,coal);disc(151,y,14,14,silver);disc(151,y,10,10,coal)
      path(silver,3,130,y-12,166,y+10)
    }
  }else if(kind==='hotel'||kind==='furniture'){
    const suite=kind==='hotel'
    room(alt?'#856450':'#8d8074','#61554a')
    block(49,44,222,117,gold);block(55,50,210,105,'#302e2a')
    block(64,55,192,91,'#8fabae')
    for(let i=0;i<10;i++){
      const h=25+rand()*47
      block(65+i*19,146-h,18,h,pick([walnut,'#d3b798','#cc9061']))
    }
    for(let x=16;x<312;x+=58){
      block(x,0,2,73,coal);disc(x,71,12,12,'#f9cb7e')
      light(x,80,15)
    }
    if(suite){
      block(13,171,294,81,walnut)
      for(let x=16;x<307;x+=9)block(x,176,4,76,'#312222')
      block(12,166,296,10,'#ebdbb4');block(19,238,283,3,gold)
      block(67,140,49,28,coal);block(205,140,49,28,coal)
      for(let j=0;j<8;j++)block(j*24+61,249,23,50,'#792d28')
    }else{
      const cloth=alt?'#5a7775':'#c58d48'
      for(const x of [43,167]){
        block(x,149,114,88,cloth);block(x+2,155,106,52,'#faf2d326')
        block(x+3,212,108,22,'#29201e33')
        block(x+5,235,8,14,walnut);block(x+101,235,8,14,walnut)
        disc(x+25,187,23,24,'#d5bea1',.25)
      }
      for(const x of [32,278])block(x-9,189,27,49,cloth)
      disc(160,244,91,16,walnut);block(151,249,18,32,walnut)
    }
  }else if(kind==='kiosk'){
    room('#675e54',coal);cabinets()
    block(0,0,320,43,alt?red:'#165494')
    for(let j=0;j<6;j++){
      block(j*53,3,51,36,pick(colors))
      disc(26+j*53,19,18,10,'#faf0dc74',-.24)
    }
    block(0,182,320,121,coal)
    for(let j=0;j<4;j++){
      const y=j*27+184
      for(let x=2;x<312;x+=23){
        block(x,y,21,24,pick(colors))
        path(ivory,4,x+3,y+16,x+19,y+9)
        block(x,y+2,21,2,'#ffffff56')
        block(x+6,y+19,11,2,walnut)
      }
      block(0,y+24,320,4,silver)
    }
    light(158,43,310)
  }else if(kind==='hardware'){
    room(alt?'#715440':'#8b7360',steel)
    for(let x=6;x<318;x+=9)for(let y=26;y<140;y+=10)disc(x,y,1.25,1.25,'#413838')
    for(let x=21;x<305;x+=30){
      const accent=pick([gold,red,'#2e5a84',coal])
      block(x-3,53,6,83,silver);block(x-7,96,14,44,accent)
      if(rand()>.6){block(x-11,41,22,16,silver);block(x-6,38,12,10,steel)}
      else{disc(x,56,8,8,silver);disc(x,56,4,4,coal)}
    }
    for(let j=0;j<6;j++)for(let k=0;k<9;k++){
      const x=k*34+8,y=150+j*19
      block(x,y,33,18,alt?'#245585':'#923e34');block(x+7,y+4,19,8,ivory)
      block(x+7,y+14,19,3,coal)
    }
    block(0,259,320,15,alt?gold:walnut);light(156,23,288)
  }else{
    room(alt?'#705248':'#493d32',steel)
    const n=kind==='wine'?14:kind==='pets'?6:7,step=304/n
    for(let j=0;j<4;j++){
      const y=85+j*60
      for(let k=0;k<n;k++){
        const x=k*step+8,d=x+step*.5,tint=pick(colors)
        if(kind==='wine'){
          bottle(d,y,44+9*rand(),14,pick(['#153121','#321b1b','#203c1b']),pick([ivory,gold,red]))
        }else if(kind==='paint'){
          block(x+2,y-42,step-3,42,ivory);block(x+2,y-35,step-3,25,tint)
          block(x+1,y-44,step,4,silver);block(x+8,y-26,step-14,5,ivory)
        }else if(kind==='pets'){
          path(tint,0,x+4,y-50,x+step-4,y-50,x+step-2,y-6,x+step-9,y,x+7,y,x+1,y-9)
          disc(d,y-20,8,7,ivory)
          for(let t=-1;t<=1;t++)disc(d+t*8,y-33+Math.abs(t)*4,3,4,ivory)
          block(x+5,y-48,step-10,4,ivory)
        }else{
          if(rand()<.47){
            for(const t of [-1,1])disc(d+t*10,y-34,8,8,tint)
            disc(d,y-15,15,15,tint);disc(d,y-27,13,11,tint);disc(d,y-24,6,5,ivory)
            for(const t of [-1,1])disc(d+t*5,y-30,1.75,1.75,coal)
          }else{
            block(x+1,y-43,step-2,43,tint);block(x+3,y-37,step-7,4,ivory)
            disc(d,y-17,14,11,pick(colors));disc(d,y-17,9,7,ivory)
          }
        }
      }
      block(0,y,320,5,kind==='wine'?walnut:silver);light(156,y+5,299)
    }
  }
}
