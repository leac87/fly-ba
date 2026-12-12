import {approach,clamp,type State} from './flight.ts'

export type Horn={distance:number;pan:number;truck:boolean}
export type Impact={x:number;y:number;z:number;time:number;strength:number}
type Driver={
  // The unmodified lane coordinates and the actual pose are kept separately.
  laneX:number;laneZ:number;time:number;side:number;warned:boolean
  x:number;y:number;z:number;angle:number;hold:boolean;speed:number
  halfWidth:number;halfLength:number;truck:boolean;distance:number
  wreckUntil:number;twist:number;lastHit:number;behind?:Driver
}

// Minimum separating displacement for two oriented rectangles, including
// both ends of long vehicles at intersections and while turning.
function contact(a:Driver,b:Driver){
  const x=a.x-b.x,z=a.z-b.z
  const radius=a.halfLength+b.halfLength+1
  if(Math.abs(a.y-b.y)>2||x*x+z*z>radius*radius)return
  const c=Math.abs(Math.cos(a.angle-b.angle)),s=Math.abs(Math.sin(a.angle-b.angle))
  let depth=Infinity,nx=0,nz=0
  for(const p of [a,b]){
    const other=p===a?b:a,dx=Math.sin(p.angle),dz=Math.cos(p.angle)
    const side=x*dz-z*dx,along=x*dx+z*dz
    const w=p.halfWidth+other.halfWidth*c+other.halfLength*s-Math.abs(side)
    const h=p.halfLength+other.halfLength*c+other.halfWidth*s-Math.abs(along)
    if(w<=0||h<=0)return
    if(w<depth){depth=w;nx=side<0?-dz:dz;nz=side<0?dx:-dx}
    if(h<depth){depth=h;nx=along<0?-dx:dx;nz=along<0?-dz:dz}
  }
  return {nx,nz,depth}
}

export class LandingTraffic {
  private drivers=new WeakMap<object,Driver>()
  private plane!:State
  private time=0
  private sin=0
  private cos=0
  private ceiling=0
  private nextHorn=0
  private nearest?:Horn & {driver:Driver}
  private nearby:Driver[]=[]
  private settled=0
  readonly impacts:Impact[]=[]
  get vehicles(){return this.nearby}

  begin(s:State,time:number,scout:boolean){
    this.nearest=undefined
    this.settled=this.nearby.length=0
    this.time=time
    while(this.impacts.length&&time-this.impacts[0].time>.48)this.impacts.shift()
    if(scout||s.y>40){this.impacts.length=0;return}
    this.plane=s
    this.sin=Math.sin(s.yaw)
    this.cos=Math.cos(s.yaw)
    this.ceiling=9+clamp(-Math.sin(s.pitch)*s.speed*1.45,0,14)
    return this
  }

  // Check the final pose, not just the lane centre. Project all four
  // corners onto the aircraft's axes after any swerve or collision.
  private clearPlane(d:Driver){
    const s=this.plane,gap=s.y-d.y
    if(gap< -3||gap>(d.truck?6:4.5))return
    const u=d.x-s.x,v=d.z-s.z
    const ahead=u*this.sin-v*this.cos,across=u*this.cos+v*this.sin
    const c=Math.abs(Math.cos(s.yaw+d.angle)),k=Math.abs(Math.sin(s.yaw+d.angle))
    const length=5.6+c*d.halfLength+k*d.halfWidth
    const width=7.1+c*d.halfWidth+k*d.halfLength
    if(Math.abs(ahead)>=length||Math.abs(across)>=width)return
    // Keep a queue in front or behind the aircraft on its own side of
    // the stop line. Move anything caught alongside outward past the tip.
    if(d.hold&&Math.abs(ahead)>length-2&&s.speed<3){
      const shift=Math.sign(ahead)*length-ahead
      d.x+=shift*this.sin;d.z-=shift*this.cos
    }else{
      const shift=d.side*width-across
      d.x+=shift*this.cos;d.z+=shift*this.sin
    }
  }

