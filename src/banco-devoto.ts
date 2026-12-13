import type {Banco} from './bancos.ts'
import type {Frame} from './club-kit.ts'
import type {OfficePlan} from './banco-front.ts'
import {bankColors} from './banco-art.ts'

const cream='#eeeae1',white='#fbfaf6',silver='#bfc3c3',iron='#303033',slate='#555b5e',brass='#a28551'
const glass='#35444e',red='#a62127',dark='#20262c',blue='#375572',gold='#b99b5f'
export function schoolAbove({board}:Frame){
  board(.062,7.132,.599,7.786,1.087,'New Concept School of English','#343843',white,{site:-1})
}

export function devotoOffice(p:Banco,wall:Frame,plan:OfficePlan){
  const {b,f,board,bars,low}=wall
  const {w,skin}=p,{y,band,crown}=plan
  const [base,,trim]=bankColors(p)
  const half=w*.5,top=y-band/2-.04
  function pane(u:number,start:number,v:number,width:number,h:number,atm=false,tone=silver){
    b(u,start+h/2,v-.066,width+.065,h+.053,.11,tone)
    f(u,start+h/2,v,width-.027,h-.042,'bank',atm)
  }
  function reveal(u:number,start:number,width:number,h:number,rows:number,cols:number,v=.313){
    b(u,start+h/2,v-.069,width,h,.119,glass)
    f(u,start+h/2,v,width-.031,h-.026,'lobby')
    for(let j=0;j<=cols;j++)b(u+width*(j/cols-.5),start+h/2,v+.038,.054,h,.074,iron)
    for(let i=0;i<=rows;i++)b(u,start+h*i/rows,v+.039,width,.044,.081,iron)
  }
  function joints(u:number,w:number,h:number,tint:string,v=.233){
    const n=Math.ceil(w/1.36)
    for(let j=1;j<n;j++)b(u+w*(j/n-.5),h/2,v,.014,h,.017,tint)
    for(let j=1;j<h;j+=.938)b(u,j,v,w,.017,.016,tint)
  }
  function door(u:number,width:number,tall=top,v=.409){
    const h=tall-.326
    pane(u,.326,v,width,h,false,slate)
    for(const side of [-1,1]){
      b(u+side*(width*.5-.018),.326+h/2,v+.031,.063,h,.087,silver)
      if(!low)b(u+side*.086,1.349,v+.102,.029,.594,.055,'#c1bbb1')
    }
    b(u,.326+h/2,v+.037,.051,h,.06,silver)
    b(u,tall-.217,v+.041,width,.056,.091,silver)
    b(u,.259,v+.043,width+.094,.156,.429,'#c4bdb5')
    b(u,1.057,v+.057,width-.094,.08,.016,base)
  }
  function poster(u:number,y:number,width:number,h:number,bg:string,ink=white,v=.412){
    b(u,y,v,width,h,.044,bg)
    if(low)return
    for(let i=0;i<4;i++)b(u-width*.109,y+h*(.272-i*.071),v+.025,width*(.644-i*.067),.029,.014,ink)
    b(u,y-h*.276,v+.028,width*.92,h*.196,.017,'#717e8a')
    b(u+width*.228,y+h*.093,v+.027,width*.295,h*.386,.015,'#c5b48f')
  }
  function lights(n:number,y:number,v:number){
    if(!low)for(let j=0;j<n;j++)b(w*((j+.5)/n-.5),y,v,.175,.026,.182,'#fff6c0')
  }

  if(skin==='hall'){
    // Beiró 5258. Deep white portal with an asymmetric glazed prism.
    const h=5.638
    b(0,crown/2,.107,w,crown,.263,'#d8d5cc')
    b(0,h/2,.253,w-.657,h,.159,'#736d62')
    b(0,crown-.994,.379,w,2.202,1.016,cream)
    b(0,5.671,.474,w-.252,.097,.911,'#beb6a6')
    for(const d of [-1,1]){
      b(d*(half-.263),h/2,.519,.526,h,.886,cream)
      b(d*(half-.263),.324,.538,.526,.544,.916,'#bfb7ac')
    }
    reveal(-w*.295,2.629,w*.232,2.914,4,3,.432)
    door(-w*.284,w*.184,2.62,.467)
    b(-w*.284,2.598,.741,2.18,.164,.747,iron)
    reveal(.054*w,.412,w*.361,5.117,10,4,.825)
    // Two sloping returns use thin uprights to join the glazing planes.
    for(const k of [-1,1]){
      const steps=low?4:9
      for(let i=0;i<steps;i++){
        const q=(i+.5)/steps,u=.054*w+k*(.18*w+q*.651)
        b(u,2.968,.813-q*.42,.827/steps+.022,5.084,.068,i%4?'#445665':'#354650',0)
      }
      for(let i=0;i<11;i++)
        b(.054*w+k*(.18*w+.315),.411+i*.51,.636,.644,.042,.369,iron)
    }
    bars(w*.351,1.549,.629,w*.127,2.615,'#928c82',.132)
    b(0,.218,.743,w-.396,.147,.81,'#a9a7a2')
    lights(7,5.599,.718)
    return
  }
  if(skin==='booth'){
    b(0,1.487,-.677,w,2.969,1.929,cream)
    for(let i=0;i<5;i++)b(-w*.258,.599+i*.429,.299,w*.464,.034,.069,slate)
    b(0,2.729,.431,w,.498,.378,silver)
    b(0,3.023,.31,w+.113,.083,.493,white)
    pane(w*.21,.359,.345,w*.395,2.049,true)
    b(w*.12,1.37,.393,.061,2.071,.091,silver)
    for(const side of [-1,1]){
      const u=w*.232+side*.844
      for(const v of [.572,1.336,2.144])b(u,.684,v,.049,1.027,.051,slate)
      for(const h of [.756,1.147])b(u,h,1.358,.056,.042,1.687,slate)
    }
    b(w*.232,.253,1.333,1.697,.119,1.857,'#bcb4a4',.052)
    return
  }
  const tone=skin==='relief'?'#ccbca6':skin==='fish'?'#535864':skin==='square'?'#94979a':
    skin==='piano'||skin==='academy'||skin==='long'?cream:skin==='comafi'?'#beb6ac':
    skin==='louvres'||skin==='ribbon'||skin==='navy'?'#deddd8':skin==='rimedio'?'#bcb5a7':'#acabaa'
  b(0,crown/2,.104,w,crown,.241,tone)
  if(!low&&['square','ribbed','silver','mosconi','long'].includes(skin))joints(0,w,crown,'#808586')
  b(0,.243,.298,w,.237,.268,slate)
  if(skin==='academy'){
    // The language school occupies the upper floor, with its own stair.
    for(let i=0;i<4;i++){
      const u=w*[-.393,-.148,.148,.393][i]
      const span=i===0||i===3?w*.103:w*.159
      wall.window(u,5.154,span,2.003,'window','#885242',false,.31)
      b(u,6.232,.34,span+.23,.128,.139,cream)
      b(u,4.112,.34,span+.23,.108,.184,cream)
    }
    b(0,3.876,.496,w*.574,.262,.766,'#d0c9c1')
    bars(0,4.426,.845,w*.54,.943,cream,.111)
    for(const k of [-1,1]){
      b(k*(half-.19),3.483,.292,.377,6.711,.25,cream)
      b(k*w*.331,1.786,.304,.391,2.883,.192,cream)
      if(!low)for(let i=-2;i<=2;i++)b(k*w*.331+i*.065,1.681,.421,.024,2.107,.05,'#c2bdb4')
    }
    pane(-w*.107,.262,.361,w*.343,top-.262)
    door(w*.154,w*.159,top)
    poster(-w*.125,1.677,1.605,1.533,blue)
    f(w*.414,1.424,.386,.808,2.19,'entry')
    b(w*.414,2.699,.411,1.043,.349,.148,'#252931')
    b(0,crown-.091,.317,w,.195,.426,cream)
    schoolAbove(wall)
    if(!low)board(w*.407,2.316,.475,.417,.181,'6933',iron,white,{site:-1,surveyDoor:true})
    return
  }
  if(skin==='rimedio'){
    b(-w*.109,1.474,.301,w*.568,2.788,.163,iron)
    for(let i=0;i<4;i++)f(w*(-.315+i*.135),1.566,.397,w*.129,2.498,'lounge',i%2===0)
    for(let i=0;i<5;i++)b(w*(-.383+i*.135),1.531,.429,.063,2.583,.093,white)
    // Low, pale vehicle visible behind the showroom glazing.
    b(-1.263,.651,.422,2.47,.413,.072,'#d7dddc')
    b(-1.153,1.036,.426,1.46,.414,.063,'#c3cacc')
    b(-1.167,1.058,.463,1.285,.256,.023,'#364553')
    for(const k of [-1,1])b(-1.269+k*.942,.486,.466,.322,.286,.043,iron)
    f(w*.347,1.456,.328,w*.198,2.466,'entry')
    for(const k of [.228,.462])b(w*k,1.572,.367,.266,2.848,.329,cream)
    if(!low)board(-w*.433,1.71,.456,.621,.241,'4410',iron,white,{site:3598})
    return
  }
  if(skin==='relief'){
    b(w*.202,crown*.433,.247,.805,crown*.862,.27,'#734d41')
    pane(-.135*w,.331,.318,.377*w,2.349)
    door(.338*w,2.127)
    const a=-w*.176
    b(a,3.179,.319,w*.633,.907,.162,'#baa482')
    for(let j=0;j<(low?7:19);j++){
      const step=w*.591/(low?7:19),u=a+w*.291-step*(j+.44)
      for(let k=0;k<3;k++){
        const x=u+(k-1)*step*.282
        b(x,3.176+(k-1)*.063,.415,.019,.536,.018,'#675043',0,Math.sin(j*2+k)*.713)
        if(!low)b(x,3.18+.296*Math.sin(k-j),.414,.128,.018,.016,'#78563d')
      }
    }
    reveal(-w*.185,3.694,w*.573,2.864,2,6)
    for(let i=0;i<(low?11:24);i++)b(-w*.472+i*w*.579/(low?11:24),5.131,.429,.066,2.85,.206,'#dbcdb7')
    for(let i=0;i<7;i++)b(w*(.232+i*.041),4.984,.441,.193,2.711,.463,silver)
    b(0,crown-.482,.366,w,.931,.719,'#a3a6a6')
    return
  }
  if(skin==='provincia'){
    pane(-.221*w,.259,.331,w*.438,top-.289)
    door(.123*w,2.17)
    b(.399*w,3.462,.31,w*.172,6.823,.371,cream)
    b(.397*w,6.162,.524,1.231,1.359,.101,'#008168')
    b(.394*w,6.186,.59,.759,.916,.056,cream)
    b(.394*w,6.186,.624,.519,.673,.046,base)
    if(!low)board(.436*w,1.742,.491,.422,.182,'6835',iron,white,{site:-1,surveyDoor:true})
    reveal(-w*.051,4.351,w*.736,.848,1,6,.32)
    b(-w*.059,4.098,.611,w*.801,.331,.932,cream,.126)
    b(-w*.059,5.414,.611,w*.801,.359,.937,cream,.158)
    return
  }
  if(skin==='macro'){
    door(0,2.57)
    reveal(0,3.653,w-.4,3.236,2,2,.354)
    return
  }
  if(skin==='long'){
    b(0,1.692,.292,w,3.136,.172,'#545659')
    if(!low)joints(0,w,3.149,'#444548',.386)
    // Broad joints and folded metal coping stay visible across San Martín.
    for(let j=1;j<8;j++)b(w*(j/8-.5),1.649,.395,.051,2.988,.054,'#3c3e41')
    for(let j=1;j<7;j++)b(w*(j/7-.5),4.944,.245,.049,1.924,.044,'#918e86')
    b(0,5.991,.29,w,.132,.269,'#d4d1c9')
    b(0,3.527,.419,w,.929,.249,'#e5e2da')
    return
  }
  if(skin==='fins'||skin==='louvers'){
    const high=skin==='fins'
    const step=w/(high?7:4)
    for(let i=0;i<(high?7:4);i++){
      const u=-half+step*(i+.5)
      if(high&&i<=2)wall.brick(u,crown/2,step,crown,.286)
      else reveal(u,.38,step-.147,crown-1.021,3,2)
      b(u-step*.487,crown/2,.453,high?.319:.162,crown,.537,high?white:iron)
      if(!high)bars(u,1.471,.493,step-.144,2.547,iron,.146)
      if(!high)for(let k=0;k<9;k++)b(u,2.788+k*.128,.563,step,.074,.16,iron,.362)
    }
    return
  }

  const split=skin==='square'||skin==='fish'||skin==='navy'
  const left=skin==='silver'||skin==='louvres'||skin==='ribbon'
  const entrance=split?0:left?-.258*w:skin==='ribbed'?.347*w:.271*w
  const dw=Math.min(2.496,w*.232)
  for(const side of [-1,1]){
    const from=side<0?-half+.259:entrance+dw/2+.116
    const to=side<0?entrance-dw/2-.116:half-.259
    const width=to-from,u=(to+from)/2
    if(width<.28)continue
    if(skin==='silver'&&side>0){
      for(let j=0;j<19;j++)b(u, .516+j*.128,.323,width*.719,.084,.129,'#7b8289',.295)
      continue
    }
    const n=Math.max(1,Math.round(width/2.46))
    for(let i=0;i<n;i++){
      const q=from+width*(i+.5)/n
      const atm=skin==='navy'&&side<0||skin==='piano'&&i===0
      pane(q,.37,.337,width/n-.07,top-.399,atm)
      b(q,top-.204,.393,width/n,.042,.056,slate)
      if(!atm)b(q,.846,.394,width/n-.094,.714,.039,skin==='ribbed'?'#427492':'#869194')
      b(q,1.153,.413,width/n-.07,.077,.024,base)
    }
    if(skin==='fish'||skin==='square'||skin==='comafi'&&side<0||skin==='arch'&&side<0)
      poster(u,1.718,Math.min(1.38,width*.76),1.157,skin==='fish'?'#303947':skin==='comafi'?'#669139':base)
  }
  door(entrance,dw,top)
  if(skin==='fish'){
    b(0,5.036,.252,w*.675,1.982,.14,'#8d3838')
    poster(w*.125,5.034,w*.393,1.621,'#9b4042')
    if(!low)board(-w*.194,5.127,.42,2.074,.384,'100% ONLINE','#8d3838',white,{site:-1})
    b(0,crown-.512,.364,w,1.033,.705,'#d6d4d1')
  }else if(skin==='square'||skin==='silver'||skin==='mosconi'||skin==='arch'){
    const high=skin==='silver'||skin==='arch'
    const left=skin==='silver'
    const start=y+band/2+.082
    reveal(0,start,w*(left?.943:.753),crown-start-(high?.461:1.13),high?4:2,left?8:5,.301)
    if(skin==='arch'){
      const rx=.284*w
      for(let i=0;i<16;i++){
        const t=(i+.5)/16*Math.PI
        b(rx*Math.cos(t),start+.72+rx*.626*Math.sin(t),.387,rx*.2,.123,.144,iron,0,Math.atan2(-.626*Math.cos(t),Math.sin(t)))
      }
    }
  }else if(skin==='louvres'){
    reveal(0,3.615,w-.297,1.626,2,5,.29)
    for(let j=0;j<6;j++)b(0,j<3?3.717+j*.139:5.032+(j-3)*.129,.41,w-.162,.084,.245,iron,.154)
  }else if(skin==='ribbed'){
    const n=low?20:59
    for(let i=0;i<n;i++)b(-half+w*(i+.5)/n,5.959,.299,.042,4.674,.114,silver)
    b(w*.236,4.337,.38,.776,8.228,.349,'#dadbd9')
    b(0,5.646,.326,w,.059,.134,white)
  }else if(skin==='piano'){
    wall.window(-w*.207,5.852,w*.277,1.416,'shutter')
    wall.window(w*.178,5.852,w*.263,1.416,'shutter')
    b(0,4.238,.522,w*.91,.632,.97,cream)
    bars(0,4.89,.951,w*.892,.779,iron,.184)
    for(let i=0;i<4;i++){
      const u=w*(i/3-.5)*.789
      b(u,3.941,.673,.039,.039,.632,iron)
      b(u,3.861,.978,.201,.147,.174,iron,.453)
    }
  }else if(skin==='comafi'){
    for(const u of [-.307,0,.298])wall.window(u*w,5.479,1.79,1.833,'shutter',brass)
    for(const side of [-1,1])wall.brick(side*w*.42,6.017,w*.12,4.526,.283)
    for(const u of [-.289,.286])b(u*w,7.661,.624,1.869,.138,1.091,'#296553',.32)
  }
  b(0,crown-.114,.306,w,.221,.352,tone)
  lights(5,top-.034,.436)
}

