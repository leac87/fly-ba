import views from './balcony-angles.json' with {type:'json'}
import rows from './balcones.json' with {type:'json'}
import type {Destination,Front} from './atlas.ts'

export type Apartment=typeof rows[number]
export const apartments:readonly Apartment[]=rows
const lookup=new Map(rows.map(p=>[p.id,p]))
const faces=new Map<string,Map<number,Apartment>>()
for(const p of rows){
  if(!faces.has(p.cell))faces.set(p.cell,new Map())
  faces.get(p.cell)!.set(p.key,p)
}
// Separate planes of the same block, including the short corner chamfer.
// Heights, endpoints and direction must agree before using a study.
function turn(id:string,key:number,edge:number[],form:string,bays:number){
  const p=lookup.get(id)!
  faces.get(p.cell)!.set(key,{...p,key,edge,form,bays})
}
turn('BL042',8132,[-48131,-1112,-48154,-1117],'windows',2)
turn('BL042',8136,[-48089,-1050,-48131,-1112],'divided',6)
turn('BL001',14244,[-42630,-5009,-42616,-4989],'full',2)
turn('BL470',985,[6503,3420,6520,3827],'divided',8)

export function apartmentAt(cell:string,key:number,x:number,z:number,dx:number,dz:number,h:number){
  const p=faces.get(cell)?.get(key)
  if(!p||p.h!==h)return
  const [u,v,r,s]=p.edge
  if(8*x===u+r&&8*z===v+s&&dx*4===r-u&&dz*4===s-v)return p
}

export function chivilcoyBay(side:number){
  const u=3.495*side
  return {x:-11479.75+u*Math.cos(2.159),z:-359.75-u*Math.sin(2.159)}
}

// A parcel photograph can be opened at any of the three doors. Keep
// the archive picker and the drawn signs on the same side of the lobby.
const doors=new WeakMap<Front,Front>()
export function chivilcoyFront(r:Front){
  if(r[10]!=='81-050-011B'||r[7]!==662||r[2]!==2159||
    r[6]!==31142&&r[12]!==6189&&r[12]!==6184)return
  const known=doors.get(r)
  if(known)return known
  const entry=r.slice() as Front
  const side=r[6]===31142?1:r[12]===6184?-1:0
  const {x,z}=chivilcoyBay(side)
  entry[0]=4*x;entry[1]=4*z;entry[3]=4*(side?3.83:3.16);entry[5]=side<0?3092:side?3098:3096
  doors.set(r,entry)
  doors.set(entry,entry)
  return entry
}

// Distances and lateral offsets follow each façade, not the compass.
const angles:Record<string,number[]>=views
export function balconyVisit(p:Apartment,high=false):Destination{
  const [u,v,r,s]=p.edge,x=(u+r)/8,z=(v+s)/8
  const a=Math.atan2(v-s,r-u),id=p.id+(high?'A':'')
  const [d,along,eye,pitch]=angles[id]
  const yaw=-a-Math.atan2(along,d),nx=Math.sin(a),nz=Math.cos(a)
  return {x,z,eye,yaw,lookout:id,label:p.label,note:id+' · '+p.barrio+' · '+(high?'Balcones':'Vereda'),
    view:[x+nx*d+nz*along,z+nz*d-nx*along,yaw,pitch]}
}
export function balconyLink(id:string){
  const key=id.toUpperCase(),p=lookup.get(key.slice(0,5))
  if(p&&(key===p.id||key===p.id+'A'))return balconyVisit(p,key.endsWith('A'))
}
const stops=new Map<string,Apartment>()
for(const p of rows)if(!stops.has(p.barrio))stops.set(p.barrio,p)
export const balconyStops=[...stops.values()]
export function balconySearch(q:string,fold:(s:string)=>string){
  if(/^anva(?: natural)?(?: (?:villa )?devoto)?$/.test(q))
    return [{...balconyLink('BL074')!,...chivilcoyBay(-1),label:'Anva Natural',note:'Av. Chivilcoy 3092 · Villa Devoto'}]
  if(/^bl\d{3}a?$/.test(q)){
    const p=balconyLink(q)
    return p?[p]:[]
  }
  const m=q.match(/^(?:balcones|balconies)( de barrio)?( desde arriba)?(?: (?:de |en )?(.+))?$/)
  if(!m)return
  const high=!!m[2],area=m[3]==='devoto'?'villa devoto':m[3]
  const set=!area&&(m[1]||high)?balconyStops:rows
  if(!area)return set.map(p=>balconyVisit(p,high))
  const exact=set.some(p=>fold(p.barrio)===area)
  return set.filter(p=>exact?fold(p.barrio)===area:area.split(' ').every(s=>fold(p.label+' '+p.barrio).includes(s)))
    .map(p=>balconyVisit(p,high))
}
export function nextBalcony(id:string){
  if(id.endsWith('A'))return balconyLink(id.slice(0,-1))
  const i=rows.findIndex(p=>p.id===id)
  if(i>=0)return balconyVisit(rows[(i+1)%rows.length])
}
