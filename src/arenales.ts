import type {StructureKit} from './towers.ts'
import {cast} from './bronzes.ts'
import {face} from './masonry.ts'
import {local,lantern} from './park-kit.ts'

const stone='#cfbfa8',bone='#ece2cc',sand='#b39979',plinth='#958476',iron='#283b36'
const bronze='#3a5148',edge='#5d7468',brass='#bc9c5c',wood='#996042',sky='#79bde6'
const tau=2*Math.PI
// Fitted to the eight radii in the path survey. The monument spacing,
// planting, paths through the lawn and heights are interpreted from photos.
export const plazaCenter={x:-11948.25,z:-1082.9}
const {x,z}=plazaCenter
const bearing=.592
function statue(k:StructureKit,near:boolean,x:number,z:number,a:number){
  const {block}=face(k,x,z,a)
  if(!near){
    block(0,.514,0,1.87,.329,1.65,plinth)
    block(0,.816,0,1.55,.351,1.41,sand)
    block(0,1.646,0,1.269,1.49,1.121,bone)
    block(0,2.414,0,1.492,.168,1.268,stone)
    block(0,2.561,0,1.169,.134,1.036,bronze)
    k.solids.push({x,z,w:1.582,d:1.398,h:5.04,rotation:a})
  }else{
    block(0,1.574,.574,.82,.582,.055,bronze)
    k.logo('ANTONIO DEVOTO',...at(x,z,a,0,1.71,.606),.68,.078,a,bone)
    k.logo('1833 – 1916',...at(x,z,a,0,1.57,.605),.48,.053,a,bone)
    for(const u of [-.344,.344])for(const y of [1.347,1.799])block(u,y,.604,.027,.027,.013,brass)
    for(const y of [.683,1.02,2.303])block(0,y,0,1.409,.061,1.217,bone)
  }
  const {volume,span,curve}=cast(k,x,z,a,2.63,1.253)
  if(!near){
    for(const s of [-1,1]){
      const foot=s*.139
      volume([foot,.059,s*.102+.046],.091,.062,.176,bronze)
      span([foot,.103,s*.102],[s*.096,.811,.01],.104,.111,bronze)
    }
    volume([0,.949,-.04],.329,.506,.209,bronze)
    volume([0,1.286,0],.323,.315,.187,bronze)
    volume([0,1.691,.043],.13,.187,.131,bronze)
    span([-.288,1.414,.013],[-.365,1.094,.132],.089,.094,bronze)
    span([-.368,1.094,.13],[-.261,1.016,.357],.07,.079,bronze)
    span([.293,1.421,.024],[.354,1.177,.135],.092,.088,bronze)
    span([.347,1.16,.117],[.071,1.264,.201],.09,.074,bronze)
    span([-.264,1.025,.346],[-.294,.015,.379],.028,.028,bronze,false)
    return
  }
  volume([0,1.692,.161],.034,.044,.061,edge)
  volume([0,1.618,.145],.079,.067,.044,edge)
  volume([0,1.528,.033],.115,.131,.092,bronze)
  volume([-.262,1.033,.366],.079,.073,.055,edge)
  volume([.068,1.264,.201],.079,.051,.06,edge)
  for(const s of [-1,1]){
    curve([s*.133,1.519,.107],[s*.18,1.389,.176],[.008,1.187,.196],.033,edge,5)
    span([s*.188,1.026,.129],[s*.28,.643,.105],.033,.042,edge)
    volume([s*.124,1.693,.019],.029,.051,.034,edge)
  }
  for(let j=0;j<4;j++)volume([0,.88+j*.091,.17],.014,.014,.017,edge)
}
function at(x:number,z:number,a:number,u:number,y:number,v:number):[number,number,number]{
  const [px,pz]=local(x,z,a,u,v)
  return [px,y,pz]
}
function memorial(k:StructureKit,near:boolean){
  // OpenStreetMap node 4377703049 is the flagpole itself.
  const px=-11947.86,pz=-1082.87
  const {block}=face(k,px,pz,bearing)
  if(!near){
    for(let j=0;j<4;j++)block(0,.43+j*.139,0,3.11-j*.254,.159,2.741-j*.264,stone)
    block(0,1.263,0,2.03,.628,1.65,bone)
    block(0,2.988,0,1.742,2.952,1.334,stone)
    block(0,4.676,0,1.458,.448,1.096,bone)
    k.column(px,12.52,pz,.094,15.69,'#c4c3b7')
    k.oval(px,20.404,pz,.138,.138,.138,brass)
    // Fold the flag along the free edge instead of drawing a flat billboard.
    for(let j=0;j<8;j++){
      const v=Math.sin((j+.5)*.95)*.141,y=19.04-.02*j+.051*Math.cos(j*.85)
      for(const s of [-1,0,1])block(.21+j*.416,y+s*.649,v,.459,.659,.048,s?sky:bone,-Math.cos((j+.5)*.95)*.276)
    }
    k.oval(...at(px,pz,bearing,1.504,18.957,.022),.2,.2,.092,'#d8a141',bearing)
    k.solids.push({x:px,z:pz,w:1.92,d:1.65,h:4.905,rotation:bearing},{x:px,z:pz,w:.157,d:.157,h:20.4,rotation:0})
    return
  }
  for(const side of [-1,1]){
    block(0,3.169,side*.695,1.41,2.064,.07,bronze)
    for(const u of [-.311,.311]){
      const lean=Math.sign(u)
      k.oval(...at(px,pz,bearing,u,3.797,.749*side),.12,.15,.125,edge,bearing)
      k.oval(...at(px,pz,bearing,u,3.09,.75*side),.21,.615,.098,edge,bearing,0,lean*.086)
      block(u-lean*.176,3.67,.774*side,.074,.661,.066,edge,0,0,-lean*.324)
      for(const j of [-1,0,1])block(u+j*.116,2.695,.779*side,.06,.694,.058,edge,0,0,j*.074)
    }
  }
  k.logo('HOMENAJE A LA BANDERA',...at(px,pz,bearing,0,1.269,.831),1.718,.116,bearing,iron)
  for(const y of [1.541,4.537])block(0,y,0,1.871,.124,1.483,sand)
  k.column(px+.169,11.31,pz,.012,13.35,'#525753')
  for(let j=0;j<6;j++)k.column(px,4.91+j*.101,pz,.336-.036*j,.124,brass)
}
function seat(k:StructureKit,x:number,z:number,a:number){
  const {block}=face(k,x,z,a)
  for(const s of [-1,1]){
    block(s*.768,.538,0,.079,.488,.491,iron)
    block(s*.768,.989,-.224,.081,.61,.086,iron,0,-.184)
    block(s*.768,.947,0,.073,.064,.562,iron)
    block(s*.768,.861,.186,.062,.184,.068,iron)
  }
  for(let j=0;j<4;j++)block(0,.768,j*.127-.17,1.948,.057,.102,wood)
  for(let j=0;j<3;j++)block(0,.939+j*.132,-.181-j*.022,1.937,.101,.048,wood,0,-.183)
}
export function arenales(k:StructureKit,near:boolean){
  memorial(k,near)
  statue(k,near,...local(x,z,bearing,3.268,.762),bearing)
  if(!near){
    k.column(x,.317,z,5.446,.083,'#cabcaa')
    k.column(x,.373,z,4.327,.046,'#d9ceb6')
  }
  for(let j=0;j<48;j++){
    const a=j*tau/48,r=5.482
    const [px,pz]=local(x,z,a,0,r)
    if(!near){
      k.box(px,.426,pz,.735,.168,.164,plinth,a)
      k.box(px,1.392,pz,.753,.051,.053,iron,a)
    }else{
      k.box(px,.628,pz,.734,.036,.046,iron,a)
      for(let i=0;i<4;i++){
        const [u,v]=local(px,pz,a,(i-1.5)*.18,0)
        k.column(u,1.026,v,i===0?.026:.016,1.032,iron)
        if(i===0)k.oval(u,1.558,v,.052,.059,.052,brass)
      }
    }
  }
  for(let j=0;j<8;j++){
    const a=bearing+(j+.5)*tau/8
    const [u,v]=local(x,z,a,0,13.82)
    if(near){
      seat(k,u,v,a+Math.PI)
      lantern(k,...local(u,v,a,1.93,-.26),3.811)
      for(const side of [-1,1])seat(k,...local(x,z,a,side*5.64,42.41),a+Math.PI)
    }else{
      for(let i=-3;i<=3;i++){
        const [xx,zz]=local(x,z,a,i*1.356,16.26-.044*i*i)
        k.foliage(xx,.779,zz,1.247,.673,1.074,(i+j)%2?'#5d783e':'#718449')
      }
    }
  }
}
