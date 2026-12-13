import type {Frame,Wall} from './club-kit.ts'
import type {Portal} from './portales.ts'

const trim='#ebe8de',iron='#232e32',rust='#9e4b3b',green='#215346'

// The obsolete Gutenberg address occupies a five-metre return in front
// of a deeper block. Stay on that edge, away from the recessed wings.
function apartments({b,f,window,low,brick,bars}:Frame){
  b(0,1.65,.089,4.82,3.3,.198,'#c4c1bd')
  brick(0,11.35,4.82,15.98)
  f(-.74,1.59,.234,3.01,2.74,'cochera')
  f(1.51,1.59,.234,1.18,2.74,'entry')
  for(let i=0;i<5;i++){
    const floor=3.38+i*3.136
    b(0,floor,.452,4.92,.216,1.129,trim)
    window(-.216,floor+1.232,3.443,2.198,'window',trim,false,.306)
    bars(0,floor+.623,.951,4.679,.98,iron,.127)
    if(!low)for(const d of [-1,1])b(2.329*d,floor+.977,.593,.044,.047,.731,iron)
    if(i===1||i===4)for(let j=0;j<13;j++)
      b(-1.834+j*.268,floor+2.393,.732,.273,.053,1.085,j%2?trim:'#3c7760',.332)
  }
  b(0,19.268,.251,4.997,.244,.607,trim)
}

