import type {StructureKit} from './towers.ts'
import type {Sign} from './fronts.ts'
import {relative} from './waterworks.ts'
import {face} from './masonry.ts'

// The Lincoln villa has its own axis, rotated 45° from the school wings
// on the same triangular plot (83-053-005A). Keep the wings intact.
export const ceci={x:-12249.89,z:-1164.3,a:-.194}
const pi=Math.PI,stone='#ede5d5',cream='#fbf2dc',straw='#e1c893',gold='#b09b74',shadow='#beae99',
  granite='#bfa8a0',edge='#d6c3b9',wood='#664334',dark='#252a28',glass='#374852',iron='#273935'
export function ceciVolume(x:number,z:number){
  if(Math.abs(x-ceci.x)>14||Math.abs(z-ceci.z)>18)return false
  const u=(x-ceci.x)*Math.cos(ceci.a)-(z-ceci.z)*Math.sin(ceci.a)
  const v=(x-ceci.x)*Math.sin(ceci.a)+(z-ceci.z)*Math.cos(ceci.a)
  return Math.abs(u)<9.1&&v> -14&&v<7.73
}
export function gateLettering(site:number,signs:Sign[],foundation?:number){
  function name(u:number,y:number,v:number,w:number,h:number,r:number,label:string,school=false){
    const {x,z,a}=relative(ceci,u,v,r)
    signs.push({x,z,a,y,width:w,h,foundation,site:school?site:undefined,school,name:label,letter:'brass',theme:'#c0a46e',ink:'#332b1c'})
  }
  name(-4.413,1.749,15.965,2.236,.526,0,'Palacio Ceci')
  name(2.801,1.72,16.079,.537,.267,0,'4305')
  name(-16.389,1.84,15.974,3.411,.64,0,'Escuela Bartolomé Ayrolo',true)
  name(-16.389,1.283,15.971,3.201,.385,0,'ESEA N° 1 · Nelly Ramicone')
  name(-19.271,1.899,16.067,.584,.263,0,'4325')
  name(-39.283,2.58,-34.188,3.217,.624,-pi*.75,'CENS N° 66 · D.E. 16')
}
function portico(k:StructureKit,near:boolean){
  const {block:b,opening,post,arch}=face(k,ceci.x,ceci.z,ceci.a)
  const oval=(u:number,y:number,v:number,rx:number,ry:number,rz:number,col:string)=>{
    const pt=relative(ceci,u,v)
    k.oval(pt.x,y,pt.z,rx,ry,rz,col,ceci.a)
  }
  // Winder treads fan out between the round inner cheek and the bowed
  // outer handrail. The low ends open outwards on either side of the eye.
  for(const e of [-1,1])for(let j=0;j<16;j++){
    const t=j/15,y=2.762*(j+1)/16,tangent=.146+1.424*t
    const start=1.406*Math.sin(tangent),z0=7.24+1.406*Math.cos(tangent)
    const end=3.43+.268*Math.sin(pi*t)-.219*(1-t),z1=10.963-3.623*t
    const mid=e*(end+start)/2,v=(z0+z1)/2,w=Math.hypot(end-start,z1-z0)
    const angle=-e*Math.atan2(z1-z0,end-start)
    if(!near){
      b(mid,y*.5,v,w+.032,y,.319,granite,angle)
      b(e*end,y*.5,z1,.224,y+.06,.302,edge)
    }else{
      b(mid,y+.031,v,w,.063,.321,edge,angle)
      post(e*end,y+.434,z1,.054,.772,granite)
      post(e*end,y+.376,z1,.091,.223,edge)
      b(e*end,y+.857,z1,.233,.146,.338,granite,0,.616)
    }
  }
  if(!near){
    b(0,1.372,5.875,5.549,2.744,3.232,granite)
    post(0,1.368,7.241,1.416,2.736,granite)
    post(0,2.783,7.241,1.423,.136,edge)
    b(0,4.61,4.536,1.98,3.66,.27,wood)
    b(0,8.189,5.72,6.057,.604,2.74,stone)
    b(0,8.583,5.765,6.343,.191,3.107,gold)
    for(const u of [-2.63,-.882,.882,2.63]){
      b(u,3.231,6.75,.587,.981,.583,granite)
      post(u,5.762,6.75,.202,4.127,edge)
      b(u,7.752,6.75,.642,.347,.605,stone)
    }
  }else{
    opening(0,2.828,4.74,1.85,3.11,stone,.88,true,wood)
    arch(0,5.979,4.858,1.191,.154,shadow)
    for(const u of [-2.63,-.882,.882,2.63]){
      for(const h of [3.713,3.809,7.435,7.532])post(u,h,6.75,.272,.091,shadow)
      for(const f of [-1,1])oval(u+f*.218,7.658,7.02,.127,.126,.096,edge)
    }
    for(let j=0;j<16;j++){
      const t=(j+.5)*pi/16-pi*.5
      const u=Math.sin(t)*1.377,v=7.242+Math.cos(t)*1.377
      post(u,3.221,v,.056,.787,edge)
      for(const y of [3.06,3.483])post(u,y,v,.094,.158,edge)
      b(u,3.647,v,.3,.133,.176,granite,t)
    }
    // A barred oval light separates the two flights. Each step changes
    // both its elevation and its tangent around this central landing.
    oval(0,1.396,8.627,.706,.997,.136,edge)
    oval(0,1.396,8.705,.553,.791,.139,dark)
    for(let j=-2;j<=2;j++)b(.16*j,1.396,8.866,.037,1.482-.16*Math.abs(j),.043,iron)
    for(const e of [-1,1]){
      b(e*3.212,.515,11.028,.484,1.101,.533,granite)
      b(e*3.212,1.119,11.028,.591,.166,.608,edge)
      const x=3.452*e
      b(x,3.293,7.362,.549,.988,.53,granite)
      oval(x,3.893,7.362,.366,.245,.361,iron)
      for(let j=-1;j<=1;j++)oval(x+.117*j,4.194,7.371,.146,.356-.066*j,.182,'#476834')
      for(let j=-1;j<=1;j++){
        const at=e*1.682+j*.188
        b(at,5.066,5.129,.055,.577,.073,iron)
        oval(at,5.43-.116*Math.abs(j),5.128,.121,.174,.12,'#fff1ba')
      }
    }
  }
}
function wall(k:StructureKit,p:typeof ceci,w:number,first:number,second:number,near:boolean,entry=false){
  const {block:b,opening,post}=face(k,p.x,p.z,p.a)
  const count=Math.max(1,Math.round((w-.635)/3.65))
  if(!near){
    b(0,6.208,-.113,w,13.675,.294,straw)
    b(0,1.175,.044,w,3.237,.26,shadow)
    for(const [y,h,d] of [[2.892,.348,.392],[8.337,.24,.395],[12.422,.251,.43],[12.727,.22,.714],[13.54,.148,.549]]){
      b(0,y,.114,w+.146,h,d,stone)
    }
    for(let i=0;i<count;i++){
      const u=((i+.5)/count-.5)*(w-.337)
      for(const [level,h] of [[1.414,1.15],[first,3.267],[second,2.607]]){
        if(entry&&level<second)continue
        b(u,level,.202,level<2?1.535:1.587,h,.219,level<2?dark:glass)
      }
    }
    return
  }
  for(let i=0;i<14;i++){
    const y=3.34+i*.635
    b(0,y,.096,w,.327,.123,stone)
  }
  for(let i=1;i<6;i++)b(0,.444*i,.184,w,.022,.056,'#9e907a')
  for(let i=0;i<count;i++){
    const u=((i+.5)/count-.5)*(w-.337)
    if(!entry){
      b(u,1.483,.314,1.514,1.219,.127,glass)
      for(let j=-4;j<=4;j++)b(u+j*.168,1.484,.426,.034,1.316,.062,iron)
      for(const e of [-1,1])b(u,1.485+.648*e,.371,1.805,.112,.198,stone)
      opening(u,first-1.579,.287,1.464,3.146,stone,.139)
      if(first<5.38)for(const e of [-1,1]){
        b(u+e*.367,first,.532,.707,3.111,.103,cream)
        for(let j=0;j<16;j++)b(u+e*.367,first-1.432+j*.189,.588,.654,.028,.046,'#bdbbae')
      }
    }
    opening(u,second-1.39,.28,1.474,2.292,stone,.703)
    b(u,second-1.568,.689,2.363,.276,1.127,stone)
    for(const e of [-1,1]){
      b(u+e*.757,second-1.969,.59,.216,.629,.413,shadow,0,.464)
      b(u+e*1.091,second-1.13,.813,.18,.885,.896,stone)
    }
    for(let j=-4;j<=4;j++){
      post(u+j*.232,second-1.14,1.134,.06,.683,stone)
      post(u+j*.232,second-1.126,1.134,.093,.247,cream)
    }
    b(u,second-.733,1.126,2.404,.132,.23,cream)
    b(u,second+1.616,.363,.496,.571,.485,stone)
    for(const e of [-1,1])b(u+e*.396,second+1.649,.39,.537,.189,.346,cream,0,0,e*.335)
  }
}