export function neighborhoodShop(p:Banco,{b,f,board,bars,brick,window,low}:Frame){
  const {skin,w}=p
  const [base,ink]=bankColors(p)
  const sign=(x:number,y:number,u:number,width:number,height:number,s:string)=>
    board(x,y,u,width,height,s,base,ink,{site:-1})
  if(skin==='rapipago'){
    b(0,3.107,.124,w,6.214,.288,white)
    b(0,4.522,.306,w-.22,2.613,.286,'#39383a')
    window(.073,4.639,2.109,1.771,'window',dark,true,.482)
    f(-1.395,1.447,.334,.603,2.465,'entry')
    f(.276,1.396,.361,2.072,2.232,'counter')
    bars(.269,1.384,.448,2.126,2.373,silver,.117)
    if(!low)for(let j=0;j<19;j++)b(.269,.319+.119*j,.461,2.139,.016,.021,silver)
    sign(.139,2.724,.574,w*.814,.741,'Rapipago')
  }else if(skin==='secon'){
    brick(0,5.14,w,4.288,.272)
    for(let j=0;j<4;j++)window((j-1.5)*1.302,4.392,.741,1.328,'window',cream)
    b(0,3.04,.344,w,.381,.633,cream)
    b(0,1.449,.379,w,2.899,.241,'#dcd8cb')
    for(let j=0;j<3;j++){
      const q=(j-1)*1.588
      b(q,1.502,.521,1.39,2.438,.093,j===2?'#327da7':iron)
      b(q,1.355,.581,1.262,2.076,.052,base)
      if(j!==1){
        sign(q,1.879,.656,1.017,.573,'S')
        sign(q,1.226,.653,1.128,.284,'SECON')
        sign(q,.951,.653,1.114,.184,'HNOS. S.R.L.')
      }
    }
  }else if(skin==='seguros'){
    b(0,1.799,.147,w,3.374,.27,'#b79f85')
    f(-w*.342,1.45,.298,.897,2.388,'entry')
    f(w*.106,1.326,.348,w*.601,2.066,'lobby')
    b(w*.103,.624,.409,w*.599,.473,.062,base)
    sign(w*.096,2.798,.521,w*.653,.817,'SEGUROS')
    if(!low)board(-w*.261,1.785,.483,.428,.184,'3123',iron,white,{site:-1,surveyDoor:true})
  }else{
    b(0,1.978,.13,w,3.971,.301,red)
    for(const u of [-.33,0,.33])f(u*w,1.525,.355,w*.313,2.418,u===0?'entry':'pizza')
    b(0,2.816,.93,w,.124,1.526,red,.186)
    b(0,2.59,1.669,w,.229,.083,red)
    b(0,2.591,1.719,w,.029,.025,white)
    sign(0,3.439,.582,w-.1,.791,'El Griego')
    if(!low)board(-w*.266,1.789,.541,1.382,.396,'PIZZA',red,white,{site:-1})
  }
}
