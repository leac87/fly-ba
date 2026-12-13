import type {ShopTools} from './barrio-details.ts'
import type {Box} from './houses.ts'

const black='#252628',red='#bb2535',yellow='#ffcb19',silver='#b5b6ad',white='#f5f0e6'
type Model='terracotta'|'cream'|'canopy'|'brick'|'tiles'|'hall'|'ochre'|'dark'|'red'|'stone'|'glass'|'frieze'|'arcade'|'tower'|'green'
type Plan=[string,Model,number,number,number]
export const restaurantWalls:Record<number,Plan>={
  // SMP, visible wall treatment, ground rhythm, entry from the left, plate.
  // A zero leaves off the plate where the directory is ambiguous.
  1999:['1-027-001G','canopy',4,2,281],
  2001:['1-022-033','glass',3,1,568],
  2883:['47-172-019','cream',4,2,5230],
  3017:['27-001-017','red',4,1,2523],
  5042:['5-071-008','canopy',3,1,964],
  5125:['24-098-013C','dark',2,1,2001],
  5474:['17-092-009','terracotta',4,1,3966],
  6367:['9-050-020','arcade',2,1,0],
  6433:['48-135-001J','ochre',4,2,6620],
  16532:['11-004-008','glass',3,1,2468],
  24060:['48-053-001A','brick',3,1,0],
  26521:['35-097A-003E','frieze',4,2,742],
  26573:['89-043C-004A','tiles',4,1,5275],
  27548:['7-001-004','cream',2,0,1765],
  27560:['21-019-012A','hall',4,2,4601],
  27577:['21-039-020','tiles',2,0,3215],
  27973:['13-065-023B','green',4,2,3145],
  28766:['19-116-030','green',5,2,2034],
  30245:['81-169-031','stone',3,1,3224],
  32201:['2-027-003','arcade',3,1,650],
  40682:['48-053-001A','brick',2,0,7302],
  40744:['42-092-003','tower',5,2,0],
  40793:['9-050-020','arcade',2,0,2199],
  40989:['51-049-025','tiles',4,1,4680],
  41006:['27-097-001B','tower',5,2,7112]
}
const palette:Record<Model,string>={
  terracotta:'#ae674c',cream:'#e2d9c8',canopy:'#eae6dd',brick:'#a6533c',tiles:'#b57a50',
  hall:'#d4c9ac',ochre:'#b38752',dark:'#43403f',red:'#912d2a',stone:'#b3ada4',
  glass:'#3e4647',frieze:'#8f312d',arcade:'#ccbfaa',tower:'#474445',green:'#245743'
}

// Tubular arches stand proud of the board, so the shadow and profile
// stay visible from the side. The two halves share their centre leg.
function arches(b:Box,u:number,y:number,v:number,size:number){
  const steps=10,thick=size*.082
  for(const d of [-1,1]){
    let x=u+size*(d-1)*.222,h=y-size*.405
    for(let i=1;i<=steps;i++){
      const phase=Math.PI*i/steps
      const nx=u+size*(d-Math.cos(phase))*.222,ny=y+size*(.80*Math.sin(phase)-.405)
      b((x+nx)*.5,(h+ny)*.5,v,Math.hypot(nx-x,ny-h)+thick*.4,thick,.129,yellow,0,Math.atan2(ny-h,nx-x))
      x=nx;h=ny
    }
  }
}
function plate(f:ShopTools,x:number,y:number,num:number){
  if(!num)return
  f.box(x,y,.488,.404,.227,.062,black)
  f.sign(x,y,.526,.379,.206,String(num),'#21364c','#f6f6e8')
}

