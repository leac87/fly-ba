import {face} from './masonry.ts'
import {local} from './park-kit.ts'
import type {StructureKit} from './towers.ts'

export const libraryDoor={x:-11816,z:-1084,a:-.975}
// The two cultural-use polygons share a court and have the default
// single-floor height. Preserve the adjacent apartments on Bahía Blanca.
export function libraryShell(x:number,z:number,h:number){
  return h===2.75&&(x*8===-94427&&z*8===-8708||x*8===-94421&&z*8===-8795)
}
const iron='#263936',glass='#405254',ash='#958878',cream='#ebdfcb',stone='#ccbeaa'
const stucco='#d9cdbb',dark='#504135',trim='#f7f0de',brass='#aa8652'
const pi=Math.PI
function elevation(k:StructureKit,near:boolean,x:number,z:number,a:number,span:number,units:number,front=false){
  const {block:b}=face(k,x,z,a)
  const bay=span/units
  if(!near){
    b(0,4.813,-.08,span,9.626,.214,stucco)
    b(0,.795,.048,span,1.598,.327,ash)
    b(0,1.583,.113,span,.167,.369,stone)
    b(0,7.841,.104,span,.139,.427,cream)
    b(0,8.872,.148,span,.292,.601,cream)
    b(0,9.492,.109,span,.198,.411,stone)
  }else{
    for(const y of [1.72,2,7.698,8.345,8.602,9.124])b(0,y,.155,span,.076,.302,cream)
    const teeth=units*6
    for(let i=0;i<teeth;i++)b((i+.5)*span/teeth-span/2,8.697,.28,.188,.163,.193,cream)
  }
  for(let i=0;i<units;i++){
    const u=(i+.5-units/2)*bay
    const door=front&&i===(units-1)/2
    const width=door?2.804:Math.min(1.574,bay*.518)
    if(!near){
      b(u,4.445,.082,width+.256,5.302,.174,cream)
      b(u,4.441,.179,width,5.036,.112,door?dark:glass)
      b(u,7.123,.219,width+.398,.154,.386,cream)
      b(u,1.911,.243,width+.371,.185,.464,stone)
      b(u,4.363,.259,.063,4.918,.063,iron)
      b(u,5.567,.262,width,.096,.082,iron)
      continue
    }
    for(const s of [-1,1]){
      b(u+s*(width*.5+.056),4.537,.201,.128,5.136,.117,cream)
      b(u+s*bay*.461,4.673,.104,.25,5.841,.2,cream)
      b(u+s*bay*.461,7.52,.142,.349,.21,.277,trim)
    }
    if(door){
      for(const side of [-1,1]){
        const mid=u+side*.712
        b(mid,4.178,.235,1.192,2.413,.079,glass)
        b(mid,2.456,.234,1.052,.49,.065,'#735541')
        for(const s of [-1,1])b(mid+s*.491,4.178,.296,.061,2.446,.071,dark)
        b(u+side*.17,3.473,.337,.043,.573,.092,brass)
      }
    }else{
      for(let j=-3;j<=3;j++)b(u+j*.184,4.411,.286,.028,4.906,.027,iron)
      for(const h of [2.561,3.645,4.735,6.4])b(u,h,.297,width,.048,.037,iron)
      for(const j of [-1,0,1])b(u+j*.364,2.286,.302,.233,.035,.044,iron,0,0,.72)
    }
  }
}
function gardenRail(k:StructureKit,near:boolean,x:number,z:number,a:number,length:number){
  const {block:b}=face(k,x,z,a)
  if(!near){
    b(0,.489,0,length,.482,.291,ash)
    b(0,.752,0,length,.103,.352,cream)
    for(const h of [1.073,2.284])b(0,h,0,length,.075,.064,iron)
  }
  const n=Math.round(length/.177)
  for(let j=0;j<=n;j++){
    if((j%4===0)===near)continue
    const u=(j/n-.5)*length
    b(u,1.627,0,.034,1.716,.03,iron)
    if(near&&j%2===1)b(u,2.462,0,.077,.077,.067,iron,0,0,.786)
  }
}

