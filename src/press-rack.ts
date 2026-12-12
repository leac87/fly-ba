// Original, undated miniature covers. Mastheads are plain type.
// No headlines, photographs or externally loaded images.
export const stallPanels=['bouquets','front-pages','magazines'] as const
export type StallPanel=typeof stallPanels[number]
export function stallPanel(c:CanvasRenderingContext2D,kind:StallPanel,rng:()=>number,alt:boolean){
  const box=(x:number,y:number,w:number,h:number,color:string)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const oval=(x:number,y:number,w:number,h:number,color:string,a=0)=>{
    c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  const pick=(a:string[])=>a[Math.floor(rng()*a.length)]
  const zinc='#848f8b',paper='#faf1d7',ink='#262a32'
  const petals=alt?['#ffb241','#f38a4e','#fff7cb','#d34546']:['#df494e','#ffc9c8','#ed9cae','#f7efdf','#b9a8db']
  box(0,0,320,320,'#192422')
  if(kind==='bouquets'){
    for(let j=0;j<3;j++){
      const y=102+j*106
      for(let t=0;t<5;t++){
        const x=32+t*64,col=pick(petals)
        box(x-19,y-35,38,36,zinc);box(x-21,y-35,42,5,'#c3cebf')
        box(x-10,y-30,5,29,'#abbcaf')
        for(let k=0;k<14;k++){
          const u=x-29+rng()*58,v=y-57+18*rng()
          oval(u,v,5,21,pick(['#456134','#67814e','#8c9844','#1f442e']),rng()*2-1)
        }
        for(let k=0;k<8;k++){
          const u=x+rng()*48-24,v=y-80+randHeight(k)
          for(let i=0;i<6;i++){
            const a=i*1.047
            oval(u+6*Math.cos(a),v+6*Math.sin(a),6,4,col,a)
          }
          oval(u,v,4,4,k%2?'#bc8728':'#f8da70')
        }
      }
      box(0,y,320,6,'#3d4745')
    }
    return
  }
  function randHeight(i:number){return rng()*13+i*3}
  const press=kind==='front-pages'
  const colors=['#3d5376','#eba635','#b53233','#11889b','#ad5a71','#26704c','#e07537']
  const mast=alt?['Página/12','Olé','Ámbito','Clarín']:['Clarín','LA NACION','Olé','Página/12']
  const mags=alt?['Para Ti','Gente','VIVA','Jardín','Caras','Rolling Stone']:['Caras','VIVA','Gente','Jardín','Para Ti','¡HOLA!']
  const cols=press?2:3,rows=press?2:2
  c.save();c.textAlign='center';c.textBaseline='middle'
  for(let i=0;i<cols*rows;i++){
    c.save()
    c.translate(i%cols*320/cols+2,Math.floor(i/cols)*160+2)
    c.scale((320/cols-5)/140,156/175)
    const accent=pick(colors)
    box(0,0,140,175,press?paper:accent)
    if(press){
      const name=mast[i],sports=name==='Olé'
      box(0,0,140,5,sports?'#b0bd2a':accent)
      c.fillStyle=sports?'#7d9425':name==='LA NACION'?'#23538d':name==='Clarín'?'#ad1923':ink
      c.font=sports?'italic 900 31px Arial':'bold 24px Georgia'
      c.fillText(name,70,20,127)
      box(4,34,132,1.7,ink)
      for(let k=0;k<2;k++)box(7,40+7*k,123-rng()*26,5,ink)
      // A small skyline vignette followed by columns of type.
      box(8,58,91,67,'#7bb7cd')
      for(let k=0;k<9;k++){
        const h=rng()*37+9
        box(8+10*k,125-h,10,h,pick([ink,'#b57256','#826d55','#e5c590']))
      }
      box(103,58,31,17,accent)
      for(let r=0;r<24;r++)for(let k=0;k<4;k++){
        if(k<3&&r<15)continue
        box(7+k*32,79+r*3.75,24+rng()*5,1.7,'#504c47')
      }
    }else{
      const title=mags[i]
      box(6,40,128,118,pick(colors))
      if(title==='Jardín'){
        for(let k=0;k<56;k++)oval(rng()*112+14,rng()*87+57,9,13,pick(petals),rng())
      }else{
        // Abstract cover illustration.
        oval(69,119,54,39,pick(colors))
        oval(70,78,33,43,ink)
        oval(71,83,25,31,'#dfb18b')
        oval(62,61,27,14,ink,-.4)
      }
      c.font='900 35px Arial';c.fillStyle=paper;c.fillText(title,70,23,131)
      box(3,124,69,11,paper);box(3,139,45,8,'#ffe366')
      box(34,151,102,9,paper)
    }
    c.restore()
  }
  c.restore()
}
