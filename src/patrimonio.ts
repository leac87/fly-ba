import survey from './parish-sites.json' with {type:'json'}
import type {Atlas,Destination} from './atlas.ts'

export interface Parish {
  id:string;label:string;street:string;barrio:string;lot:string;site:number
  x:number;z:number;a:number;w:number;d:number;h:number;tone:string;style:string
  tower:[number,number,number,number,string]|null
  dome:[number,number,number]|null
  pieces:number[][];view:number[]
}
export const parishes=survey as Parish[]
export const parishLots=new Map(parishes.map(p=>[p.lot,p]))
// Corner, mansion, Ayerza, Zubizarreta, Gallo and Beiró. Each entry holds
// its own replacement edges. The medical wings and adjoining houses stay.
export const localHeritage=[
  {id:'PA034',site:3553,label:'Café de García',street:'Sanabria 3302',lot:'81-013-001',
    x:-11838,z:-295.25,a:1.365,view:[-11827.3869,-296.89432,-1.72038,.08141],
    pieces:[[11,-47412,-1163,-47396,-1140]]},
  {id:'PA035',site:-1,label:'Casa de la Villa',street:'Gualeguaychú 4104',lot:'83-029-005L',
    x:-12234.827,z:-1036.491,a:2.138,view:[-12223.68425,-1044.18179,-2.17494,.20818],
    pieces:[[22,-49011,-4145,-49001,-4131],[34,-48985,-4118,-48975,-4102],[34,-48980,-4152,-48972,-4141],
      [34,-48975,-4102,-48969,-4094],[22,-48996,-4135,-48995,-4133],[11,-48944,-4153,-48937,-4142]]},
  {id:'PA036',site:599,label:'Escuela Abel Ayerza',street:'Av. Salvador María del Carril 3650',lot:'83-146-003',
    x:-11547.5,z:-1328.5,a:-2.536,view:[-11554.19274,-1343.5945,2.72022,.15566],
    pieces:[[34,-46304,-5235,-46241,-5143],[34,-46150,-5207,-46106,-5237]]},
  {id:'PA037',site:25448,label:'Hospital Dr. Abel Zubizarreta',street:'Nueva York 3952',lot:'83-083-000',
    x:-11830.168,z:-1025.381,a:-2.55,view:[-11841.02317,-1036.15855,2.3526,.16009],
    pieces:[[55,-47266,-4113,-47352,-4055],[19,-47277,-4130,-47298,-4115]]},
  {id:'PA038',site:553,label:'Escuela Dr. Delfín Gallo',street:'Fernández de Enciso 4451',lot:'83-128-000',
    x:-11843.945,z:-1563.28,a:-1.761,view:[-11853.91746,-1559.09009,1.173,.20509],
    pieces:[[22,-47379,-6152,-47351,-6145]]},
  {id:'PA039',site:-1,label:'Casa de Francisco Beiró',street:'José Luis Cantilo 4500',lot:'89-096-011F',
    x:-12273.6,z:-377.47,a:-1.76,view:[-12281.26916,-379.95677,1.88435,.11117],
    pieces:[[11,-49055,-1424,-49032,-1439]]}
].map(p=>({...p,barrio:'Villa Devoto'}))
const sections=new Map<number,number[][]>()
for(const p of [...parishes,...localHeritage])for(const part of p.pieces){
  if(!sections.has(part[1]))sections.set(part[1],[])
  sections.get(part[1])!.push(part)
}
// A corner can be shared by several buildings. Only match a particular
// directed edge and height from the quarter-metre outline.
export function heritageSection(p:number[]){
  return sections.get(p[3])?.some(q=>p[0]===q[0]&&p[4]===q[2]&&p[5]===q[3]&&p[6]===q[4])??false
}

const villas=[
  {id:'PA001',site:-1,label:'Depósito de Gravitación de Villa Devoto',street:'Av. Francisco Beiró 4150',
    x:-11718.68,z:-434.56,view:[-11724.19285,-521.33908,3.07815,.20798]},
  {id:'PA002',site:-1,label:'Palacio Ceci',street:'Av. Lincoln 4305',
    x:-12252.98,z:-1148.58,view:[-12254.97953,-1138.39524,.194,.17178]},
  {id:'PA003',site:577,label:'Escuela Bartolomé Ayrolo y ESEA N° 1 Nelly Ramicone',street:'Av. Lincoln 4325',
    x:-12269.04,z:-1151.82,view:[-12270.58684,-1143.96865,.194,.06242]},
  {id:'PA004',site:-1,label:'CENS N° 66 · D.E. 16',street:'José Cubas 4182',
    x:-12281.85,z:-1205.42,view:[-12287.70525,-1215.93932,2.63334,.20471]},
  {id:'PA005',site:2083,label:'Parroquia Inmaculada Concepción',street:'José Cubas 3599',
    x:-11670.72,z:-1647.01,view:[-11656.53089,-1627.60589,-.60587,.24599]},
  {id:'PA006',site:-1,label:'Depósito de Gravitación de Caballito',street:'Av. José María Moreno 550',
    x:-4889.9,z:2140.56,view:[-4968.82842,2114.86361,1.88554,.29199]}
].map(p=>({...p,barrio:p.id==='PA006'?'Caballito':'Villa Devoto'}))

