import {beiroApartments} from './beiro-showroom.ts'
import type {Box,Panel} from './houses.ts'
import type {CoffeeTile} from './coffee-rooms.ts'
import {coffeeColours,type Cup} from './cafeterias.ts'
type Oval=(x:number,y:number,z:number,w:number,h:number,d:number,t:string)=>void
const gold='#bc8c54',iron='#292928',chalk='#eee5d6'
export function coffeeTop(p:Cup,nominal:number){
  return p.frame==='betular'?3.14:p.frame==='plaza'?2.89:p.frame==='soldati'?2.59:Math.max(2.324,nominal)
}
export function coffeeHead(p:Cup,w:number){
  if(p.frame==='soldati')return {width:2.17,h:.406}
  if(p.frame==='plaza')return {width:3.235,h:.744}
  if(p.frame==='betular')return {width:1.66,h:.372}
  if(p.frame==='haven')return {width:w*.792,h:.91}
  return {width:Math.min(w-.164,p.frame==='door'?4.48:p.frame==='panel'?7.34:11.468),h:.91}
}
function room(p:Cup,i:number):CoffeeTile{
  if(p.frame==='betular')return 'taza-macarons'
  if(p.frame==='plaza'&&i===0)return 'taza-macarons'
  if(p.chain==='bonafide'&&i===0)return 'taza-tostador'
  if(p.chain==='havanna'&&i===0)return 'taza-tortas'
  const options:CoffeeTile[]=['taza-barra','taza-mesa','taza-tortas','taza-caja','taza-verde','taza-tostador']
  return options[(p.site+i*5)%options.length]
}
function awning(p:Cup,w:number,top:number,b:Box,low:boolean){
  if(p.cover==='none'||w<2.22)return
  const striped=p.cover==='stripe',metal=p.cover==='metal',round=p.cover==='round'
  const cloth=p.frame==='haven'?'#a59580':p.cover==='black'?'#272421':
    metal?'#8b8980':coffeeColours(p)[2]
  const reach=Math.min(w*.414,p.frame==='enciso'?2.06:p.frame==='haven'?1.952:metal?1.8:1.236)
  const end=.286+reach,drop=Math.min(reach*.21,top-2.223),angle=Math.atan2(drop,reach)
  const depth=Math.hypot(drop,reach),y=top-drop*.5
  if(round){
    const parts=low?2:6
    for(let i=0;i<parts;i++){
      const t=i/parts,n=(i+1)/parts
      const span=reach/parts,dy=drop*(n*n-t*t)
      b(0,top-drop*(n*n+t*t)*.5,.286+(n+t)*.5*reach,w,.071,Math.hypot(span,dy)+.018,cloth,Math.atan2(dy,span))
    }
  }else{
    b(0,y,.286+reach*.5,w,.081,depth,cloth,angle)
    if(striped){
      const n=Math.ceil(w/.629)
      for(let i=0;i<n;i++)b(w*((i+.5)/n-.5),y+.047,.286+reach*.5,w/n*.49,.017,depth,chalk,angle)
    }
    if(metal)for(let i=0;i<8;i++){
      const f=i/8
      b(0,top+.063-drop*f,.286+reach*f,w,.044,.048,'#cccac1')
    }
  }
  b(0,top-drop-.06,end,w,.167,.063,p.frame==='haven'?chalk:cloth)
  if(!low){
    b(0,top-drop-.128,end+.03,w,.023,.036,metal?iron:chalk)
    for(const s of [-1,1])b(s*(w/2-.081),y-.091,.286+reach*.5,.041,.064,depth,iron,angle)
  }
  if(metal)for(const s of [-1,1])b(s*w*.409,(top-drop)*.5,end,.046,top-drop,.047,'#893338')
}

