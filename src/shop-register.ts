import type {Destination} from './atlas.ts'
import entries from './local-records.json' with {type:'json'}
import doors from './shop-doors.json' with {type:'json'}
import reveals from './local-reveals.json' with {type:'json'}

export type LocalStop=typeof entries[number]
export const localStops:readonly LocalStop[]=entries

// These parcel/road/use triples have a single public entrance in the fitted
// street row. A name requires a second match at the exact fitted bay. Never
// assign the first business on a multi-unit parcel to every one of its doors.
const numbers=new Map<string,number[]>()
const shops=new Map<string,LocalStop[]>()
const codes=new Map(entries.map(p=>[p.id,p]))
// Where two projected survey points share a wall, take the overlap off
// each adjacent unlabelled bay. Existing directory signs keep their width.
type Reveal=[string,number,number,number,number,number]
const trims=new Map<string,Reveal[]>()
for(const r of reveals as Reveal[]){
  const list=trims.get(r[0])
  if(list)list.push(r)
  else trims.set(r[0],[r])
}
export function localReveal(lot:string,road:number,x:number,z:number){
  return trims.get(lot)?.find(r=>r[1]===road&&Math.abs(r[2]-x)<.01&&Math.abs(r[3]-z)<.01)
}
for(const p of entries){
  const list=shops.get(p.lot)
  if(list)list.push(p)
  else shops.set(p.lot,[p])
}
for(const [lot,road,use,n] of doors as [string,number,number,number][]){
  const list=numbers.get(lot)
  if(list)list.push(road,use,n)
  else numbers.set(lot,[road,use,n])
}
export function surveyNumber(lot:string,road:number,use:number){
  const a=numbers.get(lot)
  if(a)for(let i=0;i<a.length;i+=3)if(a[i]===road&&a[i+1]===use)return a[i+2]
}
export function localAt(lot:string,road:number,use:number,x:number,z:number){
  const a=shops.get(lot)
  return a?.find(p=>p.road===road&&p.kind===use&&Math.abs(p.x-x)<.01&&Math.abs(p.z-z)<.01)
}
export function localView(p:LocalStop):Destination{
  const [x,z,yaw,pitch]=p.view
  return {x:p.x,z:p.z,yaw,view:[x,z,yaw,pitch],lookout:p.id,label:p.name,
    note:[p.id,p.barrio,p.address].join(' · ')}
}
export function localLink(code:string){
  const p=codes.get(code.toUpperCase())
  if(p)return localView(p)
}

type Fold=(s:string)=>string
function catalogue(fold:Fold){
  return entries.map(p=>{
    const name=fold(p.name.replace(/&|\//g,' y ')),address=fold(p.address),area=fold(p.barrio)
    return {p,name,address,area,keywords:[name,address,area].join(' ')}
  })
}
let index:ReturnType<typeof catalogue>|undefined
export function localSearch(q:string,fold:Fold){
  if(/^lc\d{3}$/.test(q)){
    const p=localLink(q)
    return p?[p]:[]
  }
  const locals=q.match(/^locales(?: (.+))?$/)
  if(!locals)return
  if(!locals[1])return entries.map(localView)
  const all=index??=catalogue(fold)
  const words=locals[1].split(' ')
  const area=all.filter(r=>r.area===locals[1])
  return (area.length?area:all.filter(r=>words.every(w=>r.keywords.includes(w)))).map(r=>localView(r.p))
}
export function localMatches(q:string,fold:Fold,results:[number,Destination][]){
  if(q.length<3)return
  for(const {name,address,p} of index??=catalogue(fold)){
    if(address===q||name===q)results.push([-8,localView(p)])
    else if(q.length>4&&name.includes(q))results.push([-1,localView(p)])
  }
}
