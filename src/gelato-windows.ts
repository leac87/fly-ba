// Four 256 px panels occupy the unused tail of the counter texture.
// All lettering in these background interiors is deliberately indistinct.
export const gelatoWindows=['ice-sorbet','ice-cups','ice-steel','ice-cafe'] as const
export type GelatoWindow=typeof gelatoWindows[number]

export function gelatoArt(c:CanvasRenderingContext2D,scene:GelatoWindow){
  const steel=scene==='ice-steel',cafe=scene==='ice-cafe',cups=scene==='ice-cups'
  const dark='#231f23',oak='#683b28',brass='#bb824a',paper='#fff1c7',metal='#abaeaa'
  const wall=steel?'#336153':cafe?'#69463d':cups?'#d7a280':'#b4beb1'
  const flavors=['#ab6440','#d19167','#f5d5a2','#7c3923','#efbece','#bcc77a','#fff0cb','#a44e53','#bc802d','#946381','#cfe3ba','#bd906c']
  function rect(x:number,y:number,w:number,h:number,t:string){c.fillStyle=t;c.fillRect(x,y,w,h)}
  function oval(x:number,y:number,w:number,h:number,t:string){
    c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
  }
  function poly(t:string,...pts:number[]){
    c.fillStyle=t;c.beginPath();c.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.closePath();c.fill()
  }
  function tub(x:number,y:number,w:number,h:number,col:string){
    poly(col,x-w,y,x+w,y,x+w*.79,y+h,x-w*.79,y+h)
    oval(x,y,w,1.8,paper)
    rect(x-w*.93,y+h*.36,w*1.86,h*.224,'#ffffff77')
  }
  c.save()
  const tint=c.createLinearGradient(0,0,0,256)
  tint.addColorStop(0,'#2e2421');tint.addColorStop(.35,'#af8262');tint.addColorStop(1,'#594538')
  c.fillStyle=tint;c.fillRect(0,0,256,256)
  rect(24,28,208,158,wall)
  if(cups)for(let i=0;i<11;i++)rect(29,29+i*12,196,1,'#7c4639')
  poly('#201d2394',0,0,24,28,24,185,0,234)
  poly('#5a392a95',256,0,232,28,232,185,256,234)
  poly('#bf997a',23,179,232,179,256,232,256,256,0,256,0,232)
  for(let j=0;j<8;j++)poly('#715849',j*31+19,180,j*31+20,180,j*55-57,256,j*55-60,256)
  for(const y of [187,202,223,253])rect(0,y,256,1,'#635547')
  if(!cafe)for(let j=0;j<3;j++){
    const x=41+j*60
    rect(x,42,55,46,steel?oak:dark)
    rect(x+2,44,51,42,steel?'#f3e1aa':'#383130')
    rect(x+13,48,27,3,steel?'#753f2c':'#ebc679')
    for(let i=0;i<7;i++){
      const y=55+i*4
      rect(x+6,y,12+((i+j)*7)%20,1.4,steel?'#745044':'#f8e7c9')
      rect(x+41,y,8,1.3,steel?'#765144':'#b8b094')
    }
  }
  if(!cafe)rect(30,95,197,62,dark)
  if(!cafe)for(let j=0;j<18;j++){
    const x=38+j*10.32
    rect(x,113,8,26,j%3?'#8e5334':'#405447')
    rect(x+2,106,4,9,brass)
    rect(x,117,8,7,flavors[j%12])
  }
  if(!cafe)rect(21,134,213,5,brass)
  if(cafe){
    rect(26,42,204,98,'#482e2b')
    for(let j=0;j<3;j++){
      const x=35+j*66
      rect(x,51,55,66,brass);rect(x+3,54,49,60,paper)
      rect(x+7,58,41,51,j%2?'#b5a487':'#496565')
      for(let n=0;n<6;n++){
        const h=13+(j*15+n*9)%25
        rect(x+8+n*6,107-h,6,h,n%2?'#453637':'#804b41')
        rect(x+9+n*6,110-h,3,3,paper)
      }
    }
    rect(26,124,204,8,oak)
    rect(26,132,204,47,'#8f3931')
    for(let j=0;j<15;j++)rect(26+j*14,132,2,47,'#5e2222')
  }
  for(let j=0;j<3;j++){
    const x=32+j*95,y=j===1?20:32
    rect(x-1,0,2,y,dark)
    oval(x,y+4,13,5,cafe?'#bc5033':paper)
    poly(cafe?'#9b3428':steel?'#654433':'#98735e',x-5,y-7,x+5,y-7,x+14,y+3,x-14,y+3)
    oval(x,y+5,10,2,paper)
  }
  if(cafe){
    rect(9,137,239,19,'#ceb79a')
    for(let j=0;j<4;j++){
      const x=22+j*68,y=j%2?196:170
      for(const e of [-1,1]){
        rect(x+e*24-6,y+10,12,26,dark)
        oval(x+e*24,y+10,11,4,'#ac3026')
      }
      rect(x-2,y,4,44,dark);oval(x,y+42,16,2,dark);oval(x,y+4,28,6,oak)
      oval(x,y,28,6,'#ede2c9');rect(x,y-10,5,10,brass)
      oval(x-9,y-1,6,1,metal);rect(x-12,y-7,7,6,paper)
    }
  }else{
    rect(0,163,256,93,steel?'#204737':cups?'#b45645':'#cfc4a5')
    for(let j=2;j<256;j+=9)rect(j,193,2,63,'#321f232f')
    rect(0,194,256,4,brass);rect(0,201,256,3,oak)
    if(steel){
      rect(0,131,256,57,metal)
      for(let j=0;j<12;j++){
        const x=23+j%6*42,y=140+Math.floor(j/6)*27
        oval(x,y+3,19,8,'#48423e');oval(x,y,19,7,'#eef0dc')
        oval(x,y,15,6,'#b9bcb6');oval(x,y-2,4,3,'#54565a')
      }
      for(let j=0;j<6;j++)tub(21+43*j,112,9,14,flavors[j])
    }else{
      rect(0,131,256,62,'#625045')
      for(let j=0;j<16;j++){
        const x=4+j%8*31,y=135+Math.floor(j/8)*28
        const color=flavors[(j+(cups?6:0))%12]
        rect(x-1,y,30,26,metal);rect(x,y+1,28,24,dark);rect(x+1,y+2,26,21,color)
        for(let i=0;i<4;i++)oval(x+5+i*6,y+9+(i%2)*3,4,9,i%2?'#ffffff29':'#47232229')
        rect(x+8,y+19,14,6,paper);rect(x+11,y+21,8,2,oak)
      }
      if(cups){
        rect(16,92,224,38,'#72432f')
        for(let j=0;j<7;j++){
          const x=32+j*31
          oval(x,112,11,11,paper)
          oval(x,112,8.5,8.5,flavors[j])
          rect(x-7,111,14,2,dark)
        }
        rect(16,127,223,3,paper)
      }
      for(const x of (cups?[12,242]:[33,106,183,231])){
        if(cups)for(let i=0;i<5;i++)tub(x,108+i*3,11,13,i%2?'#ab5243':paper)
        else for(let j=0;j<4;j++)poly(j%2?brass:'#e1ae63',x-9,125-j*3,x,101-j*3,x+9,125-j*3)
      }
    }
    rect(0,125,256,69,'#9ccacf28')
    for(const y of [126,188]){rect(0,y,256,5,'#504c4b');rect(0,y,256,2,'#eff0db')}
    for(const x of [3,251])rect(x,127,3,62,'#ece7cf')
    poly('#fff9db34',56,130,79,130,34,187,11,187)
    poly('#f1f7f125',211,130,230,130,185,187,166,187)
  }
  rect(0,0,256,256,'#26142615')
  c.restore()
}