function arch(b:Box,u:number,y:number,v:number,w:number,rise:number,paint:string,low:boolean){
  const n=low?6:14
  for(let j=0;j<n;j++){
    const a=(j+.5)*Math.PI/n,c=Math.cos(a),s=Math.sin(a)
    b(u+w*.5*c,y+rise*s,v,Math.hypot(w*.5*s,rise*c)*Math.PI/n+.021,.101,.162,paint,0,Math.atan2(-rise*c,w*.5*s))
  }
}

// The Lincoln wall consists of two adjacent allocations on the same
// 24.17 m volume. Its arched lights continue across the unnumbered half.
function lincoln(b:Box,f:Panel,low:boolean){
  const W=23.96,u=6.25,pitch=W/9,white='#f1ede3'
  b(u,4.545,.141,W,2.705,.325,white)
  b(u,5.776,.226,W+.06,.143,.636,'#eee8da')
  b(u,6.389,.125,W,.129,.418,white)
  b(u,6.002,.129,W,.125,.258,'#ddd6c6')
  for(let i=0;i<9;i++){
    const x=u+(i-4)*pitch
    b(x-pitch*.5,4.557,.36,.145,2.435,.149,white)
    b(x,4.334,.328,1.55,1.031,.151,'#445056')
    f(x,4.364,.415,1.478,.948,'vidrio',i%2===0)
    for(let j=-2;j<=2;j++){
      const r=.196-.051*Math.abs(j)
      b(x+j*.291,4.841+r*.5,.413,.297,r+.052,.078,'#415251')
      if(!low)b(x+j*.301,4.402,.461,.039,1.086+r,.047,white)
    }
    for(let k=-1;k<=1;k++)b(x,4.413+k*.291,.465,1.5,.047,.052,white)
    arch(b,x,4.806,.45,1.56,.319,white,low)
    b(x,3.821,.421,1.727,.121,.256,'#ddd8c8')
    for(let j=0;j<(low?4:9);j++)b(x+((j+.5)/(low?4:9)-.5)*pitch,6.204,.142,.084,.408,.118,white)
  }
  for(let i=0;i<5;i++){
    const x=5.79+2.456*(i+.5)
    b(x,1.687,.202,2.473,3.371,.38,iron)
    f(x,1.593,.403,2.252,2.817,low?'coffee':i%2?'taza-mesa':'taza-verde',!!(i%2))
    b(x+1.116,1.73,.317,.166,3.31,.38,white)
  }
}

function patisserie(w:number,b:Box,f:Panel,oval:Oval,low:boolean){
  const rust='#703627',red='#ca434a',cement='#bdb7ae'
  b(0,4.156,.121,w,2.487,.246,'#263036')
  f(0,4.22,.274,w-.12,2.171,'vidrio')
  for(let j=-2;j<3;j++)b(j*w*.194,4.17,.385,.055,2.339,.064,rust)
  b(.01,6.724,-1.128,w+.137,3.125,3.361,cement)
  b(-.061,5.177,.302,w+.149,.079,.513,'#938d84')
  b(w*.485,4.14,.264,.253,8.28,.823,'#dcd9cf')
  const n=low?13:73
  for(let j=0;j<n;j++)b(w*((j+.5)/n-.5),6.755,.561,.018,3.039,.038,j%3?'#d4d2cd':'#a4a29e')
  for(const s of [-1,1]){
    b(w*.422*s,.436,.719,.419,.607,.44,'#9e2933')
    if(!low)for(let i=0;i<5;i++)oval(w*.422*s+.169*Math.sin(i*2.4),.913+.068*(i%3),.729+.144*Math.cos(i*2.4),.219,.361,.187,'#435b33')
  }
  // The registered table sits on the left side of the entry.
  b(-1.682,1.321,1.179,.044,2.394,.044,rust)
  oval(-1.682,2.544,1.179,1.042,.159,.978,red)
  oval(-1.682,2.648,1.179,.671,.132,.726,'#ce5658')
  b(-1.682,2.772,1.179,.101,.1,.108,red)
}

