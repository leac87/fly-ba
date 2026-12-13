import type {Tools} from './barrio-homes.ts'
import type {Atlas} from './atlas.ts'
import {schoolFront} from './education-fronts.ts'

// Directory-only institutions are separate from the municipal campus models.
// Use the registered Spanish spelling when another source translated the name.
const nearbySchool:Record<number,number>={32455:546,32420:1115,34583:390,44257:969,32042:1007,31604:748}
export function schoolLegend(data:Atlas,id:number,name:string){
  const record=data.places[nearbySchool[id]]
  const entry=data.places[id]
  if(record&&entry&&Math.hypot(record[0]-entry[0],record[1]-entry[1])<48)
    return record[3].split(' / ')[0]
  return name
}
const navy='#233b54',milk='#ece7d8',ochre='#b38447',steel='#353a40',stone='#b8a78e'
const blue='#89bad9',metal='#70787a',wine='#952f30',green='#28524a'
export function directoryInstitution(kind:string){
  return kind==='public_school'||kind==='private_school'||kind==='religious_school'||kind==='adult_education_center'?
    'education':kind==='police'?'civic':kind==='fire_station'?'fire':undefined
}
type Group=NonNullable<ReturnType<typeof directoryInstitution>>
type Plaque=(u:number,y:number,v:number,w:number,h:number,name:string,paint:string,ink:string,caption?:string)=>void

