import type {ShopCard} from './trade-signs'
import type {Finish} from './displays'
type Block=(u:number,y:number,v:number,w:number,h:number,d:number,color:string,rx?:number,rz?:number)=>void
const copper='#aa7543',brass='#d5ad6e',ash='#403b38',steel='#43464a',cream='#f5e6c4'

// The small details all use the sector's static instanced batch. Keep the
// footpath clear below the canopy and keep the lintel above the door pull.
export function shopJoinery(card:ShopCard|undefined,inventory:Finish,w:number,glass:number,seed:number,
    hasSign:boolean,base:string,block:Block){
  if(w<2.35||glass<1.95)return false
  const formal=inventory==='jewels'||inventory==='handbags'||inventory==='clothes'||inventory==='frames'
  const food=['bread','produce','deli','dining','coffee'].includes(card?.group||'')
  const cloth=inventory==='bolts'||inventory==='notions'
  const rich=formal||food||cloth
  if(!rich&&!card)return false
  const molding=inventory==='jewels'||formal&&seed%3===0?brass:food?copper:steel
  const mode=(seed>>>5)%5
  const high=glass+.96
  if(rich){
    const reveal=mode%2===0?'#38332c':base
    for(const side of [-1,1]){
      const x=side*(w*.5-.059)
      block(x,high*.5+.06,.344,.121,high-.133,.273,reveal)
      block(x-side*.048,glass*.5+.056,.497,.037,glass-.028,.046,molding)
      if(formal||mode===3){
        block(x,.31,.428,.156,.42,.274,ash)
        block(x,.535,.444,.164,.035,.286,molding)
      }
    }
    if(hasSign){
      for(const y of [glass+.064,high-.02])block(0,y,.572,w-.103,.037,.049,molding)
    }
  }
  // Sloping fabric canopy with a scalloped valance above the sidewalk.
  if((food&&mode!==1||cloth&&mode===3||formal&&mode===2)&&glass>=2.36){
    const cloth=seed%9===0?'#356252':seed%5===0?'#933832':base
    const striped=(food||seed%3===0)&&mode!==4
    const shade=striped?cream:cloth
    const n=Math.min(19,Math.max(3,Math.floor(w/.92)*2+1)),span=(w-.022)/n
    const depth=mode===4?1.84:1.424,slope=.167,lip=glass+.101-depth*Math.sin(slope)
    const tip=.345+depth*Math.cos(slope)
    block(0,glass+.09,.377,w,.131,.212,steel)
    block(0,lip,tip,w,.057,.067,ash)
    for(let j=0;j<n;j++){
      const x=(j+.5)*span-(w-.022)*.5,tint=j%2?shade:cloth
      block(x,(glass+lip+.101)/2,(.345+tip)*.5,span+.005,.052,depth,tint,slope)
      block(x,lip-.09,tip+.024,span+.004,.19,.051,tint)
      if(striped)block(x,lip-.181,tip+.026,span*.788,.069,.05,tint)
    }
    for(const side of [-1,1])block(side*(w/2-.146),lip-.044,(.35+tip)/2,.044,.041,tip-.35,steel)
    if(!striped)block(0,lip-.142,tip+.053,w-.031,.027,.01,cream)
    return true
  }
  if(hasSign&&rich&&mode!==1){
    // Projecting enamel shade, metal neck and inset warm bulb.
    const fixtures=Math.max(1,Math.min(4,Math.round(w/2.47)))
    for(let i=0;i<fixtures;i++){
      const u=w*((i+.5)/fixtures-.5)
      block(u,high+.194,.368,.124,.2,.225,steel)
      block(u,high+.215,.663,.049,.051,.692,steel)
      block(u,high+.126,.989,.268,.145,.212,steel,-.387)
      block(u,high+.066,.953,.189,.064,.141,'#ffdfa5',-.387)
    }
    return true
  }
  if(!hasSign&&formal&&mode===4){
    block(0,glass+.03,.688,w,.123,.806,ash)
    block(0,glass+.03,1.096,w,.062,.027,brass)
    return true
  }
  return false
}

