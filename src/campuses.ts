import type {Campus} from './atlas'
import type {Finish} from './displays'
type Block=(u:number,y:number,v:number,w:number,h:number,d:number,color:string,tilt?:number)=>void
type Lettering=(u:number,y:number,v:number,w:number,h:number,text:string,base:string,ink:string,caption?:string,school?:boolean)=>void
type Surface=(u:number,y:number,v:number,w:number,h:number,finish:Finish,alt?:boolean)=>void
const iron='#283136',cement='#bfb39e'
export function schoolTrim(campus:Campus|undefined,w:number,height:number,glassH:number,base:string,block:Block,face:Surface){
  if(!campus||w<3.4)return
  const [style,primary]=campus
  const pre=style==='infant'
  const edge=pre?'#478c92':primary?'#d1bd9e':'#b9a890'
  const col=Math.min(w*.076,.73)
  const top=glassH+.983
  for(const side of [-1,1]){
    const u=side*(w-col)/2
    block(u,(top+.14)/2,.392,col,top-.14,.336,edge)
    for(const y of [.375,top-.23])block(u,y,.461,col+.087,.344,.395,edge)
    if(pre){
      for(let j=0;j<8;j++)block(u,.63+.32*j,.572,col*.89,.298,.055,['#e66748','#f3be43','#e4dbae','#479abd'][j%4])
    }else if(style==='private'){
      face(u,(top+.18)/2,.574,col-.053,top-.856,'brick',side===1)
    }else{
      for(let j=.73;j<top-.438;j+=.31)block(u,j,.568,col,.017,.017,'#897964')
    }
  }
  if(primary&&height>top+.483){
    block(0,top+.25,.28,w+.14,.29,.62,edge)
    block(0,top+.411,.38,w+.21,.08,.768,cement)
    for(let u=-w/2+.57;u<w/2-.18;u+=.42)block(u,top+.261,.619,.197,.21,.131,'#ddceaf')
  }
  if(pre){
    for(let i=0;i<16;i++)block((i/16-.46875)*w,glassH+.031,1.517,w/16,.214,.092,['#db634c','#f0b842','#619e86','#558abc'][i%4])
  }else if(w>6){
    for(const side of [-1,1]){
      const u=side*(w/2-col*.51)
      block(u,2.42,.677,.202,.455,.255,iron)
      block(u,2.42,.717,.167,.353,.247,'#fff3c6')
    }
  }
  block(0,.152,.604,w-.115,.081,.954,'#b3a99a')
  block(0,.21,.909,w-.23,.057,.287,base)
}

// Ayacucho at Vicente López. A raised gallery, checkerboard retaining wall,
// dark railing and angled sun screens distinguish the school from its neighbours.
export function castelli(block:Block,sign:Lettering){
  const green='#6b9e7a',frame='#477558'
  const width=18.12
  block(0,4.26,.204,width,8.48,.618,cement)
  block(0,.827,1.346,width,1.359,1.88,'#878477')
  for(let i=0;i<28;i++)for(let k=0;k<3;k++){
    const tone=['#988f76','#c2bc9d','#bbaa93','#929079','#beb9ad','#958d77','#afa593','#d5cec0'][(i*17+7*k+Math.floor(i/5))%8]
    block(-8.75+i*.5,.384+k*.429,2.303,.489,.417,.101,tone)
  }
  for(let i=0;i<6;i++){
    const u=(i-2.5)*3
    block(u,2.691,.533,2.94,2.38,.139,green)
    block(u,2.977,.622,2.83,1.59,.107,'#253735')
    block(u,3.373,.709,2.89,.056,.098,frame)
    for(const dir of [-1,1]){
      const rail=u+dir*.709
      block(rail,2.678,.705,.053,2.322,.099,frame)
      block(rail,2.807,.695,.593,.914,.039,'#594f40')
    }
    block(u,2.699,.735,.084,2.378,.092,frame)
    block(u,3.882,1.051,3,.215,1.815,'#aba18d')
    block(u,4.527,1.165,2.92,1.036,.204,'#8a867c')
    block(u,6.421,1.155,2.966,2.751,.199,'#485964')
    for(let j=0;j<14;j++)block(u,5.386+j*.131,1.489,2.958,.044,.264,'#bdbcb4',-.273)
    for(const s of [-1,1])block(u+s*.736,6.419,1.627,.04,2.81,.048,'#b6b5ad')
    for(let j=0;j<3;j++)block(u,5.034+j*1.39,1.623,2.986,.06,.066,'#d5ccc2')
  }
  for(let j=-3;j<=3;j++){
    block(j*3,6.01,1.26,.12,4.34,.793,'#c3b699')
    if(j%2)block(j*3,2.742,1.717,.162,2.481,.201,'#c6bda4')
  }
  block(0,8.077,1.22,width,.373,.934,'#c3b69f')
  block(0,8.383,1.26,width+.058,.19,1.089,'#d6d0c1')
  // Steps descend parallel to the street behind the iron fence.
  for(let j=0;j<7;j++){
    const h=1.36-j*.19
    block(5.193+j*.349,.143+h*.5,2.127,.35,h,1.92,'#a3a19c')
  }
  for(let j=0;j<=116;j++){
    const u=-8.98+j*.154
    const h=u<5?1.5:Math.max(.137,1.5-.545*(u-5))
    block(u,h+.915,2.909,j%12===0?.064:.028,1.841,.04,iron)
  }
  for(const h of [.188,1.09,1.686]){
    block(-1.985,1.5+h,2.914,14,.046,.074,iron)
    block(8.29,.151+h,2.93,1.487,.047,.071,iron)
    for(let j=0;j<8;j++)block(5.165+j*.315,1.426+h-.17*j,2.914,.342,.066,.077,iron)
  }
  sign(-2.43,3.561,2.966,2.962,.643,'JUAN JOSÉ CASTELLI','#133452','#fffbea','ESCUELA Nº 1  ·  D.E. 1',true)
  sign(7.61,1.641,2.986,.448,.222,'1680','#1d354b','#fefffc')
}
