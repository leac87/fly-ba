// Window bays share the existing material and atlas. Two lighting and
// furnishing choices per room keep the view continuous across a door.
export const rooms=['comedor','cafeteria','autoservicio'] as const
export type Room=typeof rooms[number]
export function diningRoom(c:CanvasRenderingContext2D,room:Room,second:boolean,rng:()=>number){
  function rect(x:number,y:number,w:number,h:number,fill:string){
    c.fillStyle=fill;c.fillRect(x,y,w,h)
  }
  function oval(x:number,y:number,w:number,h:number,color:string){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  function shape(fill:string,...p:number[]){
    c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fillStyle=fill;c.fill()
  }
  const quick=room==='autoservicio',cafe=room==='cafeteria'
  const ivory='#f8e9c7',iron='#231f22',wood='#7e492e',gold='#d39851'
  const wall=quick?'#988876':cafe?'#6b5944':'#513836'
  rect(0,0,320,320,iron)
  rect(0,43,320,172,wall)
  rect(0,214,320,106,quick?'#635649':'#42302c')
  for(let k=0;k<10;k++){
    shape('#170f1350',k*61-100,320,k*33,214,k*33+1,214,k*61-98,320)
    rect(0,216+k*k*2.2,320,1,'#1f1e1e66')
  }
  for(const x of [26,116,210,305]){
    rect(x,0,2,63,iron)
    oval(x+1,58,15,7,quick?iron:gold)
    oval(x+1,63,10,3,ivory)
    const glow=c.createRadialGradient(x,63,1,x,63,47)
    glow.addColorStop(0,'#ffda87a6');glow.addColorStop(1,'#ffd27c00')
    c.fillStyle=glow;c.fillRect(x-47,16,94,94)
  }
  function chair(x:number,y:number,d:number,tone:string){
    for(const s of [-1,1])rect(x+s*d*19-3*d,y,5*d,39*d,iron)
    rect(x-24*d,y-31*d,48*d,36*d,tone)
    rect(x-22*d,y-28*d,44*d,3*d,'#e8b8834f')
    rect(x-22*d,y+5*d,44*d,4*d,iron)
  }
  function table(x:number,y:number,d:number,tone:string){
    oval(x,y+d*59,33*d,5*d,'#00000066')
    rect(x-4*d,y,8*d,59*d,iron)
    rect(x-25*d,y+58*d,50*d,3*d,iron)
    oval(x,y+4*d,55*d,8*d,iron)
    oval(x,y,56*d,8*d,tone)
    for(const side of [-1,1]){
      const u=x+24*d*side
      oval(u,y+1,13*d,2.8*d,ivory)
      rect(u-5*d,y-(cafe?8:14)*d,9*d,(cafe?8:14)*d,cafe?'#ece0c0':'#d6debca6')
      if(cafe)oval(u,y-8*d,4.3*d,1.7*d,'#2b1e19')
      else rect(u-2*d,y-14*d,1.7*d,9*d,'#fcfaf7d6')
    }
    rect(x-4*d,y-11*d,7*d,11*d,'#636e56')
    for(let j=-2;j<=2;j++)oval(x+j*3*d,y-d*(13+rng()*6),2.6*d,3.9*d,j%2?'#657349':'#96a977')
  }
  if(quick){
    // Backlit food boards, wood battens, trays and a self-service screen.
    for(let i=0;i<4;i++){
      const x=i*79+2
      rect(x,78,78,54,iron);rect(x+3,81,72,48,i===2?'#bc4326':'#f4db9b')
      for(let j=0;j<3;j++)rect(x+7,89+j*6,19-j*3,3,'#4a3630')
      oval(x+50,104,18,11,'#c78129')
      rect(x+31,105,39,5,'#547436');rect(x+32,110,37,5,'#65351d')
      rect(x+33,115,35,6,'#e5aa4b')
    }
    rect(0,138,320,33,'#44423f')
    rect(0,170,320,61,'#b1875b')
    for(let i=0;i<40;i++)rect(i*8,174,2,57,'#503c31')
    rect(0,167,320,8,iron);rect(0,175,320,2,ivory)
    for(const x of [71,232]){
      rect(x,144,37,23,iron);rect(x+3,147,31,15,'#978b6d')
    }
    if(second){
      for(const x of [83,205]){
        rect(x,116,63,167,'#cdc8b9');rect(x-3,112,69,111,iron)
        rect(x+2,118,59,93,'#ece7d8');rect(x+2,118,59,17,'#d49f27')
        for(let j=0;j<6;j++)oval(x+15+(j%2)*30,148+19*Math.floor(j/2),9,7,j%3?'#d59136':'#b8492a')
        rect(x+19,229,26,8,iron);rect(x-11,281,85,5,iron)
      }
    }else{
      rect(0,219,320,8,'#d59b56')
      for(const x of [38,126,221,296])chair(x,258,1.06,x<160?'#aa402b':'#d9a637')
    }
  }else if(cafe&&second){
    // Cup stacks and grinders above an espresso machine, glazed pastry case.
    for(let j=0;j<2;j++){
      rect(0,103+j*33,320,5,wood)
      for(let i=0;i<13;i++){
        const x=7+24*i,y=103+j*33
        for(let k=0;k<2;k++)rect(x,y-k*9-8,15,7,k?ivory:'#b0c1af')
      }
    }
    rect(20,137,146,62,'#b4ada0');rect(29,157,128,33,iron)
    for(let j=0;j<4;j++){
      rect(35+j*31,146,17,5,iron)
      rect(37+j*31,177,14,12,ivory)
    }
    rect(0,200,320,91,wood);rect(0,198,320,9,iron)
    for(let j=0;j<21;j++)rect(j*16,209,4,80,'#513326')
    rect(176,169,151,103,iron);rect(182,175,145,90,'#62472d')
    for(let j=0;j<3;j++){
      rect(181,199+30*j,149,3,ivory)
      for(let k=0;k<6;k++)oval(195+k*25,191+30*j,11,7,j===1?'#9d5329':'#dfaa57')
    }
  }else{
    const fabric=cafe?'#3a574c':second?'#7b3131':'#613d30'
    for(let i=0;i<3;i++){
      const x=5+i*110
      rect(x,77,90,72,'#302724');rect(x+4,81,82,64,'#906747')
      rect(x+9,85,72,55,i===1?'#735447':'#3b4a50')
      for(let j=0;j<11;j++){
        const h=rng()*33+3
        rect(x+10+j*6.4,139-h,6,h,rng()<.5?'#9c795d':'#b69468')
      }
      rect(x+4,171,98,38,fabric)
      table(x+48,185,.67,gold)
    }
    for(const x of [68,243]){
      const tone=second||cafe?'#a06c42':ivory
      chair(x-41,243,1.14,fabric)
      table(x,222,1.24,tone)
      if(!second&&!cafe){
        shape('#e0cdb2',x-68,222,x+68,223,x+64,265,x+50,270,x+30,264,x-14,270,x-41,266,x-62,269)
        oval(x,221,67,6,ivory)
      }
      chair(x+37,253,1.29,fabric)
    }
    if(second)for(let i=0;i<10;i++)oval(139+rng()*30,181+rng()*78,5,16,i%2?'#637a48':'#414f38')
  }
  // Vertical edge glints and a soft reflection across the pane.
  rect(0,0,4,320,'#ebf3eb4d')
  shape('#d4eadc15',0,205,320,61,320,116,0,265)
}

