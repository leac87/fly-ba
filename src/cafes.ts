import type {Bar} from './notables'
import type {Finish} from './displays'

// Painted joinery, enamel, lettering, and recessed panels.
const colors={
  cedar:['#613629','#45271f','#ffe6a6','#975536'],
  green:['#204f40','#11342d','#ffefbd','#276655'],
  wine:['#733532','#571c25','#ffebc4','#974139'],
  ebony:['#302e2e','#1f2023','#efce80','#534238'],
  ivory:['#ede2cb','#f2e5c8','#633329','#673532'],
  pink:['#ec9c90','#f3ac9e','#812132','#be665f'],
  azure:['#29767a','#195960','#fff2cf','#478f86'],
  violet:['#672438','#55182c','#f8d795','#873948'],
  yellow:['#893425','#f2b739','#7b1917','#b84731']
}
const covers:Record<string,string>={green:'#175341',red:'#b03133',stripe:'#be3636',cream:'#d4ba8b',black:'#272626',wine:'#81203a'}
const brass='#cda360',wood='#482b21',stone='#d8c4a6'
type Ctx=CanvasRenderingContext2D
export function lettering(c:Ctx,w:number,bar:Bar){
  const [site,,label,paint,font]=bar
  const ink=site===19180?'#ff473e':colors[paint][2]
  const accent=['ivory','pink','yellow'].includes(paint)?'#a86237':'#ddac5d'
  c.strokeStyle=accent;c.lineWidth=1.25;c.strokeRect(5,4,w-10,56)
  if(font==='roman'||font==='script'){
    c.lineWidth=.7;c.strokeRect(8,7,w-16,50)
  }
  const ornaments=w>238||w>167&&label.length<10
  function motif(){
    c.fillStyle=accent;c.strokeStyle=accent
    if(site===3758){
      for(const [x,y,color] of [[0,-8,'#fff8de'],[-8,6,'#f2c04a'],[8,6,'#ce3127']] as const){
        c.fillStyle=color;c.beginPath();c.arc(x,y,7.5,0,7);c.fill()
        c.fillStyle='#ffffffae';c.beginPath();c.arc(x-2,y-3,1.8,0,7);c.fill()
      }
    }else if(site===1982){
      c.lineWidth=3;c.beginPath();c.arc(0,0,16,0,7);c.stroke()
      for(let i=0;i<3;i++){c.rotate(Math.PI*2/3);c.fillRect(-1,0,2,15)}
      c.beginPath();c.arc(0,0,5,0,7);c.fill()
    }else if(site===5013){
      c.fillStyle='#161214';c.beginPath();c.ellipse(0,6,8,12,0,0,7);c.fill()
      c.beginPath();c.moveTo(-6,-3);c.lineTo(-8,-18);c.lineTo(-2,-13);c.lineTo(3,-13);c.lineTo(7,-18);c.lineTo(6,-3);c.fill()
      c.strokeStyle=c.fillStyle;c.lineWidth=3;c.beginPath();c.moveTo(-4,16);c.quadraticCurveTo(-21,15,-13,-5);c.stroke()
      c.fillStyle=ink;c.fillRect(-4,-9,2,2);c.fillRect(2,-9,2,2)
    }else if(site===2102){
      c.beginPath();c.moveTo(-10,15);c.quadraticCurveTo(-4,-5,-5,-14);c.lineTo(5,-13);c.lineTo(17,-7);c.lineTo(16,-4);c.lineTo(5,-4);c.lineTo(2,3);c.lineTo(6,15);c.fill()
      c.fillStyle=wood;c.fillRect(3,-11,2,2)
    }else if(font==='deco'||font==='inline'){
      for(let j=-1;j<=1;j++)c.fillRect(-12,j*6-1,25-7*Math.abs(j),2.3)
    }else{
      c.lineWidth=1.8
      for(let k=0;k<2;k++){
        c.scale(1,-1);c.beginPath();c.moveTo(-14,0);c.bezierCurveTo(4,1,17,17,5,19);c.bezierCurveTo(-3,19,-1,10,4,13);c.stroke()
        c.beginPath();c.ellipse(10,5,8,2.5,.43,0,7);c.fill()
      }
      c.fillStyle=ink;c.beginPath();c.arc(-4,0,3,0,7);c.fill()
    }
  }
  if(ornaments)for(const side of [-1,1]){
    c.save();c.translate(w/2+side*(w/2-30),32);c.scale(-side,1);motif();c.restore()
  }
  const space=w-(ornaments?110:24)
  const fontStyle=font==='script'?'italic bold 44px Georgia':font==='roman'?'bold 37px Georgia':font==='inline'?'900 38px Arial':'bold 36px "Trebuchet MS", Arial'
  c.font=fontStyle
  const text=font==='script'?label:label.toUpperCase()
  const draw=(s:string,y:number)=>{
    c.save();c.translate(w/2,y);c.scale(Math.min(1.26,space/c.measureText(s).width),1)
    c.fillStyle='#24090077';c.fillText(s,1.4,2)
    c.fillStyle=ink;c.fillText(s,0,0)
    if(font==='inline'&&space>160){c.lineWidth=.76;c.strokeStyle=colors[paint][1];c.strokeText(s,0,0)}
    c.restore()
  }
  if(space<text.length*8.5&&text.includes(' ')){
    const list=text.split(' '),index=Math.ceil(list.length/2)
    c.font=fontStyle.replace(/\d+px/,'23px')
    draw(list.slice(0,index).join(' '),22);draw(list.slice(index).join(' '),45)
  }else draw(text,34)
}