function grounds(k:StructureKit,near:boolean){
  const {block:b,post}=face(k,ceci.x,ceci.z,ceci.a)
  const ironwork=(u:number,v:number,w:number,angle:number)=>{
    const pt=relative(ceci,u,v,angle),{block,post}=face(k,pt.x,pt.z,pt.a)
    const n=Math.max(1,Math.round(w/4.255))
    if(!near){
      block(0,.334,0,w,.931,.27,cream)
      for(const y of [.803,2.881,3.099])block(0,y,0,w,.068,.073,iron)
      for(let j=0;j<=n;j++){
        const x=w*(j/n-.5)
        block(x,1.566,0,.406,3.198,.406,stone)
        block(x,3.228,0,.569,.135,.585,edge)
      }
    }else{
      const pickets=Math.ceil(w/.153)
      for(let j=1;j<pickets;j++)block((j/pickets-.5)*w,1.995,0,.027,2.478,.042,iron)
      for(let j=0;j<n;j++)post(w*((j+.5)/n-.5),1.994,0,.039,2.655,iron)
      for(const y of [.113,.669])block(0,y,.146,w,.079,.113,shadow)
    }
  }
  ironwork(-25.59,15.688,5.24,0)
  ironwork(-10.939,15.688,16.266,0)
  ironwork(15.42,15.688,25.228,0)
  ironwork(33.527,10.328,14.956,pi/4)
  ironwork(-43.338,.803,42.06,-pi/4)
  if(!near){
    for(const x of [-22.97,-19.07,-2.806,2.806]){
      b(x,1.683,15.688,.593,3.641,.636,stone)
      b(x,3.489,15.688,.769,.175,.798,shadow)
      b(x,3.693,15.688,.778,.207,.81,cream)
      post(x,3.904,15.688,.188,.249,granite)
    }
    for(const [x,z,w,d] of [[-11.14,10.054,12.536,10.269],[15.817,7.369,21.623,15.819],[17.48,-5.85,14.13,10.42],[-14.17,-2.88,7.122,15.232]]){
      b(x,.122,z,w,.082,d,'#839454')
    }
    b(0,.169,12.054,6.252,.119,7.208,'#d5bfa0')
    b(-21.014,.134,5.39,3.744,.112,20.667,'#d9c9ad')
    // A row of narrow cypresses and the spreading garden canopy flank
    // the stair axis. Retain existing municipal sidewalk trees separately.
    for(const [u,v,h,r] of [[-11.91,7.76,11.48,3.127],[12.174,4.71,13.698,3.11],
      [-15.471,.055,20.1,3.48],[19.442,9.387,14.819,4.55],[24.45,1.971,17.764,5.056],
      [-24.179,10.719,9.12,2.111],[-8.74,12.029,12.405,1.664],[8.744,12.674,10.827,1.49]]){
      post(u,h*.22,v,.227,h*.44,'#675340')
      const tree=relative(ceci,u,v)
      for(let j=0;j<4;j++){
        const radius=r*(1-j*.089)
        k.foliage(tree.x+.52*Math.sin(j*3.83),h*(.417+j*.131),tree.z+.75*Math.cos(j*2.27),
          radius,h*.211,radius,j===3?'#76914a':j===2?'#5d7a38':'#445c32')
      }
      if(r>3)for(let j=0;j<7;j++){
        const t=j*2.425+u,leaf=relative(ceci,u+r*.741*Math.cos(t),v+r*.745*Math.sin(t))
        k.foliage(leaf.x,h*(.427+j*.052),leaf.z,r*.557,h*.136,r*.53,j%2?'#718a48':'#57783b')
      }
    }
  }else{
    const cubas=relative(ceci,-39.283,-34.188,-pi*.75)
    const f=face(k,cubas.x,cubas.z,cubas.a)
    f.block(0,2.58,-.366,3.327,.717,.669,wood)
    f.opening(0,.134,-.496,2.15,2.101,stone,0,true)
    for(const [x,y,w] of [[-4.413,1.749,2.326],[-16.389,1.84,3.516],[-16.389,1.283,3.248]]){
      b(x,y,15.824,w,y===1.283?.415:.668,.207,'#64523c')
    }
    for(const e of [-1,1]){
      for(let i=0;i<4;i++)b(e*(4.341+i*.941),.523,11.89,.892,.831,1.289,'#627936')
      for(let i=0;i<7;i++){
        post(e*(6.05+i*1.11),.601,13.58,.506,1.045,i%2?'#48613a':'#587033')
        if(i%3===0)b(e*(6.05+i*1.11),1.143,13.58,.46,.149,.41,'#b56158')
      }
    }
  }
}
export function palacioCeci(k:StructureKit,near:boolean){
  const {block:b,post}=face(k,ceci.x,ceci.z,ceci.a)
  if(!near){
    const fill=(u:number,v:number,w:number,d:number,h:number,shade:string)=>{
      const {x,z}=relative(ceci,u,v)
      b(u,h*.5-.32,v,w,h+.64,d,shade)
      k.solids.push({x,z,w,d,h,rotation:ceci.a})
    }
    fill(0,-1.158,15.94,11.377,13.145,'#d7c298')
    fill(-5.425,5.463,5.159,2.759,13.161,stone)
    fill(5.425,5.463,5.159,2.759,13.161,stone)
    fill(0,-8.85,8.302,4.714,14.618,straw)
    fill(-.189,-1.278,7.857,9.523,16.229,shadow)
    for(const e of [-1,1]){
      fill(6.11*e,-8.334,4.198,3.105,7.818,stone)
      b(6.11*e,7.906,-8.334,4.205,.207,3.137,'#a96650')
      b(e*5.842,13.137,0,4.241,.149,13.62,'#ae6353')
    }
    b(0,13.167,4.861,6.939,.193,4.025,'#af6a54')
    b(-.189,16.243,-1.28,7.977,.17,9.676,'#ad6555')
    b(0,13.41,6.831,16.113,.547,.286,stone)
    for(const y of [15.611,16.27])b(-.189,y,-1.278,8.491,.22,10.124,stone)
    for(const e of [-1,1])for(const f of [-1,1]){
      post(e*3.448-.189,16.819,f*4.298-1.28,.346,1.119,cream)
      b(e*3.448-.189,17.378,f*4.298-1.28,.751,.143,.76,edge)
    }
    // Short arcaded lantern on the roof terrace.
    for(let j=0;j<4;j++){
      const r=j*pi*.5
      const pt=relative(ceci,-.189,-1.278,r)
      const f=face(k,pt.x,pt.z,pt.a,j%2?3.464:4.309)
      const n=j%2?9:7
      for(let i=0;i<n;i++){
        const u=(i-(n-1)*.5)*.955
        f.block(u,16.708,0,.942,.728,.265,cream)
        f.block(u,16.825,.154,.476,.429,.106,dark)
        f.arch(u,16.964,.095,.352,.183,stone,5)
      }
    }
  }
  wall(k,relative(ceci,0,4.456),5.667,5.295,10.244,near,true)
  for(const e of [-1,1]){
    wall(k,relative(ceci,e*5.427,6.853),5.017,5.302,10.218,near)
    wall(k,relative(ceci,e*7.992,.024,e*pi*.5),13.614,5.48,10.291,near)
  }
  wall(k,relative(ceci,0,-11.219,pi),8.284,5.46,10.324,near)
  portico(k,near)
  grounds(k,near)
}
