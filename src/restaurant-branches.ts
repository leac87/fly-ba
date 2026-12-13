import type {Atlas,Front} from './atlas.ts'

// A street or intersection in the name column is sometimes a branch
// description. Keep explicit, checked pairs rather than guessing by category.
// Each line ties the old listing to a named restaurant and its source wall.
// See CUADRAS.md for the references, estimated entrances and exceptions.
type Role='window'|'side'|'main'
type Match=[number,number,string,string,Role]
export const branchRecords:Match[]=[
  [32976,5042,'Lavalle','5-071-008','window'],
  [33181,16532,'Av. Santa Fe- Pueyrredón','11-004-008','window'],
  [35633,27548,'Córdoba y Callao','7-001-004','window'],
  [40330,4548,'Mac Donald Av,brasil 1174','16-061-004A','window'],
  [40653,28952,'Mataderos','76-018A-056','window'],
  [40654,28952,'Las Heras 301- Mendoza','76-018A-056','window'],
  [40681,24060,'Flores','48-065-017B','window'],
  [40682,24060,'Av Rivadavia y Lafuente','48-053-001A','side'],
  [40702,30245,'Cuenca Villa del Parque','71-006-010','window'],
  [40714,26573,'Beiro y Lope de Vega','89-043C-004A','window'],
  [40724,27700,'Paternal','59-072-009M','window'],
  [40736,6433,'Av. Rivadavia y Camacuá','48-135-001D','window'],
  [40744,25125,'Automac Caballito','42-092-003','main'],
  [40781,27973,'Av. Rivadavia-Once','13-065-023B','window'],
  [40782,3666,'Centro de Postre AP1','13-096-001H','window'],
  [40783,3666,'Av. Pueyrredón - Once','13-096-001H','window'],
  [40786,28051,'Av. San Juan- Vea','30-082-006A','window'],
  [40793,6367,'Av. Rivadavia y Uriburu','9-050-020','side'],
  [40803,5125,'Entre Ríos y Caseros','24-098-014','window'],
  [40813,2883,'Canning y Corrientes','47-172-018F','window'],
  [40814,2883,'Corrientes- Villa Crespo','47-172-018F','window'],
  [40822,25291,'Córdoba y Medrano','19-003-027D','window'],
  [40823,25291,'Av.Córdoba','19-003-030B','window'],
  [40839,5474,'Corrientes y Medrano','17-092-007','window'],
  [40850,17821,'Plaza Houssay','11-042-000','main'],
  [40851,2331,'Córdoba y Junín','9-065-006','window'],
  [40852,2331,'Córdoba 2039','9-065-004A','window'],
  [40855,6487,'Santa Fé y Callao','7-003-010','window'],
  [40880,2709,'Lima 667','12-051-031','window'],
  [40890,32201,'AV. DE MAYO','2-027-003','window'],
  [40896,2001,'Florida 568','1-030-002A','window'],
  [40897,2001,'CDP - FLA_Dessert','1-030-002A','window'],
  [40902,1999,'Florida 281','1-027-001G','window'],
  [40946,28676,'Av. Sata Fé 3684','19-167-006A','window'],
  [40954,28766,'Scalabrini Ortiz','19-116-030','window'],
  [40960,16532,'Av. Santa Fé 2468','11-005-015','window'],
  [40970,29046,'Paseo Larrea','11-021-001B','window'],
  [40981,16389,'Barrio 31','3-077A-000','window'],
  [40983,27577,'Av. Las Heras y Coronel Díaz','21-039-023','window'],
  [40989,28841,'Triunvirato y Monroe','51-049-025','main'],
  [41006,25548,'Av. Libertador-Nuñez','27-097-001B','side'],
  [41024,3017,'Cabildo y Monroe','27-001-017','window'],
  [41025,3017,'Cordoba y Monroe','27-001-018','window'],
  [41030,26898,'Av. Federico Lacroze 3496','33-098-010A','window'],
  [41031,26898,'Colegiales','33-098-010A','side'],
  [41036,27560,'Av. Santa Fé 4601','21-019-012A','window'],
  [41037,27560,'Santa Fe y Godoy Cruz','21-019-012A','window'],
  [41051,26521,'Cabildo y Lacroze','35-097A-003E','window']
]
const bySite=new Map(branchRecords.map(r=>[r[0],r]))
export function branchRecord(data:Atlas,id:number,lot?:string){
  const r=bySite.get(id)
  if(!r||lot!==undefined&&lot!==r[3])return
  const p=data.places[id],q=data.places[r[1]]
  if(p?.[2]==='fast_food_restaurant'&&p[3]===r[2]&&q?.[3]==="McDonald's"&&
    Math.hypot(p[0]-q[0],p[1]-q[1])<63)return r
}
export function branchLinks(data:Atlas){
  const aliases=new Map<number,number>(),extra=new Map<number,string>()
  for(const [id,other,,,role] of branchRecords){
    if(!branchRecord(data,id))continue
    // The OSM pin lacks a fitted wall at Houssay, Caballito and Urquiza.
    const to=role==='main'?id:other
    aliases.set(to===id?other:id,to)
    const p=data.places[id]
    // Omit a misplaced Mendoza address and two misspellings.
    if(id!==40654&&id!==41025&&id!==40946)
      extra.set(to,(extra.get(to)??'')+' '+p[3]+' '+p[4])
  }
  return {aliases,extra}
}
export function branchSite(data:Atlas,id:number){
  const r=branchRecord(data,id)
  if(r&&r[4]==='window')return r[1]
  if(id===25125&&branchRecord(data,40744))return 40744
  if(id===17821&&branchRecord(data,40850))return 40850
  if(id===28841&&branchRecord(data,40989))return 40989
  return id
}

