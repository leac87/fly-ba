// Original street-scale textures. Each plate occupies one cell of the
// shared display sheet. The doors have separate 3D hardware and reveals.
export const homePlates=['zaguan','pasillo','tablero','vidrio','porter','interfono','cortina','postigos','persiana','vitral','cochera','porton','listones','simil','venecitas','laja','tejas','hall-glass'] as const
export type HomePlate=typeof homePlates[number]
export function homeGlass(kind:string){
  return kind==='porter'||kind==='hall-glass'||kind==='cortina'||kind==='vidrio'||kind==='vitral'
}
export function homePlate(c:CanvasRenderingContext2D,kind:HomePlate,rng:()=>number,alt:boolean){
  const box=(x:number,y:number,w:number,h:number,t:string)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
  const oval=(x:number,y:number,w:number,h:number,t:string,rot=0)=>{
    c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,rot,0,Math.PI*2);c.fill()
  }
  const line=(x:number,y:number,u:number,v:number,t:string,w=3)=>{
    c.beginPath();c.strokeStyle=t;c.lineWidth=w;c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  const dark='#17191c',shine='#fff1d380',shade='#17192588',brass='#d2a860'
  const iron=alt?'#293a37':'#292c31',wood=alt?'#573428':'#875039',deep=alt?'#2c1918':'#482c20'
  function bevel(x:number,y:number,w:number,h:number,col:string){
    box(x,y,w,h,dark);box(x+3,y+2,w-6,h-4,col)
    box(x+3,y+2,w-6,2,shine);box(x+4,y+3,3,h-6,'#ffdfae35')
    box(x+9,y+6,w-18,h-12,shade);box(x+13,y+9,w-26,h-17,col)
    box(x+10,y+h-7,w-20,1.6,shine)
  }
  function pane(x:number,y:number,w:number,h:number,light=false){
    const g=c.createLinearGradient(0,y,12,y+h)
    g.addColorStop(0,light?'#91a7ac':'#577885');g.addColorStop(.39,light?'#b3b5aa':'#3a535d')
    g.addColorStop(.55,light?'#817369':'#252729');g.addColorStop(1,light?'#675a54':'#363a39')
    c.fillStyle=g;c.fillRect(x,y,w,h)
    box(x,y,w,6,shade);box(x,y,5,h,shade);box(x+w-3,y+2,2,h-2,shine)
    for(let j=0;j<8;j++)box(x+rng()*(w-13),y+h*.48,12,h*.5,'#1523321a')
  }
  function slats(x:number,y:number,w:number,h:number,t:string,step=9){
    box(x,y,w,h,t)
    for(let j=y+step;j<y+h;j+=step){
      box(x,j-2,w,2,shade);box(x,j,w,1.7,shine)
    }
  }
  function scroll(x:number,y:number,w:number,h:number){
    c.strokeStyle=dark;c.lineWidth=3.6
    for(const side of [-1,1]){
      c.beginPath();c.moveTo(x,y-h);c.bezierCurveTo(x+w*side,y-h*.56,x+w*side,y-.5*h,x,y)
      c.bezierCurveTo(x+w*side,y+h*.51,x+w*side,y+h*.55,x,y+h);c.stroke()
      oval(x,y+side*h*.57,6.5,10,iron);oval(x,y+side*h*.57,3.3,5,'#9f8b61')
    }
  }
  if(kind==='simil'||kind==='venecitas'||kind==='laja'){
    const stone=kind==='laja',mosaic=kind==='venecitas'
    box(0,0,320,320,stone?'#796b5d':mosaic?'#e6daca':'#9b8977')
    const inks=stone?(alt?['#81726a','#b5a093','#7d7675','#cbb59d']:['#a17865','#ac9279','#7b6456','#aa8066']):
      mosaic?(alt?['#59827f','#7c9386','#597a79','#93a49c']:['#733f2d','#975b3f','#964e38','#a26c53']):
      alt?['#d7cbb7','#d2c5b4','#d5cab6']:['#cdb79c','#d4bfa1','#d9c2a8']
    const step=stone?32:mosaic?6.4:40
    for(let y=0;y<319;y+=step)for(let x=mosaic?0:-40*rng();x<320;){
      const w=mosaic?step:stone?27+rng()*73:98+rng()*50
      const col=inks[Math.floor(rng()*inks.length)]
      const gap=mosaic?.58:stone?1.8:1.05
      box(x,y,w-gap,step-gap,col)
      box(x,y,w-gap,gap,shine);box(x,y+step-gap*2,w-gap,gap,'#0f172833')
      if(!mosaic)for(let j=0;j<32;j++)box(x+rng()*w,y+rng()*step,stone?9:2.7,1.2,rng()>.5?'#19171911':'#fffff72a')
      x+=w
    }
  }else if(kind==='tejas'){
    box(0,0,320,320,'#663729')
    for(let row=0;row<4;row++)for(let x=-16;x<320;x+=32){
      const y=row*80-3
      box(x,y,32,79,alt?'#96543d':'#bb6145')
      oval(x+15,y+44,10,46,'#553326')
      box(x+5,y,20,80,alt?'#b47050':'#d57a51')
      box(x+6,y,5,80,'#ffc19578');box(x+18,y,6,80,'#7d382a91')
      box(x,y,32,6,'#47241877')
    }
  }else if(kind==='interfono'){
    box(0,0,320,320,dark)
    box(9,5,302,310,alt?'#bb9c69':'#a5a09a')
    for(let j=0;j<80;j++)box(10,6+rng()*305,300,1,'#ffffff30')
    for(let i=0;i<5;i++)box(63,20+10*i,194,5,iron)
    for(let y=87;y<291;y+=alt?48:24)for(const x of [25,168]){
      box(x,y,86,18,shade);box(x+6,y+3,74,11,'#ede7cf')
      oval(x+109,y+8,18,8,dark);oval(x+109,y+6,13,6,brass)
    }
    for(const x of [27,293])for(const y of [15,304])oval(x,y,6,4,dark)
  }else if(kind==='hall-glass'){
    // Side lights give a view of one shared lobby through fixed glazing.
    pane(0,0,320,320)
    box(0,25,320,224,alt?'#846d5e':'#535456')
    box(0,32,320,4,'#ffe6a8')
    for(let j=0;j<19;j++)box(j*18,33,2,212,shade)
    box(0,245,320,12,iron)
    box(0,258,320,62,alt?'#b29f81':'#827567')
    line(43,320,112,258,shade);line(302,320,250,258,shade)
    if(alt){
      box(90,73,143,95,'#423832');box(96,79,131,83,'#e4cca0')
      oval(173,120,40,31,'#698489');box(109,113,58,24,'#975244')
      box(31,209,261,10,deep);for(const x of [47,267])box(x,215,11,47,deep)
      oval(88,198,18,13,'#ceba8d')
    }else{
      for(let j=0;j<22;j++){
        const a=(rng()-.5)*2
        const tx=150+87*Math.sin(a),ty=173-104*Math.cos(a)+rng()*38
        line(154,209,tx,ty,'#40492d')
        oval(tx,ty,11,27,j%2?'#597844':'#97a16a',a)
      }
      box(110,204,87,56,'#b3a791');box(102,200,103,10,'#cbc2ad')
    }
    box(0,0,320,320,'#95b4c431')
    box(0,293,320,27,iron);box(0,293,320,3,shine)
  }else if(kind==='porter'){
    // Apartment hall, looking past the mail slots to a second glazed door.
    pane(0,0,320,320)
    for(let i=0;i<3;i++){
      box(0,256+i*24,320,21,i===0?'#89796c':'#a69b8a')
      line(0,320,97,253,shade);line(320,320,223,253,shade)
    }
    box(80,37,160,220,'#6e5d4c');pane(91,47,138,204,alt)
    box(154,49,10,206,wood)
    for(let j=0;j<7;j++){box(14,90+j*17,47,15,'#a89470');box(19,95+j*17,36,4,deep)}
    for(let k=0;k<11;k++)oval(273+rng()*33,165+rng()*48,6,24,k%2?'#486041':'#75865b',rng()-.5)
    box(271,204,36,46,'#875f48')
    oval(159,23,35,5,'#fce6bd');box(0,0,320,320,'#86a8b029')
    for(const x of [6,152,306]){box(x,0,9,320,iron);box(x,1,2,320,shine)}
    box(0,298,320,22,alt?'#655841':iron)
    box(0,296,320,3,shine)
  }else if(kind==='cortina'||kind==='postigos'||kind==='persiana'||kind==='vitral'){
    const old=kind==='postigos'||kind==='vitral'
    const frame=old?(alt?'#3b5650':'#68432a'):alt?'#ece5d8':'#88715f'
    box(0,0,320,320,frame)
    for(const x of [13,164]){
      pane(x,12,141,292,alt)
      const end=x<20?-1:1
      // Scalloped curtains behind a thin reflection.
      for(let i=0;i<13;i++){
        const w=7+rng()*6
        const v=x+10+i*10
        const len=233+Math.cos(i*1.75)*12
        box(v,44,w,len,i%2?'#faf1d342':'#bfc4bb54')
        oval(v+w*.5,len+44,w/2,6,'#fff4d05f')
      }
      if(kind==='vitral'){
        for(let y=15;y<303;y+=57){
          for(let j=0;j<4;j++)box(x+1+j*35,y,33,54,['#eac17b98','#6298ae8f','#8aa886ac','#c8766088'][Math.floor(rng()*4)])
          line(x,y,x+140,y,dark)
        }
        for(let i=0;i<4;i++)line(x+35*i,15,x+35*i,302,dark)
        for(const y of [60,160,260])scroll(x+70,y,56,51)
      }else if(old){
        const closed=alt&&x===13
        const u=closed?x:x+(end<0?0:95),w=closed?140:46
        slats(u,17,w,277,frame,7)
        for(const y of [14,138,286])box(u,y,w,9,frame)
        for(const v of [u,u+w-7]){box(v,15,8,279,frame);box(v+2,15,1.8,279,shine)}
        box(x,173,141,6,frame)
      }
    }
    if(!old){
      const h=kind==='cortina'?alt?67:20:alt?243:134
      slats(4,0,312,h,alt?'#c2b199':'#896a50',7.5)
      box(4,h,312,7,frame);box(4,h+7,312,6,shade)
    }
    box(0,304,320,6,shade);box(0,311,320,3,shine)
  }else if(kind==='cochera'||kind==='porton'||kind==='listones'){
    const tint=kind==='cochera'?wood:alt?'#707975':'#36474b'
    box(0,0,320,320,tint)
    if(kind==='listones'){
      slats(0,0,320,315,alt?'#a6a8a0':'#515861',16)
      for(let x=16;x<318;x+=50){pane(x,39,39,15);box(x,56,39,2,shine)}
    }else{
      for(let x=0;x<320;x+=80){
        box(x,0,4,320,shade);box(x+4,0,2,320,shine)
        if(kind==='cochera'){
          bevel(x+9,11,66,51,wood);bevel(x+9,68,66,153,wood);bevel(x+9,226,66,82,wood)
          for(let j=0;j<35;j++)box(x+22+rng()*39,80+rng()*66,.8,62,'#33170931')
        }else{
          pane(x+8,12,66,105)
          for(let i=10;i<75;i+=12)box(x+i,12,3,107,dark)
          scroll(x+41,64,31,47)
          slats(x+9,127,64,183,tint,9)
        }
      }
    }
    box(157,0,4,320,shade);box(0,309,320,11,dark)
    box(165,156,12,19,dark);box(168,161,21,5,'#c7c1b4')
    // Small Argentine crossed-E plate mounted on the folding gate.
    if(!alt){
      box(248,79,34,47,'#eee9d9')
      oval(265,102,15,21,'#a63830');oval(265,102,12,17,'#f2edde')
      box(260,91,3,22,iron)
      for(const y of [91,100,110])box(260,y,11,3,iron)
      line(255,117,275,87,'#ab3729',3.6)
    }
  }else{
    const fancy=kind==='zaguan',panel=kind==='tablero',glass=kind==='vidrio'
    const tint=fancy||panel?wood:glass?(alt?'#425e65':'#98948a'):iron
    box(0,0,320,320,tint)
    if(panel){
      for(let x=0;x<318;x+=18){
        box(x,0,3,320,shade);box(x+3,0,2,320,shine)
        for(let j=0;j<8;j++)box(x+4+rng()*14,rng()*315,1,75,'#240c1a39')
      }
      if(!alt)for(const x of [19,160]){bevel(x,12,141,169,tint);bevel(x,189,141,111,tint)}
      else for(let y=25;y<170;y+=39){box(31,y,138,30,deep);pane(37,y+2,124,25,true)}
      oval(160,107,7,4,dark);oval(160,106,4,2,brass)
      box(63,201,107,12,deep);box(64,199,106,6,brass)
    }else{
      const top=fancy?63:42
      pane(12,6,296,top-12,true)
      for(let x=18;x<314;x+=36){
        if(fancy)line(x,7,160,top-6,dark,3.7)
        else box(x,6,6,top-12,iron)
      }
      for(const x of [13,164]){
        const h=fancy?126:glass?196:162
        pane(x,top,140,h,alt)
        if(!glass){
          for(const u of [x+10,x+70,x+130])box(u,top,4,h,dark)
          scroll(x+70,top+h/2,68,h*.47)
          for(const y of [top+6,top+h-7])box(x,y,140,3,dark)
        }else for(let j=0;j<7;j++)box(x,top+j*28,140,4,tint)
        bevel(x,top+h+7,140,300-top-h,tint)
      }
      box(157,top,6,320-top,shade);box(0,top-5,320,2,shine)
      box(32,top+(fancy?132:glass?202:168),97,7,brass)
    }
    box(0,309,320,11,alt?dark:deep);box(0,307,320,2,brass)
  }
}

