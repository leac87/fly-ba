// One 256 px illustration per window. Furniture behind the glazing is
// part of the shared texture. Frames, projecting shades and sills are 3D.
export const coffeeTiles=['taza-barra','taza-tostador','taza-mesa','taza-caja',
  'taza-tortas','taza-macarons','taza-verde','taza-puerta'] as const
export type CoffeeTile=typeof coffeeTiles[number]
type Ctx=CanvasRenderingContext2D
export function coffeeRoom(c:Ctx,kind:CoffeeTile){
  const wood='#825035',edge='#bd8252',dark='#211b1c',cream='#f5dfb3',gold='#c49a61',iron='#302725'
  function r(x:number,y:number,w:number,h:number,ink:string){c.fillStyle=ink;c.fillRect(x,y,w,h)}
  function oval(x:number,y:number,w:number,h:number,t:string){
    c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  function line(x:number,y:number,X:number,Y:number,w:number,t:string){
    c.strokeStyle=t;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
  }
  function cup(x:number,y:number,k:number){
    oval(x,y+1,k*.59,k*.119,'#b7aca0');oval(x+k*.324,y-k*.277,k*.201,k*.192,cream)
    oval(x+k*.324,y-k*.277,k*.126,k*.121,iron)
    r(x-k*.34,y-k*.432,k*.66,k*.389,'#e5ddce')
    oval(x,y-k*.02,k*.328,k*.091,'#ded5b5')
    oval(x,y-k*.432,k*.326,k*.093,'#5e311c')
  }
  function pot(x:number,y:number){
    r(x-11,y-21,22,22,'#8d4c35');r(x-13,y-23,26,5,'#c77353')
    for(let i=0;i<8;i++){
      const a=Math.sin(i*2.41),h=24+Math.cos(i*4.32)*16
      line(x,y-22,x+a*15,y-20-h,2,'#5b7033')
      oval(x+a*15,y-22-h,6,10,i%2?'#74914b':'#45603b')
    }
  }
  const lounge=kind==='taza-mesa'||kind==='taza-verde',sweets=kind==='taza-tortas'||kind==='taza-macarons'
  const back=kind==='taza-verde'?'#335645':sweets?'#b39378':'#66402d'
  r(0,0,256,256,dark)
  r(14,41,228,147,back)
  for(let j=0;j<8;j++)for(let i=0;i<13;i++)
    r(15+18*i,45+18*j,16.7,16.7,((i+j*5)%7<2)?'#190f1029':'#fff5d515')
  for(let j=0;j<6;j++){
    const y=180+7*j+j*j*1.16
    for(let i=-10;i<10;i++){
      const step=22+j*5
      r(128+step*i,y,step-.9,7+2.32*j,((i+j)&1)?'#5a4641':'#b19875')
    }
  }
  for(let j=0;j<5;j++)r(13,9+j*6,230,3,'#66412d')
  if(lounge||kind==='taza-puerta'){
    r(58,65,140,86,dark);r(65,72,126,72,'#ae8d60')
    r(68,75,120,66,'#304746')
    for(let j=0;j<11;j++)r(68+11*j,110-j%3*8,9,31+j%3*8,j%2?'#91654a':'#76563b')
    oval(132,96,11,12,'#f0c374')
    r(17,144,222,48,'#643226')
    for(let i=0;i<12;i++)r(21+18*i,147,14,38,i%2?'#76383a':'#813f38')
    for(const x of [54,171]){
      r(x-3,175,6,57,dark);oval(x,231,25,4,dark)
      oval(x,178,46,11,wood);oval(x,174,46,11,cream)
      cup(x-14,172,17);cup(x+16,178,15)
      for(const s of [-1,1]){
        const p=x+30*s
        line(p,204,p+s*6,238,5,wood)
        line(p+11*s,169,p+9*s,237,4,wood)
        r(p-11,196,24,7,edge);r(p+7*s-3,169,9,24,edge)
      }
    }
    if(kind==='taza-verde'){pot(222,189);pot(33,119)}
    if(kind==='taza-puerta'){
      r(0,0,256,256,'#130d104f')
      r(175,118,7,61,gold);r(185,118,2,61,dark)
    }
  }else{
    for(const y of [78,114]){
      r(18,y,220,6,wood);r(18,y,220,2,gold)
      for(let i=0;i<12;i++){
        const x=24+17.8*i
        if(i%4===3)cup(x+5,y-1,16)
        else{
          const h=17+(i*7+y)%11
          r(x,y-h,12,h,['#8b3c37','#a0754b','#dbc17e','#36695a'][(i+y)%4])
          r(x+.8,y-h,10,2,dark);r(x+2,y-h*.69,8,6,cream)
        }
      }
    }
    r(0,155,256,101,wood)
    for(let i=0;i<32;i++)r(i*8,160,4,96,i%2?'#42281d':'#57331e')
    r(0,153,256,11,dark);r(0,153,256,4,edge)
    if(sweets){
      r(8,103,240,134,iron)
      for(let j=0;j<4;j++){
        const y=109+j*30
        r(12,y,232,25,'#afbdbb');r(12,y,232,3,'#fff3db')
        if(kind==='taza-macarons'){
          for(let i=0;i<11;i++){
            const color=['#ca7183','#9da547','#dda048','#f4cf89','#864439'][(i+j*2)%5],x=23+i*20.9
            for(let n=0;n<2;n++){
              oval(x,y+20-10*n,9,5.6,color)
              r(x-9,y+19-10*n,18,2,'#ffedc9')
            }
          }
        }else for(let i=0;i<5;i++){
          const x=19+45*i
          r(x,y+10,38,14,i%2?'#733627':'#bd894c')
          for(const h of [9,15,21])r(x,y+h,38,2,cream)
          for(let n=0;n<4;n++)oval(x+5+9*n,y+8,3,3,n%2?'#ac283a':cream)
        }
      }
      r(14,109,90,120,'#d5f2f025')
    }else if(kind==='taza-tostador'){
      r(56,91,92,66,'#252424')
      oval(102,118,39,39,gold);oval(102,118,32,33,iron);oval(102,118,19,18,'#543427')
      r(89,32,26,53,'#2f3431');r(64,45,76,24,'#a76632')
      for(let j=0;j<4;j++)r(163+j*21,103+j%2*9,18,40,cream)
    }else{
      r(49,89,118,63,'#242325');r(48,88,120,20,kind==='taza-caja'?'#a63c2c':'#b8b4a7')
      for(let j=0;j<4;j++){
        const x=64+j*29
        cup(x,87,21)
        r(x-6,108,12,10,'#a49a86');r(x-3,117,22,4,dark)
        cup(x,146,17)
      }
      r(48,146,120,6,'#aca291');pot(210,151)
      if(kind==='taza-caja'){r(19,133,43,19,iron);r(13,109,46,27,'#14181a')}
    }
  }
  for(const x of [48,128,206]){
    const y=x===128?46:34
    r(x-1,0,2,y,dark);oval(x,y,13,9,iron);oval(x,y+4,11,4,'#ffe4a2')
    const g=c.createRadialGradient(x,y+5,0,x,y+5,32)
    g.addColorStop(0,'#ffc7458f');g.addColorStop(1,'#ffb54300')
    c.fillStyle=g;c.fillRect(x-33,y-28,66,66)
  }
  r(0,0,256,256,'#394c5a2a')
  line(88,0,23,219,36,'#f6fdff17');line(112,0,45,230,7,'#f6fdff13')
}