export function biblioteca(k:StructureKit,near:boolean){
  const {x,z,a}=libraryDoor
  const {block:b,post}=face(k,x,z,a)
  // U-shaped reading rooms and a short rear wing surround the light court.
  const volumes=[
    [0,-6.951,31.63,9.64,9.991],[-10.93,-17.9,9.64,7.58,11.868],
    [11.478,-17.923,8.691,8.22,11.894],[.03,-25.633,31.556,7.044,3.612]
  ]
  if(!near){
    for(const [u,v,w,h,d] of volumes){
      const [xx,zz]=local(x,z,a,u,v)
      b(u,h*.5,v,w,h,d,stucco)
      b(u,h+.036,v,w-.293,.124,d-.301,'#958d82')
      for(const side of [-1,1])b(u,h+.214,v+side*(d*.5-.083),w,.397,.167,cream)
      k.solids.push({x:xx,z:zz,w,d,h,rotation:a})
    }
    b(0,9.935,-7.019,8.313,.476,5.904,iron)
    for(let j=-4;j<=4;j++)b(j*.851,10.191,-7.019,.774,.094,5.7,'#9baeb0')
  }
  elevation(k,near,...local(x,z,a,0,-1.95),a,31.89,11,true)
  elevation(k,near,...local(x,z,a,15.793,-6.962),a+pi/2,10.014,4)
  if(!near){
    for(let i=0;i<10;i++)b(0,.283+i*.166,.724-i*.254,4.124,.216,.339,stone)
    b(0,1.849,-1.879,4.226,.076,.383,stone)
    b(0,8.611,-.936,9.631,1.432,2.681,cream)
    b(0,9.51,-.923,10.038,.409,2.862,stone)
    b(0,9.793,-.9,10.29,.205,3.031,trim)
    b(0,8.69,.446,8.561,.962,.131,stucco)
    b(0,7.95,-.918,9.136,.282,2.823,stone)
  }else{
    for(const h of [8.097,9.24,9.628])b(0,h,.447,9.724,.073,.283,trim)
    b(0,7.624,-1.271,4.942,.134,1.375,ash)
    for(let j=-8;j<=8;j++)b(j*.514,9.354,.512,.217,.139,.152,cream)
  }
  for(const side of [-1,1]){
    const u=side*3.841
    if(!near){
      b(u,.97,-.994,1.319,1.94,2.435,stucco)
      b(u,1.915,-.994,1.42,.193,2.502,stone)
      for(let j=0;j<8;j++)b(u+j*.223*side,9.367,-1.86,.092,.736,.096,iron)
      for(const v of [4.44,12.3,21.63]){
        const [xx,zz]=local(x,z,a,side*14.78,-v)
        k.column(xx,2.043,zz,.234,4.051,'#67533d')
        k.foliage(xx,7.664,zz,1.35,6.234,1.342,'#334b2b')
        k.foliage(xx+.17,11.914,zz,.842,4.51,.875,'#33462a')
      }
      for(let j=0;j<7;j++){
        const [xx,zz]=local(x,z,a,side*(5.612+j*1.461),-.992)
        k.foliage(xx,.943,zz,.974,.94,.802,j%3?'#516937':'#78834a')
      }
    }
    for(const r of [2.424,3.912]){
      const center=side*r
      if(!near){
        post(center,4.968,-.263,.377,5.963,cream)
        b(center,7.778,-.263,.926,.251,.984,trim)
        b(center,2.051,-.263,1.063,.324,1.019,stone)
      }else{
        for(const h of [2.303,2.406,7.37,7.482,7.56])post(center,h,-.263,.441,.089,trim)
        for(const s of [-1,1]){
          k.oval(...point(center+s*.374,7.587,.153),.159,.144,.091,stone,a)
          k.oval(...point(center+s*.374,7.587,.222),.072,.066,.039,ash,a)
        }
        for(let j=0;j<12;j++)post(center+.385*Math.sin(j*pi/6),4.882,-.263+.385*Math.cos(j*pi/6),.032,4.923,trim)
      }
    }
    gardenRail(k,near,...local(x,z,a,side*9.745,.175),a,12.381)
    if(near){
      post(side*3.831,2.893,.128,.068,1.973,iron)
      k.oval(...point(side*3.831,4.014,.128),.213,.272,.205,'#fff6db')
      post(side*3.831,4.27,.128,.233,.062,iron)
    }
  }
  gardenRail(k,near,...local(x,z,a,16.387,-13.644),a+pi/2,26.715)
  function point(u:number,y:number,v:number):[number,number,number]{
    const [xx,zz]=local(x,z,a,u,v)
    return [xx,y,zz]
  }
}