export function restaurantElevation(site:number,lot:string,w:number,height:number,f:ShopTools){
  const plan=restaurantWalls[site]
  if(!plan||plan[0]!==lot||w<2.7)return
  const [,style,n,entry,number]=plan
  const {box:b,print,panel,sign}=f
  // Beiró 5275 has a dark frame, a single full-width upper window,
  // a projecting red sign at the left and gold arches on the right.
  const beiro=site===26573
  const frame=beiro?'#292b31':palette[style],alma=site===5474,heritage=style==='arcade',low=height>0&&height<3.5
  const upper=!heritage&&height>=4.4&&height<=6
  const door=low?2.236:alma?2.8:heritage?2.86:2.565
  const top=door+(low?.612:.893)
  const heightWall=upper?height:top
  const inset=heritage?.268:alma?.61:.27,run=w-inset*2,bay=run/n,at=(k:number)=>bay*(k+.5-n/2)
  if(!height)b(0,top*.5,-.847,w,top,1.79,frame)
  b(0,heightWall*.5,.102,w,heightWall,.226,frame)
  b(0,.224,.226,w,.279,.333,black)
  if(beiro){
    b(0,5.729,-1.761,w,4.648,3.99,frame)
    panel(0,5.821,.286,w-.995,2.476,'vidrio')
    b(0,5.772,.353,w-.969,.045,.061,black)
    for(const d of [-1,1])b(d*(w*.5-.46),5.816,.339,.068,2.566,.079,black)
    b(0,4.876,.372,w-.995,.442,.046,'#649cbe')
    for(let i=0;i<11;i++){
      const x=w*(i-5)*.073
      b(x,6.854,.329,.124,.051,.041,'#fff1c4')
      b(x,6.291+.255*Math.cos(i*.95),.357,.086,.151,.031,i%2?'#dbab32':'#b75654',0,.71)
    }
    const x=-w*.358
    b(x,7.095,.627,.109,.117,.917,silver)
    b(x,7.165,1.037,.136,1.096,1.238,red)
    const blade:Box=(u,y,v,width,h,depth,col,rx,rz)=>{
      // Rotate the two arch strokes into the projecting sign plane.
      const phi=rz??0
      for(let j=0;j<3;j++){
        const offset=(j-1)*width/3
        b(x,y+Math.sin(phi)*offset,u+Math.cos(phi)*offset,depth+.052,.074,.076,col)
      }
    }
    arches(blade,1.037,7.175,0,.935)
  }else if(style==='terracotta'||style==='tiles'){
    const step=style==='tiles'?.384:.245
    for(let k=1;k<heightWall/step;k++)b(0,k*step,.221,w,.012,.012,'#86563f')
    for(let u=-w/2+.45;u<w/2;u+=.531)b(u,heightWall/2,.22,.014,heightWall,.013,'#915536')
    if(alma)for(const y of [1.68,2.02,2.274])b(0,y,.236,w,.154,.046,'#4e4142')
    else for(let i=0;i<9;i++)b(w*(i-4)*.104,5.162,.242,.24,.146,.062,'#e3ccad')
  }
  for(let k=0;k<n;k++){
    const x=at(k),front=entry===k,h=door-.278
    b(x,h*.5+.25,.26,bay,h+.048,.069,black)
    if(alma&&k===n-1){
      b(x,1.54,.313,bay-.098,2.51,.077,'#562d21')
      print(x,1.564,.357,bay-.128,2.426,'lunch')
    }else{
      panel(x,h*.5+.25,.308,bay-.108,h-.071,front?'salon-rapido':'comedor',k%2===1)
      b(x,1.035,.331,bay,.051,.043,silver)
      if(front){
        b(x,h*.5+.251,.332,.056,h,.075,silver)
        for(const d of [-1,1])b(x+d*.105,1.284,.389,.041,.475,.063,silver)
        b(x,.264,.303,bay,.089,.47,'#9e9992')
      }else if(k===0||k===n-1){
        b(x,door-.426,.342,bay*.736,.493,.048,'#6e2124')
        print(x,door-.426,.369,bay*.703,.462,'lunch')
      }
    }
    b(x+bay*.5,door*.5+.137,.354,.071,door-.125,.152,heritage?red:black)
    if(heritage){
      for(let i=0;i<13;i++){
        const t=(i+.5)*Math.PI/13
        b(x+bay*.46*Math.cos(t),door-.626+.58*Math.sin(t),.424,
          .154,Math.hypot(.58*Math.cos(t),bay*.46*Math.sin(t))*.261,.115,frame,0,
          Math.atan2(bay*.46*Math.sin(t),.58*Math.cos(t)))
      }
    }
  }
  if(upper&&!beiro){
    const high=height-top-.109
    b(0,top+high*.5,.272,run,high,.106,black)
    const windows=style==='ochre'||style==='brick'||style==='stone'?2:style==='tiles'?3:4
    const dx=run/windows
    for(let i=0;i<windows;i++){
      const x=dx*(i+.5-windows*.5)
      const narrow=style==='ochre'||style==='brick'
      b(x,top+high*.5,.324,dx,high,.036,narrow?frame:black)
      panel(x,top+high*.51,.349,dx*(narrow?.684:.964),high*.923,'vidrio',i%2===1)
      b(x+dx*.5-.027,top+high*.5,.363,.077,high,.116,style==='cream'?white:silver)
      if(style==='ochre'){
        b(x,height-.313,.536,dx*.67,.249,.654,red,.225)
        b(x,height-.492,.848,dx*.685,.164,.054,'#94282c')
      }
    }
    if(style!=='glass'&&style!=='canopy'){
      for(const y of [.072,.275,.508])b(0,top+y,.637,run,.035,.039,silver)
      for(let i=0;i<=6;i++)b((i/6-.5)*run,top+.238,.635,.046,.539,.062,black)
    }
    b(0,height-.084,.299,w,.148,.458,style==='cream'?white:frame)
  }
  const canopy=style==='canopy'||style==='green'||style==='frieze'||style==='ochre'
  const depth=canopy?1.12:heritage?.522:.429
  const center=(door+top)*.5,high=top-door-.063
  if(canopy){
    b(0,door+.09,.642,w,.261,1.136,frame)
    b(0,top+.069,.645,w,.137,1.205,style==='green'?frame:style==='ochre'?red:yellow)
  }
  if(site===28766)scalabriniRoof(w,f)
  if(style==='ochre'){
    b(0,door-.077,.981,w,.09,1.62,red,.124)
    for(let k=0;k<24;k++)b(w*((k+.5)/24-.5),door-.201,1.761,w/24,.12,.07,k%2?red:'#952629')
  }
  if(beiro){
    b(0,center,.51,w-.524,high+.032,.221,'#3b3b40')
    b(0,door,.593,w-.435,.073,.238,white)
    arches(b,w*.376,center,.651,.727)
    plate(f,-w*.471,1.68,number)
    sign(-w*.191,center,.639,w*.469,high-.036,"McDonald's",'#3b3b40',white)
    return at(entry)
  }
  const double=w>=5.54&&style!=='canopy'&&style!=='green'&&style!=='ochre'
  const span=style==='ochre'?0:double?Math.min(1.304,w*.145):Math.min(.929,w*.235)
  const off=double?0:span*.501
  const width=Math.min(6.9,w-(double?2:1)*span-.243)
  b(0,center,depth-.084,w-.08,high+.01,.212,style==='hall'?red:frame)
  b(off,center,depth+.102,width+.057,high,.151,black)
  const base=style==='green'||style==='ochre'?frame:red
  b(off,center,depth+.169,width,high-.018,.036,base)
  if(double)arches(b,width*.5+span*.514,center,depth+.189,span*.877)
  if(span)arches(b,off-width*.5-span*.505,center,depth+.189,span*.877)
  plate(f,alma?w*.451:-w*.5+.211,1.63,number)
  sign(off,center,depth+.193,width-.057,high-.035,"McDonald's",base,white)
  return at(entry)
}

