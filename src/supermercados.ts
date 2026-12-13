import branches from './supermercados.json' with {type:'json'}
import views from './super-vistas.json' with {type:'json'}
import type {Atlas,Destination} from './atlas.ts'

export type Supermarket=typeof branches[number]
export const supermercados:readonly Supermarket[]=branches
export const supermarkets=new Map(branches.map(p=>[p.site,p]))
export const superAliases=new Map<number,number>()
for(const p of branches)if(p.alias)superAliases.set(p.alias,p.site)
const byCode=new Map(branches.map(p=>[p.id,p]))
const angles:Record<string,number[]>=views
const areas=new Map<string,Supermarket>()
export const newStores=new Map<string,Supermarket>()
export const extraStores=new Map<string,Supermarket[]>()
for(const p of branches){
  if(!areas.has(p.barrio))areas.set(p.barrio,p)
  if(!p.bay)continue
  newStores.set(p.lot,p)
  if(!extraStores.has(p.cell))extraStores.set(p.cell,[])
  extraStores.get(p.cell)!.push(p)
}
export const superStops=[...areas.values()]

export function superVisit(p:Supermarket,high=false):Destination{
  const id=p.id+(high?'A':''),{x,z,a}=p,s=Math.sin(a),c=Math.cos(a)
  const [d,offset,eye,pitch]=angles[id],yaw=-a-Math.atan2(offset,d)
  return {lookout:id,site:p.site>0?p.site:undefined,x,z,yaw,eye,label:p.label,
    note:p.address+' · '+p.barrio+' · '+id+(p.survey?' · Survey match':''),view:[x+d*s+offset*c,z+d*c-offset*s,yaw,pitch]}
}
export function superLink(code:string){
  const id=code.toUpperCase(),p=byCode.get(id.slice(0,5))
  if(p&&(id===p.id||id===p.id+'A'))return superVisit(p,id.endsWith('A'))
}
export function superNext(id:string){
  if(id.endsWith('A'))return superLink(id.slice(0,-1))
  const i=branches.findIndex(p=>p.id===id)
  if(i>=0)return superVisit(branches[(i+1)%branches.length])
}
export function superPin(data:Atlas,site:number):Destination|undefined{
  if(site<=0)return
  const p=supermarkets.get(superAliases.get(site)??site),row=data.places[site]
  if(!row)return
  if(site===6145&&row[3]==='Dia')return {site,x:-12256.74,z:-164,yaw:-.588,
    label:'Vidriera de autos',note:'Av. Francisco Beiró 4567 · Villa Devoto'}
  if(p&&row[6]!==undefined&&Math.hypot(row[6]/4-p.x,row[7]/4-p.z)<50)return superVisit(p)
}

// Keep the established Supermercados + barrio index (including independent
// grocers) intact. Sucursales enumerates only the individually matched bays.
export function superSearch(q:string,fold:(s:string)=>string){
  if(/^sm\d{3}a?$/.test(q)){
    const p=superLink(q)
    return p?[p]:[]
  }
  if(q==='supermercados de devoto')q='sucursales villa devoto'
  if(q.startsWith('supermercados desde arriba')||q.startsWith('supermercados de barrio'))
    q=q.replace(/^supermercados/,'sucursales')
  const match=q.match(/^sucursales( de barrio)?( desde arriba)?(?: (?:de |en )?(.+))?$/)
  if(match){
    const [,tour,high,term]=match,area=term==='devoto'?'villa devoto':term
    const group=!area&&(tour||high)?superStops:branches
    const exact=area&&superStops.some(p=>fold(p.barrio)===area)
    return group.filter(p=>!area||(exact?fold(p.barrio)===area:
      area.split(' ').every(w=>fold([p.barrio,p.address,p.label].join(' ')).includes(w))))
      .map(p=>superVisit(p,!!high))
  }
  const brand=q.match(/^(carrefour(?: market| express)?|dia|coto|disco|jumbo|vea|changomas) (.+)$/)
  if(brand&&(/\d/.test(q)||/\bdevoto\b/.test(q))){
    const group=branches.filter(p=>fold(p.label).startsWith(brand[1])&&brand[2].split(' ').every(t=>
      fold(p.address+' '+p.barrio+(p.site===20118?' 3335':'')+(p.site===-202?' 5934':'')).split(' ').includes(t)))
    if(group.length)return group.map(p=>superVisit(p))
  }
  if(/^(?:[a-z ]+ )\d{3,5}$/.test(q)){
    const p=branches.find(r=>r.bay&&fold(r.address).replace(/^av /,'')===q.replace(/^av /,''))
    if(p)return [superVisit(p)]
  }
}
