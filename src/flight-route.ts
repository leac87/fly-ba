import type {Destination} from './atlas.ts'
import {angleDelta,clamp,HEIGHT_LIMIT,type State} from './flight.ts'

export type Point={x:number;z:number}
type Pose=Point & {yaw:number}
type Node=Point & {links:Link[]}
type Link={to:Node;yaw:number;length:number;id:number;narrow:boolean}
type Leg=Pose & {distance:number;narrow:boolean}
export const smooth=(t:number)=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const bearing=(a:Point,b:Point)=>Math.atan2(b.x-a.x,a.z-b.z)
const gap=(a:Point,b:Point)=>Math.hypot(b.x-a.x,b.z-a.z)
const move=(p:Point,yaw:number,d:number)=>({x:p.x+Math.sin(yaw)*d,z:p.z-Math.cos(yaw)*d})

// Follow connected centre lines backwards from a projection onto the street.
// A block can change name at a junction. Prefer the straight continuation,
// and leave the street for the airborne part before a sharp corner.
function trace(pin:Point,first:Link,limit:number){
  const legs:Leg[]=[]
  let link:Link|undefined=first,distance=0,point=pin
  const seen=new Set<Node>()
  while(link&&distance<limit&&!seen.has(link.to)){
    const {to,yaw,narrow,id}:Link=link
    seen.add(to)
    legs.push({x:point.x,z:point.z,yaw,distance,narrow})
    distance+=legs.length===1?gap(point,to):link.length
    point=to
    let best=.58
    link=undefined
    for(const next of to.links){
      const score=Math.abs(angleDelta(yaw,next.yaw))+(next.id===id?0:.055)
      if(score<best){link=next;best=score}
    }
  }
  return {legs,distance:Math.min(distance,limit)}
}

function streetRun(roads:number[][],from:State,target:Destination,end:State,limit:number){
  const door=!!end.entrance
  const aim=door?move(end,end.yaw,-3):target
  const graph=new Map<string,Node>()
  const candidates:{pin:Point;back:Link;onward:Link}[]=[]
  function node(x:number,z:number){
    const key=x+'/'+z
    let n=graph.get(key)
    if(!n)graph.set(key,n={x,z,links:[]})
    return n
  }
  // Only build the small neighbourhood needed by this approach. The map
  // stores integer half-metres after the six address and traffic fields.
  for(const row of roads){
    const id=row[0],narrow=row[1]<2
    if(row[1]>2)continue
    for(let j=8;j<row.length;j+=2){
      const x=row[j-2]/2,z=row[j-1]/2,dx=row[j]/2-x,dz=row[j+1]/2-z
      const radius=limit+300
      if(Math.min(x,x+dx)>aim.x+radius||Math.max(x,x+dx)<aim.x-radius||
         Math.min(z,z+dz)>aim.z+radius||Math.max(z,z+dz)<aim.z-radius)continue
      const length=Math.hypot(dx,dz)
      if(length<.5)continue
      const a=node(x,z),b=node(x+dx,z+dz)
      const back={to:a,yaw:bearing(b,a),length,id,narrow},onward={to:b,yaw:bearing(a,b),length,id,narrow}
      a.links.push(onward);b.links.push(back)
      const t=clamp(((aim.x-x)*dx+(aim.z-z)*dz)/(length*length),0,1)
      const pin={x:x+t*dx,z:z+t*dz}
      if(gap(pin,aim)<(door?15:240))candidates.push({pin,back,onward},{pin,back:onward,onward:back})
    }
  }
  let best=Infinity,run:ReturnType<typeof trace>|undefined
  for(const {pin,back,onward} of candidates){
    const offset=gap(pin,aim)
    if(offset>best+15)continue
    const path=trace(pin,back,limit)
    const exit=trace(pin,onward,85)
    const alignment=Math.cos(back.yaw-bearing(pin,from))
    const score=offset+Math.max(0,1-path.distance/950)*86+(1-path.distance/limit)*10+(1-alignment)*12+
      (85-exit.distance)*.16+(target.road===back.id?-12:0)+
      (door?20*(1-Math.cos(end.yaw-onward.yaw)):0)
    if(score<best){best=score;run=path}
  }
  if(!run){
    const yaw=door?end.yaw+Math.PI:bearing(target,from)
    run={legs:[{...aim,yaw,distance:0,narrow:false}],distance:0}
  }
  const {legs,distance}=run
  const first=legs[0]
  // Continue on the tangent above the rooftops if the local street is short.
  function at(d:number){
    let i=legs.length-1
    while(i>0&&legs[i].distance>d)i--
    const p=legs[i]
    return {...move(p,p.yaw,d-p.distance),narrow:p.narrow&&d<distance}
  }
  const offset=gap(target,first)
  return (d:number)=>{
    // Round small kinks in the survey without cutting across a city block.
    const p=at(d),a=at(d-32),b=at(d+32)
    const x=(a.x+2*p.x+b.x)*.25,z=(a.z+2*p.z+b.z)*.25
    // A stadium, lake or arbitrary pin can sit well back from the road.
    // Turn in over the grounds. For a shop, stay outside on its street.
    const pull=door?1-smooth(d/15):offset>58?1-smooth(d/Math.max(270,offset*2)):0
    const goal=door?move(end,end.yaw,-Math.min(2.8,d)):{x:x+target.x-first.x,z:z+target.z-first.z}
    return {x:x+(goal.x-x)*pull,z:z+(goal.z-z)*pull,narrow:p.narrow}
  }
}

