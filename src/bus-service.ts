import {alignJulio} from './nueve.ts'
// Directed street-level runs. The coordinates and stop distances are in dm.
// The timetable is illustrative, with a finite acceleration ramp at each stop.
export type Service=[relation:number,line:number,to:string,colour:string,local:number,paths:[number[],number[]][]]
type Call={d:number,t:number,ramp:number,leave:number}
type Bus={delay:number;waiting:boolean}
export type Trip={
  route:Service,part:number,points:number[],along:number[],times:Call[],duration:number,
  buses:Bus[]
  minX:number,minZ:number,maxX:number,maxZ:number,spacing:number,offset:number
}
export type BusView=[relation:number,part:number,stop:number]
export const dwell=6.5
const speed=10,accel=1.56
const mod=(x:number,t:number)=>((x%t)+t)%t
export function network(routes:Service[]){
  const trips:Trip[]=[]
  for(const route of routes)for(const [part,[points,distances]] of route[5].entries()){
    const along=[0]
    let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity
    for(let j=0;j<points.length;j+=2){
      const x=points[j]*.1,z=points[j+1]*.1
      minX=Math.min(x,minX);minZ=Math.min(z,minZ);maxX=Math.max(x,maxX);maxZ=Math.max(z,maxZ)
      if(j)along.push(along[along.length-1]+.1*Math.hypot(points[j-2]-points[j],points[j-1]-points[j+1]))
    }
    const times:Call[]=[{d:0,t:0,ramp:0,leave:0}]
    const length=along[along.length-1]
    let duration=0
    for(const d of [...distances.map(d=>d*.1),length]){
      const distance=d-times[times.length-1].d
      const ramp=Math.min(speed/accel,Math.sqrt(distance/accel))
      const t=duration+distance/(accel*ramp)+ramp
      duration=t+(d===length?0:dwell)
      times.push({d,t,ramp,leave:duration})
    }
    // Stagger vehicles, including the two directions of a line. A few
    // services share the same avenue, particularly in the Microcentro.
    const buses=Array.from({length:Math.max(1,Math.round(duration/236))},()=>({delay:0,waiting:false}))
    const spacing=duration/buses.length
    const offset=mod(route[0]*.61803399+part*.739,1)*spacing
    trips.push({route,part,along,points,times,duration,minX,minZ,maxX,maxZ,spacing,offset,buses})
  }
  return trips
}

function interval(n:number,value:number,get:(i:number)=>number){
  let lo=0,hi=n-1
  while(lo+1<hi){
    const m=(lo+hi)>>1
    if(get(m)<=value)lo=m
    else hi=m
  }
  return lo
}
export function location(trip:Trip,d:number){
  const {points:p,along}=trip
  const i=interval(along.length,d,j=>along[j])
  const t=Math.max(0,Math.min(1,(d-along[i])/(along[i+1]-along[i]||1)))
  const k=i*2
  return {x:((1-t)*p[k]+t*p[k+2])*.1,z:((1-t)*p[k+1]+t*p[k+3])*.1}
}