  avoid(car:object,x:number,y:number,z:number,angle:number,speed:number,truck=false){
    const s=this.plane,u=x-s.x,v=z-s.z
    if(Math.abs(u)>175||Math.abs(v)>175)return
    let d=this.drivers.get(car)
    if(d&&(this.time-d.time>.25||Math.abs(x-d.laneX)+Math.abs(z-d.laneZ)>8))d=undefined
    const ahead=u*this.sin-v*this.cos,across=u*this.cos+v*this.sin
    const gap=s.y-y
    const forward=Math.cos(angle+s.yaw),crossing=Math.sin(angle+s.yaw)
    const closing=s.speed+speed*forward
    const along=closing<0?-ahead:ahead
    const reach=clamp(Math.abs(closing)*2.2+12,s.speed<4?72:29,130)
    const width=8.7+Math.abs(crossing)*(truck?5.4:1.65)+(truck?.55:0)
    // The long stopping distance is for queues along the aircraft's path.
    // Keep the next intersection and lanes beyond the wingtips flowing.
    const crosses=Math.abs(crossing)>.55
    const conflict=s.speed>=4||(crosses?Math.abs(ahead)<(truck?14:10)+s.speed*1.5:Math.abs(across)<width)
    const danger=conflict&&gap>=-3&&gap<this.ceiling&&along>=-16&&along<reach&&Math.abs(across)<19
    if(!d&&!danger)return
    if(!d){
      const side=Math.sign(Math.abs(across)<4&&Math.abs(crossing)>.55?crossing:across)||1
      d={laneX:x,laneZ:z,time:this.time,side,warned:false,x,y,z,angle,hold:false,speed,
        halfWidth:truck?1.39:1.06,halfLength:truck?6.35:2.3,truck,distance:0,
        wreckUntil:0,twist:0,lastHit:-Infinity}
      this.drivers.set(car,d)
    }
    const dt=this.time-d.time
    const dx=d.x-d.laneX,dz=d.z-d.laneZ
    d.distance=Math.hypot(u,v)
    const local=d.distance<74&&gap>=-3&&gap<this.ceiling
    const wreck=local&&this.time<d.wreckUntil
    const front=d.behind
    if(front&&(!local||!front.hold||this.time-front.time>.2||
      Math.hypot(front.x-d.x,front.z-d.z)>front.halfLength+d.halfLength+2))d.behind=undefined
    let target=0,hold=wreck||!!d.behind
    if(danger){
      // Choose the exit from the actual position. A lane can curve across
      // the centreline while the driver is still clearing the first wing.
      const sideNow=across+dx*this.cos+dz*this.sin
      if(d.side*sideNow< -4)d.side=-d.side
      const incoming=crossing*d.side<-.55
      const stop=9+d.halfLength+speed*.24
      const blocked=s.speed<4&&!crosses&&along>7+d.halfLength
      const near=clamp((reach-along)/(reach-15),0,1)
      const low=clamp((this.ceiling-gap)/(this.ceiling-4),0,1)
      if(blocked){
        // Traffic approaching a parked or taxiing plane stops before the
        // nose or tail, including vehicles overtaking from behind.
        hold=hold||along<=stop
      }else if(incoming){
        hold=hold||d.side*across<width+2
        target=d.side*Math.max(0,width-d.side*across)*low
      }else{
        target=d.side*low*near*Math.max(0,width-.42*d.side*across)
      }
      if(!d.warned&&this.time>=this.nextHorn&&(hold||Math.abs(across)<10)&&d.distance<55&&
          d.distance<(this.nearest?.distance??Infinity)){
        this.nearest={driver:d,distance:d.distance,pan:clamp(sideNow/12,-1,1),truck}
      }
    }
    if(!wreck&&!d.behind){
      const rate=target?6:2.6
      const ox=approach(dx,target*this.cos,rate,dt),oz=approach(dz,target*this.sin,rate,dt)
      const drift=(ox-dx)*Math.cos(angle)-(oz-dz)*Math.sin(angle)
      d.twist=approach(d.twist,0,4,dt)
      d.angle=angle+d.twist+(dt?clamp(Math.atan2(drift,speed*dt),-.39,.39):0)
      d.x=x+ox;d.z=z+oz
    }
    d.speed=dt>0?Math.min(speed,Math.hypot(x-d.laneX,z-d.laneZ)/dt):0
    d.hold=hold;d.y=y;d.laneX=x;d.laneZ=z;d.time=this.time
    this.clearPlane(d)
    if(!danger&&!wreck&&Math.abs(d.x-x)+Math.abs(d.z-z)<.02){
      this.drivers.delete(car)
      return
    }
    if(local)this.nearby.push(d)
    return d
  }

  // Resolve vehicles nearest the plane first. Each fleet adds to the same
  // set, so a car can hit a stopped bus and a truck can hit the car behind it.
  resolve(){
    const newDrivers=this.nearby.splice(this.settled)
    newDrivers.sort((a,b)=>a.distance-b.distance)
    for(const a of newDrivers){
      for(let pass=0;pass<5;pass++){
        let moved=false
        for(const b of this.nearby){
          const hit=contact(a,b)
          if(!hit)continue
          const {nx,nz,depth}=hit
          const closing=b.speed*(nx*Math.sin(b.angle)+nz*Math.cos(b.angle))-
            a.speed*(nx*Math.sin(a.angle)+nz*Math.cos(a.angle))
          if(this.time-a.lastHit>.45&&this.time-b.lastHit>.12&&
              (closing>2.8||Math.max(a.speed,b.speed)>5)){
            const strength=clamp((Math.max(closing,0)+Math.max(a.speed,b.speed)*.45)/15,.32,1)
            const twist=(nx*Math.cos(a.angle)-nz*Math.sin(a.angle)<0?-1:1)*strength*.46
            a.twist=twist;b.twist=-twist*.61
            a.angle+=a.twist;b.angle+=b.twist
            this.clearPlane(b)
            a.lastHit=b.lastHit=this.time
            a.wreckUntil=b.wreckUntil=this.time+2.4+strength*2
            b.hold=true
            this.impacts.push({x:(a.x+b.x)/2,y:a.y+.75,z:(a.z+b.z)/2,time:this.time,strength})
          }
          a.hold=true
          if(b.hold&&(b.x-a.x)*Math.sin(a.angle)+(b.z-a.z)*Math.cos(a.angle)>1)a.behind=b
          a.x+=nx*(depth+.04);a.z+=nz*(depth+.04)
          this.clearPlane(a)
          moved=true
        }
        if(!moved)break
      }
      this.nearby.push(a)
    }
    this.settled=this.nearby.length
  }

  horn():Horn|undefined{
    if(!this.nearest)return
    const {driver,...horn}=this.nearest
    driver.warned=true
    this.nearest=undefined
    this.nextHorn=this.time+.38+horn.distance*.007+(this.plane.speed<2?.8:0)
    return horn
  }
}
