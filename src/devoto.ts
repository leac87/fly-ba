import * as T from 'three'
import {Batch,paint,panel,random} from './shapes'

const X=-12308,Z=-499.75,A=.591
const s=Math.sin(A),c=Math.cos(A)
export function schoolFront(x:number,z:number){
  if(Math.abs(x-X)>35||Math.abs(z-Z)>36)return false
  const u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c
  return u>-15.5&&u<21.8&&v> -16&&v<1
}
// The 4441 gate sits off-centre on the school's Pedro Morán frontage.
export function devotoSchool(city:T.Group){
  const group=new T.Group(),b=new Batch(),rng=random(4441)
  group.position.set(X,0,Z)
  group.rotation.y=A
  city.add(group)
  const brick='#a9624b',earth='#a75c44',iron='#302e2a',shadow='#513831',bronze='#b78a54'
  const brickwork=paint(1024,512,ctx=>{
    ctx.fillStyle='#c68f78';ctx.fillRect(0,0,1024,512)
    for(let i=0;i<32;i++)for(let j=-1;j<22;j++){
      const value=Math.floor(150+rng()*29)
      ctx.fillStyle='rgb('+value+' '+(value-63)+' '+(value-84)+')'
      ctx.fillRect((j+(i%2)*.5)*48,16*i,46,14)
    }
  })
  brickwork.wrapS=brickwork.wrapT=T.RepeatWrapping
  const brickMat=new T.MeshLambertMaterial({map:brickwork})
  function wall(u:number,y:number,w:number,h:number,z=.4){
    b.box(u,y,z-.082,w,h,.158,brick)
    const geo=new T.PlaneGeometry(w,h)
    const uv=geo.attributes.uv
    for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*w/5.32,uv.getY(i)*h/2.56)
    const m=new T.Mesh(geo,brickMat)
    m.position.set(u,y,z);m.receiveShadow=true
    group.add(m)
  }
  const fret=paint(256,256,ctx=>{
    ctx.fillStyle='#4b2925';ctx.fillRect(0,0,256,256)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const u=64*i+32,v=64*j+32
      ctx.lineWidth=5;ctx.strokeStyle='#ba775d';ctx.strokeRect(u-31,v-31,62,62)
      for(const a of [-11,11])for(const d of [-11,11]){
        ctx.beginPath();ctx.arc(u+a,v+d,10,0,Math.PI*2);ctx.stroke()
      }
    }
  })
  fret.wrapS=fret.wrapT=T.RepeatWrapping;fret.repeat.set(3,8)
  const ac=paint(128,88,ctx=>{
    ctx.fillStyle='#e1dace';ctx.fillRect(0,0,128,88)
    ctx.fillStyle='#595854';ctx.beginPath();ctx.arc(48,44,36,0,Math.PI*2);ctx.fill()
    ctx.strokeStyle='#a3a3a0';ctx.lineWidth=1.5
    for(let d=8;d<38;d+=4){ctx.beginPath();ctx.arc(48,44,d,0,Math.PI*2);ctx.stroke()}
    ctx.fillStyle='#818583';ctx.fillRect(94,12,24,6)
  })
  function cooler(u:number,y:number){
    b.box(u,y,.672,.98,.688,.58,'#b9b1a7')
    panel(group,ac,u,y,.968,.974,.67,0)
    for(const offset of [-.34,.34])b.box(u+offset,y-.38,.62,.056,.058,.77,iron)
  }
  function windows(u:number,y:number,w:number,n:number,height=1.45){
    b.box(u,y,.198,w+.19,height+.24,.209,'#673e34')
    const size=w/n
    for(let i=0;i<n;i++){
      const cx=u+(i-(n-1)/2)*size
      b.box(cx,y,.315,size-.069,height,.058,rng()<.48?'#907f7c':'#526270')
      if(rng()<.49){
        const shade=rng()*height*.82+.17
        b.box(cx,y+height*.5-shade*.5,.36,size-.03,shade,.046,'#864637')
        for(let t=0;t<shade;t+=.104)b.box(cx,y+height*.5-t,.388,size-.047,.012,.018,shadow)
      }
      b.box(cx,y+.327,.377,size-.046,.043,.033,'#9f7964')
    }
    b.box(u,y-height/2-.071,.39,w+.28,.089,.29,'#b57c65')
    if(y<4)for(let k=-1;k<=1;k++)b.box(u,y+.24*k,.471,w+.11,.035,.046,'#bbb7a5')
  }
  // Three wings step up along the street. Horizontal brick spandrels sit
  // proud of the recessed plaster bands around the windows.
  for(const [lo,hi,top] of [[-15.48,4.14,14.75],[8.75,21.91,16.72]]){
    const u=(lo+hi)/2,w=hi-lo
    b.box(u,top*.5,.037,w,top,.278,earth)
    wall(u,.824,w,1.36)
    wall(u,5.18,w,2.19)
    wall(u,9.053,w,2.09)
    wall(u,12.85,w,1.69)
    if(top>16)wall(u,16.21,w,.99)
    b.box(u,top,.218,w,.146,.65,'#9c7864')
    for(let k=lo+1;k<hi-.6;k+=2.61){
      if(k<10.82&&k>3.6)continue
      b.box(k,.82,.429,1.65,.784,.126,'#4f312c')
      for(let n=0;n<7;n++)b.box(k,.517+.101*n,.513,1.616,.048,.061,'#8f4837')
    }
    for(let k=lo+1.77;k<hi-.77;k+=3.87){
      if(k> -5&&k<3)continue
      b.box(k,4.99,.849,.056,.072,.95,iron)
      b.box(k,5.02,1.331,.328,.113,.22,iron)
    }
  }
  for(const [u,w,n] of [[-12.6,4.4,4],[-8.2,2.1,2],[-2.12,4.34,4],[2.27,1.3,1],[12.14,3.75,4],[17.36,4.87,4],[20.77,1.28,1]]){
    windows(u,3.433,w,n,1.118)
  }
  for(const y of [7.106,10.995]){
    for(const [u,w,n] of [[-12.54,3,3],[-7.02,3,3],[-1.83,3.3,3],[1.67,2.7,3],[10.81,2.15,2],[14.47,2.71,2],[17.98,2.09,2],[20.68,1.5,1]]){
      windows(u,y,w,n)
    }
  }
  for(const u of [11.56,15.44,19.77])windows(u,14.699,2.46,3,1.42)
  for(const [u,y] of [[-10.27,7.39],[-4.36,7.29],[3.5,10.63],[9.78,5.38],[13.1,2.74],[16.13,10.27],[18.23,6.75],[12.95,10.26],[-3.79,3.49]])cooler(u,y)
  b.box(-5.84,1.352,.471,1.84,2.56,.21,'#7f5031')
  for(let n=-6;n<=6;n++)b.box(-5.84+n*.137,1.365,.594,.015,2.34,.027,shadow)
  b.box(-5.84,1.413,.631,.06,.34,.066,bronze)
  // Central perforated panel, deep overhang, vestibule and metalwork.
  wall(6.451,9.147,4.71,10.2,.586)
  panel(group,fret,6.4,8.289,.61,3.02,7.91,0)
  b.box(6.46,3.693,.442,5.84,.61,.32,shadow)
  b.box(6.43,3.981,1.38,10.58,.28,2.27,'#282724')
  b.box(6.43,4.144,1.39,10.66,.069,2.3,'#7b5848')
  b.box(6.43,1.971,.067,4.89,3.71,.265,shadow)
  b.box(7.82,1.744,.281,3.627,3.25,.207,'#1b292d')
  for(const u of [6.131,7.782,9.423])b.box(u,1.714,.419,.07,3.24,.06,iron)
  for(const u of [4.04,6.52,9.77])wall(u,2.049,.489,3.897,.51)
  b.box(6.293,.209,.88,6.62,.143,1.25,'#c2b6a6')
  for(let k=-9;k<=9;k++)b.box(6.44+k*.17,1.54,1.291,.05,2.56,.081,'#302e28')
  for(const u of [2.923,4.82,8.06,9.771])b.box(u,1.55,1.291,.068,2.58,.084,'#292b23')
  for(const y of [.322,2.781])b.box(6.35,y,1.307,6.943,.113,.16,'#544e40')
  const name=paint(512,384,ctx=>{
    const gold='#f0c679'
    ctx.font='bold 51px Arial';ctx.textAlign='center';ctx.fillStyle=gold
    ctx.shadowColor='#1f1d17';ctx.shadowBlur=4;ctx.shadowOffsetY=2
    ctx.fillText('VILLA DEVOTO SCHOOL',256,55,484)
    ctx.font='bold 47px Arial';ctx.fillText('1908  2008',256,119)
    ctx.beginPath();ctx.moveTo(256,158);ctx.lineTo(343,179);ctx.quadraticCurveTo(344,291,256,353)
    ctx.quadraticCurveTo(172,292,167,179);ctx.closePath()
    ctx.lineWidth=10;ctx.strokeStyle=gold;ctx.stroke()
    ctx.font='bold 67px Georgia';ctx.fillText('VDS',256,272,133)
  })
  panel(group,name,6.44,1.551,1.359,3.089,2.26,0,0,true)
  const emblem=paint(256,256,ctx=>{
    ctx.fillStyle='#294339';ctx.fillRect(0,0,256,256)
    ctx.fillStyle='#bdc2ac';ctx.font='bold 112px Georgia';ctx.textAlign='center';ctx.fillText('VDS',128,166,224)
  })
  b.box(6.42,13.11,.703,1.88,1.88,.31,'#253c34')
  panel(group,emblem,6.42,13.11,.869,1.75,1.75,0)
  b.box(2.57,6.86,1.13,.053,3.69,.05,'#746054',0,.371)
  for(let i=0;i<3;i++)b.box(1.721,8.21-.33*i,1.706,1.723,.341,.04,i===1?'#f7f1df':'#83bfde')
  b.box(1.721,7.88,1.743,.163,.166,.04,'#d3a244')
  b.box(3.393,.581,1.014,1.731,.84,.53,brick)
  for(let i=0;i<7;i++)b.crown(2.77+.206*i,1.038,1.04,.235,.19+.19*rng(),.241,i%2?'#566d36':'#689048')
  b.box(3.05,.182,4.65,37,.125,.189,'#e2bf5b')
  b.mount(group)
}

