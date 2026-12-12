// Two panes per trade share a common shelf height so the display case
// continues across glazing bars. The geometry outside the glass casts shade.
export function foodWindow(c:CanvasRenderingContext2D,kind:'bread'|'grocer'|'fiambres',rng:()=>number,alt:boolean){
  const box=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const oval=(x:number,y:number,w:number,h:number,col:string,a=0)=>{
    c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=col;c.fill()
  }
  const poly=(col:string,...p:number[])=>{
    c.beginPath()
    for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.closePath();c.fillStyle=col;c.fill()
  }
  const dark='#2b2424',gold='#dea864',tile='#cfb693',cream='#ffedc3',chocolate='#592e24'
  const brass=kind==='bread'?'#c08549':kind==='grocer'?'#7e623e':'#aba99f'
  const pick=(arr:string[])=>arr[Math.floor(rng()*arr.length)]
  const lamp=kind==='bread'?'#ffe29d':'#ffffff'
  box(0,0,320,320,dark)
  for(let i=0;i<12;i++)for(let j=-1;j<11;j++)
    box(j*34+17*(i%2),i*16,33,15,kind==='grocer'?'#48614d':kind==='bread'?'#815337':'#c1af9e')
  box(0,0,320,46,'#171921a1')
  for(const x of [77,248]){
    box(x,0,2,35,dark)
    oval(x,37,22,11,dark)
    oval(x,42,20,4,lamp)
    poly('#ffdf9024',x-21,43,x+21,43,x+98,161,x-100,161)
  }
  function shelf(y:number){
    box(0,y,320,11,brass);box(0,y,320,2,cream);box(0,y+10,320,9,'#1b14286e')
  }
  if(kind==='grocer'){
    const fruit=['#da5027','#f1b934','#58944e','#c74228','#8a3858','#baca4e','#ff962b','#94a443','#eec74b']
    for(let j=0;j<3;j++){
      const y=116+j*78
      for(let k=0;k<3;k++){
        const x=4+k*106,idx=(j*3+k+(alt?4:0))%9
        box(x,y-50,100,55,'#282621')
        for(let r=0;r<3;r++)for(let t=0;t<5;t++){
          const u=x+9+t*19+r%2*6,v=y-40+r*15-rng()*5
          oval(u,v,10.6,11,fruit[idx],rng())
          oval(u,v+5,10.6,7,'#2c170d42')
          oval(u-3,v-4,3,2,'#ffffff76',-.5)
          if(idx===2||idx===7)oval(u+4,v-6,10,4,'#326635',-.7)
        }
        for(let r=0;r<2;r++)box(x,y-7+r*6,101,4,tile)
        box(x+3,y-47,5,50,brass);box(x+96,y-47,5,50,brass)
        // Blank chalkboard with chalk strokes. No fabricated prices.
        c.save();c.translate(x+53,y-11);c.rotate(rng()*.19-.095)
        box(-17,-8,34,18,cream);box(-16,-7,32,16,dark)
        for(let i=-2;i<3;i++)box(5*i-2,-4+rng()*2,2,6,cream)
        c.restore()
      }
      shelf(y+5)
    }
    box(0,288,320,32,'#435139')
  }else{
    if(kind==='bread'){
      for(let j=0;j<3;j++){
        const x=50+j*108
        if((j+Number(alt))%2){
          for(let k=-2;k<=2;k++){
            const u=x+k*13
            oval(u,101,7,39,'#9a5129',k*.14)
            oval(u-1,98,6,36,gold,k*.14)
            for(let s=-2;s<3;s++)oval(u-k*s*1.3,99+10*s,4,1.6,cream,-.48)
          }
        }else{
          for(let r=0;r<2;r++)for(let s=0;s<3-r;s++){
            const u=x+31*(s-1)+r*15,v=109-21*r
            oval(u,v,17,13,'#a45726');oval(u,v-3,16,11,gold)
            for(let t=-1;t<=1;t++)oval(u+t*7,v-6,2,6,cream,.4)
          }
        }
        poly('#a66634',x-47,111,x+48,111,x+38,141,x-41,141)
        for(let k=0;k<4;k++)box(x-43,112+7*k,87,3,tile)
      }
    }else{
      box(0,52,320,4,dark)
      for(let j=0;j<12;j++){
        const x=13+27*j,y=94+13*rng(),meat=pick(['#7f3024','#a34b37','#843122'])
        box(x-1,53,2,25,dark);oval(x,y,10,29,meat)
        oval(x-4,y,2,26,'#ffc79588')
        for(let t=-2;t<=2;t++)box(x-10,y+t*9,20,1.3,cream)
      }
    }
    shelf(132)
    box(0,148,320,130,'#3d3030')
    for(let row=0;row<2;row++){
      const y=199+row*61
      box(0,y-42,320,4,lamp)
      if(kind==='fiambres'){
        for(let k=0;k<5;k++){
          const x=33+k*64
          if((row+k+Number(alt))%2){
            oval(x,y-7,28,11,'#a33c29');box(x-28,y-25,56,18,'#b8442c')
            oval(x,y-25,28,10,cream);oval(x,y-25,25,9,'#e7bc72')
            box(x-21,y-17,42,8,tile)
          }else{
            oval(x,y-20,27,17,'#812b20',.2);oval(x-12,y-15,16,15,cream)
            oval(x-12,y-15,14,13,'#c16959')
            for(let j=0;j<15;j++)oval(x-21+18*rng(),y-24+rng()*18,1.8,1.6,cream)
          }
        }
      }else if(row===Number(alt)){
        for(let j=0;j<4;j++){
          const x=42+78*j,glaze=pick([chocolate,'#d58259',cream])
          oval(x,y-3,36,5,tile);box(x-30,y-24,60,21,glaze)
          box(x-30,y-12,60,4,glaze===cream?chocolate:cream)
          oval(x,y-24,30,7,glaze)
          for(let t=0;t<7;t++)oval(x-24+8*t,y-25,5,4,cream)
          for(let t=-1;t<=1;t++)oval(x+t*10,y-30,4,4,'#b12727')
        }
      }else for(let j=0;j<4;j++){
        box(j*80+3,y-32,74,35,'#ae9178')
        for(let r=0;r<2;r++)for(let k=0;k<3;k++){
          const x=16+k*24+80*j,v=y-24+r*15
          if((j+Number(alt))%2){
            for(let t=-2;t<=2;t++){
              oval(x+t*4,v+Math.abs(t)*2,4,7-Math.abs(t),'#a14c1c',t*-.41)
              oval(x+t*4,v+Math.abs(t)*2-2,3,4,gold,t*-.41)
            }
          }else{
            oval(x,v,10,7,gold);oval(x,v,6,5,cream);oval(x,v,4,3,'#a13c27')
          }
        }
      }
      shelf(y+2)
    }
    for(const x of [3,311])box(x,139,6,136,brass)
    box(0,274,320,46,brass)
    for(let j=0;j<34;j++)box(j*10,276,3,44,'#150d1538')
    poly('#d6f6ff29',0,143,320,143,320,180,0,220)
  }
  poly('#ebf6ff11',79,0,150,0,31,320,0,320,0,218)
}
