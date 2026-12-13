import packed from './balcony-clearance.json' with {type:'json'}
import {edge,bays,use,type Elevation} from './elevations.ts'
import {apartmentAt,type Apartment} from './balcones.ts'

// Each run is a shadow cast onto the street edge by a neighbouring volume.
// The address is the bit pair used in the existing wall exposure survey.
// Heights are stored in quarter metres and horizontal bounds in decimetres.
const cuts:Record<string,number[]>=packed
type Interval=[number,number]
type WallCuts=Map<number,number[]>
export function balconyCuts(cell:string):WallCuts{
  const a=cuts[cell]??[],out=new Map<number,number[]>()
  for(let i=0;i<a.length;){
    const id=a[i++],count=3*a[i++]
    out.set(id,a.slice(i,i+count))
    i+=count
  }
  return out
}
export function openIntervals(blocks:number[]|undefined,width:number,y:number,from=-width/2,to=width/2){
  let runs:Interval[]=[[from,to]]
  if(!blocks)return runs
  for(let i=0;i<blocks.length;i+=3){
    if(blocks[i+2]/4+.2<y)continue
    const l=blocks[i]*.1-width*.5-.087,r=blocks[i+1]*.1-width*.5+.087
    const next:Interval[]=[]
    for(const [x,z] of runs){
      if(l>=z||r<=x)next.push([x,z])
      else{
        if(l-x>1.2)next.push([x,l])
        if(z-r>1.2)next.push([r,z])
      }
    }
    runs=next
  }
  return runs
}

export type DeckPlan={id:number;study?:Apartment;blocks?:number[];width:number;levels:number;h:number;
  span:number;rail:string;form:string;depth:number;seed:number;surface:number;direct:boolean}
export function apartmentPlan(cell:string,cuts:WallCuts,wall:Elevation,index:number,
  role:number,x:number,z:number,dx:number,dz:number,h:number,levels:number,surface:number):DeckPlan|undefined{
  const width=Math.hypot(dx,dz)
  if(wall.kind!==use.apartments||wall.school!==undefined||role<edge.street||levels<3||
    h/levels<2.52||width<3.45||surface===18&&wall.homes?.[index]===18||wall.homes?.[index]===19)return
  const id=wall.offset*4+index,direct=role===edge.street
  const study=apartmentAt(cell,id,x,z,dx,dz,h)
  const seed=Math.imul(Math.round(x*8),16777619)^Math.imul(Math.round(z*8),4931297)^Math.round(h*4)
  const span=study?.id==='BL470'?32:study?.bays??bays(width,surface)
  const types=surface===20?['iron','white','bars','iron','concrete']:['iron','bars','white','concrete','glass','iron','smoked']
  const rail=study?.rail??types[(seed>>>4)%types.length]
  const form=study?.form??(!direct&&(seed&3)!==0?'recessed':
    span<=2||(seed&7)<4?'full':span>=4&&(seed&7)===4?'twin':(seed&7)===5?'left':(seed&7)===6?'right':'divided')
  const depth=form==='french'?.493:direct?.969+((seed>>>8)%5)*.061:.741
  return {id,study,blocks:cuts.get(id),width,levels,h,span,rail,form,depth,seed:seed>>>0,surface,direct}
}

// Return intervals along the full wall before clipping to abutters and
// previously authored sections. Those cuts must never restart the bay grid.
export function deckSpans(p:DeckPlan,level:number):Interval[]{
  const {width:w,form,span}=p,half=w*.5,unit=w/span
  const right=half-Math.min(.437,w*.034)
  if(p.study?.id==='BL470'){
    // Three longer gallery runs and paired end stacks between brick piers.
    const result:Interval[]=[]
    for(const [i,j] of [[0,2],[3,9],[10,15],[17,22],[23,29],[30,32]])result.push([i*unit-half+.17,j*unit-half-.17])
    return result
  }
  if(p.study?.id==='BL042'){
    if(level===1)return [[-half+.037,half-.037]]
    if(p.id===8133)return [[-w*.254,-w*.04],[w*.078,w*.288]]
    if(p.id===8136)return [[-w*.377,-w*.137],[w*.079,w*.309]]
    return []
  }
  if(p.study?.id==='BL039'&&level===1)return []
  if(form==='ribbon'||form==='windows'||form==='recessed'||span<2&&w<3.6)return []
  if(form==='french'){
    const out:Interval[]=[]
    for(let j=0;j<span;j++){
      const u=unit*(j+.5)-half
      out.push([u-.331*unit,u+.331*unit])
    }
    return out
  }
  if(form==='centre')return [[-w*.274,w*.274]]
  if(form==='right')return [[p.study?.id==='BL001'?.186*w:-half+unit+.025,right]]
  if(form==='left')return [[-right,half-unit-.025]]
  if(form==='twin'&&w>5.1)return [[-right,-Math.min(w*.098,unit*.48)],[Math.min(w*.098,unit*.48),right]]
  return [[-right,right]]
}
