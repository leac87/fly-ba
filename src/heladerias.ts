import doors from './heladerias.json' with {type:'json'}
import type {Atlas,Destination} from './atlas.ts'

export type IceShop=typeof doors[number]
export const iceStops=doors
export const iceBySite=new Map(doors.map(p=>[p.site,p]))
export const iceViews=doors.map(p=>{
  const [x,z,yaw,pitch]=p.view
  const item:Destination={x:p.x,z:p.z,site:p.site,label:p.label,lookout:p.code,
    note:p.code+' · '+p.address+' · '+p.barrio,view:[x,z,yaw,pitch],yaw}
  return {id:p.code,item}
})
const links=new Map(iceViews.map(v=>[v.id,v.item]))
export function iceLink(code:string){return links.get(code.toUpperCase())}
// Different source spellings of the same branch and house number. Only
// match the known pair of anchors. Other locations of the brand stay put.
export function sharedParlor(data:Atlas,id:number){
  const p=data.places[id]
  if(id===32034&&p?.[6]===-17734&&data.places[22339]?.[4]==='Avenida Corrientes 4598')return iceLink('HE02')
  if(id===30752&&p?.[6]===-25865&&data.places[2914]?.[4]?.endsWith('2356'))return iceLink('HE05')
  if(id===30154&&p?.[6]===-37291&&data.places[8540]?.[4]==='Avenida Triunvirato 4546')return iceLink('HE48')
}
export function nextIce(code:string){
  return iceViews[(iceViews.findIndex(p=>p.id===code)+1)%iceViews.length].item
}
// At the warehouse the frontage of the custom brick shell sits further
// forward than the street survey. Keep the original pin for rebuilding.
export function dockIce(data:Atlas,id:number){
  if(id===19883&&data.places[id]?.[3]==='Américo'&&data.places[id][6]===5441)return iceLink('HE27')
}
export function iceSearch(q:string,fold:(s:string)=>string){
  if(/^he\d\d$/.test(q))return iceLink(q)?[iceLink(q)!]:[]
  const key=q.match(/^heladerias(?: (?:de |en )?(.+))?$/)
  if(key)return iceViews.filter(({item})=>!key[1]||fold(item.label+' '+item.note).includes(key[1])).map(p=>p.item)
  if(q==='cadore'||q==='heladeria cadore')return [iceLink('HE32')!,iceLink('HE37')!]
  if(q==='diecci'||q==='diecci devoto')return [iceLink('HE38')!]
  if(q==='scannapieco'||q==='heladeria scannapieco')return [iceLink('HE08')!]
  if(q==='saverio'||q==='heladeria saverio')return [iceLink('HE31')!]
}
