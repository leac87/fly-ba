import {frontageStudies,blockStudies,rowStudies} from './barrio.ts'
import {villaDoors} from './devoto-paseos.ts'
import {localStops} from './shop-register.ts'
import {stages} from './carteleras.ts'
import {heritage} from './patrimonio.ts'
import {iceStops} from './heladerias.ts'
import {streetCorners,signCamera} from './corners.ts'
import {subteClearance} from './subte.ts'
import {atSite,listedSite,roofViews,type Atlas} from './atlas.ts'
import {streetView} from './navigation.ts'

type View={x:number;z:number;dx:number;dz:number;reach:number;corner?:boolean;house?:boolean}
type Occupied=(x:number,z:number,car:boolean)=>boolean
const caches=new WeakMap<Atlas,Occupied>()

// Protect only the first few metres in front of a pedestrian camera.
// Index by launch position, including street views from adjacent sectors.
// These are exclusions for generated parked cars and lamps, never traffic.
export function curbViews(data:Atlas):Occupied{
  const cached=caches.get(data)
  if(cached)return cached
  const grid=new Map<number,View[]>()
  const hash=(i:number,j:number)=>4096*i+j
  for(let id=0;id<data.places.length;id++){
    if(data.places[id].length<10||data.redirects?.[id]!==undefined)continue
    const door=listedSite(data,id)??atSite(data,id)
    const {x,z,yaw}=streetView(door,data)
    const key=hash(Math.floor(x/12),Math.floor(z/12))
    if(!grid.has(key))grid.set(key,[])
    grid.get(key)!.push({x,z,dx:Math.sin(yaw),dz:-Math.cos(yaw),reach:Math.min(8.5,Math.hypot(door.x-x,door.z-z))})
  }
  const {nearPost,all}=streetCorners(data)
  for(const p of villaDoors){
    const [x,z,yaw]=p.view!,key=hash(Math.floor(x/12),Math.floor(z/12))
    if(!grid.has(key))grid.set(key,[])
    grid.get(key)!.push({x,z,dx:Math.sin(yaw),dz:-Math.cos(yaw),reach:Math.hypot(x-p.x,z-p.z),house:true})
  }
  for(const p of [...frontageStudies,...blockStudies,...rowStudies,...localStops,...stages,...heritage,...iceStops]){
    const [x,z,yaw]=p.view,key=hash(Math.floor(x/12),Math.floor(z/12))
    if(!grid.has(key))grid.set(key,[])
    grid.get(key)!.push({x,z,dx:Math.sin(yaw),dz:-Math.cos(yaw),reach:Math.hypot(x-p.x,z-p.z),house:true})
  }
  for(const view of roofViews){
    if(!view.street)continue
    const [x,z,yaw]=view.item.view!
    const key=hash(Math.floor(x/12),Math.floor(z/12))
    if(!grid.has(key))grid.set(key,[])
    grid.get(key)!.push({x,z,dx:Math.sin(yaw),dz:-Math.cos(yaw),reach:11.5,house:true})
  }
  for(const p of all){
    const [x,z,yaw]=signCamera(p)
    const key=hash(Math.floor(x/12),Math.floor(z/12))
    if(!grid.has(key))grid.set(key,[])
    grid.get(key)!.push({x,z,dx:Math.sin(yaw),dz:-Math.cos(yaw),reach:Math.hypot(x-p.x,z-p.z)+2.19,corner:true})
  }
  const transit=subteClearance(data)
  const check:Occupied=(x,z,car)=>{
    if(nearPost(x,z,car?2.74:.34)||transit(x,z,car?2.45:.18))return true
    const u=Math.floor(x/12),v=Math.floor(z/12)
    for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++){
      const cell=grid.get(hash(i,j))
      if(!cell)continue
      for(const view of cell){
        const a=x-view.x,b=z-view.z
        if(a*a+b*b<(car?3.37:view.corner?1.34:.76)**2)return true
        const along=a*view.dx+b*view.dz
        if(along<=0||along>(view.house?view.reach:Math.min(view.reach,car?4.6:8.5)))continue
        if(Math.abs(a*view.dz-b*view.dx)<(view.house?(car?3.45:.29)+along*.361:car?2.56:view.corner?.48+along*.286:.235+along*.034))return true
      }
    }
    return false
  }
  caches.set(data,check)
  return check
}