// Shared interior tiles. The upper glass runs separately from the shop windows.
export function saloon(c:Ctx,alt:boolean,rng:()=>number,transom:boolean){
  const rect=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const dot=(x:number,y:number,w:number,h:number,col:string)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
  if(transom){
    rect(0,0,320,320,'#2a2325')
    for(let j=0;j<5;j++)for(let i=0;i<15;i++){
      const swatch=['#e7b662','#7da9b1','#bb4b67','#966389','#eab96d']
      rect(i*21.33+1.5,j*64+5,18,54,j%4===0||i%7===0?swatch[(i+j)%5]:alt?'#e3c699':'#92a89b')
    }
    for(let i=0;i<3;i++){
      c.save();c.translate(52+108*i,160);c.scale(1,3)
      for(let j=0;j<8;j++){
        c.rotate(Math.PI/4);dot(0,19,9,14,'#472838');dot(0,19,7,12,alt?'#a54874':'#b5d1cd')
      }
      dot(0,0,13,13,'#41232a');dot(0,0,10,10,'#efae47');c.restore()
    }
    return
  }
  const wall=c.createLinearGradient(0,0,0,320)
  wall.addColorStop(0,'#281d1a');wall.addColorStop(.35,alt?'#aa7749':'#7d5131');wall.addColorStop(1,'#302019')
  c.fillStyle=wall;c.fillRect(0,0,320,320)
  for(let i=0;i<6;i++){
    rect(i*61-12,35,54,122,'#38211b')
    if(alt){
      rect(i*61-8,43,46,80,'#bd8850');rect(i*61-5,47,40,72,'#513831')
      dot(i*61+15,70,10,14,'#c59764');dot(i*61+15,105,16,14,'#251e1d')
    }else for(let j=0;j<3;j++)for(let k=0;k<5;k++){
      const x=i*61-10+k*10,y=61+33*j,h=12+7*rng()
      const shade=['#9a542d','#46513b','#282321','#895131'][Math.floor(rng()*4)]
      rect(x+2,y-h-6,3,9,shade);rect(x,y-h,7,h,shade);rect(x+1,y-10,6,7,'#ceaa77')
    }
  }
  if(!alt)for(let j=0;j<3;j++)rect(0,61+33*j,320,3,'#bd8649')
  rect(0,151,320,60,'#703c2a');rect(0,149,320,5,'#d7a36f')
  for(let j=0;j<9;j++)rect(j*39,159,35,48,'#462119')
  for(let j=0;j<6;j++)for(let i=-1;i<12;i++){
    rect((i+.5*(j%2))*30,211+j*19,30,19,(i+j)%2?'#866e59':'#352b26')
  }
  for(const x of alt?[57,242]:[156]){
    const y=alt?65:52
    rect(x-1,0,2,y,'#361d1b')
    const glow=c.createRadialGradient(x,y,5,x,y,67)
    glow.addColorStop(0,'#ffb737b8');glow.addColorStop(1,'#ffb73700')
    c.fillStyle=glow;c.fillRect(x-68,y-68,136,136)
    dot(x,y,21,15,'#fff2b2');rect(x-8,y-15,16,3,brass);dot(x,y+16,4,3,brass)
  }
  for(const x of alt?[126]:[49,251]){
    rect(x-6,216,12,82,'#292322');dot(x,295,34,7,'#211c1b')
    dot(x,217,71,14,'#342525');dot(x,213,71,13,'#ecd4ab')
    for(const side of [-1,1]){
      const a=x+side*63
      for(const k of [-14,14])rect(a+k,202,5,118,'#38201b')
      dot(a+2,246,24,7,'#532b19');dot(a+2,201,18,7,'#532b19')
      dot(x+side*22,211,13,3,'#fef3d3');rect(x+side*22-6,200,12,11,'#fff3d5')
    }
  }
  rect(0,0,320,320,'#224b682e')
  c.transform(1,0,-.43,1,0,0)
  for(const x of [144,177,395])rect(x,0,x===177?56:15,320,'#bfe1ed18')
}