// Public entrances never take the carpet, advertising banner or planters
// of a shop. A setback marker can only support a gate or low sign.
export function publicEntrance(type:Group,id:number,title:string,lot:string,w:number,height:number,number:number,
  f:Tools,plaque:Plaque){
  const {box:b,panel,oval,sign}=f
  const school=type==='education',fire=type==='fire'
  const post=type==='civic'&&/puesto|control|posta |vigilancia/i.test(title)
  const plan=school?schoolFront(id,lot):undefined
  const old=plan?['classical','arcade','pediment'].includes(plan.style):school
  const accent=plan?.ink??(school?(old?green:navy):fire?wine:'#274a69')
  const background=plan?.paint??(school?(old?'#e6d8b8':'#eee4cf'):fire?'#c8bbae':'#d9dcdc')
  const base=plan?.base??accent
  function plate(x:number,y:number,v:number){
    if(!number||w<1.556)return
    b(x,y,v,.381,.224,.068,steel)
    sign(x,y,v+.039,.355,.201,String(number),navy,milk)
  }
  function flag(x:number,y:number){
    const len=.77
    b(x,y+.297,.453,.052,1.073,.052,metal,.48)
    oval(x,y+.789,.706,.054,.064,.054,ochre)
    for(let j=0;j<5;j++){
      const u=x+len*(j+.5)/5,drop=j*.031,z=.645+.051*Math.cos(j*1.7)
      for(let i=0;i<3;i++)b(u,y+.603-i*.133-drop,z,len/5+.018,.135,.053,i===1?milk:blue)
      if(j===2)oval(u,y+.47-drop,z+.033,.044,.048,.011,ochre)
    }
  }
  if(w<2.15||!height||post||plan?.style==='iron'){
    const width=Math.min(post?2.092:school?4.96:4.16,w*.92)
    const h=post?.568:.806
    const y=school&&w>4.72?2.66:2.01
    for(const d of [-1,1])b(d*width*.422,y*.5+.268,.185,.075,y+.41,.099,steel)
    b(0,y,.206,width+.092,h+.13,.142,steel)
    b(0,y+h*.5+.078,.237,width+.112,.05,.253,accent)
    plaque(0,y,.301,width,h,title,accent,milk)
    if((!height||plan?.style==='iron')&&!post&&w>=4.72){
      // Existing setback, so retain the opening to the courtyard.
      const gap=Math.min(3.65,w*.558),side=(w-gap)/2
      for(const d of [-1,1]){
        const u=d*(gap+side)*.5
        b(u,.488,.022,side,.656,.113,base)
        for(const y of [.809,1.394,1.985])b(u,y,.078,side,.05,.074,steel)
        const n=Math.ceil(side/.165)
        for(let j=0;j<n;j++)b(u+side*((j+.5)/n-.5),1.404,.069,.032,1.186,.042,steel)
        b(d*gap*.5,1.169,.086,.236,2.15,.287,background)
        if(school){
          b(u,.822,.046,side,.082,.206,background)
          b(u,1.452,.05,side,.056,.097,accent)
          b(d*gap*.5,2.211,.15,.324,.124,.391,background)
          b(d*gap*.25,1.198,.051,gap*.466,2.019,.098,accent)
          panel(d*gap*.25,1.222,.116,gap*.426,1.893,'listones',id%2===1)
          b(d*.122,1.331,.142,.037,.463,.071,metal)
          for(const station of [.244,.516,.791]){
            const column=d*(gap/2+side*station)
            b(column,1.147,.068,.161,2.087,.211,background)
            b(column,2.192,.063,.214,.082,.245,background)
          }
        }
      }
      plate(gap*.5,1.498,.355)
      if(school)flag(-gap*.5-.87,2.326)
    }
    return
  }
  const h=Math.min(Math.max(2.914,height),4.023),lintel=Math.min(2.681,h-.708)
  const boardH=Math.min(.749,h-lintel-.12)
  const y=lintel+boardH/2+.044
  const span=Math.min(w-.158,school?7.06:fire?7.92:6.325)
  const bay=fire&&w>5.2
  const door=bay?Math.min(2.116,w*.26):Math.min(w*.538,old?2.54:2.799)
  const x=bay?(w-door)*.47-.164:0
  b(0,h/2,.064,w,h,.231,background)
  if(plan?.style==='brick'){
    const n=Math.ceil(w/3.2)
    for(let j=0;j<n;j++)panel(w*((j+.5)/n-.5),h/2,.189,w/n,h,'brick',id%2===0)
  }
  if(plan?.style==='classical')for(let j=.63;j<h-.2;j+=.283)b(0,j,.185,w,.017,.021,'#988e7d')
  b(0,.29,.173,w,old?.531:.384,.175,base)
  if(plan){
    for(const d of [-1,1]){
      const x=d*(w*.5-.129)
      b(x,h/2,.196,.226,h,.231,plan.style==='brick'?milk:background)
      b(x,h-.221,.209,.262,.172,.248,base)
    }
    b(0,h-.179,.215,w,.076,.267,base)
    if(plan.style==='pediment'){
      const half=Math.min(2.4,w*.45)
      for(const d of [-1,1])b(d*half*.5,h+.212,.316,half*1.046,.101,.251,base,0,-d*.225)
    }
  }
  b(0,h-.04,.224,w,.119,.491,old?stone:accent)
  if(bay){
    const opening=w-door-.841,u=-w/2+.269+opening*.5
    const count=Math.max(1,Math.round(opening/4.177))
    for(let k=0;k<count;k++){
      const xx=u+((k+.5)/count-.5)*opening,width=opening/count-.16
      b(xx,lintel/2+.08,.234,width+.147,lintel,.156,steel)
      b(xx,lintel/2+.085,.323,width,lintel-.151,.079,wine)
      for(let i=1;i<=8;i++)b(xx,.111+i*(lintel-.148)/9,.373,width,.024,.031,'#762429')
      for(let i=-1;i<=1;i++){
        const px=xx+i*width*.295
        b(px,lintel*.716,.401,width*.247,.321,.028,metal)
        b(px,lintel*.716,.422,width*.229,.269,.025,'#2c414d')
      }
      b(xx,.21,.395,width,.108,.076,metal)
    }
  }else{
    const side=(w-door)*.5
    if(side>1.144){
      const n=plan?Math.min(plan.bays,Math.max(1,Math.floor((side-.26)/1.102))):Math.max(1,Math.floor(side/1.793))
      const ww=(side-.417)/Math.max(1,n)
      const curve=plan?.style==='arcade',low=old?.82:.69,wh=lintel-low-(curve?.489:.211)
      for(const d of [-1,1])for(let j=0;j<n;j++){
        const u=d*(door*.5+.279+ww*(j+.5))
        if(curve){
          oval(u,low+wh,.254,ww*.481,.461,.114,background)
          oval(u,low+wh,.309,ww*.407,.361,.077,accent)
          b(u,low+wh+.119,.405,.028,.398,.029,metal)
          b(u,low+wh,.373,ww-.132,.046,.069,accent)
        }
        b(u,low+wh*.5,.243,ww-.055,wh+.109,.141,old?stone:metal)
        panel(u,low+wh*.5,.323,ww-.17,wh,school?'classroom':'vidrio',(j+id)%2===1)
        const bars=old?5:2
        for(let t=1;t<=bars;t++)b(u+(t/(bars+1)-.5)*(ww-.121),low+wh*.5,.35,.029,wh,.064,accent)
        b(u,low-.054,.306,ww,.092,.25,old?stone:milk)
        b(u,low+wh*.696,.355,ww-.101,.053,.06,accent)
        if(plan?.style==='band')b(u,low+wh+.088,.341,ww,.094,.294,base)
      }
    }
  }
  b(x,lintel/2+.06,.252,door,lintel-.091,.159,accent)
  panel(x,lintel/2+.076,.344,door-.174,lintel-.24,school?old?'zaguan':'academy-door':'hall-glass')
  b(x,lintel*.5+.055,.391,.06,lintel-.158,.112,steel)
  for(const d of [-1,1]){
    const xx=x+d*door*.5
    b(xx,lintel/2,.302,.151,lintel,.31,old?stone:accent)
    if(old){
      b(xx,lintel-.186,.336,.239,.166,.368,milk)
      b(xx,.28,.331,.234,.294,.367,stone)
    }
    b(x+d*.127,1.234,.443,.044,.571,.111,old?ochre:metal)
  }
  b(x,.191,.454,door+.14,.128,.579,stone)
  b(0,y,.345,span+.066,boardH+.058,.383,accent)
  if(!old)b(0,y-boardH/2-.041,.585,span+.053,.072,.828,accent)
  if(plan?.style==='portal'){
    b(0,lintel-.039,.711,Math.min(w,door+1.035),.088,1.223,base)
    for(const d of [-1,1])b(d*door*.443,lintel+.16,.893,.032,.043,.962,steel,.406)
  }
  if(id===29047){
    for(let j=-2;j<3;j++)for(const d of [-1,1])b(d*span*.494,y+.096*j,.555,.076,.047,.034,j%2?milk:blue)
  }
  plate(x-door*.5,1.775,.512)
  if(school&&height>4.75&&w>4.39)flag(-w*.351,h-.094)
  const technical=id===40009
  plaque(0,y,.553,span-.034,boardH,technical?'IFTS N° 21 DE 08':title,old?milk:accent,old?navy:milk,
    technical?'INSTITUTO DE FORMACIÓN TÉCNICA SUPERIOR':undefined)
}