function scalabriniRoof(w:number,f:ShopTools){
  const {box:b}=f,green='#285747',ridge='#4e7863'
  // The street volume projects 6.6 m beyond the narrower returns.
  // Hip and pylon proportions are estimates from the parcel photo.
  for(const d of [-1,1]){
    const x=d*(w*.5+.13)
    b(x,1.418,-3.25,.18,2.786,6.662,'#e5dbbc')
    for(let k=0;k<5;k++){
      b(x+d*.13,1.44,-.569-1.302*k,.13,2.322,1.212,green)
      b(x+d*.208,1.476,-.569-1.302*k,.052,2.068,1.046,'#324341')
      b(x+d*.243,1.698,-.569-1.302*k,.046,.054,1.052,ridge)
    }
  }
  b(0,2.877,-2.854,w+1.66,.25,8.721,green)
  for(let j=0;j<18;j++){
    b(0,3.037+j*.124,-2.854,w+1.44-j*.444,.135,8.631-j*.444,j%5?green:ridge)
  }
  const pole=-w*.55
  b(pole,3.058,1.987,.33,6.052,.395,black)
  b(pole,6.023,1.998,2.063,.435,.381,red)
  arches(b,pole,6.973,2.035,2.02)
  arches(b,pole,6.973,1.919,2.02)
}

export function perfumeShop(w:number,f:ShopTools){
  const {box:b,panel,sign}=f
  const lobby=w*.234,shop=w-lobby-.332,door=-w*.5+lobby*.5
  b(0,1.57,.060,w,3.14,.216,'#e3ded1')
  for(const y of [2.912,3.084])b(0,y,.214,w,.094,.281,'#f4f1ea')
  b(door,1.263,.179,lobby-.357,2.295,.16,'#433126')
  panel(door,1.237,.269,lobby-.541,1.89,'entry')
  for(const d of [-1,1])b(door+d*(lobby*.5-.102),1.24,.276,.184,2.31,.277,'#d8cfbd')
  for(let i=0;i<3;i++){
    const u=lobby*.5+shop*(i-1)/3
    b(u,1.185,.225,shop/3,2.04,.21,'#f3f1ee')
    panel(u,1.23,.336,shop/3-.116,1.901,i===1?'entry':'fragrance',i===2)
    b(u,1.06,.366,shop/3-.063,.056,.049,'#d23472')
    if(i===1)for(const d of [-1,1])b(u+d*.081,1.303,.41,.036,.41,.06,silver)
  }
  b(lobby*.5,2.54,.33,shop,.739,.332,white)
  b(lobby*.5,2.172,.43,shop+.016,.055,.332,'#20437d')
  plate(f,door+lobby*.421,1.592,3946)
  sign(lobby*.5,2.54,.506,shop-.151,.676,'Pigmento','#f5f3f1','#264388')
  return lobby*.5
}
