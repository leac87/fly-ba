import * as T from 'three'
import {Batch,panel,paint} from './shapes'
import {Displays} from './displays'

const pi=Math.PI,cream='#eedec6',slate='#303639',warm='#d3b07b',glass='#3e4d56',umber='#49312a'
const white='#ede8dc',shadow='#c6b49c',bronze='#af8b54',green='#255243'
export function avenueFront(x:number,z:number){
  return x>268.9&&x<284.62&&z>553&&z<567||x> -1129&&x< -1104&&z> -920&&z< -908
}
function letters(text:string,ink:string,style:string,curve=0,outline=false){
  return paint(1024,256,c=>{
    c.textAlign='center';c.textBaseline='middle'
    c.font=style+' '+(curve?110:156)+'px Georgia'
    c.shadowColor='#171716a6';c.shadowOffsetX=3;c.shadowOffsetY=4;c.shadowBlur=3
    c.fillStyle=ink;c.strokeStyle='#311911';c.lineWidth=7
    if(curve){
      const tracking=970/text.length
      for(let i=0;i<text.length;i++){
        const x=(i+.5)*tracking-485
        c.save();c.translate(512+x,75+curve*x*x/235225)
        c.rotate(Math.atan(2*curve*x/235225))
        if(outline)c.strokeText(text[i],0,0,tracking*.97)
        c.fillText(text[i],0,0,tracking*.97);c.restore()
      }
    }else c.fillText(text,512,143,970)
  })
}

function frame(city:T.Group,x:number,z:number,angle:number){
  const group=new T.Group(),b=new Batch(),inside=new Displays()
  group.position.set(x,0,z);group.rotation.y=angle;city.add(group)
  const box=(u:number,y:number,v:number,w:number,h:number,d:number,tint:string,rot=0)=>b.box(u,y,v,w,h,d,tint,0,0,rot)
  function arch(u:number,y:number,v:number,rx:number,ry:number,t:number,color:string,start=0){
    const n=32
    for(let k=0;k<n;k++){
      const a=start+(pi-2*start)*(k+.5)/n
      const tx=rx*Math.sin(a),ty=ry*Math.cos(a)
      box(u+rx*Math.cos(a),y+ry*Math.sin(a),v,Math.hypot(tx,ty)*(pi-2*start)/n*1.12,t,.216,color,-Math.atan2(ty,tx))
    }
  }
  function railing(u:number,y:number,v:number,w:number,color:string=slate){
    for(const h of [0,.116,.78,.899])box(u,y+h,v,w,.049,.066,color)
    const n=Math.round(w/.167)
    for(let j=0;j<=n;j++){
      const at=u+(j/n-.5)*w
      box(at,y+.443,v,j%6?.026:.062,.913,.043,color)
      if(j%2===0)b.oval(at,y+.401,v,.062,.111,.047,color)
    }
  }
  function tallWindow(u:number,y:number,v:number,w:number,h:number,trim:string){
    box(u,y,v,w+.28,h+.183,.16,shadow)
    box(u,y,v+.082,w,h,.074,glass)
    for(let i=-1;i<=1;i++)box(u+i*w*.5,y,v+.155,.067,h,.079,trim)
    for(const k of [-.43,-.17,.218,.451])box(u,y+h*k,v+.156,w,.051,.077,trim)
    box(u,y-h*.5-.13,v+.181,w+.527,.187,.466,trim)
    box(u,y+h*.5+.118,v+.201,w+.445,.154,.421,trim)
  }
  return {b,inside,group,box,arch,railing,tallWindow,done:()=>{b.mount(group);inside.mount(group)}}
}

