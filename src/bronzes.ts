import type {StructureKit} from './towers.ts'
import {face} from './masonry.ts'
import {local} from './park-kit.ts'

type Vec=[number,number,number]
type Plaza='mayo'|'retiro'|'alvear'|'italia'
const pi=Math.PI,tau=2*pi
const bronze='#405951',light='#55766b',deep='#2d403c',dark='#233233',edge='#699180',gold='#978660'

// Anatomical studies in a local frame. Each cast is static, facing +U.
// The same coarse bearings support the bridle, drapery and fine strands at close range.
export function cast(kit:StructureKit,x:number,z:number,a:number,y:number,s:number){
  const world=(u:number,h:number,v:number):Vec=>[x+s*(u*Math.cos(a)+v*Math.sin(a)),y+s*h,z+s*(v*Math.cos(a)-u*Math.sin(a))]
  const volume=(p:Vec,w:number,h:number,d:number,k=bronze,rz=0,rx=0)=>
    kit.oval(...world(...p),s*w,s*h,s*d,k,a,rx,rz)
  const bar=(p:Vec,w:number,h:number,d:number,k=bronze,rz=0,rx=0)=>
    kit.box(...world(...p),s*w,s*h,s*d,k,a,rx,rz)
  function span(p:Vec,q:Vec,r:number,d:number,k=bronze,round=true){
    const du=q[0]-p[0],dh=q[1]-p[1],dv=q[2]-p[2]
    const length=Math.hypot(du,dh,dv)
    const yaw=a+Math.atan2(du,dv),tilt=-Math.atan2(dh,Math.hypot(du,dv))
    const m=world((p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5)
    if(round)kit.oval(...m,s*r,s*d,s*(length*.5+.47*Math.min(d,r)),k,yaw,tilt)
    else kit.box(...m,s*r,s*d,s*(length+.22*Math.min(d,r)),k,yaw,tilt)
  }
  function curve(p:Vec,q:Vec,t:Vec,r:number,k:string,n:number){
    let prev=p
    for(let i=1;i<=n;i++){
      const u=i/n,v=1-u
      const pt=p.map((x,j)=>v*v*x+2*u*v*q[j]+u*u*t[j]) as Vec
      span(prev,pt,r,r,k,false)
      prev=pt
    }
  }
  return {volume,bar,span,curve}
}

export function mounted(kit:StructureKit,plaza:Plaza,near:boolean,x:number,z:number,a:number,y:number,s:number){
  const mayo=plaza==='mayo',rear=plaza==='retiro',walk=plaza==='alvear',cape=plaza==='italia'
  const {volume:o,bar,span,curve}=cast(kit,x,z,a,y,s)
  const tilt=rear?.681:mayo?.324:walk?-.025:.041
  const c=Math.cos(tilt),t=Math.sin(tilt)
  const body=(u:number,h:number,v=0):Vec=>[-.65+c*(u+.65)-h*t,1.263+(u+.65)*t+h*c,v]
  const [front,chest]=body(.632,.025)
  const poll:Vec=[front+(rear?.115:walk?.436:.33),chest+(walk?.805:.984),-.058]
  const [px,py]=poll,muzzle:Vec=[px+(walk?.227:.329),py-.555,-.111]
  const [mx,my]=muzzle
  const [seat,top]=body(-.061,.468)
  const head=top+1.01
  const reins:Vec=[seat+.448,top+.393,-.18]
  if(!near){
    o(body(-.033,-.014),.932,.419,.359,bronze,tilt)
    o(body(-.632,.023),.416,.442,.408,bronze,tilt)
    o(body(.599,.028),.381,.433,.351,bronze,tilt)
    span(body(.45,.064),poll,.253,.323)
    span([px-.162,py-.031,-.054],muzzle,.158,.188)
    o([px+.012,py-.171,-.052],.214,.236,.184)
    o(muzzle,.146,.127,.155,deep)
    for(const e of [-1,1]){
      span([px-.09,py+.029,e*.087-.062],[px-.147,py+.253,e*.145-.066],.053,.053)
      const hip=body(-.695,.039,.201*e)
      const stifle:Vec=[-.455+e*.155,.881,e*.242]
      const hock:Vec=[-.847+e*.199,.472,e*.221]
      const rearHoof:Vec=[-.803+e*(rear?.266:.357),.078,e*.218]
      span(hip,stifle,.166,.209)
      span(stifle,hock,.097,.117)
      span(hock,rearHoof,.056,.051)
      o(rearHoof,.124,.082,.099,deep)
      const shoulder=body(.627,.242,.179*e),elbow=body(.526,-.258,.201*e)
      const knee:Vec=rear?[front+.58,chest-.33+e*.165,e*.238]:
        mayo?[front+.494,chest-.48+e*.261,e*.239]:
        e===1?[front+.388,chest-.486,.242]:[front-.144,.554,-.218]
      const hoof:Vec=rear?[front+.397,chest-.799+e*.231,e*.266]:
        mayo?[front+.426,chest-.92+e*.401,e*.259]:
        e===1?[front+(walk?.509:.058),walk?.179:.386,.261]:[front-.193,.078,-.229]
      span(shoulder,elbow,.172,.218)
      span(elbow,knee,.09,.112)
      span(knee,hoof,.055,.048)
      o(hoof,.121,.081,.091,deep,e===1&&!walk?.607:.01)
    }
    span([-.924,1.423,0],[-1.207,.751,.011],.127,.129,deep)
    span([-1.204,.814,.011],[rear?-1.519:-1.265,.104,.043],.143,.138,deep)
    // Uniform and cloak are abstract bronze volumes, without facial features.
    o([seat,top-.043,0],.443,.139,.424,deep,tilt)
    o([seat-.031,top+.19,0],.192,.272,.22)
    o([seat-.087,top+.509,0],.19,.346,.26,bronze,.109)
    o([seat-.081,head-.197,0],.099,.166,.119)
    o([seat-.072,head,0],.132,.167,.131)
    if(cape||walk){
      o([seat-.092,head+.094,0],cape?.213:.191,.035,.177,deep)
      o([seat-.101,head+.127,0],.135,.072,.138,bronze)
    }
    if(rear)o([seat-.098,head+.128,0],.284,.082,.135,deep,.08)
    for(const e of [-1,1]){
      const knee:Vec=[seat+.32,top-.257,e*.396]
      span([seat,top+.065,e*.149],knee,.119,.114)
      span(knee,[seat+.17,top-.736,e*.404],.082,.093,deep)
      o([seat+.244,top-.749,e*.416],.152,.068,.081,deep)
    }
    span([seat-.057,top+.683,-.2],[seat+.094,top+.397,-.307],.108,.104)
    span([seat+.094,top+.397,-.307],reins,.085,.081)
  }
  const right:Vec=mayo?[seat+.282,top+1.219,.336]:rear?[seat+.782,top+.831,.473]:
    cape?[seat+.552,top+.941,.348]:[seat+.381,top+.453,.246]
  const elbow:Vec=mayo?[seat+.113,top+.861,.483]:rear?[seat+.339,top+.722,.376]:
    cape?[seat+.273,top+.588,.492]:[seat+.055,top+.339,.326]
  if(!near){
    span([seat-.074,top+.668,.182],elbow,.106,.098)
    span(elbow,right,.083,.073)
    o(right,.085,.09,.083,light)
    o(reins,.079,.083,.081,light)
    if(cape||rear||walk)span([seat-.141,top+.726,0],[seat-(cape?.785:.497),top-.148,.08],.328,.169,deep)
  }

  if(mayo){
    // Folded cast flag. Slats follow both a sag and the changing depth of the folds.
    const [u,h,v]=right
    if(!near){
      span([u+.295,h-1.057,v],[u-.249,h+.872,v],.051,.054,light,false)
      o([u-.257,h+.894,v],.051,.074,.051,gold)
    }
    const n=32
    function fold(k:number):Vec{return [u-.234-k*1.51,h+.819-.61*k*k+.065*Math.sin(k*9),v+.143*Math.sin(k*13)]}
    for(let i=0;i<n;i++){
      const [fx,fy,fz]=fold(i/n),[dx,dy,dz]=fold((i+1)/n)
      const depth=.73+.087*Math.cos(i*.37)
      if(!near){
        const w=Math.hypot(dx-fx,dz-fz)+.012
        const [xx,zz]=local(x,z,a,(fx+dx)*s*.5,(fz+dz)*s*.5)
        kit.box(xx,y+s*((fy+dy)*.5-depth*.5),zz,s*w,s*depth,s*.057,i%16<7?light:bronze,a-Math.atan2(dz-fz,dx-fx),0,.068)
      }else for(const j of [0,.33,.67,1])span([fx,fy-j*depth,fz],[dx,dy-j*depth,dz],.069,.026,j===0||j===1?edge:light,false)
    }
  }
  if(!near)return
  // Embossed reins, bridles, paired straps, saddle blanket, stirrups and mane.
  for(const e of [-1,1]){
    const mouth:Vec=[mx-.029,my-.018,-.104+e*.155]
    o([px+.099,py-.109,e*.154-.064],.059,.049,.043,light)
    o([px+.115,py-.107,e*.183-.063],.023,.025,.018,dark)
    o([mx+.072,my+.032,e*.131-.106],.051,.042,.022,dark)
    curve(mouth,[px+.148,py-.237,e*.207-.075],[px-.128,py+.054,e*.137-.069],.034,deep,7)
    curve(mouth,[px-.296,my-.014,e*.336],[reins[0],reins[1],e*.185],.023,edge,12)
    curve(mouth,[px-.384,my-.228,e*.381],[reins[0],reins[1]-.043,e*.187],.018,deep,14)
    o(mouth,.064,.064,.026,gold)
    curve(body(.155,.382,e*.125),body(.627,-.26,e*.395),body(1.009,.143,0),.047,deep,14)
    for(let j=0;j<10;j++){
      const f=j/10
      span(body(-.515+f*.856,.348,e*.181),body(-.548+f*.882,-.158+.051*Math.sin(f*5),e*.366),.05,.091,j%3?deep:bronze)
      bar(body(-.545+f*.862,-.167+.046*Math.sin(f*5),e*.372),.078,.101,.027,light,tilt)
      for(const k of [-.021,.021])span(body(-.545+f*.862+k,-.209,e*.369),body(-.538+f*.861+k,-.269,e*.357),.012,.011,deep,false)
    }
    const boot:Vec=[seat+.26,top-.781,e*.488]
    curve([seat+.098,top+.053,e*.317],[seat+.221,top-.297,e*.549],boot,.026,light,9)
    curve(boot,[seat+.277,top-.843,e*.414],[seat+.27,top-.762,e*.319],.027,edge,7)
    span([seat+.218,top-.451,e*.388],[seat+.168,top-.741,e*.406],.086,.077,dark)
    o([seat+.266,top-.414,e*.399],.108,.045,.093,light,-.306)
    o([seat-.071,top+.704,e*.233],.141,.051,.102,light)
    for(let k=0;k<8;k++)span([seat-.171+.027*k,top+.706,e*.293],[seat-.18+.029*k,top+.602,e*.326],.012,.013,gold,false)
    // Curled locks and raised collar, kept small enough to read as sculpture.
    for(let i=0;i<7;i++)o([seat-.191+.018*i,head+.041,e*(.051+.012*i)],.045,.055,.033,deep)
    o([seat-.051,head-.177,e*.092],.12,.067,.066,light)
    for(let j=0;j<12;j++){
      const f=j/11
      const xx=px-.213-.465*f
      const yy=py+.051-.172*f-.692*f*f
      span([xx,yy,e*.047-.045],[xx-.181,yy-.123,e*(.106+.096*f)-.039],.052,.049,j%2?deep:bronze)
    }
    for(let i=0;i<9;i++){
      const shift=(i-4)*.023
      curve([-1.011+shift,1.372,.074*e],[-1.329+shift,.787,-.147*e],[shift*1.42-(rear?1.531:1.274),.051+Math.abs(shift),e*.128],.031,i%3?deep:bronze,7)
    }
    if(cape||rear||walk)for(let i=0;i<8;i++){
      const v=e*(.134+i*.018)
      span([seat-.224,top+.648,v],[seat-(cape?.813:.541)+i*.021,top-.116-.006*i,v*1.309],.038,.053,i%3?bronze:light)
    }
  }
  for(let j=0;j<6;j++)o([seat+.124-.017*j,top+.319+j*.061,.019],.025,.027,.024,gold)
  curve([seat+.022,top+.736,-.215],[seat+.186,top+.582,.028],[seat+.046,top+.31,.17],.081,light,11)
}


// Side figures are individual studies of draped and seated allegories.
export function allegory(kit:StructureKit,near:boolean,x:number,z:number,a:number,y:number,s:number,pose:number,seated=false){
  const {volume:o,bar,span,curve}=cast(kit,x,z,a,y,s)
  const hip=seated?.714:1.026,turn=Math.sin(pose*1.58),side=.047*turn
  const knee=seated?.419:.101
  if(!near){
    bar([0,.069,.051],.894,.152,.731,deep)
    o([0,hip,0],.264,.306,.221)
    o([side,hip+.414,0],.274,.376,.182,bronze,-side)
    o([side*1.76,hip+.931,.029],.144,.188,.159)
    o([side*1.72,hip+1.032,-.021],.166,.125,.164,deep)
    span([side,hip+.561,0],[side*2,hip+.882,.021],.116,.106,bronze)
  }
  for(const e of [-1,1]){
    const shoulder:Vec=[e*.218+side,hip+.621,-.004]
    const elbow:Vec=[e*(.368+.08*turn),hip+.367+.267*turn*e,.109]
    const hand:Vec=[e*(.367-.185*turn),hip+.351+.529*turn*e,.326]
    const k:Vec=[e*.167,.542,knee+.076*turn*e]
    if(!near){
      span([e*.108,hip,0],k,.192,.172)
      span(k,[e*.182,.149,knee-.046],.181,.129)
      o([e*.186,.142,knee+.009],.109,.113,.211,deep)
      span(shoulder,elbow,.108,.113)
      o(elbow,.093,.103,.097)
      span(elbow,hand,.074,.077)
      o(hand,.066,.102,.083,light)
      span([e*.221,hip+.536,-.038],[e*.223,.177,-.142],.159,seated?.149:.131,deep)
    }else{
      for(let j=0;j<9;j++){
        const t=j/8,u=.018+.293*t,d=Math.sin(t*2.26)
        const tone=j%3?bronze:light
        curve([u*e,.177,knee+.108-.138*t],[e*u*.57,.473,knee+.183-.095*t],
          [e*u,.579,knee+.179-.078*t+.067*turn*e],.039,tone,5)
        curve([e*u,.583,knee+.176-.084*t+.067*turn*e],[e*u,.608+hip*.116,knee+.122-.075*t],
          [e*u*.86,hip+.114,.206-.094*t],.041,tone,6)
        curve([e*u,hip+.671,-.14*d],[e*(.194+t*.122),hip+.184,-.332],
          [e*(.045+.339*t),.163,-.198-.068*d],.044,tone,7)
      }
      for(let i=0;i<8;i++){
        const h=hip+.116+i*.057
        curve([side,h,.182],[e*.171,h+.064,.24],[e*.249+side,h+.116,.057],.032,i%3?light:bronze,4)
        const w=i*.326
        o([side*1.756+e*.133*Math.sin(w),hip+1.014,.147*Math.cos(w)-.02],.042,.049,.049,light)
      }
      curve(shoulder,elbow,hand,.024,light,7)
    }
  }
}

function bronzePanel(kit:StructureKit,x:number,z:number,a:number,y:number,w:number,h:number,seed:number){
  const {volume:o,bar,span}=cast(kit,x,z,a,y,1)
  bar([0,0,0],w,h,.077,deep)
  for(const e of [-1,1]){
    bar([0,e*h*.474,.049],w*.996,.045,.064,light)
    bar([e*w*.485,0,.049],.036,h,.064,light)
  }
  // Low-relief silhouettes across a shallow landscape.
  for(let i=0;i<13;i++){
    const u=((i+.5)/13-.5)*w*.92,H=h*(.129+.104*Math.cos(i*1.161+seed))
    bar([u,H-.213*h,.051],w/13,.116*h,.043,bronze,.148*Math.sin(i+seed))
  }
  const n=Math.ceil(w/(.29*h))
  for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*w*.851,m=Math.cos(seed+i*1.719),p=(H:number)=>H*h
    const top=.063+.163*m
    o([u,p(top+.081),.099],p(.059),p(.071),.042,light)
    span([u,p(top),.092],[u+p(.054*m),p(-.198),.095],.046,p(.103),bronze)
    for(const e of [-1,1]){
      span([u,p(top),.123],[u+.121*h*e,p(top+.119*m*e),.139],.034,p(.026),light)
      span([u+p(.068*m),p(-.161),.114],[u+p(.095*e),p(-.421),.111],.026,p(.036),bronze)
    }
  }
}

