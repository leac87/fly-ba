import views from './club-views.json' with {type:'json'}
import rows from './clubes.json' with {type:'json'}
import type {Atlas,Destination} from './atlas.ts'

export type Club=typeof rows[number]
export const clubs:readonly Club[]=rows
export const clubsBySite=new Map(rows.filter(p=>p.site>=0).map(p=>[p.site,p]))
export const clubCode=new Map(rows.map(p=>[p.id,p]))
export const clubCells=new Map<string,Club[]>()
const lots=new Map<string,Club>()
for(const p of rows){
  lots.set(p.lot,p)
  const list=clubCells.get(p.cell)
  if(list)list.push(p)
  else clubCells.set(p.cell,[p])
}

export function clubAt(lot:string,road:number,site:number,k:number,x:number,z:number){
  const p=site<0?lots.get(lot):clubsBySite.get(site)
  if(p&&p.lot===lot&&p.road===road&&p.site===site&&p.k===k&&Math.abs(p.x-x)<.001&&Math.abs(p.z-z)<.001)return p
}
// These adjoining survey rows form parts of a single façade. Only skip
// the unsigned pieces. The main entrance is always located independently.
export function clubReturn(lot:string,k:number,x:number,z:number){
  if(k!==87)return false
  return lot==='81-023-014'&&(Math.abs(x+11571.25)<.02&&z===-29||x===-11558&&z===-45.75)||
    lot==='83-045-009'&&x===-11907.5&&z===-768.5
}

export function clubWall(p:Club){
  const a=p.t*.001,setback=p.plan==='Comu'?3.36:0
  return {x:p.x-Math.sin(a)*setback,z:p.z-Math.cos(a)*setback,a}
}
export function clubDoor(p:Club){
  const {x,z,a}=clubWall(p)
  return {x:x+Math.cos(a)*p.shift,z:z-Math.sin(a)*p.shift}
}
export function clubVisit(p:Club):Destination{
  const [x,z,yaw,pitch]=p.view
  return {...clubDoor(p),label:p.label,note:[p.id,p.address,p.barrio].join(' · '),lookout:p.id,
    ...(p.site>=0?{site:p.site}:{}),yaw,view:[x,z,yaw,pitch]}
}
export const clubOverlooks=Object.entries(views).map(([lookout,[x,z,yaw,pitch,eye]]):Destination=>{
  const p=clubCode.get(lookout.slice(0,-1))!
  return {...clubVisit(p),lookout,yaw,eye,view:[x,z,yaw,pitch],
    note:[lookout,eye+' m',p.address,p.barrio].join(' · ')}
})
export function clubLink(id:string){
  const key=id.toUpperCase(),p=clubCode.get(key)
  if(p)return clubVisit(p)
  return clubOverlooks.find(v=>v.lookout===key)
}
export function clubSite(data:Atlas,id:number){
  // The gym and the football club share the street entrance. Keep both
  // names searchable while retaining the historic map coordinates in atSite.
  const entry=id===29265&&data.places[id]?.[4]?.includes('5175')?16605:id
  const p=clubsBySite.get(entry),raw=data.places[entry]
  if(p&&raw&&raw[6]!==undefined&&Math.hypot(p.x-raw[6]/4,p.z-raw[7]/4)<18)return clubVisit(p)
}
export function nextClub(id:string){
  const index=rows.findIndex(p=>p.id===id)
  if(index>=0)return clubVisit(rows[(index+1)%rows.length])
}
const names:Record<string,string>={
  'club colegiales':'CB069','club san telmo':'CB174','club villa general mitre':'CB199',
  'pedro lozano club':'CB010','club pedro lozano':'CB010','biblioteca pedro lozano':'CB010',
  'kimberley':'CB013','club kimberley':'CB013','club allende':'CB012','devoto social allende':'CB012',
  'devoto oeste':'CB003','club fenix devoto':'CB001','fenix devoto':'CB001',
  'gevd':'CB006','megagimnasio gevd':'CB006','circulo villa devoto':'CB007',
  'club estudiantes devoto':'CB004','estudiantes club':'CB004','megatlon devoto':'CB004',
  'club comunicaciones running':'CB018','club comunicaciones':'CB018','futbol comu':'CB018',
  'mtc tenis club':'CB008','gimnasio libertad':'CB160','sportclub puerto madero':'CB155'
}
type Fold=(value:string)=>string
let lookup:{p:Club;name:string;address:string;area:string;words:string}[]|undefined
export function clubSearch(text:string,fold:Fold){
  if(text==='clubes desde arriba')return clubOverlooks
  if(text==='clubes de devoto desde arriba')return clubOverlooks.filter(p=>p.note.endsWith('Villa Devoto'))
  if(/^cb\d{3}a?$/.test(text)||Object.hasOwn(names,text)){
    const stop=clubLink(names[text]??text)
    return stop?[stop]:[]
  }
  const match=text.match(/^(?:clubes|clubs)( de barrio)?(?: (?:de |en )?(.+))?$/)
  if(!match&&text.length<7)return
  lookup??=rows.map(p=>{
    const name=fold(p.label),address=fold(p.address),area=fold(p.barrio)
    return {p,name,address,area,words:[name,address,area].join(' ')}
  })
  if(!match){
    const exact=lookup.filter(q=>q.name===text||q.address===text&&/\d/.test(text))
    if(exact.length===1)return [clubVisit(exact[0].p)]
    return
  }
  const q=match[2]==='devoto'?'villa devoto':match[2]||'',exact=q&&lookup.some(item=>item.area===q)
  const result=lookup.filter(o=>!q||(exact?o.area===q:q.split(' ').every(w=>o.words.includes(w))))
  if(!q&&match[1]){
    const byArea=new Map<string,Club>()
    for(const {p} of result)if(!byArea.has(p.barrio))byArea.set(p.barrio,p)
    return [...byArea.values()].map(clubVisit)
  }
  return result.map(({p})=>clubVisit(p))
}

// Cover just the studied interval in both the close and flight balcony
// passes. The other half of a shared apartment wall keeps its own trim.
export const clubWalls=rows.flatMap(p=>{
  const h=p.plan==='GEVD'?15.75:p.h
  if(h<4||!['Oeste','Estudiantes','Laureles','GEVD','Tenis','Union','Libertad'].includes(p.plan))return []
  return [{cell:p.cell,x:p.x,z:p.z,angle:p.t,width:p.w+.21,height:h}]
})
