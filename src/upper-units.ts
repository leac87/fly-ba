import type {Place} from './atlas'
import type {Finish} from './displays'

// Read only the floor. Keep unit numbers, entry instructions and contact
// information off the building. PB is a street-level business.
export function upperFloor(address:string){
  if(!/piso/i.test(address)||/\b(?:P\.?\s*B|planta baja)\b/i.test(address))return
  const m=address.match(/\b([1-9]\d?)(?:er|do|ro|to|º|°)\s*piso\b/i)
    ??address.match(/\bpiso\s*([1-9]\d?)(?!\d)/i)
    ??address.match(/(?:^|\s)([1-9]\d?)\s*piso\b/i)
  if(m)return +m[1]
}
// At Abasto the frontage survey projected tenants through the walls of
// both transepts. Keep those searchable at the public entrance. The
// Starbucks terrace on the modern annex has its own exterior,
// and the perfume and drive-through windows have bespoke elevations.
export function marketTenant([x,z,,,address,,ax,az,angle]:Place){
  if(x< -2751||x> -2605||z< -221||z> -111)return false
  if(ax===-10411&&az===-856)return false
  if(ax> -10988&&ax< -10592&&az> -460&&az< -436)return true
  if(angle>=1220&&angle<=1235&&az>=-780&&az<=-480)return true
  if(angle===-1825&&az>=-890&&az<=-717)return true
  return /corrientes,? 3247|3247 (avenida )?corrientes|shopping abasto|abasto shopping/i.test(address)
}
export function interiorLocation(place:Place){
  const address=place[4]
  if(marketTenant(place))return 'Abasto Shopping'
  if(/^Platea Norte Jorge Newbery/i.test(address))return 'Estadio Tomás A. Ducó'
  if(/Abasto Planta Alta/i.test(address)||upperFloor(address)&&/Recoleta Mall|Patio Bul+rich/i.test(address))return 'Shopping centre'
}

// Both inputs use the directory's normalised street spelling. A parcel can
// represent many doors, especially at a corner. Never post its number if the
// upper-floor listing describes another street or the opposite sidewalk.
export function lobbyNumber(address:string,street:string,parcel:number){
  if(!street||!parcel)return 0
  const normal=(s:string)=>s.replace(/\bsta\b/g,'santa').replace(/\bdelano\b/g,'d')
  const prefix=normal(street)+' ',line=normal(address)
  if(!line.startsWith(prefix))return 0
  const m=line.slice(prefix.length).match(/^(\d{1,5})\b(?!\s*piso\b(?!\s*\d))/)
  if(!m)return 0
  const n=+m[1]
  return n>0&&n<25000&&Math.abs(n-parcel)<=55&&n%2===parcel%2?n:0
}

type Block=(u:number,y:number,v:number,width:number,height:number,d:number,tint:string)=>void
type Window=(u:number,y:number,v:number,width:number,height:number,kind:Finish,alt?:boolean)=>void
export function multiUnitEntrance(w:number,h:number,door:number,unbacked:boolean,seed:number,block:Block,face:Window){
  const classic=seed%3!==0
  const wall=classic?'#b7a48f':'#7c878e',dark=classic?'#443126':'#223339',metal=classic?'#b69c62':'#adb4b2'
  const high=Math.max(2.72,Math.min(3.72,h)),span=Math.min(w,.29*w+2.143,3.68)
  if(unbacked)block(0,high*.5,-.85,w,high,1.83,wall)
  block(0,high*.5,.058,w,high,.226,wall)
  for(const side of [-1,1]){
    const space=(w-span)*.5,u=side*(w+span)*.25
    if(space>.32){
      face(u,high*.5,.189,space-.052,high,classic?'simil':'laja',side===1)
      block(u,.487,.271,space,.566,.196,dark)
      block(u,.773,.287,space,.055,.237,metal)
      if(space>1.155){
        block(u,1.659,.276,space*.633,1.375,.201,dark)
        face(u,1.659,.396,space*.633-.096,1.25,'persiana')
      }
    }
    block(side*(span/2-.069),high*.5,.28,.143,high,.266,dark)
    block(side*(span/2-.132),high*.5,.427,.028,high,.056,metal)
    block(side*.125,1.277,.37,.036,.556,.104,metal)
  }
  face(0,1.339,.265,span-.195,2.319,classic?'zaguan':'hall-glass')
  block(0,1.338,.306,.062,2.337,.062,dark)
  block(0,2.533,.298,span,.16,.274,dark)
  block(0,.241,.327,span,.059,.419,'#847973')
  if(span>1.54)face(-span*.397,1.508,.454,.188,.389,'interfono')
  const width=Math.min(span-.073,2.576)
  block(0,2.849,.371,width,.58,.209,dark)
  if(door&&w>2.45)block(span*.376,1.991,.369,.416,.208,.114,dark)
  return {classic,span,width:width-.073}
}