export type Block=(u:number,y:number,v:number,w:number,h:number,d:number,color:string,rx?:number,rz?:number)=>void
export type Round=(u:number,y:number,v:number,w:number,h:number,d:number,color:string)=>void
type Panel=(u:number,y:number,v:number,w:number,h:number,finish:Finish,alt?:boolean)=>void
type Sign=(u:number,y:number,v:number,w:number,h:number,name:string,bg:string,ink:string)=>void

export function cafeFront(bar:Bar,secondary:boolean,w:number,height:number,detached:boolean,
  block:Block,oval:Round,face:Panel,sign:Sign){
  const [id,,name,palette,font,cover]=bar
  const [wall,enamel,ink,trim]=colors[palette]
  const ornate=palette==='violet'||id===28964||id===3947||id===16148
  const short=height<3.01
  const high=ornate?4.26:Math.max(3.73,Math.min(4.03,height))
  const glazed=ornate||id===2555||id===2102
  const timber=palette==='cedar'||id===2574||id===2736||id===3988||id===15050
  const frame=timber?wood:palette==='pink'?'#76281e':palette==='yellow'?'#e7ad37':wall
  const masonry=[2574,3988,20238,15050,2736,28964,20553,3947,3983,29928].includes(id)
  const finish=palette==='pink'?wall:id===15050?'#ede6d9':masonry?'#cabb9f':wall
  const sill=high-.98,top=sill-.12
  const n=Math.max(1,Math.round(w/(ornate?2.04:masonry?2.73:id%3===1?2.16:2.52))),bay=w/n
  const door=secondary?-1:Math.floor(n/2)
  if(detached)block(0,high/2,-.867,w,high,1.94,wall)
  block(0,high/2,.067,w,high,.24,finish)
  if(short){
    block(0,high-.65,-.48,w,1.52,1.19,finish)
    block(0,high+.02,-.31,w,.135,1.52,stone)
  }
  if(masonry||palette==='pink'){
    const h=masonry?high+1.12:high+.75
    block(0,(h+high)/2,.075,w,h-high,.35,finish)
    block(0,h,.123,w,.126,.67,finish)
    block(0,h+.108,.136,w,.094,.73,stone)
    block(0,h-.138,.118,w,.051,.52,stone)
    for(let j=0;j<=n;j++){
      const x=(j/n-.5)*(w-.35)
      block(x,h-.486,.235,.234,.729,.315,finish)
      for(let k=0;k<4;k++)block(x,h-.254-k*.111,.339-k*.019,.286-.033*k,.089,.24,stone)
    }
    if(masonry)for(let j=0;j<n;j++){
      const x=(j+.5)*bay-w/2
      block(x,h-.572,.266,bay-.56,.457,.112,stone)
      block(x,h-.572,.341,bay-.695,.327,.063,finish)
      oval(x,h-.572,.393,.148,.137,.055,stone)
    }
  }
  block(0,.287,.222,w,.303,.12,wood)
  block(0,sill-.05,.267,w,.125,.227,trim)
  for(let j=0;j<n;j++){
    const u=(j+.5)*bay-w*.5,entry=j===door,low=entry?.264:.651
    const rail=top-(glazed?.57:timber?.37:.24)
    face(u,(rail+low)/2,.207,bay-.181,rail-low,'saloon',!!((j+id)%2))
    if(glazed)face(u,(rail+top)/2,.21,bay-.181,top-rail,'leaded',ornate)
    else{
      block(u,(rail+top)/2,.208,bay-.18,top-rail,.041,timber?'#745743':'#425458')
      const panes=timber?6:3
      for(let k=1;k<panes;k++)block(u+(k/panes-.5)*(bay-.18),(rail+top)/2,.264,.036,top-rail,.075,frame)
    }
    block(u,rail,.271,bay-.124,.072,.13,trim)
    block(u,rail-.052,.321,bay-.14,.018,.06,brass)
    for(const dir of [-1,1]){
      const x=u+dir*(bay/2-.067)
      block(x,(top+.13)/2,.265,.114,top-.13,.197,frame)
      if(masonry){
        block(x,(top+.13)/2,.336,.14,top-.13,.138,finish)
        for(let k=0;k<8;k++)block(x,.62+k*.246,.408,.137,.014,.038,stone)
      }
      block(x,(top+.13)/2,.368,.048,top-.17,.029,trim)
      block(x,top-.161,.342,.13,.187,.16,trim)
      block(x,top-.058,.35,.135,.041,.205,brass)
      block(x,.384,.317,.122,.451,.202,trim)
    }
    if(entry){
      block(u,.183,.41,bay-.1,.09,.46,stone)
      block(u,.403,.254,bay-.19,.242,.081,trim)
      block(u,rail/2+.125,.276,.073,rail-.25,.127,wood)
      for(const dir of [-1,1]){
        block(u+.126*dir,1.319,.387,.032,.491,.057,brass)
        for(const y of [1.11,1.53])block(u+.126*dir,y,.324,.049,.05,.137,brass)
      }
      if(id===28964||id===16148||id===2575){
        for(let k=-5;k<=5;k++){
          const t=k*Math.PI/11,r=bay*.427
          block(u+r*Math.sin(t),rail+r*(Math.cos(t)-.5),.377,bay*.138,.094,.11,brass,0,-t)
        }
      }
    }else{
      block(u,.547,.311,bay-.11,.096,.299,trim)
      block(u,.616,.314,bay-.12,.07,.28,stone)
      for(const dir of [-1,1]){
        const x=u+dir*bay*.217
        block(x,.365,.266,bay*.401,.266,.103,trim)
        block(x,.365,.331,bay*.342,.19,.043,wall)
        if(font==='roman'||ornate||timber)block(x,(rail+.64)/2,.246,.037,rail-.64,.091,wood)
      }
      if(palette==='pink'||palette==='yellow'||id===22790){
        for(const side of [-1,1]){
          const x=u+side*(bay/2-.245)
          block(x,1.42,.362,.255,1.65,.112,frame)
          for(let k=0;k<13;k++)block(x,.705+k*.119,.428,.217,.044,.061,trim,.4)
        }
      }else if(id===3758||id===3983||id===28363){
        // Draw velvet panels back to leave a view into the room.
        for(let k=0;k<7;k++)for(const side of [-1,1]){
          const h=(rail-low)*(1-.124*k)
          block(u+side*(bay*.44-k*.053),rail-h/2,.237,.068,h,.043,k%2?'#86242c':'#6f1623')
        }
      }
      block(u,1.046,.359,bay-.18,.028,.032,brass)
      for(const dir of [-1,1])block(u+dir*(bay/2-.126),1.046,.311,.05,.049,.128,brass)
    }
    if(id===15050){
      for(let p=-2;p<=2;p++){
        const x=u+p*bay*.164
        const tint=['#be3531','#417baf','#193354','#e1b340','#f1ecdb'][(p+j+2)%5]
        for(let t=0;t<6;t++)block(x,rail-.096-t*.055,.332,(6-t)*bay*.024,.057,.024,t===1?'#fcda88':tint)
      }
    }
    if(j===0||j===door||j===door+1||j===n-1){
      const x=u+(j===n-1?1:-1)*(bay/2-.113)
      block(x,2,.481,.074,.078,.39,wood)
      block(x,2.074,.627,.148,.089,.142,brass)
      oval(x,2.209,.627,.133,.153,.133,'#ffe2a0')
      block(x,2.369,.627,.083,.038,.079,brass)
    }
  }
  for(const [y,d,h,col] of [[sill,.38,.071,brass],[high-.09,.44,.125,trim],[high,.52,.065,wall],[high+.045,.55,.037,stone]] as const)
    block(0,y,.237,w,h,d,col)
  if(!secondary||w>=7.7){
    // The inscription on a return belongs to the same address.
    block(0,sill+.422,.348,w-.05,.868,.391,enamel)
    sign(0,sill+.422,.551,w-.112,.85,name,enamel,ink)
  }
  else{
    block(0,sill+.422,.31,w,.865,.362,finish)
    block(0,sill+.422,.515,w-.36,.558,.052,trim)
    block(0,sill+.422,.555,w-.49,.439,.037,frame)
    for(let j=0;j<n;j++){
      const x=(j+.5)*bay-w/2
      oval(x,sill+.422,.58,.149,.149,.063,brass)
      for(const side of [-1,1])block(x+side*bay*.21,sill+.422,.605,bay*.228,.031,.044,brass)
    }
  }
  if(cover){
    const col=covers[cover],length=Math.min(1.42,.74+w*.136),v=.39+length
    const count=Math.ceil(w/.344),step=w/count
    const end=sill-.337
    block(0,sill-.182,.39+length/2,w,.074,Math.hypot(length,.32),col,Math.atan(.32/length))
    for(let j=0;j<count;j++){
      const u=(j+.5)*step-w/2,stripe=j%2===0&&cover==='stripe'
      const tint=stripe?'#fff4dd':col
      if(stripe)block(u,sill-.136,.39+length/2,step,.024,Math.hypot(length,.32),tint,Math.atan(.32/length))
      block(u,end-.072,v,step,.183,.066,tint)
      oval(u,end-.151,v,step*.51,.081,.036,tint)
      block(u,end-.127,v+.037,step,.013,.014,cover==='cream'?wood:'#f4dfb1')
    }
    for(let i=0;i<=n;i++)block(i*(w-.18)/n-(w-.18)/2,end-.076,.39+length/2,.038,.036,length,wood,-.086)
  }
  if(id===22790){
    block(-w*.41,.514,.834,.149,.776,.156,'#681f1e')
    block(-w*.41,1.15,.834,.439,.684,.362,'#c83221')
    oval(-w*.41,1.494,.834,.265,.096,.22,'#b7291b')
    block(-w*.41,1.305,1.022,.305,.072,.041,wood)
    block(-w*.41,1.09,1.022,.247,.168,.041,stone)
  }
  return (door+.5)*bay-w/2
}