export const heritage=[...villas,...parishes,...localHeritage]
export const heritageViews=heritage.map(p=>{
  const [x,z,yaw,pitch]=p.view
  const item:Destination={x:p.x,z:p.z,yaw,view:[x,z,yaw,pitch],lookout:p.id,label:p.label,
    note:p.id+' · '+p.street+' · '+p.barrio,...(p.site>=0?{site:p.site}:{})}
  return {id:p.id,item}
})
const links=new Map(heritageViews.map(p=>[p.id,p.item]))
const sites=new Map(heritage.filter(p=>p.site>=0).map(p=>[p.site,p]))
// The old Echeverría pin sits on the corner belfry. Use the school
// building on the same parcel, with its own street alignment and height.
export const pallotti={x:-8001.4112,z:-3932.4527}
export function heritageLink(id:string){return links.get(id.toUpperCase())}
export function heritageSite(data:Atlas,id:number,query=''){
  const p=sites.get(id===30362?25448:id),s=data.places[id]
  if(id===1186&&s?.[4]==='Echeverria 3920'){
    const view:NonNullable<Destination['view']>=[-8006.02568,-3939.18837,2.54095,0.10494]
    return {...pallotti,site:id,label:'Instituto San Vicente Pallotti',note:'Echeverría 3920 · Villa Urquiza',view,yaw:view[2]}
  }
  if(!p||!s||Math.hypot(s[0]-p.x,s[1]-p.z)>88)return
  if(id===577){
    if(s[4]!=='Cubas, Jose 4182 - Lincoln Av. 4325')return
    if(/cens|cubas|centro educativo de nivel secundario/i.test(query))return {...links.get('PA004')!,site:id}
  }else if(id===3553&&s[4]==='Sanabria 3302'){
    return {...links.get('PA034')!,note:'Bar notable · Sanabria 3302'}
  }else if(id===553||id===599){
    if(s[2]!=='school')return
  }else if(id===25448||id===30362){
    if(s[4]!=='Nueva York 3952')return
  }else if(s[2]!=='place_of_worship')return
  return links.get(p.id)
}
export function nextHeritage(code:string){
  return heritageViews[(heritageViews.findIndex(p=>p.id===code)+1)%heritageViews.length].item
}
const aliases:Record<string,string>={
  'beiro 4150':'PA001','escuela ayrolo':'PA003','escuela bartolome ayrolo':'PA003',
  'escuela n 23 abel ayerza':'PA036','escuela 23 abel ayerza':'PA036','del carril 3650':'PA036',
  'escuela 1 delfin gallo':'PA038','enciso 4451':'PA038','cantilo 4500':'PA039',
  'aguas devoto':'PA001','palacio de aguas de devoto':'PA001','deposito devoto':'PA001','aysa devoto':'PA001',
  'ceci':'PA002','ayrolo':'PA003','nelly ramicone':'PA003','cens 66':'PA004','inmaculada devoto':'PA005',
  'aguas caballito':'PA006','palacio de aguas de caballito':'PA006','deposito caballito':'PA006','aysa caballito':'PA006',
  'santa rosa de lima':'PA008','santa felicitas':'PA009','santo domingo':'PA017','santuario de pompeya':'PA019',
  'primera iglesia metodista':'PA026','parroquia esperanza':'PA026','san patricio belgrano':'PA032',
  'casa de la villa devoto':'PA035','abel ayerza':'PA036','zubizarreta':'PA037','hospital zubizarreta':'PA037',
  'delfin gallo':'PA038','escuela delfin gallo':'PA038','casa beiro':'PA039','casa de beiro':'PA039'
}
export function heritageSearch(q:string,fold:(s:string)=>string){
  if(/^pa\d{3}$/.test(q))return links.has(q.toUpperCase())?[heritageLink(q)!]:[]
  if(Object.hasOwn(aliases,q))return [links.get(aliases[q])!]
  const match=q.match(/^patrimonio(?: (.+))?$/)
  if(match)return heritageViews.filter(({item})=>!match[1]||fold(item.note+' '+item.label).includes(match[1])).map(p=>p.item)
  const p=heritage.find(p=>fold(p.label)===q||fold(p.street).replace(/^av /,'')===q||fold(p.street)===q)
  if(p)return [links.get(p.id)!]
}