// At Corrientes 3946 and 3966 the allocator split each wall in two.
// Reunite only the fitted intervals on that side of each lot. The nail
// studio is inside the gallery at 3968. Its entrance plaque goes there.
export function restaurantBays(rows:Front[],atlas:Atlas,cell:string){
  if(cell==='-25_-10')return urquizaBays(rows,atlas)
  if(cell==='-10_-5'&&branchRecord(atlas,40954)){
    // The source points hit two narrow setbacks. Use the 12.41 m
    // front edge [−14159,−7585] → [−14118,−7613] of the same volume.
    return rows.map(r=>r[6]===28766&&r[10]==='19-116-030'?
      [-14138.5,-7599,599,Math.hypot(41,28),15,2034,28766,540,11,0,r[10]] as Front:r)
  }
  if(cell!=='-10_-1')return adjacentBays(rows,atlas)
  const paired=new Map<number,Front>(),omit=new Set<number>()
  for(const [main,second,lot] of [[5474,40029,'17-092-009'],[42952,40839,'17-092-007']] as const){
    const first=rows.find(r=>r[6]===main&&r[10]===lot&&r[7]===566)
    const other=rows.find(r=>r[6]===second&&r[10]===lot&&r[7]===566)
    if(!first||!other||first[2]!==other[2])continue
    if(main===5474?atlas.places[main]?.[3]!=="McDonald's"||!atlas.places[second]?.[4].includes('Galería Patagonia'):
      atlas.places[main]?.[3]!=='Pigmento'||!branchRecord(atlas,second))continue
    const sum=first[3]+other[3]
    if(Math.abs(Math.hypot(other[0]-first[0],other[1]-first[1])-sum*.5)>.4)continue
    const joined=first.slice() as Front
    for(const k of [0,1] as const)joined[k]=(first[k]*first[3]+other[k]*other[3])/sum
    joined[3]=sum
    paired.set(main,joined)
    omit.add(second)
  }
  return rows.filter(r=>!omit.has(r[6])).map(r=>paired.get(r[6])??r)
}

// Adjacent records on one surveyed wall can be one continuous restaurant.
// Keep steps in the roofline, changes of angle and intervening tenants.
const joined=new Set([32976,33181,40714,40855,40880,40890,40902,41024])
function adjacentBays(rows:Front[],atlas:Atlas){
  if(!rows.some(r=>joined.has(r[6])))return rows
  const replacements=new Map<number,Front>(),omit=new Set<number>()
  for(const b of rows){
    if(!joined.has(b[6]))continue
    const match=branchRecord(atlas,b[6],b[10])
    if(!match)continue
    const a=rows.find(r=>r[6]===match[1]&&r[7]===b[7]&&r[10]===b[10])
    if(!a||a[8]!==b[8]||a[2]!==b[2])continue
    const d=Math.hypot(a[0]-b[0],a[1]-b[1])
    if(Math.abs(d-(a[3]+b[3])*.5)>.16||a[3]+b[3]>56)continue
    const row=a.slice() as Front
    for(const k of [0,1] as const)row[k]=(a[k]*a[3]+b[k]*b[3])/(a[3]+b[3])
    row[3]+=b[3]
    replacements.set(a[6],row)
    omit.add(b[6])
  }
  return rows.filter(r=>!omit.has(r[6])).map(r=>replacements.get(r[6])??r)
}

// 4680 is on the even side of Triunvirato. The 8.55 m wall is the
// two-storey restaurant in USIG. Fit MB and the lottery agency on the
// preceding unlabelled span, close to their original directory points.
function urquizaBays(rows:Front[],atlas:Atlas){
  if(!branchRecord(atlas,40989)||atlas.places[13129]?.[3]!=='MB'||
    atlas.places[13128]?.[4]!=='Avenida Triunvirato 4672')return rows
  const host=rows.find(r=>r[10]==='51-049-002A'&&r[7]===160&&r[0]===-37707&&r[6]===-1&&!r[12])
  const left=rows.find(r=>r[6]===13129&&r[10]==='51-049-025')
  const right=rows.find(r=>r[6]===13128&&r[10]==='51-049-025')
  const wrong=rows.find(r=>r[6]===40989&&r[10]==='51-059-005B')
  if(!host||!left||!right||!wrong)return rows
  const result=rows.filter(r=>r!==host&&r!==left&&r!==right&&r!==wrong)
  for(const [i,old] of [left,right].entries()){
    const shift=(i-.5)*16,t=host[2]*.001
    result.push([host[0]+shift*Math.cos(t),host[1]-shift*Math.sin(t),host[2],16,
      old[4],old[5],old[6],160,host[8],0,host[10]])
  }
  result.push([-37735.5,-14841.5,2481,34,15,4680,40989,160,22,0,'51-049-025'])
  result.push([wrong[0],wrong[1],wrong[2],wrong[3],wrong[4],wrong[5],-1,wrong[7],wrong[8],0,wrong[10]])
  return result
}
