import {house,type Context} from './houses'
import type {Finish} from './displays'

type Box=(u:number,y:number,v:number,w:number,h:number,d:number,tint:string,rx?:number)=>void
type FinishPanel=(u:number,y:number,v:number,w:number,h:number,kind:Finish,alt?:boolean)=>void
type Tag=(u:number,y:number,v:number,width:number,height:number,label:string,theme:string,ink:string)=>void

// Survey flags pack single or multifamily use, private garage count and floors.
// Unmatched lots keep an iron gate, leaving the building setback visible.
export function dwelling(w:number,h:number,kind:number,door:number,flags:number,setback:boolean,paint:string,corner:number,rng:()=>number,block:Box,face:FinishPanel,sign:Tag,site:Context){
  if(kind===1)return house(w,door,flags,paint,corner,rng,block,face,sign,site)
  const iron=['#31322e','#414647','#283a39','#323433','#3f3935'][Math.floor(rng()*5)]
  const family=(flags&2)!==0,levels=flags>>5,garages=flags>>2&7
  const commercial=kind===2||kind===3||kind===5
  const lobby=family&&levels>=4||kind===6
  const drive=!corner&&(commercial||garages>0||!flags&&!lobby&&rng()<.34)
  const width=Math.min(w*.37,lobby?2.21:1.021+rng()*.32)
  const entrance=-w*.5+width*.5+.34
  const height=Math.min(h-.27,lobby?2.82:2.31+rng()*.24)
  const plinth=lobby?'#aaa49b':'#a58f7d'
  const trim=lobby?'#bcbbb1':rng()<.5?'#e7ddca':'#e2cbac'
  const tinted=rng()<.48
  if(w<1.05||height<1.25)return
  if(setback){
    for(const side of [-1,1])block(side*(w/2-.113),1.27,0,.23,2.38,.29,paint)
    const post=entrance+width*.5+.09
    block(post,1.21,.04,.2,2.34,.28,paint)
    block(entrance,1.22,.06,width,2.16,.092,iron)
    face(entrance,1.23,.116,width-.084,2.01,'metal',tinted)
    if(door&&!corner)sign(entrance,1.758,.141,.394,.201,String(door),'#152635','#e9e8d7')
    const span=w-width-1.03,center=w*.5-.24-span*.5
    if(span<.4)return
    const g=drive?Math.min(span,garages>1?5.3:3.3):0
    if(g){
      block(center+(span-g)/2,1.19,.053,g,2.12,.116,iron)
      face(center+(span-g)/2,1.189,.136,g-.112,1.991,rng()<.5?'wood':'metal',tinted)
    }
    if(span-g>.3){
      block(center-g/2,.567,.021,span-g,.846,.26,paint)
      face(center-g/2,.604,.161,span-g,.741,'brick',tinted)
      for(const y of [1.024,2.167])block(center-g/2,y,.065,span-g,.082,.189,iron)
      for(let i=.12;i<span-g;i+=.211)block(center-span/2+i,1.607,.057,.042,1.173,.052,iron)
    }
    return
  }
  const masonry:Finish|undefined=lobby?rng()<.72?'tiles':'stone':levels<4&&!commercial&&rng()<.42?'brick':undefined
  block(0,h*.5,.063,w,h-.027,.197,paint)
  if(masonry){
    const chunks=Math.ceil(w/5)
    for(let k=0;k<chunks;k++)face(w*((k+.5)/chunks-.5),h*.5,.171,w/chunks,h-.065,masonry,tinted)
  }
  block(0,.421,.207,w,.51,.126,plinth)
  if(!lobby&&!commercial)face(0,.451,.278,w,.409,'stone',tinted)
  block(0,h-.081,.19,w+.032,.157,.426,trim)
  if(lobby||!commercial&&h>3.27&&rng()<.59){
    block(0,height+.288,.477,w,.118,.989,lobby?iron:trim)
    if(!lobby)block(0,height+.396,.229,w,.153,.383,plinth)
  }
  block(entrance,height*.5+.154,.29,width,height,.209,iron)
  face(entrance,height*.5+.154,.399,width-.134,height-.136,lobby?'lobby':rng()<.65?'wood':'metal',tinted)
  if(lobby)block(entrance,1.47,.445,.049,2.55,.058,'#928475')
  block(entrance+width*.279,1.246,.466,.053,lobby?.912:.341,.113,'#c1ac87')
  block(entrance,.161,.396,width+.164,.094,.59,trim)
  if(door&&w>2.08&&!corner){
    const plaqueX=entrance+width*.5+.21
    block(plaqueX,1.925,.241,.435,.244,.131,iron)
    sign(plaqueX,1.925,.317,.416,.222,String(door),'#1b344a','#faf4e4')
    block(plaqueX,1.385,.285,.138,lobby?.59:.235,.073,'#777570')
    if(lobby)for(let l=-2;l<=2;l++)block(plaqueX,1.37+l*.085,.331,.087,.029,.017,'#cdbf9d')
  }
  const extra=w-width-1.046
  if(extra<.75)return
  const center=w/2-extra/2-.269
  let garage=drive?commercial?extra:Math.min(extra,garages>=2?5.51:3.18):0
  if(garage&&extra-garage<1.7)garage=extra
  if(garage){
    const at=center+(extra-garage)*.5
    const dh=Math.min(h-.32,commercial?3.28:2.355)
    block(at,.152+dh/2,.262,garage,dh,.19,iron)
    const bays=Math.max(1,Math.ceil(garage/5.42))
    const finish=commercial?'shutter':rng()<.41?'wood':'metal'
    for(let j=0;j<bays;j++)face(at+garage*((j+.5)/bays-.5),.152+dh/2,.371,garage/bays-.108,dh-.118,finish,tinted)
    if(!commercial){
      block(at,dh-.317,.398,garage-.185,.186,.039,'#303b40')
      for(let j=.18;j<garage-.08;j+=.327)block(at-garage/2+j,dh-.317,.425,.034,.18,.029,iron)
    }
    block(at,.145,.459,garage,.071,.533,'#988f82')
  }
  const span=extra-garage
  if(span<.83)return
  const count=Math.max(1,Math.round(span/2.66))
  const bay=span/count,wh=lobby?height-.12:Math.min(1.632,height-.54)
  for(let k=0;k<count;k++){
    const u=center-extra*.5+(k+.5)*bay
    const win=bay-Math.min(bay*.31,lobby?.157:.57)
    const sy=lobby?height*.5+.147:height-wh*.5+.081
    block(u,sy,.28,win,wh,.173,iron)
    face(u,sy,.378,win-.118,wh-.128,lobby?'lobby':'window',k%2===0?tinted:!tinted)
    block(u,sy-wh*.5,.314,win+.192,.127,.449,trim)
    if(!lobby){
      for(let j=-3;j<=3;j++)block(u+j*win*.139,sy,.433,.032,wh,.051,iron)
      for(const end of [-1,1])block(u,sy+end*wh*.337,.438,win,.043,.058,iron)
      if(rng()<.416)face(u,sy+wh*.31,.414,win-.071,wh*.343,'shutter',true)
    }
  }
}

