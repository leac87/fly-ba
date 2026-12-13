import type {Destination} from './atlas.ts'
import entries from './devoto-tour.json' with {type:'json'}

export const devotoViews=entries.map(p=>{
  const [x,z,yaw,pitch]=p.view
  const item:Destination={x:p.x,z:p.z,label:p.label,lookout:p.id,note:p.id+' · '+p.note,
    yaw,view:[x,z,yaw,pitch],...(p.site?{site:p.site}:{}),...(p.eye?{eye:p.eye}:{})}
  return {id:p.id,item}
})
export function devotoLink(code:string){
  return devotoViews.find(p=>p.id===code.toUpperCase())?.item
}
export function nextDevoto(code:string){
  const i=devotoViews.findIndex(p=>p.id===code)
  return devotoViews[(i+1)%devotoViews.length].item
}
const destinations:Record<string,string>={
  'plaza arenales':'VD01','plaza devoto':'VD01','plaza de villa devoto':'VD01',
  'monumento a la bandera devoto':'VD02','estatua de antonio devoto':'VD03',
  'biblioteca antonio devoto':'VD04','biblioteca devoto':'VD04','bahia blanca 4025':'VD04',
  'escuela antonio devoto':'VD23','quinta de devoto':'VD23','torre de la quinta':'VD24',
  'mision plaza':'VD19','placeres pizza y cafe':'VD19','placers pizza y cafe':'VD19',
  'banco provincia devoto':'VD18','nueva york 4048':'VD19','nueva york 4020':'VD18',
  'monte olivia':'VD36','cafe de garcia':'VD48'
}
export function devotoSearch(q:string,fold:(s:string)=>string){
  if(/^vd\d\d$/.test(q)){
    const item=devotoLink(q)
    return item?[item]:[]
  }
  const matches=q.match(/^(?:paseo (?:por )?(?:villa )?devoto|devoto a pie)(?: (.*))?$/)
  if(matches){
    const term=matches[1]
    return devotoViews.filter(({item})=>!term||fold(item.label+' '+item.note).includes(term)).map(p=>p.item)
  }
  const id=Object.hasOwn(destinations,q)?destinations[q]:undefined
  if(id)return [devotoLink(id)!]
}
