// Ten tiles on the existing street sheet. The mural is an original
// interpretation of the colour blocks in the Vallejos parcel photograph.
export const schoolTiles=['aula-tall','aula-glass','aula-wood','aula-shade','aula-steel',
  'aula-entrance','aula-grating','aula-sail','aula-sun','aula-flock'] as const
export type SchoolTile=typeof schoolTiles[number]
export function schoolTile(c:CanvasRenderingContext2D,k:SchoolTile){
  const box=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color;c.fillRect(x,y,w,h)
  }
  const stroke=(x:number,y:number,X:number,Y:number,t:number,color:string)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=t;c.stroke()
  }
  const disk=(x:number,y:number,r:number,color:string)=>{
    c.beginPath();c.arc(x,y,r,0,6.284);c.fillStyle=color;c.fill()
  }
  const poly=(points:number[],color:string)=>{
    c.beginPath();c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.closePath();c.fillStyle=color;c.fill()
  }
  const night='#263b47',cream='#ead9af',ocean='#557f87',clay='#994936',saffron='#ce9638'
  if(k==='aula-sail'||k==='aula-sun'||k==='aula-flock'){
    box(0,0,256,256,'#a5b5aa')
    for(let i=0;i<9;i++){
      const x=i*37-47
      poly([x,0,x+63,0,x+18,119,x-5,89],['#7e9691','#b9b49b','#c7c7ae','#a2bab4'][i%4])
    }
    box(0,175,256,81,ocean)
    if(k==='aula-sail'){
      poly([25,179,207,178,188,212,61,212],night)
      stroke(113,45,113,179,6,clay)
      poly([106,44,106,165,22,153],cream)
      poly([122,58,126,168,214,171],saffron)
      poly([1,177,34,122,44,184],clay)
    }else if(k==='aula-sun'){
      for(let i=0;i<21;i++){
        const a=i*Math.PI*2/21,d=i%3?96:128
        poly([131,133,131+Math.cos(a)*d,133+Math.sin(a)*d,131+Math.cos(a+.27)*88,133+Math.sin(a+.27)*88],
          [night,clay,cream,saffron,ocean][i%5])
      }
      disk(131,133,58,night);disk(131,133,53,saffron)
      for(const x of [111,151])disk(x,127,6,night)
      poly([132,112,121,143,138,141],clay)
      stroke(111,151,142,157,4,night)
    }else{
      for(let i=0;i<11;i++){
        const x=23+i*43%222,y=37+(i*67)%131
        poly([x-35,y-17,x-7,y-11,x,y,x+33,y-15,x+6,y+12],i%2?night:cream)
      }
      poly([101,207,112,77,129,53,149,80,163,207],cream)
      for(let i=0;i<3;i++)box(113-i*2,97+i*41,35+i*5,17,clay)
    }
    for(let j=0;j<4;j++)for(let i=0;i<7;i++){
      const x=i*48-(j%2)*31
      poly([x,201+16*j,x+15,197+16*j,x+36,203+16*j,x+6,206+16*j],[night,cream,ocean,'#779692'][(i+j)%4])
    }
    for(let j=0;j<64;j++)for(let i=0;i<61;i++)
      box((i*17+j*37)%256,(i*71+5*j)%256,.8+(i%4),.9+(j%3),i%2?'#372e231a':'#f2edda30')
    return
  }
  const entry=k==='aula-entrance'||k==='aula-grating'
  const wood=k==='aula-wood',tall=k==='aula-tall',steel=k==='aula-steel'
  const shade=k==='aula-shade',grating=k==='aula-grating'
  const frame=wood?'#684636':tall?'#c7beac':steel?'#345353':grating?'#2d4949':'#cdcfc5'
  const light=wood?'#aa7c4b':steel?'#689087':grating?'#609195':'#edeadb'
  const glass=c.createLinearGradient(0,0,0,256)
  glass.addColorStop(0,'#1c303b');glass.addColorStop(.42,wood?'#576463':'#556e7c')
  glass.addColorStop(.44,'#2d413f');glass.addColorStop(1,entry?'#263338':'#48514c')
  c.fillStyle=glass;c.fillRect(0,0,256,256)
  // Lit corridor, tiled wainscot, bulletin case and glazed rear doors.
  if(entry){
    poly([0,0,256,0,180,72,79,72],'#7a7361')
    poly([0,256,76,170,180,170,256,256],'#8a8478')
    for(let i=-5;i<=5;i++)stroke(128+i*41,256,128+i*10,170,1,'#333d3c')
    for(const y of [179,192,211,241])stroke(0,y,256,y,2,'#4f4e44')
    for(const y of [28,56,75])box(84+y*.36,y,83-y*.66,4,'#e5e4c5')
    box(76,81,104,93,night)
    for(const x of [82,132])box(x,87,43,59,'#94a19a')
    box(8,82,54,63,'#574236');box(14,89,42,51,'#957a57')
    for(let i=0;i<5;i++)box(19+i*19%24,96+i*17%23,13,18,i%2?'#c5beae':'#b5bfbb')
  }else{
    box(20,95,151,74,'#765841');box(23,98,145,68,'#334f46')
    for(let i=0;i<6;i++)box(31,111+i*7,46+30*(i%3),1,'#d5deb878')
    for(let i=0;i<4;i++)box(180+i*16,101+7*(i%2),13,52,i%2?'#825245':'#b49e74')
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const x=i*67-8+j*19,y=183+j*38
      box(x,y-7,38,18,'#9a7350');box(x+4,y+4,4,48,'#27333b')
      box(x+6,y+13,61,6,'#b39976')
    }
    if(wood||tall){
      for(let i=0;i<21;i++){
        const w=i%2?2:3
        box(i*w,0,w,245,'#d9c8a3a3')
        box(256-i*w,0,w,245,'#dfceb48d')
      }
    }
  }
  const n=entry||wood?2:tall||steel?3:4
  for(let j=0;j<n;j++){
    const x=j*256/n
    box(x,0,256/n,255,j%2?'#b2d2dd19':'#93b0c623')
    poly([x,19,x+255/n,17,x+255/n,91+j*15,x,127+j*16],'#b5daf321')
  }
  if(shade){
    for(let j=0;j<26;j++){
      box(0,j*5.1,256,4.9,'#d4cdbc')
      box(0,j*5.1,256,1,'#918874')
    }
    box(0,133,256,4,'#685f54')
  }
  for(let i=0;i<=n;i++){
    const x=i*256/n
    box(x-4,0,9,256,'#17252ac4');box(x-2,0,5,256,frame);box(x-1,0,1,256,light)
  }
  for(const y of [0,tall?74:52,entry?177:246,252]){
    box(0,y,256,9,'#202b30');box(0,y,256,6,frame);box(0,y,256,1,light)
  }
  if(grating||steel){
    for(let x=3;x<255;x+=16){box(x,0,4,256,frame);box(x+1,0,.8,256,light)}
    box(0,156,256,4,frame)
  }
  if(entry){
    if(!grating)box(0,209,256,41,'#646e6e')
    for(const x of [115,138]){box(x,111,5,37,'#202729');box(x+1,111,2,36,'#bfad8d')}
  }
  for(let i=0;i<13;i++)box(0,i,256,1,'rgba(12,17,23,'+((13-i)*.03)+')')
}
