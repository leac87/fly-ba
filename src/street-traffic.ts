import type {Segment} from './ground'
import {SIZE,key,sector} from './atlas'
import {travelOffset} from './roadProfile'
import {cabildoCrossing} from './belgrano'
import {angleDelta} from './flight'
import type {Coach} from './bus-service'

type Roads=Map<string,Segment[]>
type Leg={road:Segment;side:number;x:number;z:number;dx:number;dz:number;y:number;angle:number}

function leg(road:Segment,side:number,track:number):Leg{
  const {x,z,dx,dz,length,type}=road
  const metro=cabildoCrossing(x+dx*length*.5,z+dz*length*.5)
  const offset=travelOffset(road,road.dir,side,false,metro,track)
  const from=side<0?length:0
  return {road,side,x:x+dx*from-dz*offset,z:z+dz*from+dx*offset,dx:dx*side,dz:dz*side,
    y:metro?.29:type>=3?.74:.153,angle:Math.atan2(dx*side,dz*side)}
}

// The terrain index includes both ends of each segment, in half-metre
// survey coordinates. Follow the same street through a junction if possible.
function continuation(streets:Roads,current:Leg,track:number){
  const {road,side,dx,dz}=current
  const x=Math.round(2*(road.x+(side>0?dx*road.length:0)))*.5
  const z=Math.round(2*(road.z+(side>0?dz*road.length:0)))*.5
  let best:Segment|undefined,dir=0,score=-Infinity
  for(const r of streets.get(sector(x,z))??[]){
    if(!r.type||r===road||(r.type>=3)!==(road.type>=3))continue
    const sign=r.x===x&&r.z===z?1:-1
    if(r.dir&&r.dir!==sign)continue
    if(sign<0&&(Math.abs(r.x+r.dx*r.length-x)>.01||Math.abs(r.z+r.dz*r.length-z)>.01))continue
    const dot=(dx*r.dx+dz*r.dz)*sign
    if(dot<-.25)continue
    const rank=dot+(r.id===road.id?.75:0)
    if(rank>score){best=r;dir=sign;score=rank}
  }
  return best&&leg(best,dir,track)
}

export class StreetCar {
  current?:Leg
  next?:Leg
  track=0
  along=0
  speed=0
  x=0
  z=0
  y=0
  angle=0
  waiting=false
  private startX=0
  private startZ=0
  private startAngle=0

  enter(streets:Roads,r:Segment,side:number,track:number,along:number){
    const first=this.current=leg(r,side,track)
    this.next=continuation(streets,first,track)
    this.startX=first.x
    this.startZ=first.z
    this.startAngle=first.angle
    this.track=track
    this.along=along
    this.speed=(r.type>=3?16:r.type===2?10:7)+(r.id%5)*.57
    this.waiting=false
    this.advance(streets,0)
  }

  advance(streets:Roads,dt:number){
    let p=this.current!
    if(!this.waiting)this.along+=dt*this.speed
    // Retain the lane, paint and excess travel, even on tiny connector links.
    while(this.next&&this.along>=p.road.length){
      const q=this.next
      this.along-=p.road.length
      this.startX=(p.x+p.dx*p.road.length+q.x)*.5
      this.startZ=(p.z+p.dz*p.road.length+q.z)*.5
      this.startAngle=p.angle+angleDelta(q.angle,p.angle)*.5
      this.current=p=q
      this.next=continuation(streets,p,this.track)
    }
    const n=this.next,length=p.road.length
    if(!n)this.along=Math.min(this.along,Math.max(0,length-4))
    const d=this.along,blend=Math.min(10,length*.5)
    this.x=p.x+d*p.dx
    this.z=p.z+d*p.dz
    this.y=p.y
    this.angle=p.angle
    // Meet at one shared pose when the surveyed width or heading changes.
    if(d<blend){
      const k=1-d/blend
      this.x+=(this.startX-p.x)*k
      this.z+=(this.startZ-p.z)*k
      this.angle+=angleDelta(this.startAngle,p.angle)*k
    }else if(n&&length-d<blend){
      const k=(1-(length-d)/blend)*.5
      this.x+=(n.x-p.x-length*p.dx)*k
      this.z+=(n.z-p.z-length*p.dz)*k
      this.angle+=angleDelta(n.angle,p.angle)*k
    }
  }
}

// A bus crossing the lane can hold up a car. Never remove its instance
// for the duration of the crossing.
export function giveWay(x:number,z:number,angle:number,buses:Coach[]){
  for(const bus of buses){
    const u=bus.x-x,w=bus.z-z
    if(u*u+w*w>14*14)continue
    const ahead=u*Math.sin(angle)+w*Math.cos(angle)
    if(ahead<=0)continue
    const a=u-3.5*Math.sin(angle),b=w-3.5*Math.cos(angle)
    const c=Math.cos(bus.angle),s=Math.sin(bus.angle)
    if(Math.abs(a*c-b*s)<2.4+1.21*Math.abs(Math.sin(angle-bus.angle))&&Math.abs(a*s+b*c)<8.4)return true
  }
  return false
}

// Only seed the incoming rim after launch. A sector crossing must never
// reshuffle live vehicles. The pool bounds both simulation and GPU work.
export function streetFlow(streets:Roads,pool:StreetCar[]){
  let lastX=Infinity,lastZ=Infinity,lastTime=-Infinity
  const free:StreetCar[]=[],seen=new Set<Segment>()
  return (time:number,x:number,z:number,dt:number)=>{
    const shift=(lastX-x)**2+(lastZ-z)**2
    const refresh=shift>64**2||time-lastTime>3
    if(refresh)free.length=0
    for(const car of pool){
      if(car.current){
        car.advance(streets,dt)
        if(!refresh)continue
        const dist=(car.x-x)**2+(car.z-z)**2
        if(dist>640**2||!car.next&&car.along>=car.current.road.length-4&&dist>340**2)car.current=undefined
      }
      if(refresh&&!car.current)free.push(car)
    }
    if(!refresh)return
    const initial=shift>700**2
    lastX=x;lastZ=z;lastTime=time
    if(!free.length)return
    seen.clear()
    const candidates:{r:Segment;side:number;track:number;d:number;dist:number}[]=[]
    for(let i=Math.floor((x-610)/SIZE);i<=Math.floor((x+610)/SIZE);i++)
      for(let j=Math.floor((z-610)/SIZE);j<=Math.floor((z+610)/SIZE);j++)
        for(const r of streets.get(key(i,j))??[]){
          if(!r.type||r.length<33||seen.has(r))continue
          seen.add(r)
          const count=Math.ceil(r.length/(r.type===1?92:42))
          for(let k=0;k<count;k++){
            const side=r.dir||((k+r.id)%2?-1:1)
            const d=(k+.15+(r.id%7)*.11)*r.length/count
            const u=r.x+r.dx*d,v=r.z+r.dz*d
            const dist=(x-u)**2+(z-v)**2
            if(dist>610**2)continue
            if(!initial){
              if(dist<480**2)continue
              // Replenish incoming lanes while hovering, without piling up
              // another car on top of a previous occupant of the same bay.
              if(pool.some(car=>car.current&&(car.x-u)**2+(car.z-v)**2<15**2))continue
            }
            candidates.push({r,side,track:k,d:side>0?d:r.length-d,dist})
          }
        }
    if(candidates.length>free.length)candidates.sort((a,b)=>a.dist-b.dist)
    for(const {r,side,track,d} of candidates){
      if(!free.length)break
      free.pop()!.enter(streets,r,side,track,d)
    }
  }
}