function tortoni(city:T.Group){
  const {b,inside,group,box,arch,railing,tallWindow,done}=frame(city,276.86,566.06,.033)
  const width=15.187
  box(0,7.077,.09,width,14.125,.776,'#d4c5ae')
  for(const y of [4.697,4.912,9.487,13.581,13.86,14.062])box(0,y,.63,width+.16,.183,.621,cream)
  for(let n=0;n<12;n++)box(0,5.084+n*.346,.508,width,.031,.064,'#948474')
  for(const u of [-5.605,-1.843,1.843,5.605]){
    tallWindow(u,7.167,.602,2.514,3.116,cream)
    tallWindow(u,11.608,.51,2.147,2.974,cream)
    railing(u,5.373,1.022,2.726)
    railing(u,9.943,1.055,2.402)
    for(const h of [9.011,9.211]){
      box(u,h,.692,2.422,.102,.201,cream)
      box(u,h,.823,.371,.177,.116,shadow)
    }
  }
  for(const u of [-7.227,-3.722,0,3.722,7.227]){
    box(u,7.176,.635,.607,4.581,.383,cream)
    for(let k=0;k<12;k++)box(u,5.25+k*.348,.861,.657,.311,.12,k%2?'#dccab1':'#e1d0b9')
    box(u,2.47,.552,.711,4.831,.499,cream)
    box(u,.734,.664,.757,1.101,.547,'#38332d')
    box(u,4.155,.659,.871,.242,.642,shadow)
  }
  for(const [idx,u] of [-5.576,-1.871,1.871,5.576].entries()){
    box(u,2.297,.541,2.99,4.293,.247,umber)
    inside.add(u,2.046,.692,0,2.696,3.614,idx===0?'lobby':'coffee',idx%2===0)
    for(const off of [-1.31,-.438,.438,1.31])box(u+off,2.031,.761,.118,3.657,.119,umber)
    for(const y of [.468,.82,2.914,3.648])box(u,y,.792,2.788,.151,.163,umber)
    box(u,.516,.801,2.824,.619,.127,'#42231b')
    for(const t of [-1,0,1])box(u+t*.882,.539,.877,.737,.47,.031,'#613c27')
    for(const t of [-1,1])box(u+t*.379,1.318,.919,.048,.61,.157,bronze)
  }
  // Double-leaf central entry and transom under the marquee.
  box(0,2.078,.937,2.193,3.957,.211,umber)
  for(const side of [-1,1]){
    const u=side*.497
    box(u,2.315,1.056,.882,2.417,.092,'#29383b')
    inside.add(u,2.34,1.114,0,.787,2.211,'lobby')
    box(u,.713,1.087,.801,.642,.064,'#6e402c')
    box(u,3.064,1.149,.902,.071,.073,bronze)
    box(side*.151,1.433,1.166,.037,.633,.161,warm)
  }
  box(0,3.67,1.08,1.871,.257,.098,'#241d19')
  panel(group,letters('829',warm,'bold'),0,3.677,1.146,.77,.231,0,0,true)
  // Verdigris canopy, glass fringe and pendant globes.
  box(0,4.41,1.599,15.47,.196,2.435,green)
  box(0,4.213,2.723,15.518,.395,.148,'#698675')
  for(let k=-47;k<=47;k++){
    box(k*.164,4.217,2.811,.029,.421,.063,green)
    if(k%2===0)b.spire(k*.164,4.672,2.715,.048,.383,green)
  }
  for(const u of [-6.75,-3.724,0,3.724,6.75]){
    box(u,3.972,2.157,.044,.726,.045,slate)
    b.oval(u,3.562,2.161,.173,.209,.173,'#fdf0cd')
    box(u,3.918,1.439,.112,.127,1.989,green)
  }
  box(0,4.355,2.903,4.799,1.051,.129,green)
  arch(0,4.293,2.928,2.47,.852,.114,bronze)
  const crest=paint(1024,256,c=>{
    c.strokeStyle='#ddbe80';c.lineWidth=7;c.strokeRect(20,9,984,238)
    c.fillStyle='#e7b877';c.textAlign='center'
    c.font='bold 52px Georgia';c.fillText('GRAN',512,75)
    c.fillStyle='#ad3633';c.strokeStyle='#f7cc83';c.lineWidth=8;c.font='bold 125px Georgia'
    for(const action of ['strokeText','fillText'] as const)c[action]('CAFÉ TORTONI',512,209,924)
  })
  panel(group,crest,0,4.32,3.053,4.789,1.069,0,0,true)
  box(-5.572,3.496,.904,3.26,.401,.106,umber)
  panel(group,letters('Academia Nacional del Tango','#ebc77e','bold'),-5.572,3.504,.975,3.05,.282,0,0,true)
  for(const u of [-3.26,3.26]){
    box(u,1.859,.866,.438,.698,.126,bronze)
    for(let j=0;j<6;j++)box(u,1.701+j*.054,.935,.287,.013,.014,umber)
  }
  done()
}

