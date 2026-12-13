import records from './bancos.json' with {type:'json'}
import sides from './banco-laterales.json' with {type:'json'}
import views from './banco-vistas.json' with {type:'json'}
import type {Atlas,Destination,Front} from './atlas.ts'

export type Banco=typeof records[number]
export type Secondary=typeof sides[number]
export const bancos:readonly Banco[]=records
export const banks=new Map(records.map(p=>[p.site,p]))
const locations=new Map(records.map(p=>[p.id,p]))
export const bankSides=new Map(sides.map(p=>[p.site,p]))
export const bankCells=new Map<string,(Banco|Secondary)[]>()
for(const p of [...sides,...records.filter(r=>r.site<0)]){
  if(!bankCells.has(p.cell))bankCells.set(p.cell,[])
  bankCells.get(p.cell)!.push(p)
}
const angles:Record<string,number[]>=views
export function officeVisit(p:Banco,high=false):Destination{
  const {x,z,a}=p,s=Math.sin(a),c=Math.cos(a)
  const id=p.id+(high?'A':'')
  const [d,side,eye,pitch]=angles[id],yaw=-a-Math.atan2(side,d)
  const atm=p.site===29284
  return {lookout:id,x,z,yaw,eye,label:atm?'Banco Ciudad':p.label,site:p.site>0?p.site:undefined,
    note:(atm?'Cajero · ':'')+p.address+' · '+p.barrio+' · '+id,view:[x+d*s+side*c,z+d*c-side*s,yaw,pitch]}
}
export function officeLink(code:string){
  const id=code.toUpperCase(),p=locations.get(id.slice(0,5))
  if(p&&(id===p.id||id===p.id+'A'))return officeVisit(p,id.endsWith('A'))
}
export function bankPin(data:Atlas,site:number){
  const side=bankSides.get(site)
  const alias=side?.main
  const raw=data.places[site]
  if(side&&(!alias||alias===29114)&&raw?.[2]==='bank'){
    const {x,z,a}=bankSides.get(alias||site)!
    return {site,x,z,yaw:-a,label:raw[3]+' · Archivo',note:raw[4]||'Sin cartel confirmado'} as Destination
  }
  const p=banks.get(alias||site)
  if(p&&data.places[site]?.[2]===(p.site===16922?'toys':'bank'))return officeVisit(p)
}
export function officeNext(code:string){
  if(code.endsWith('A'))return officeLink(code.slice(0,-1))
  const i=records.findIndex(p=>p.id===code)
  if(i>=0)return officeVisit(records[(i+1)%records.length])
}
const areas=new Map<string,Banco>()
for(const p of records)if(!areas.has(p.barrio))areas.set(p.barrio,p)
export const officeStops=[...areas.values()]
const shops=new Set([3598,16922,-101,-102,-103,-104])
const names:Record<string,number>={
  'new concept':2320,'new concept ingles':2320,'new concept school of english':2320,
  'automotores rimedio':3598,'rimedio':3598,'el griego devoto':-101,'el griego beiro':-101,
  'carrousel devoto':16922,'rapipago versalles':-102,'arregui 6217':-102,'secon hnos':-103,
  'secon':-103,'seguros superi':-104,'superi 3123':-104,'bna devoto':29301,'banco nacion 5258':29301,
  'banco nacion devoto':29301,'icbc beiro':16925,'credicoop devoto':40709,
  'santander asuncion':26698,'santander devoto':26698,'beiro 4410':3598,'beiro 5258':29301,'bbva devoto':26731,'banco piano devoto':22108
}
export function officeSearch(q:string,fold:(s:string)=>string){
  if(/^bc\d{3}a?$/.test(q)){
    const p=officeLink(q)
    return p?[p]:[]
  }
  const known=banks.get(names[q])
  if(known)return [officeVisit(known)]
  const match=q.match(/^(?:bancos|banks)( y comercios)?( de barrio)?( desde arriba)?(?: (?:de |en )?(.+))?$/)
  if(!match)return
  const [,shopsToo,tour,high,tag]=match,area=tag==='devoto'?'villa devoto':tag
  const group=!area&&(tour||high||shopsToo)?officeStops:records
  const list=shopsToo?group:group.filter(p=>!shops.has(p.site))
  const exact=area&&list.some(p=>fold(p.barrio)===area)
  return list.filter(p=>!area||(exact?fold(p.barrio)===area:
    area.split(' ').every(w=>fold([p.barrio,p.address,p.label,p.brand].join(' ')).includes(w))))
    .map(p=>officeVisit(p,!!high))
}

// The veterinary and payment bays share a survey door. Arregui numbers
// increase to the left here. Preserve the primary cadastral data.
const fitted=new WeakMap<Front,Front>()
export function agenciaDoor(f:Front){
  // The full 20.75 m row crosses the chamfer and covers the entrance
  // to Macro. Stop the pizzeria on the straight San Martín facade.
  if(f[10]==='83-157B-008A'&&f[6]===43415){
    if(fitted.has(f))return fitted.get(f)
    const row=f.slice() as Front
    row[0]=-48581;row[1]=-8365;row[3]=57
    fitted.set(f,row);fitted.set(row,row)
    return row
  }
  if(f[10]!=='93-093-024B'||f[2]!==203||f[7]!==1352||f[6]!==-1||f[4]!==374&&f[4]!==57)return
  if(fitted.has(f))return fitted.get(f)
  const row=f.slice() as Front
  const left=f[4]===374
  row[0]=left?-52017:-52001;row[1]=left?8134:8131;row[5]=left?6217:6215
  fitted.set(f,row);fitted.set(row,row)
  return row
}
