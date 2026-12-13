import entries from './carteleras.json' with {type:'json'}
import type {Atlas,Destination} from './atlas.ts'

export const stages=entries
export const stageSites=new Map(stages.filter(p=>p.site>=0).map(p=>[p.site,p]))
export const stageViews=stages.map(p=>{
  const [x,z,yaw,pitch]=p.view
  const item:Destination={x:p.x,z:p.z,yaw,view:[x,z,yaw,pitch],lookout:p.id,label:p.label,
    note:p.id+' · '+p.street+' · '+p.barrio,...(p.site>=0?{site:p.site}:{})}
  return {id:p.id,item}
})
const byCode=new Map(stageViews.map(({id,item})=>[id,item]))
export function stageLink(code:string){return byCode.get(code.toUpperCase())}
export function stageAlias(data:Atlas,site:number){
  // Two sources describe Librería Nottingham. Keep the stationery search
  // alias while the adjacent showroom uses its actual dealership panels.
  if(site===16906&&data.places[site]?.[3]==='Nothingham'&&data.places[44921]?.[4]==='Av. Francisco Beiró 4497')return 44921
  if(site===15425&&data.places[site]?.[3]==='el Nacional'&&data.places[28188]?.[4]==='Avenida Corrientes 960')return 28188
  if(site===17146&&data.places[site]?.[3]==='La Moja'&&data.places[36720]?.[4]==='Av. Francisco Beiró 4351')return 36720
  return site
}
const mallUnits=new Set([42281,38281,42609,35713,37620,5667,5670,30576,5669])
export function culturalSite(data:Atlas,site:number){
  const id=stageAlias(data,site)
  const p=stageSites.get(id),source=data.places[id]
  if(!source||source.length<10)return
  if(mallUnits.has(id)&&Math.hypot(source[6]/4+12541,source[7]/4-277)<62){
    const entrance=stageLink('CT317')!
    return {...entrance,site:id,label:source[3],note:'Devoto Shopping · Quevedo 3365',lookout:undefined}
  }
  // The theatre shares a 252 m Ecoparque boundary. Its original theatre
  // centroid is within the hall, while its interpolated door is on grass.
  const park=id===1875&&source[4]==='Avenida Sarmiento 2715'&&source[0]===-3294
  if(p&&(park||Math.hypot(p.x-source[6]/4,p.z-source[7]/4)<(id===4273?51:14))){
    const item=stageLink(p.id)!
    if(source[5]>=5)return {...item,note:item.note+(source[5]===5?' · Survey match':' · Municipal directory')}
    return item
  }
}
const aliases:Record<string,string>={
  'basilica san antonio de padua':'CT105','san antonio de padua devoto':'CT105',
  'basilica de devoto':'CT105','basilica devoto':'CT105','lincoln 3751':'CT105',
  'teatro nacional cervantes':'CT113','teatro cervantes':'CT113','teatro sarmiento':'CT103',
  'teatro devoto':'CT138','auditorio misericordia':'CT138','lincoln 3815':'CT138',
  'ex cine aconcagua':'CT139','cine aconcagua':'CT139','el castillito':'CT318',
  'castillito de devoto':'CT318','fomento villa devoto':'CT318','habana 3801':'CT318',
  'la maja libros':'CT283','la maja':'CT283','la moja':'CT283','beiro 4351':'CT283','teatrarte':'CT319',
  'teatro alvear':'CT012','teatro presidente alvear':'CT012','corrientes 1659':'CT012',
  'lola membrives':'CT010','teatro lola membrives':'CT010','el nacional':'CT013',
  'teatro el nacional':'CT013','teatro opera':'CT014','teatro metropolitan':'CT008'
}
const corrientes=stageViews.slice(0,16).sort((a,b)=>a.item.x-b.item.x)
const devoto=stageViews.filter(({item})=>item.note.endsWith('Villa Devoto'))
const others=stageViews.filter(p=>!corrientes.includes(p)&&!devoto.includes(p))
const tour=[...corrientes,...others,...devoto]
export function nextStage(code:string){
  const list=devoto.some(p=>p.id===code)?devoto:corrientes.some(p=>p.id===code)?corrientes:others
  return list[(list.findIndex(p=>p.id===code)+1)%list.length].item
}
export function stageSearch(q:string,fold:(s:string)=>string){
  if(/^ct\d{3}$/.test(q)){
    const item=stageLink(q)
    return item?[item]:[]
  }
  if(Object.hasOwn(aliases,q))return [stageLink(aliases[q])!]
  if(q==='teatros de corrientes'||q==='teatros corrientes')return corrientes.map(p=>p.item)
  if(q==='devoto cultural'||q==='carteleras devoto')return devoto.map(p=>p.item)
  const match=q.match(/^carteleras(?: (.*))?$/)
  if(match)return tour.filter(({item})=>!match[1]||fold(item.note+' '+item.label).includes(match[1])).map(p=>p.item)
}