function splendid(city:T.Group){
  const {b,inside,group,box,arch,railing,tallWindow,done}=frame(city,-1115.96,-918.81,3.066)
  box(0,16.26,.122,23.21,32.52,.6,white)
  for(let i=0;i<13;i++)box(0,4.195+i*.368,.425,23.19,.029,.034,shadow)
  for(const y of [3.83,8.922,9.14,12.49,28.93,29.23,32.13,32.546]){
    box(0,y,.54,23.425,.211,.69,white)
    box(0,y-.165,.707,23.31,.067,.298,shadow)
  }
  for(const side of [-1,1]){
    const x=side*8.017
    for(const offset of [-1.97,1.97]){
      const u=x+offset
      for(let n=0;n<6;n++){
        const y=10.861+3.311*n
        tallWindow(u,y,.531,1.715,2.24,white)
        box(u,y-1.352,1.033,2.69,.208,1.311,white)
        railing(u,y-1.163,1.665,2.625,n===0?white:slate)
        for(const t of [-.885,.885])box(u+t,y-1.749,.912,.208,.73,.614,shadow)
      }
    }
    tallWindow(x,6.237,.512,1.922,2.586,white)
    arch(x,7.156,.721,1.213,1.058,.239,white)
    for(const u of [side*4.763,side*11.303])box(u,18.473,.585,.512,19.451,.312,white)
    for(const u of [x-3,x,x+3]){
      b.column(u,10.573,1.33,.17,3.18,white)
      for(const y of [9.304,11.951])box(u,y,1.282,.544,.36,.502,white)
    }
    railing(x,12.616,1.652,6.54,white)
    box(x,1.898,.565,6.48,3.76,.364,shadow)
    for(let j=0;j<3;j++){
      const col=x+(j-1)*1.861
      inside.add(col,1.844,.77,0,1.752,3.242,side>0?'lobby':'clothes',j%2===0)
      for(const k of [-.836,0,.836])box(col+k,1.847,.811,.084,3.225,.099,umber)
    }
  }
  // Rounded central bay above the old theatre. A segmented wall lets light
  // fall individually on the projecting windows and white masonry strips.
  for(let j=-3;j<=3;j++){
    const a=j*.263,u=3.796*Math.sin(a),v=3.796*Math.cos(a)-1.943
    const segment=(y:number,w:number,h:number,d:number,color:string,extrude=0)=>
      b.box(u+Math.sin(a)*extrude,y,v+Math.cos(a)*extrude,w,h,d,color,a)
    segment(21.004,1.044,16.69,1.63,white)
    for(let n=0;n<5;n++){
      const y=14.335+n*3.305
      segment(y,.819,2.199,.106,glass,.831)
      segment(y,.064,2.216,.087,white,.917)
      segment(y+.467,.878,.062,.116,white,.911)
      segment(y-1.279,1.319,.231,.343,white,.9)
      segment(y-1.092,1.204,.103,.126,shadow,.926)
      segment(y-.396,1.186,.082,.104,n===0?white:slate,1.025)
      for(const side of [-1,1])b.box(u+Math.sin(a)*1.02+side*.291*Math.cos(a),y-.741,v+Math.cos(a)*1.02-side*.291*Math.sin(a),.047,.653,.065,n===0?white:slate,a)
    }
  }
  for(let k=-2;k<=2;k++){
    tallWindow(k*1.28,10.705,.59,1.179,2.274,white)
    inside.add(k*1.945,2.03,.741,0,1.832,3.597,k===0?'lobby':'books',k%2!==0)
    box(k*1.945+.939,2.132,.78,.134,3.87,.21,slate)
    box(k*1.945,.376,.778,1.9,.41,.173,umber)
  }
  box(0,5.171,.613,8.942,2.979,.286,glass)
  for(let i=-5;i<=5;i++)box(i*.824,5.188,.821,.086,2.916,.162,bronze)
  for(let k=0;k<4;k++)arch(0,4.384,.827+k*.031,4.793+k*.17,2.78+k*.218,.233,k%2?white:shadow,.041)
  const marquee=letters('GRAND SPLENDID','#d7b26e','bold',112,true)
  panel(group,marquee,0,7.584,1.061,9.833,2.672,0,0,true)
  const shop=letters('El Ateneo','#fff9f0','italic bold')
  panel(group,shop,0,5.948,1.082,5.515,1.209,0,0,true)
  box(0,4.11,1.918,12.682,.238,3.572,slate)
  box(0,4.411,3.57,12.793,.568,.242,'#252323')
  for(let i=-24;i<=24;i++){
    b.oval(i*.252,4.208,3.711,.043,.043,.037,'#ffe9ba')
    box(i*.251,4.487,3.699,.025,.347,.032,'#846d52',i%2?.59:-.59)
  }
  for(const u of [-6.129,6.129]){
    b.column(u,5.719,3.46,.067,2.556,slate)
    b.oval(u,6.984,3.46,.148,.201,.156,slate)
    for(const y of [5.455,6.601])b.column(u,y,3.46,.14,.074,slate)
  }
  done()
}

export function avenueLandmarks(city:T.Group){
  tortoni(city)
  splendid(city)
}

