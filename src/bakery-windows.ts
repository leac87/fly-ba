// Five adjoining 256 px display panels, sharing one row in the counter
// texture. Keep labels indistinct as prices and products change frequently.
export const pastryWindows=['pan-horno','pan-facturas','pan-tortas','pan-miga','pan-cafe'] as const
export type PastryWindow=typeof pastryWindows[number]

export function bakeryWindow(c:CanvasRenderingContext2D,kind:PastryWindow){
  const jam='#a62d27',dough='#d58835',cream='#fff0c1',gold='#dba758',wood='#854625'
  const steel='#c8bfb0',dark='#201b1a',mocha='#532918',mint='#4d7368'
  const cafe=kind==='pan-cafe',bread=kind==='pan-horno',sandwich=kind==='pan-miga',cakes=kind==='pan-tortas'
  const trim=sandwich||cakes?steel:gold
  const box=(x:number,y:number,w:number,h:number,t:string)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
  const oval=(x:number,y:number,w:number,h:number,t:string,a=0)=>{
    c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()
  }
  function tray(x:number,y:number,w:number){
    box(x,y,w,6,trim);box(x,y,w,1.5,cream);box(x,y+5,w,6,'#150c1094')
  }
  function loaf(x:number,y:number,type:number){
    const w=type===0?14:19
    oval(x,y,w,8,mocha)
    oval(x,y-2,w-1,8,type===0?'#ac5525':dough)
    oval(x,y-4,w-2,5,'#efba61')
    for(let j=-1;j<=1;j++)oval(x+j*7,y-4,1.57,5.4,cream,.56)
  }
  function pastry(x:number,y:number,t:number){
    if(t===0){
      for(let j=-3;j<=3;j++){
        const u=x+j*3,v=y+Math.abs(j)*1.5
        oval(u,v,3.7,7-Math.abs(j),wood,-j*.38)
        oval(u,v-1.5,3,5.7-Math.abs(j),dough,-j*.38)
        oval(u,v-4,1.9,2.6,gold,-j*.38)
      }
    }else{
      oval(x,y,10,6,wood);oval(x,y-2,10,5,dough)
      oval(x,y-3,7,4,cream);oval(x,y-4,4,2.7,t===1?jam:mocha)
    }
  }
  function cake(x:number,y:number,t:number){
    const top=[mocha,cream,'#ffda72','#ec907b'][t]
    oval(x,y+1,25,4,steel);oval(x,y-1,21,4,top);box(x-21,y-18,42,17,top)
    box(x-21,y-11,42,3,t===1?wood:cream)
    oval(x,y-18,21,5,top)
    for(let j=0;j<9;j++)oval(x-17+j*4.2,y-17+2*Math.sin(j*.42),2.8,2.5,cream)
    for(let j=-1;j<=1;j++){oval(x+7*j,y-21,3.8,3.5,jam);oval(x+7*j-1,y-22,1.6,.94,'#ffaf92')}
  }
  box(0,0,256,256,dark)
  for(let j=0;j<16;j++)for(let k=-1;k<12;k++){
    box(k*23+11*(j%2),j*11,22.3,10.3,cafe?mint:cakes?'#bfa88d':sandwich?'#899398':bread?'#8b4c32':'#83583e')
  }
  const light=c.createLinearGradient(0,0,0,129)
  light.addColorStop(0,'#21151ee0');light.addColorStop(.64,'#f7ce8a22');light.addColorStop(1,'#21151e66')
  c.fillStyle=light;c.fillRect(0,0,256,137)
  for(const x of [43,187]){
    box(x,0,1.7,24,dark);oval(x,26,12,7,mocha);oval(x,29,12,3,cream)
  }
  if(bread){
    for(const x of [83,173]){
      box(x-40,43,80,68,mocha);box(x-36,47,72,64,'#151619')
      oval(x,81,35,27,'#693019');oval(x,84,31,21,'#be5321')
      for(let j=-2;j<=2;j++)oval(x+j*9,91,6.2,14,cream,j*.27)
      box(x-36,97,72,15,steel)
      for(let j=-2;j<=2;j++)oval(x+j*13,104,3,3.3,dark)
    }
  }else if(cafe){
    box(73,62,114,48,dark);box(68,57,124,30,'#ae3929');box(69,58,122,6,'#eb9978')
    box(68,107,124,6,steel);box(70,82,120,4,steel)
    for(let i=0;i<7;i++){
      const x=78+i*17
      oval(x,51,7,3,cream);box(x-6,51,12,6,cream)
      if(i%2){box(x-2,86,4,9,steel);box(x-5,96,11,9,cream)}
    }
  }else{
    for(const y of [76,111]){
      tray(4,y,248)
      for(let j=0;j<13;j++){
        const x=j*19+14,h=15+(j%4)*2
        box(x-7,y-h,14,h,j%2?wood:mocha)
        box(x-7,y-h-3,14,3,trim)
        box(x-5,y-h+6,10,6,j%3?cream:'#e5b49c')
      }
    }
  }
  box(0,118,256,116,sandwich?'#686461':cakes?'#542a2b':'#39231b')
  for(let k=0;k<2;k++){
    const y=166+50*k
    box(0,y-44,256,3,'#ffeeaf')
    for(let j=0;j<4;j++){
      const x=32+j*64
      if(cakes)cake(x,y-4,(j+2*k)%4)
      else if(sandwich){
        for(let i=0;i<3;i++)for(let m=0;m<2;m++){
          const u=x-27+i*18,v=y-16-m*14
          box(u,v,17,13,cream)
          box(u,v+4,17,3,(i+k)%2?'#c77461':'#61823b')
          box(u,v+9,17,2,'#daa053')
        }
      }else if(bread||cafe&&k===0){
        loaf(x-13,y-10,0);loaf(x+13,y-10,0);loaf(x,y-23,j%2)
      }else{
        box(x-30,y-30,60,30,'#d7ae82')
        for(let i=0;i<2;i++)for(let m=0;m<2;m++)pastry(x+i*28-14,y-m*14-11,(j+2*k)%3)
      }
      box(x+13,y-11,12,8,dark);box(x+15,y-8,7,1,cream)
    }
    tray(0,y,256)
  }
  for(const x of [3,249])box(x,112,4,115,trim)
  box(0,226,256,30,cafe?mint:cakes?'#a1785a':wood)
  for(let j=0;j<32;j++)box(8*j,227,2,29,'#251c175c')
  c.fillStyle='#fff7eb1f';c.beginPath();c.moveTo(0,115);c.lineTo(256,115);c.lineTo(256,136);c.lineTo(0,189);c.fill()
}