// Connect two directed poses by a common tangent to two turning circles.
// Considering both banks at each end also handles a destination behind the
// pilot, or so close that we need to circle out to line up with the street.
function join(from:Pose,to:Pose,r:number,minimum:number){
  const tau=2*Math.PI
  const arc=(a:number,b:number,side:number)=>((side*angleDelta(a,b)+tau)%tau)*r
  const centre=(p:Pose,side:number)=>move(p,p.yaw+Math.PI/2,side*r)
  const turn=(c:Point,yaw:number,side:number)=>move(c,yaw-Math.PI/2,side*r)
  let length=Infinity,at:(d:number)=>Point=()=>from
  for(const depart of [-1,1])for(const arrive of [-1,1]){
    const a=centre(from,depart),b=centre(to,arrive),span=gap(a,b),shift=(arrive-depart)*r
    if(span<Math.abs(shift)||span<.001)continue
    const yaw=bearing(a,b)-Math.asin(shift/span)
    const line=Math.sqrt(span*span-shift*shift),finish=arc(yaw,to.yaw,arrive)
    let begin=arc(from.yaw,yaw,depart)
    // An aligned departure can be too close to fit the climb and dive.
    // Gain the missing distance in the initial turn, above the departure.
    while(begin+line+finish<minimum)begin+=tau*r
    const total=begin+line+finish
    if(total>=length)continue
    length=total
    at=d=>d<begin?turn(a,from.yaw+depart*d/r,depart):
      d<begin+line?move(turn(a,yaw,depart),yaw,d-begin):turn(b,to.yaw+arrive*(d-total)/r,arrive)
  }
  return {at,length}
}

export function flightRoute(roads:number[][],start:State,target:Destination,end:State){
  const low=end.y<100
  const run=low?clamp(gap(start,target)*.42,1100,2300):520
  const street=low?streetRun(roads,start,target,end,run):null
  const final=(d:number)=>street?street(d):{...move(end,end.yaw,-d),narrow:false}
  const entry=final(run),yaw=bearing(entry,final(run-2))
  const minimum=Math.max(low?1660:1100,Math.abs(start.y-end.y)*.9+(low?1190:660))
  const link=join(start,{...entry,yaw},clamp(165+start.speed*.65,165,315),minimum-run)
  const length=link.length+run
  const peak=Math.min(HEIGHT_LIMIT,Math.max(start.y+185,end.y+180,clamp(length*.12,315,560)))
  const rise=Math.min(length-(low?1270:750),Math.max(320,(peak-start.y)*1.05))
  const dive=Math.min(length-rise-(low?775:270),Math.max(480,(peak-end.y)*1.38))
  const level=Math.min(run*.72,length-rise-70-dive)
  function at(d:number){
    const left=length-d
    const point=left<run?final(left):{...link.at(d),narrow:false}
    const approach=end.entrance?end.y+(21-end.y)*smooth((left-3)/75):end.y
    const y=start.y+(peak-start.y)*smooth(d/rise)-(peak-approach)*(1-smooth((left-level)/dive))
    return {...point,y}
  }
  return {at,length,rise,level,dive}
}
