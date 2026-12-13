import infill from './courtyard-infill.json' with {type:'json'}
import records from './courtyard-plans.json' with {type:'json'}
import {walkCourts,courtyardColors} from './patio-data.ts'

// The patch dimensions are in local axes. For a plant they give crown
// radius and overall height. No addresses or aerial pixels are retained.
export type GardenPart={kind:number;x:number;z:number;a:number;w:number;d:number}
export type GardenPlan={tone:number;parts:GardenPart[]}
export const gardenColors=[...courtyardColors,'#995e49','#ccc0a6','#929395']
export const waterColors=['#358899','#409fb7','#66bbbe','#388d88']
export const leaves=['#345739','#446332','#607c3c','#7b923e','#355b3e','#486b38','#5f803f','#75924d']
const extra=infill as unknown as Record<string,[number,string,string]>
const tables=records as unknown as Record<string,[number,string]>

function checksum(text:string){
  let a=1,b=0
  for(let i=0;i<text.length;i++){a+=text.charCodeAt(i);b+=a}
  return (a%65521+(b%65521)*65536)>>>0
}

export function surveyMatches(cell:string,geometry:string){
  return tables[cell]?.[0]===checksum(geometry)
}

// Keep the coarse surface and original vegetation on unrecognised data.
// A partial archive update must never move a pool to the next house.
type Visit=(kind:number,coords:number[],plan?:GardenPlan)=>void
export function walkGardens(cell:string,geometry:string,draw:Visit,withInfill=true){
  if(!surveyMatches(cell,geometry)){walkCourts(cell,geometry,draw);return}
  unpack(cell,geometry,tables[cell][1],draw)
  if(withInfill&&extra[cell]?.[0]===tables[cell][0])unpack(cell,extra[cell][1],extra[cell][2],draw)
}

function unpack(cell:string,geometry:string,plans:string,draw:Visit){
  const [i,j]=cell.split('_').map(Number)
  const raw=atob(plans)
  let at=0,sampled=false
  const number=()=>{const value=raw.charCodeAt(at)|raw.charCodeAt(at+1)<<8;at+=2;return value<<16>>16}
  walkCourts(cell,geometry,(kind,path)=>{
    if(kind===0){draw(kind,path);return}
    if(kind>=8){if(!sampled)draw(kind,path);return}
    const tag=raw.charCodeAt(at++),count=tag>>4,tone=tag&15
    if(at+count*9>raw.length||tone>=gardenColors.length)throw Error('Invalid courtyard in '+cell)
    sampled=!!tone
    if(!sampled){draw(kind,path);return}
    const parts:GardenPart[]=[]
    for(let n=0;n<count;n++){
      const k=raw.charCodeAt(at++),x=i*384+number()*.1,z=j*384+number()*.1
      const a=number()*.001,w=raw.charCodeAt(at++)*.1,d=raw.charCodeAt(at++)*.1
      if(k>21||k===4||!w||!d||a<0||a>3.143)throw Error('Invalid garden detail in '+cell)
      parts.push({kind:k,x,z,a,w,d})
    }
    draw(kind,path,{tone,parts})
  })
  if(at!==raw.length)throw Error('Incomplete garden data for '+cell)
}

export function bounds(p:GardenPart,inset=0){
  const c=Math.cos(p.a),s=Math.sin(p.a),w=p.w*.5-inset,d=p.d*.5-inset
  const dx=c*w,dz=-s*w,ex=s*d,ez=c*d
  return [p.x-dx-ex,p.z-dz-ez,p.x-dx+ex,p.z-dz+ez,p.x+dx+ex,p.z+dz+ez,p.x+dx-ex,p.z+dz-ez]
}

export function surfaceTone(p:GardenPart){
  return p.kind<4?waterColors[p.kind]:p.kind<14?gardenColors[p.kind-4]:leaves[p.kind-14]
}
