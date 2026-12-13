import gates from './portales.json' with {type:'json'}
import historic from './portales-historicos.json' with {type:'json'}
import type {Sign} from './fronts.ts'
import type {Atlas,Destination} from './atlas.ts'
import {colegios} from './colegio-plan.ts'
import angles from './portal-vistas.json' with {type:'json'}

export type Portal=typeof gates[number]
export const portals=new Map(gates.map(p=>[p.site,p]))
type Heritage=Omit<Portal,'smp'|'door'|'style'|'side'|'source'>&{pin:number[];plate?:Omit<Sign,'site'|'x'|'z'|'a'>}
const historicDoors=new Map((historic as Heritage[]).map(p=>[p.site,p]))
export const portalCells=new Map<string,(Portal|Heritage)[]>()
for(const p of [...gates,...historicDoors.values()]){
  const items=portalCells.get(p.cell)??[]
  items.push(p)
  portalCells.set(p.cell,items)
}

// The archival address stays in the tile. Centre each camera on its
// physical door, which can be on another parcel or off the survey axis.
const cameras:Record<string,number[]>=angles
export function portalView(atlas:Atlas,raw:Destination,high:boolean,fitted?:number[]):Destination|undefined{
  const id=raw.site
  if(id===undefined)return
  const key='P'+id+(high?'A':''),lens=cameras[key],lot=atlas.places[id]
  if(!lens||!lot||lot[5]!==1)return
  const p=portals.get(id)??historicDoors.get(id)
  const x=p?.x??fitted?.[0],z=p?.z??fitted?.[1]
  if(x===undefined||z===undefined)return
  if(p&&'pin' in p){
    if(p.pin[0]!==lot[6]||p.pin[1]!==lot[7])return
  }else if(Math.hypot(x-lot[6]/4,z-lot[7]/4)>(id===1527?19:14))return
  const a=p?.a??(colegios.get(id)?.a??lot[8])/1000
  const [d,u,eye,pitch]=lens,yaw=-a-Math.atan2(u,d)
  const view:[number,number,number,number]=[x+Math.sin(a)*d+Math.cos(a)*u,z+Math.cos(a)*d-Math.sin(a)*u,yaw,pitch]
  const note=id===610?raw.note+' · Programa interno':raw.note
  return {...raw,x,z,yaw,eye,view,note:high?note+' · '+eye+' m':note,...(high?{lookout:key}:{})}
}