// Four July 2025 curb studies. Only the primary plaque belongs on the
// low-flight atlas. At ground level add individual fasteners, screens and
// jambs, with the same dimensions and centres as the low-flight silhouettes.
export function devotoPortal(p:Portal,wall:Wall){
  const {site,door}=p
  const {b,f,low,bars,board,condenser,window}=wall(p.x,p.z,p.a)
  const number=(u:number,y:number,v:number)=>{
    if(!low)board(u,y,v,.438,.208,String(door),iron,trim,{letter:'enamel'})
  }
  const plaque={site,school:true} as const
  if(site===1527){
    apartments(wall(-11645.5,-1491,-2.567))
    const mint='#a7ccad',steel='#667674',centre=-.548
    b(0,1.369,.059,5.995,2.73,.184,mint)
    b(0,.371,.18,5.995,.689,.175,'#81b191')
    f(1.717,1.679,.199,2.38,1.875,'school-mural')
    for(const [x,w] of [[-2.286,1.223],[1.739,2.31]]){
      if(x<0)f(x,1.77,.225,w,1.661,'classroom')
      bars(x,1.86,.367,w,2.047,steel,.119)
      if(!low)for(let k=0;k<8;k++)b(x,1.045+k*.247,.394,w,.021,.032,steel)
    }
    for(const u of [-2.91,-1.52,.423,2.91]){
      b(u,1.59,.278,.21,3.17,.367,mint)
      b(u,3.17,.275,.264,.064,.414,trim)
    }
    b(centre,1.381,.254,1.71,2.741,.227,green)
    for(const s of [-1,1]){
      const x=centre+s*.412
      f(x,1.823,.371,.674,1.245,'window')
      bars(x,1.834,.403,.696,1.249,green,.105)
      b(x,.644,.397,.675,.883,.073,'#326950')
      if(!low)b(centre+s*.117,1.041,.46,.031,.367,.084,'#d4c8ae')
    }
    b(centre,.137,.627,1.98,.154,1.237,'#9b9f95')
    // Barrel canopy. Its ribs follow the same elliptical section at the
    // wall and along the leading edge.
    const n=low?8:18
    for(let j=0;j<n;j++){
      const t=Math.PI*(j+.5)/n,x=Math.cos(t),y=Math.sin(t)
      const width=Math.hypot(y*1.234,x*.618)*Math.PI/n+.014
      const rot=Math.atan2(-x*.618,y*1.234)
      b(centre+1.234*x,2.889+y*.618,.978,width,.048,1.673,j%3?'#669c83':'#70ae8b',0,rot)
      for(const v of low?[1.82]:[.199,1.028,1.82])b(centre+1.234*x,2.889+y*.618,v,width,.077,.068,green,0,rot)
    }
    for(const u of [-1.78,.684])b(u,2.88,1.011,.063,.094,1.719,green)
    board(centre,2.614,.543,1.382,.306,'CENTES Nº 3',green,trim,{...plaque,letter:'enamel'})
    number(-1.524,1.807,.589)
  }else if(site===1773){
    b(0,7.155,.078,7.936,14.298,.203,trim)
    for(const e of [-1,1])b(e*3.722,7.155,.223,.463,14.298,.209,rust)
    const steel='#949fa0'
    b(1.514,1.653,.231,3.831,3.179,.174,steel)
    for(const u of [.59,2.442]){
      f(u,1.754,.327,1.726,2.78,'window')
      for(let j=0;j<(low?9:27);j++)b(u,.339+j*(low?.326:.106),.389,1.764,.066,.078,'#c4c8c6')
      b(u-.887,1.718,.423,.082,3.017,.084,trim)
    }
    window(-2.246,1.726,2.135,1.58,'classroom',steel,true)
    condenser(-2.771,2.978)
    board(-.806,1.953,.423,.577,.381,'SAN ANTONIO','#bea065','#33281d',
      {...plaque,subtitle:'DE DEVOTO',letter:'brass'})
    number(-.82,1.532,.437)
    b(0,3.609,.669,7.903,.361,1.57,'#d0cec6')
    for(let j=0;j<5;j++)b(0,3.868+j*.197,1.392,7.145,.042,.075,iron)
    for(let j=-3;j<=3;j++)b(1.178*j,4.252,1.391,.047,.956,.051,iron)
    for(let j=0;j<3;j++)for(const side of [-1,1]){
      const x=1.761*side,y=5.208+j*3.411
      window(x,y,2.756,2.147,'classroom','#b9bcba')
      const h=side===1?.538:.326
      b(x,y+1.107-h/2,.394,2.78,h,.084,'#ceccc4')
      if(!low)for(let k=.045;k<h;k+=.082)b(x,y+1.107-k,.448,2.747,.014,.023,'#93948d')
      if(side===1&&j!==1)condenser(.803,y+1.484)
    }
    b(0,14.276,.234,7.989,.172,.491,'#c9c6ba')
    b(-.152,5.771,1.996,.057,3.019,.057,'#a4a39d',.623)
  }else if(site===583){
    const brick='#914837'
    for(const e of [-1,1]){
      const u=e*5.489
      b(u,.43,.087,6.943,.85,.312,brick)
      b(u,1.61,.065,6.943,1.507,.273,trim)
      for(let i=0;i<3;i++){
        const x=e*(3.344+i*2.18)
        f(x,1.516,.22,2.012,1.294,low?'school-mural':i===1?'aula-flock':'aula-sun',e===1)
      }
      bars(u,2.747,.232,6.949,1.024,iron,.139)
      for(const s of [2.04,8.76]){
        b(e*s,1.717,.188,.478,3.397,.643,trim)
        b(e*s,.465,.2,.507,.907,.675,brick)
        b(e*s,3.44,.19,.61,.117,.769,rust)
        for(let j=0;j<4;j++)b(e*s,3.539+j*.063,.19,.412-j*.069,.069,.415-j*.069,rust)
      }
      bars(e*.885,1.667,.316,1.723,3.148,iron,.101)
      b(e*.899,.473,.307,1.769,.712,.134,'#303636')
      if(!low)for(let j=0;j<9;j++){
        const x=e*(.134+j*.182)
        for(const side of [-1,1])b(x,2.483,.379,.188,.023,.038,iron,0,side*.81)
      }
    }
    // Red-tiled eaves around the school court stop at the rear wing.
    b(0,.153,-8.757,3.587,.072,17.571,'#bfb19e')
    for(const e of [-1,1]){
      for(const z of [-1.73,-5.131,-8.532,-11.933,-15.334]){
        const x=e*7.527
        b(x,1.492,z,.187,2.978,.203,trim)
        b(x,.439,z,.238,.892,.264,brick)
      }
      b(e*7.527,3.062,-8.357,.21,.231,14.83,trim)
      b(e*7.949,3.328,-8.357,2.053,.174,15.14,rust,0,e*.245)
      b(e*6.997,3.083,-8.357,.151,.16,15.18,'#703c2e')
      if(!low)for(let j=0;j<66;j++)b(e*7.949,3.424,-.881-j*.229,2.064,.061,.066,'#c46d4d',0,e*.245)
    }
    b(0,3.378,-16.99,17.868,.251,3.42,rust,.223)
    b(0,3.043,-15.294,17.9,.154,.164,brick)
    for(const u of [-6.42,-3.21,3.21,6.42])b(u,1.549,-15.485,.219,3.08,.218,trim)
    board(0,3.301,.479,3.849,.562,'RAFAEL RUIZ DE LOS LLANOS','#26384b',trim,
      {...plaque,subtitle:'ESCUELA Nº 4  ·  D.E. 17',letter:'enamel'})
    number(2.04,1.594,.653)
  }else{
    // Internal programme, no public-facing school fascia here.
    b(0,1.79,.093,2.968,3.57,.269,'#d2c9b8')
    b(0,.467,.156,2.977,.91,.246,'#813e37')
    b(.221,1.364,.291,1.472,2.592,.215,iron)
    b(.221,1.369,.401,1.295,2.452,.058,'#c89a45')
    b(-.241,1.285,.475,.18,.036,.096,iron)
    b(0,3.191,.824,2.984,.173,1.656,'#3f4243')
    board(-.931,1.899,.466,.544,.311,String(door),'#e4d5b3',iron,{...plaque,letter:'paint'})
  }
}