export function wreath(kit:StructureKit,x:number,z:number,a:number,y:number,r:number){
  const {volume:o,bar}=cast(kit,x,z,a,y,r)
  for(const e of [-1,1]){
    for(let i=0;i<29;i++){
      const t=pi*(i+.5)/31
      bar([e*Math.sin(t),-Math.cos(t),0],.124,.053,.077,light,e*t)
      for(const q of [-1,1])o([e*Math.sin(t)*(1+.09*q),-Math.cos(t)*(1+.09*q),.044],.164,.058,.064,i%3?bronze:light,e*(t-q*.735))
    }
    bar([e*.151,-1.136,.053],.147,.503,.064,light,e*.52)
  }
}


// Geometry dimensions are in metres, including the transition from pavement
// to the stair. The three historic plinths use different proportions and stone.
export function equestrian(kit:StructureKit,plaza:Plaza,near:boolean,x:number,z:number){
  const mayo=plaza==='mayo',retiro=plaza==='retiro',alvear=plaza==='alvear',italia=plaza==='italia'
  const a=mayo?pi*.5:retiro?2.424:alvear?2.702:.768
  const shaft=mayo?'#9d7163':retiro?'#8a5143':alvear?'#825147':'#ddd1b8'
  const polished=mayo?'#b78574':retiro?'#a06956':alvear?'#9b6253':'#f3e7ce'
  const base=mayo?'#bbada0':retiro?'#aa7966':alvear?'#ae7864':'#b6ab92'
  const w=mayo?3.89:retiro?4.87:alvear?5.31:5.36
  const d=mayo?1.966:retiro?3.07:alvear?3.728:3.316
  const stair=mayo?9:retiro?17.27:alvear?18.684:12.48
  const depth=mayo?5.14:retiro?13.96:alvear?17.2:11.66
  const rise=mayo?.92:retiro?1.086:alvear?1.73:1.111
  const foot=.425+rise
  const top=mayo?foot+2.2:retiro?6.024:alvear?13.412:6.697
  const scale=mayo?.84:retiro?1.114:alvear?1.719:1.505
  const {block:b}=face(kit,x,z,a)
  const at=(u:number,v:number)=>local(x,z,a,u,v)
  const R=(u:number,v:number,l:number,r:number,h:number)=>kit.solids.push({x:at(u,v)[0],z:at(u,v)[1],rotation:a,w:l,d:r,h})
  const n=mayo?6:alvear?11:7
  if(!near){
    R(0,0,w,d,top+(mayo?4.2:retiro?3.6:3)*scale)
    if(!mayo)R(0,0,w+1.681,d+1.689,foot+1.22)
    b(0,.401,0,stair+.169,.116,depth+.169,base)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      b(0,.425+rise*t,0,stair-i*.544,rise/n+.002,depth-i*.531,i%2?base:polished)
    }
    b(0,(foot+top)*.5,0,w,top-foot,d,shaft)
    for(const e of [-1,1]){
      const h=e===1?top:foot
      const cap=mayo?.132:.246
      b(0,h-cap*e*.5,0,w+.328,cap,d+.331,polished)
      b(0,h-cap*1.371*e,0,w+.196,cap*.708,d+.193,base)
    }
    if(!mayo){
      b(0,foot+.18,0,w+1.753,.363,d+1.726,shaft)
      b(0,foot+.63,0,w+1.307,.551,d+1.196,polished)
      b(0,foot+1.11,0,w+.772,.467,d+.713,shaft)
    }
    b(0,top+.077,0,3.128*scale,.154,1.322*scale,deep)
  }else{
    for(let i=0;i<n;i++){
      const len=stair-i*.544,span=depth-i*.531,h=.425+rise*(i+.992)/n
      for(const e of [-1,1]){
        b(0,h,e*(span*.5-.013),len,.022,.034,base)
        b(e*(len*.5-.013),h,0,.034,.022,span,base)
        for(let j=1;j<Math.ceil(len/1.653);j++)b((j/Math.ceil(len/1.653)-.5)*len,h,e*(span*.5-.136),.014,.012,.272,shaft)
        for(let j=1;j<Math.ceil(span/1.653);j++)b(e*(len*.5-.136),h,(j/Math.ceil(span/1.653)-.5)*span,.272,.012,.014,shaft)
      }
    }
    // Subtle joints on polished courses and a bevel at each cornice.
    const dark=italia?'#ae9883':'#71483a',h=top-foot,step=h/Math.ceil(h/.893)
    for(let i=1;i<h/.893;i++){
      const cy=foot+step*i
      b(0,cy,0,w+.016,.014,d+.016,dark)
      for(const e of [-1,1]){
        b(e*w*.5,cy+step*.5,e*(i%2?.286:-.283),.019,step,.018,dark)
        for(const k of [-1,1])b(k*(i%2?.247:.193)*w,cy+step*.5,e*d*.5,.017,step,.019,dark)
      }
    }
    for(const e of [-1,1])for(let j=0;j<4;j++){
      const h=(e>0?top:foot)-e*j*.029
      b(0,h,0,w+.239+j*.038,.032,d+.241+j*.036,j%2?shaft:polished)
    }
  }
  mounted(kit,plaza,near,x,z,a,top+.148,scale)
  if(mayo){
    if(near){
      // Small memorial on the plaza side. No invented inscription.
      const [u,v]=at(.751,-d*.5-.014)
      const {block:plaque}=face(kit,u,v,a+pi)
      plaque(0,foot+.814,.031,.573,.387,.044,deep)
      plaque(0,foot+.814,.056,.538,.347,.011,bronze)
      for(const k of [-1,1]){
        plaque(0,foot+.814+k*.158,.065,.512,.009,.014,light)
        plaque(k*.25,foot+.814,.065,.008,.319,.014,light)
        for(const l of [-1,1])plaque(k*.226,foot+.814+l*.133,.067,.018,.018,.018,gold)
      }
    }
    return
  }
  if(retiro||alvear){
    const half=alvear?4.71:5.516,side=alvear?4.171:3.889
    for(const e of [-1,1])for(const q of [-1,1]){
      const u=e*half,v=q*side,h=foot+(alvear?1.361:1.752)
      const pos=at(u,v),orient=a+Math.atan2(u,v)
      const i=Number(e>0)+2*Number(q>0)
      if(!near){
        R(u,v,2.348,2.289,h+(alvear?3.78:2.84))
        b(u,foot-.217,v,2.791,.582,2.727,shaft)
        b(u,(foot+h)*.5,v,2.315,h-foot,2.237,shaft)
        b(u,h-.091,v,2.542,.188,2.468,polished)
        b(u,foot+.137,v,2.579,.283,2.529,base)
      }
      allegory(kit,near,...pos,orient,h,alvear?1.79:1.253,i+1)
      if(retiro)for(const f of [-1,1]){
        const [a1,a2]=local(...pos,orient,f*.667,-.194)
        allegory(kit,near,a1,a2,orient+f*.441,h,f===1?1.11:.861,i+f,f===-1)
      }
    }
    if(retiro){
      for(let j=0;j<4;j++){
        const r=a+j*pi*.5,dist=j%2?half:side,width=j%2?side:half
        const {block}=face(kit,x,z,r)
        if(!near)block(0,foot+.638,dist,2*width,1.295,1.053,shaft)
        else for(const e of [-1,1]){
          block(0,foot+.644+e*.64,dist,2*width,.136,1.213,polished)
          bronzePanel(kit,...local(x,z,r,e*width*.422,dist+.546),r,foot+.657,width*.696,1.06,j*2+e)
        }
        if(near&&j!==1)bronzePanel(kit,...local(x,z,r,0,(j%2?w:d)*.5+.051),r,top-1.252,(j%2?d:w)*.875,1.241,j+2)
      }
      if(!near)b(w*.5+.47,foot+1.272,0,1.37,.342,1.648,base)
      allegory(kit,near,...at(w*.5+.601,0),a+pi/2,foot+1.43,1.183,2)
    }
    return
  }
  for(const e of [-1,1]){
    const pos=at(0,e*2.884),h=foot+1.317
    if(!near){
      b(0,foot+.622,e*2.884,2.915,1.324,2.035,shaft)
      b(0,h-.086,e*2.884,3.184,.178,2.231,polished)
      R(0,e*2.884,2.916,2.035,h+2.47)
    }
    allegory(kit,near,...pos,e===1?a:a+pi,h,1.283,e,true)
    if(near){
      const r=a+e*pi*.5
      bronzePanel(kit,...at(e*(w*.5+.061),0),r,foot+2.13,2.549,1.164,e)
      const [u,v]=at(e*(w*.5+.065),0)
      if(e<0)wreath(kit,u,v,r,top-1.556,.672)
      else{
        const {volume:o,bar}=cast(kit,u,v,r,top-1.61,1)
        bar([0,-.341,.182],.976,.187,.419,polished)
        o([0,-.143,.213],.361,.229,.211,bronze)
        for(let i=-4;i<=4;i++)o([i*.066,.199,.192],.086,.562-.067*Math.abs(i),.087,light,-i*.068)
      }
    }
  }
  if(near){
    // A separate length of hanging chain joins each pair of stone bollards.
    const corners=[[-6.64,-6.293],[6.64,-6.293],[6.64,6.293],[-6.64,6.293]]
    const {curve}=cast(kit,x,z,a,0,1)
    for(let i=0;i<4;i++){
      const p=corners[i],q=corners[(i+1)%4]
      const link=(t:number,h:number):Vec=>[p[0]+(q[0]-p[0])*t/6,h,p[1]+(q[1]-p[1])*t/6]
      for(let j=0;j<6;j++){
        const [u,,v]=link(j,0),[xx,zz]=at(u,v)
        kit.column(xx,.869,zz,.083,1.029,deep)
        kit.column(xx,.483,zz,.167,.258,light)
        for(const h of [1.129,1.246,1.376])kit.column(xx,h,zz,.122,.061,bronze)
        kit.oval(xx,1.46,zz,.091,.094,.091,light)
        curve(link(j,1.228),link(j+.5,.503),link(j+1,1.228),.027,deep,16)
      }
    }
  }
}
