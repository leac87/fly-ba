import route from './corner-views.json' with {type:'json'}
import {sector,title,type Atlas,type Destination} from './atlas.ts'

// Signed one-based segment indices point away from the junction. Positive
// means the road starts there. Positions use decimetres like the curb survey.
export type CornerRow=[number,number,number,number,number,number]
export interface StreetRegister{
  rows:CornerRow[];names:Record<number,string>;ped:number[]
  inlets?:Record<string,import('./inlets.ts').Inlet[]>
}
export interface Plate{
  name:string;low:number;high:number;comuna:number;direction:number
  dx:number;dz:number;road:number;arm:number;avenue:boolean
}
export interface Corner{
  key:number;x:number;z:number;u:number;v:number;first:Plate;second:Plate;signal:boolean
}

function location(r:number[],ref:number){
  const i=ref>0?6:r.length-2
  return [r[i]*.5,r[i+1]*.5]
}
function streetName(data:Atlas,i:number){
  const official=data.names[i]
  return (data.corners?.names[i]||title(official.replace(/\.(?=\p{L})/gu,'. '))).replace(/\s+/g,' ')
}

function register(data:Atlas){
  const cells=new Map<string,Corner[]>(),nodes=new Map<string,Corner>(),all:Corner[]=[]
  const ped=new Set(data.corners?.ped)
  const lights=new Set((data.signals||[]).map(([x,z])=>x+'/'+z))
  function arm(ref:number,comuna:number):Plate{
    const index=Math.abs(ref)-1,r=data.roads[index]
    const dir=Math.sign(ref)
    const [x,z]=location(r,ref)
    let dx=0,dz=0,length=0
    for(let i=ref>0?8:r.length-4;i>=6&&i<r.length;i+=2*dir){
      dx=r[i]*.5-x;dz=r[i+1]*.5-z;length=Math.hypot(dx,dz)
      if(length>=8.5)break
    }
    const name=streetName(data,r[0])
    // CABA blocks begin at the even boundary, just before the first
    // numbered door. Where just one side is present restore its missing end.
    const low=r[2]-1-(r[2]%2===0?1:0),high=r[3]+(r[3]%2)
    const direction=ped.has(index)?2:r[4]*dir
    return {name,road:r[0],arm:ref,dx:dx/length,dz:dz/length,low,high,direction,comuna,avenue:r[1]===2}
  }
  for(const [a,b,x,z,c,d] of data.corners?.rows||[]){
    const [u,v]=location(data.roads[Math.abs(a)-1],a)
    const key=all.length+1
    const p={key,x:x*.1,z:z*.1,u,v,first:arm(a,c),second:arm(b,d),signal:lights.has(2*u+'/'+2*v)}
    const id=sector(p.x,p.z)
    if(!cells.has(id))cells.set(id,[])
    cells.get(id)!.push(p)
    nodes.set(u+'/'+v,p)
    all.push(p)
  }
  // Small spatial buckets include the arm extents across sector boundaries.
  const posts=new Map<number,Corner[]>()
  for(const p of all){
    for(let u=Math.floor((p.x-6)/12);u<=Math.floor((p.x+6)/12);u++)
      for(let v=Math.floor((p.z-6)/12);v<=Math.floor((p.z+6)/12);v++){
        const key=u*4096+v
        if(!posts.has(key))posts.set(key,[])
        posts.get(key)!.push(p)
      }
  }
  function nearPost(x:number,z:number,margin:number,arms=margin<=2){
    const points=posts.get(Math.floor(x/12)*4096+Math.floor(z/12))
    if(!points)return false
    for(const p of points){
      const a=x-p.x,b=z-p.z
      if(a*a+b*b<margin**2)return true
      if(!arms)continue // parked vehicles fit below both arms
      for(const arm of [p.first,p.second]){
        const d=a*arm.dx+b*arm.dz
        if(d>0&&d<2.2+margin&&Math.abs(a*arm.dz-b*arm.dx)<margin)return true
      }
    }
    return false
  }
  const tour=Object.entries(route).flatMap(([barrio,[u,v]])=>{
    const p=nodes.get(u+'/'+v)
    return p?[{p,barrio}]:[]
  })
  return {cells,nodes,all,nearPost,tour}
}
const saved=new WeakMap<Atlas,ReturnType<typeof register>>()
export function streetCorners(data:Atlas){
  if(!saved.has(data))saved.set(data,register(data))
  return saved.get(data)!
}
export function plateText(p:Plate,face:number){
  const forward=p.arm*face>0
  return {start:forward?p.low:p.high,end:forward?p.high:p.low,arrow:p.direction===2?2:p.direction*face}
}
export function signCamera(p:Corner):NonNullable<Destination['view']>{
  // Keep the station stair and curved storefront together beside the
  // Obelisco. Step back from the low crown at Caseros and Salta.
  const [distance,side]=p.u===54.5&&p.v===-4.5?[5.15,1.55]:
    p.u===-251.5&&p.v===3092?[5.46,-.77]:[4.23,0]
  // Approach across the intersection on the outside bisector. Both panels
  // face the viewer at a similar angle, including at a diagonal crossing.
  const a=p.first.dx+p.second.dx,b=p.first.dz+p.second.dz
  const len=Math.hypot(a,b),dx=a/len,dz=b/len
  const x=p.x-dx*distance-dz*side,z=p.z-dz*distance+dx*side
  const heading=Math.atan2(p.x+dx*.51-x,z-p.z-dz*.51)
  return [x,z,heading,Math.atan2(.88,distance+.51)]
}
export const cornerId=(p:Corner)=>'E'+String(p.key).padStart(5,'0')
export function atCorner(p:Corner,barrio?:string):Destination{
  const view=signCamera(p),a=p.first,b=p.second
  return {x:p.x,z:p.z,label:a.name+' y '+b.name,
    note:cornerId(p)+' · '+(barrio?barrio+' · ':'')+a.low+'–'+a.high+' / '+b.low+'–'+b.high,road:a.road,lookout:cornerId(p),
    view,yaw:view[2],eye:1.75,entrance:6}
}
