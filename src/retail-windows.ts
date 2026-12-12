// Each vignette is drawn once and shared by the entire city. The models
// provide glazing bars, projecting canopy, sill, shutter rails and trim.
export const shopScenes=['dress','denim','rail','tailor','bolts','jewels','handbags','notions','frames','sweets','dry-goods','baskets','ticket','antiques','travel','dance','print','lighting','party','music'] as const
export type ShopScene=typeof shopScenes[number]
type Ctx=CanvasRenderingContext2D
const ink='#20242b',brass='#d8ac63',cream='#f4e4c3'
export function shoppingWindow(c:Ctx,kind:ShopScene,rand:()=>number,alt:boolean){
  const box=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const oval=(x:number,y:number,w:number,h:number,col:string,angle=0)=>{
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fill()
  }
  const poly=(fill:string,...p:number[])=>{
    c.fillStyle=fill;c.beginPath()
    for(let k=0;k<p.length;k+=2)c.lineTo(p[k],p[k+1])
    c.closePath();c.fill()
  }
  const edge=(fill:string,w:number,...p:number[])=>{
    c.strokeStyle=fill;c.lineWidth=w;c.beginPath()
    for(let k=0;k<p.length;k+=2)c.lineTo(p[k],p[k+1])
    c.stroke()
  }
  const warm=['#a13f38','#c47756','#ca9a57','#405243','#f2dfbb','#413632','#857567','#ebbc8d']
  const cool=['#18354d','#7095a1','#9db1af','#d2c9bd','#51415c','#782e43','#323237','#c4b1a7']
  const palette=alt?cool:warm
  const pick=(list:string[]=palette)=>list[Math.floor(rand()*list.length)]
  const timber=alt?'#3a302e':'#70412c'
  const wall=c.createLinearGradient(0,0,0,320)
  wall.addColorStop(0,alt?'#383c43':'#594336')
  wall.addColorStop(.48,alt?'#938777':'#cfb78f')
  wall.addColorStop(1,ink)
  c.fillStyle=wall;c.fillRect(0,0,320,320)
  for(const x of [37,154,277]){
    poly('#ffeda529',x-9,20,x+9,20,x+73,278,x-73,278)
    oval(x,22,10,4,'#fff2cf')
  }
  function ledge(y:number,color=timber){
    box(0,y,320,9,color);box(0,y+9,320,12,'#0a111944')
    box(0,y,320,1.7,cream);box(0,y+7,320,2,'#1d1624ac')
  }
  function bags(x:number,y:number,w:number,col:string){
    const h=w*.702
    oval(x,y,w*.55,4,'#22181c77')
    edge(ink,w*.06,x-w*.21,y-h*.93,x-w*.17,y-h*1.36,x+w*.17,y-h*1.36,x+w*.21,y-h*.93)
    poly(col,x-w*.41,y-h,x+w*.41,y-h,x+w*.5,y,x-w*.5,y)
    poly('#09091955',x-w*.41,y-h,x+w*.41,y-h,x+w*.45,y-h*.7,x,y-h*.43,x-w*.45,y-h*.7)
    box(x-3,y-h*.49,6,5,brass)
  }
  function rack(y:number){
    box(0,y,320,4,brass)
    for(let x=0;x<330;x+=9+rand()*6){
      const length=56+rand()*42,cloth=pick()
      edge(ink,1.8,x,y-2,x+3,y+8,x+11,y+13)
      poly(cloth,x-6,y+17,x+3,y+9,x+11,y+16,x+18,y+length,x+4,y+length+2)
      edge('#ffffff4a',2,x+3,y+15,x+11,y+length-2)
    }
  }
  function mannequin(x:number,y:number,size:number,gown:boolean,coat:string,tilt:number){
    c.save();c.translate(x,y);c.scale(size,size)
    oval(0,0,35,5,'#100f184f')
    const flesh=alt?'#d7c7b7':'#f3dfc0'
    c.rotate(tilt)
    for(const side of [-1,1]){
      const dx=side*11,foot=side*17
      poly(gown?flesh:alt?'#2e4356':'#435978',dx-11,-94,dx+11,-94,foot+7,-7,foot-7,-7)
      edge('#00000025',3,dx-8,-84,foot-5,-11)
      poly(ink,foot-7,-9,foot+7,-9,foot+7+8*side,0,foot-8+5*side,0)
    }
    box(-7,-172,14,22,flesh)
    oval(0,-181,12.5,17.1,flesh)
    oval(-4,-178,5,10,'#fff8e350')
    for(const side of [-1,1]){
      edge(gown?flesh:coat,11,side*23,-149,side*31,-111,side*36,-80)
      oval(side*36,-78,4.4,8,flesh,-side*.17)
    }
    poly(coat,-28,-147,-10,-156,0,-150,10,-156,28,-147,17,-115,22,-91,-22,-91,-17,-115)
    if(gown){
      poly(coat,-18,-115,18,-115,43,-37,25,-32,4,-35,-13,-31,-43,-38)
      for(let j=-2;j<=2;j++)edge('#ffffff38',2,j*5,-110,j*15,-41)
      box(-19,-115,38,4,brass)
    }else{
      poly('#f4e4c2aa',-10,-156,0,-150,10,-156,0,-124)
      edge('#1a1a1e88',1.4,0,-124,0,-92)
      for(const y of [-114,-106,-98])oval(3,y,1.35,1.35,brass)
      box(-16,-134,11,2,'#2a161966')
    }
    c.restore()
  }
  if(kind==='dress'||kind==='denim'||kind==='tailor'||kind==='rail'){
    const formal=kind==='tailor'
    rack(53)
    box(0,144,320,103,'#2a2427ac')
    ledge(169)
    if(kind==='rail')rack(181)
    else{
      const fold=kind==='denim'?['#34587c','#7799a3','#253957','#8395a2']:palette
      for(let j=0;j<6;j++){
        const top=3+Math.floor(rand()*6)
        for(let i=0;i<top;i++){
          const x=j*52+rand()*3,y=236-7*i
          box(x,y,49,7,pick(fold));box(x,y+5,49,2,'#100d183d');box(x+11,y,9,3,cream)
        }
      }
      ledge(243)
      const f=kind==='dress'
      box(25,284,270,36,alt?'#95857b':'#c8af96')
      box(22,281,276,6,cream)
      mannequin(alt?110:72,281,1.09,f,f?alt?'#344768':'#9d3025':formal?ink:pick(),-.046)
      mannequin(alt?234:207,281,.97,f,f?alt?'#dac4ae':'#446a61':formal?'#655750':cream,.057)
      if(formal||kind==='denim')bags(151,289,47,pick())
    }
  }else if(kind==='jewels'){
    box(0,39,320,241,alt?'#20212c':'#442730')
    for(let i=0;i<19;i++){
      box(7+i*17,42,3,214,'#ffffff0c')
      if(i%2===0)oval(i*17+17,53,2.7,2.7,'#ffdf90')
    }
    for(const y of [137,250]){
      for(let i=0;i<4;i++){
        const x=40+80*i,tone=i%2?'#e3d9c0':'#14171d'
        poly(tone,x-14,y-68,x+14,y-68,x+16,y-51,x+32,y-39,x+22,y-7,x-22,y-7,x-32,y-39,x-16,y-51)
        box(x-24,y-7,48,7,'#9e8057')
        edge(i%2?'#9c6837':'#eed398',1.9,x-16,y-53,x-12,y-32,x,y-21,x+12,y-32,x+16,y-53)
        oval(x,y-20,3.1,4,i%2?'#1f665e':'#fbf5d9')
      }
      ledge(y,brass)
    }
    for(let j=0;j<8;j++){box(j*40+4,274,34,24,ink);oval(j*40+21,285,6,7,brass);oval(j*40+21,285,4,5,ink)}
  }else if(kind==='bolts'||kind==='notions'){
    for(const y of [140,260]){
      const count=kind==='notions'?16:12
      for(let i=0;i<count;i++){
        const w=322/count,x=i*w,col=pick(),top=y-75-rand()*29
        if(kind==='bolts'){
          box(x,top,w-1,y-top,col)
          oval(x+w/2,top,w/2,4,cream);oval(x+w/2,top,w/4,3,timber)
          box(x+w*.12,top+6,w*.22,y-top-6,'#fff3d333')
          if(i%3===0)for(let j=top+9;j<y;j+=9)box(x+1,j,w-3,2,'#fff6d665')
        }else for(let j=0;j<5;j++){
          box(x,y-18-j*18,w-2,12,pick());box(x-1,y-8-j*18,w,2,cream)
        }
      }
      ledge(y)
    }
    for(let j=0;j<5;j++)box(5+j*62,278,56,35,pick())
  }else if(kind==='frames'){
    for(let j=0;j<6;j++){
      const x=7+106*(j%3),y=31+134*Math.floor(j/3)
      box(x,y,91,115,timber);box(x+4,y+4,83,107,brass);box(x+6,y+6,79,103,cream)
      box(x+12,y+14,67,87,pick());oval(x+44,y+41,17,18,pick())
      poly(pick(),x+12,y+65,x+51,y+73,x+79,y+48,x+79,y+101,x+12,y+101)
    }
  }else if(kind==='print'){
    for(let i=0;i<5;i++){
      const x=i*64
      box(x+4,41,56,75,cream);box(x+8,44,48,31,pick())
      for(let y=80;y<109;y+=6)box(x+11,y,21+rand()*29,3,ink)
    }
    for(const [x,n] of [[18,1],[174,.82]]){
      c.save();c.translate(x,280);c.scale(n,n)
      box(0,-122,119,122,'#c7cac6')
      box(4,-103,117,42,'#21313b')
      box(12,-70,102,8,cream)
      box(-12,-138,131,16,'#657178')
      box(69,-144,38,26,ink);box(75,-139,25,17,'#568fa0')
      for(let r=-56;r<0;r+=18){
        box(1,r,117,2,ink);box(51,r+2,19,5,'#434746')
      }
      c.restore()
    }
    for(let j=0;j<16;j++)box(231,292-j*5,86,5,pick())
    ledge(289)
  }else if(kind==='lighting'){
    box(0,0,320,320,'#1e1920bf')
    for(let j=0;j<4;j++){
      const x=41+79*j,y=66+((j+Number(alt))%2)*39
      edge(ink,3,x,0,x,y)
      const glow=c.createRadialGradient(x,y+31,3,x,y+32,75)
      glow.addColorStop(0,'#ffcc85cd');glow.addColorStop(1,'#ffdd6200')
      c.fillStyle=glow;c.fillRect(x-78,y-47,156,156)
      oval(x,y+32,12,15,cream)
      poly(pick(),x-13,y,x+13,y,x+35,y+30,x-35,y+30)
      oval(x,y+30,35,6,'#fff8c8')
    }
    for(let j=0;j<3;j++){
      const x=54+107*j,y=179+rand()*30
      oval(x,276,28,7,ink)
      box(x-4,y,8,93,brass)
      poly(cream,x-25,y,x+25,y,x+43,y+49,x-43,y+49)
      box(x-43,y+46,86,4,brass)
    }
    ledge(282)
  }else if(kind==='music'){
    for(let j=0;j<4;j++){
      const x=j*79+41
      c.save();c.translate(x,j%2*21);c.rotate(rand()*.1-.05)
      const paint=pick([brass,'#922a20',ink,'#a35e32'])
      box(-5,64,10,112,ink);box(-8,50,16,24,paint)
      oval(0,161,25,26,paint);oval(0,198,34,30,paint)
      oval(0,170,11,11,cream);oval(0,170,9,9,ink)
      box(-16,196,32,7,ink)
      for(let k=-1;k<=1;k++)edge('#fef7e78c',1,k*3,59,k*4,199)
      c.restore()
      box(x-38,251,75,46,ink)
      box(x-33,262,65,28,'#463f41')
      for(let t=0;t<6;t++)oval(x-22+9*t,257,2,2,cream)
    }
    ledge(295)
  }else if(kind==='party'){
    for(let j=0;j<9;j++){
      const x=15+j*37,y=62+rand()*55
      edge(cream,1.2,x,y+22,160,256)
      oval(x,y,25,32,pick());oval(x-9,y-13,6,9,'#ffffff66')
    }
    for(const y of [215,284]){
      for(let j=0;j<7;j++){
        const x=6+j*45,h=31+rand()*20
        box(x,y-h,37,h,pick());box(x-2,y-h,41,8,pick());box(x+13,y-h,7,h,cream)
        oval(x+11,y-h-5,9,5,cream,.43);oval(x+24,y-h-5,9,5,cream,-.43)
      }
      ledge(y)
    }
  }else if(kind==='antiques'){
    // Wood case clock, gilt frames and an opaline reading lamp.
    c.save()
    if(alt){c.translate(320,0);c.scale(-1,1)}
    box(19,77,94,211,'#482b1e')
    oval(66,77,47,38,'#482b1e')
    oval(66,90,37,37,brass);oval(66,90,33,33,cream)
    for(let j=0;j<12;j++)oval(66+27*Math.cos(j*.524),90+27*Math.sin(j*.524),2,2,ink)
    edge(ink,3,49,81,66,90,75,69)
    box(34,142,64,116,brass);box(37,145,58,110,ink)
    edge(brass,3,66,145,56,229)
    oval(56,229,17,17,brass);oval(52,226,9,9,cream)
    for(const x of [133,221]){
      box(x,55,76,98,brass);box(x+5,60,66,88,timber)
      oval(x+38,104,25,39,pick());oval(x+39,88,10,13,'#c29470')
      oval(x+38,120,18,20,ink)
    }
    box(124,239,184,51,timber)
    box(121,232,190,8,brass);oval(216,257,5,4,brass)
    for(let j=0;j<6;j++)box(131+rand()*5,224-j*8,62,7,pick())
    oval(250,228,25,5,brass);box(246,168,8,61,brass)
    poly(cream,227,164,274,164,288,202,211,202)
    for(let i=0;i<10;i++)edge('#cf9e63',1.3,228+i*5,165,212+i*8,202)
    c.restore()
    ledge(290)
  }else if(kind==='travel'){
    for(let j=0;j<3;j++){
      const x=8+104*j
      box(x,48,94,126,cream);box(x+4,53,86,93,alt?'#d39470':'#609dba')
      oval(x+25,77,15,15,'#ffe097')
      poly('#42587a',x+4,134,x+4,111,x+22,95,x+47,121,x+75,83,x+89,99,x+89,145,x+4,145)
      poly('#f0f0df',x+62,100,x+75,83,x+85,95,x+73,94)
      box(x+4,129,86,16,'#3586aa')
      if((j+Number(alt))%2===0){
        box(x+4,102,86,43,'#46afba')
        poly(cream,x+4,145,x+4,114,x+34,119,x+69,138,x+90,129,x+90,145)
      }
      box(x+17,155,59,5,ink)
    }
    box(0,226,320,59,alt?'#363f59':timber)
    for(const x of [70,251]){box(x-32,190,64,33,ink);box(x-4,217,8,10,ink)}
    ledge(229);ledge(286)
  }else if(kind==='dance'){
    box(0,211,320,109,'#b6916c')
    for(let j=-7;j<8;j++)edge('#77483d',1,160+13*j,211,160+53*j,320)
    for(let i=0;i<5;i++){
      const x=i*64
      box(x+1,45,62,167,alt?'#808698':'#967d78')
      poly('#eee8ff43',x+1,135,x+50,45,x+62,45,x+1,177)
      box(x+4,165,58,4,'#483437')
    }
    for(const x of [7,282])for(let i=0;i<4;i++)box(x+i*9,0,10,251,i%2?'#7f293a':'#512835')
    for(const x of [53,269])box(x-3,156,6,133,ink)
    box(21,157,273,7,'#d5aa77')
    edge(cream,2,22,157,294,157)
  }else if(kind==='ticket'){
    box(0,32,320,256,'#1c425d')
    for(let j=0;j<6;j++){
      const x=5+105*(j%3),y=45+108*Math.floor(j/3)
      box(x,y,98,94,'#eadcb9');box(x,y,98,14,pick())
      for(let k=0;k<36;k++)box(x+5+(k%6)*15,y+18+12*Math.floor(k/6),11,8,k%7===0?'#ce5344':'#37526e')
    }
    for(let j=0;j<12;j++)box(j*28,0,4,320,ink)
  }else{
    for(const y of [120,205,289]){
      const n=kind==='handbags'?4:kind==='sweets'?15:8
      for(let j=0;j<n;j++){
        const w=320/n-4,x=(j+.5)*320/n
        if(kind==='handbags')bags(x,y,w*.83,pick())
        else if(kind==='baskets'){
          box(x-w/2,y-46,w,45,pick());oval(x,y-46,w/2,7,ink)
          for(let k=-1;k<=1;k++)for(let i=0;i<5;i++)oval(x+8*k,y-46-i*3,5,4,pick())
        }else{
          const h=(kind==='dry-goods'?39:22)+rand()*27
          box(x-w/2,y-h,w,h,kind==='dry-goods'?pick(['#b38448','#a86942','#dbc69b','#978d55']):pick())
          box(x-w/2,y-h,w,7,pick());box(x-w*.37,y-h*.72,w*.73,h*.43,cream)
          oval(x,y-h*.52,w*.24,w*.15,pick())
        }
      }
      ledge(y)
    }
  }
  poly('#e0f5ff16',0,0,118,0,23,320,0,320)
  poly('#fff5ee0e',178,0,222,0,83,320,47,320)
}