export function callAt(trip:Trip,t:number){
  const calls=trip.times
  const i=interval(calls.length,t,j=>calls[j].t)
  const a=calls[i],b=calls[i+1]
  if(t<a.leave)return {d:a.d,open:Math.min(1,(t-a.t)*1.65,(a.leave-t)*1.65)}
  const start=t-a.leave,end=b.t-t
  const d=start<b.ramp?a.d+.5*accel*start*start:
    end<b.ramp?b.d-.5*accel*end*end:a.d+accel*b.ramp*(start-b.ramp*.5)
  return {d,open:0}
}
export function poseAt(trip:Trip,d:number){
  const {x,z}=location(trip,d)
  const a=location(trip,d-3.95),b=location(trip,d+3.95)
  const angle=Math.atan2(b.x-a.x,b.z-a.z)
  return alignJulio(x,z,angle)
}
export type Coach=ReturnType<typeof poseAt>&{open:number,trip:Trip,priority:number,bus:Bus}
export function positions(trips:Trip[],time:number,x:number,z:number,range:number,visit?:BusView,since=0,dt=0){
  const candidates:Coach[]=[]
  for(const trip of trips){
    if(x<trip.minX-range||x>trip.maxX+range||z<trip.minZ-range||z>trip.maxZ+range)continue
    const {spacing,duration}=trip
    const selected=visit&&visit[0]===trip.route[0]&&visit[1]===trip.part
    const target=selected?trip.times[visit[2]+1]:null
    const phase=target?since+target.t+1:time+trip.offset
    // Each bus has its own clock. A stopped bus picks up at its last
    // position when a landing clears, even across a timetable wrap.
    for(let i=0;i<trip.buses.length;i++){
      const bus=trip.buses[i]
      if(bus.waiting)bus.delay+=dt
      bus.waiting=false
      const t=mod(phase+i*spacing-(target?0:bus.delay),duration)
      const {d,open}=callAt(trip,t)
      if(d<6.2||d>trip.times[trip.times.length-1].d-6.2)continue
      const center=location(trip,d)
      const dist=(x-center.x)**2+(z-center.z)**2
      if(dist>range*range)continue
      const priority=target&&Math.abs(t-mod(phase,duration))<.01? -1:dist
      candidates.push({...poseAt(trip,d),open,trip,priority,bus})
    }
  }
  candidates.sort((a,b)=>a.priority-b.priority)
  // Several services can call at the same bay. Draw a single vehicle
  // when the independent schedules would overlap at a stop or a junction.
  const placed:Coach[]=[]
  for(const p of candidates){
    if(placed.length>=100)break
    // Leave a clear sightline to the selected bay during the first call.
    if(placed[0]?.priority===-1&&since<dwell+1&&Math.hypot(p.x-x,p.z-z)<12)continue
    if(!placed.some(q=>overlaps(p,q)))placed.push(p)
  }
  return placed
}
// Index the routes once. Avoid spawning parked cars in a bus lane.
const caches=new WeakMap<Service[],(x:number,z:number,dx:number,dz:number)=>boolean>()
export function trafficLane(routes:Service[]){
  if(caches.has(routes))return caches.get(routes)!
  const cells=new Map<number,number[]>()
  const stops=new Map<number,number[]>()
  for(const tr of network(routes))for(const {d} of tr.times.slice(1,-1)){
    const {x,z,angle}=poseAt(tr,d)
    for(let i=Math.floor((x-17)/56);i<=Math.floor((x+17)/56);i++)
      for(let k=Math.floor((z-17)/56);k<=Math.floor((z+17)/56);k++){
        const cell=i*2048+k
        if(!stops.has(cell))stops.set(cell,[])
        stops.get(cell)!.push(x,z,Math.sin(angle),Math.cos(angle))
      }
  }
  for(const route of routes)for(const [p] of route[5]){
    for(let j=2;j<p.length;j+=2){
      const x=p[j-2]/10,z=p[j-1]/10,u=p[j]/10,v=p[j+1]/10
      for(let i=Math.floor((Math.min(x,u)-6)/56);i<=Math.floor((Math.max(x,u)+6)/56);i++){
        for(let k=Math.floor((Math.min(z,v)-6)/56);k<=Math.floor((Math.max(z,v)+6)/56);k++){
          const cell=i*2048+k
          if(!cells.has(cell))cells.set(cell,[])
          cells.get(cell)!.push(x,z,u-x,v-z)
        }
      }
    }
  }
  const occupied=(x:number,z:number,dx:number,dz:number)=>{
    const cell=Math.floor(x/56)*2048+Math.floor(z/56)
    const bays=stops.get(cell)
    if(bays)for(let j=0;j<bays.length;j+=4){
      const a=x-bays[j],b=z-bays[j+1],s=bays[j+2],c=bays[j+3]
      if(Math.abs(a*s+b*c)<14.9&&Math.abs(a*c-b*s)<6.97)return true
    }
    const segments=cells.get(cell)
    if(!segments)return false
    for(let j=0;j<segments.length;j+=4){
      const u=segments[j+2],v=segments[j+3],length=u*u+v*v||1
      for(const d of [0,-1.8,1.8]){
        const a=x+dx*d-segments[j],b=z+dz*d-segments[j+1]
        const t=Math.min(1,Math.max(0,(a*u+b*v)/length))
        if((a-u*t)**2+(b-v*t)**2<2.58**2)return true
      }
    }
    return false
  }
  caches.set(routes,occupied)
  return occupied
}
type Position={x:number,z:number,angle:number}
function overlaps(a:Position,b:Position){
  const x=a.x-b.x,z=a.z-b.z
  if(x*x+z*z>176)return false
  const cos=Math.abs(Math.cos(a.angle-b.angle)),sin=Math.abs(Math.sin(a.angle-b.angle))
  const ahead=6.21*(1+cos)+1.37*sin,side=1.37*(1+cos)+6.21*sin
  for(const r of [a.angle,b.angle]){
    if(Math.abs(x*Math.sin(r)+z*Math.cos(r))>ahead||Math.abs(x*Math.cos(r)-z*Math.sin(r))>side)return false
  }
  return true
}