export function coffeeElevation(p:Cup,w:number,top:number,door:number,b:Box,face:Panel,oval:Oval,low=false){
  const {frame}=p,[paint,,trim,edge]=coffeeColours(p)
  const plaza=frame==='plaza',betular=frame==='betular',soldati=frame==='soldati'
  const {width,h}=coffeeHead(p,w)
  b(0,(top+1)*.5,.061,w,top+1,.211,trim)
  const n=Math.max(1,Math.ceil(w/2.72)),pitch=w/n
  for(let i=0;i<n;i++){
    const x=pitch*(i+.5-n*.5),entry=Math.abs(door-x)<pitch*.42
    const tint=frame==='loft'||betular?'#4e504c':trim
    b(x,top*.5+.085,.181,pitch-.091,top,.105,iron)
    const display=low?entry?'entry':soldati?'shutter':'coffee':soldati?'shutter':entry?'taza-puerta':room(p,i)
    face(x,top*.5+.109,.247,pitch-.172,top-.135,display,i%2===1)
    if(entry&&!soldati){
      b(x,top*.5+.12,.294,.047,top,.086,tint)
      b(x,.177,.321,pitch-.131,.104,.348,edge)
      if(!low)for(const side of [-1,1])b(x+side*.118,1.261,.382,.042,.52,.061,gold)
    }else if(!soldati){
      const lift=betular?.135:frame==='panel'?.489:.296
      b(x,.163+lift*.5,.317,pitch-.08,lift,.158,trim)
      b(x,.158+lift,.408,pitch-.078,.063,.095,edge)
      if(frame==='panel'&&!low)for(let j=0;j<6;j++)b(x+pitch*(j-2.5)*.14,.356,.402,.035,.367,.033,edge)
    }
    if(frame==='arch')arch(b,x,top-.414,.398,pitch-.201,.434,edge,low)
    if(frame==='frame'||frame==='door'||plaza){
      b(x,top-.326,.319,pitch-.052,.061,.104,tint)
      if(!low)for(let j=-1;j<=1;j++)b(x+j*pitch*.265,top-.153,.33,.042,.328,.084,tint)
    }
  }
  for(let i=0;i<=n;i++){
    const x=(i-n*.5)*pitch,side=!i||i===n
    const post=betular?.043:plaza?.173:side?.151:frame==='loft'?.062:.109
    b(x,top*.5+.095,.315,post,top+.07,side?.267:.129,plaza?chalk:trim)
    if(!low&&side&&!betular)b(x,top*.5+.128,.461,.031,top-.09,.057,edge)
  }
  if(p.site===8906)beiroApartments(b,face,low)
  if(plaza)lincoln(b,face,low)
  if(betular)patisserie(w,b,face,oval,low)
  if(soldati){
    b(0,top+.562,.267,w+.135,1.297,.46,paint)
    b(0,top+2.836,.105,w+.14,.129,.29,'#956759')
    for(let j=0;j<5;j++){
      const u=(j-2)*w*.2,tall=j%2?.571:1.683
      b(u,top+1.213+tall*.5,.156,w*.2+.021,tall,.295,'#94432d')
      face(u,top+1.213+tall*.5,.316,w*.2,tall,'brick',!!(j%2))
    }
  }
  b(0,top+.511,.327,w+.124,.998,.275,plaza?iron:betular?'#283438':paint)
  b(0,top+.51,.465,width+.077,h+.065,.163,paint)
  b(0,top+.998,.352,w+.128,.077,.413,plaza?chalk:trim)
  b(0,top+.027,.381,w+.081,.079,.331,betular?'#703627':edge)
  if(!low&&p.order&&frame!=='loft'&&!soldati&&!betular){
    const lights=Math.max(2,Math.floor(w/2.299))
    for(let i=0;i<lights;i++){
      const u=w*((i+.5)/lights-.5)
      b(u,top+1.084,.572,.059,.052,.462,iron)
      b(u,top+1.041,.748,.19,.098,.192,iron)
      b(u,top+.989,.748,.148,.027,.151,'#fbda92')
    }
  }
  awning(p,w,top,b,low)
}
