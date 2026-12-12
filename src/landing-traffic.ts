import {approach,clamp,type State} from './flight.ts'

export type Horn={distance:number;pan:number;truck:boolean}
type Driver={x:number;z:number;time:number;side:number;dx:number;dz:number;warned:boolean}

// Keep each detour separate from the lane pose so drivers can merge
// back onto their routes once the wings and tail have passed.
export class LandingTraffic {
  private drivers=new WeakMap<object,Driver>()
  private plane!:State
  private time=0
  private sin=0
  private cos=0
  private ceiling=0
  private nextHorn=0
  private nearest?:Horn & {driver:Driver}

  begin(s:State,time:number,scout:boolean){
    this.nearest=undefined
    if(scout||s.y>40)return
    this.plane=s
    this.time=time
    this.sin=Math.sin(s.yaw)
    this.cos=Math.cos(s.yaw)
    this.ceiling=7+clamp(-Math.sin(s.pitch)*s.speed*1.2,0,13)
    return this
  }

  avoid(car:object,x:number,y:number,z:number,angle:number,speed:number,truck=false){
    const s=this.plane,u=x-s.x,v=z-s.z
    if(Math.abs(u)>165||Math.abs(v)>165)return
    let d=this.drivers.get(car)
    // A loop wrapped or a pooled car was assigned to a different road.
    if(d&&(this.time-d.time>.25||Math.abs(x-d.x)+Math.abs(z-d.z)>8))d=undefined
    const ahead=u*this.sin-v*this.cos,across=u*this.cos+v*this.sin
    const gap=s.y-y
    const closing=s.speed+speed*Math.cos(angle+s.yaw)
    const reach=clamp(Math.abs(closing)*1.9,22,115)
    const along=closing<0?-ahead:ahead
    const danger=gap>=-1&&gap<this.ceiling&&along>=-10&&along<reach&&Math.abs(across)<18
    if(!d&&!danger)return
    const crossing=Math.sin(angle+s.yaw)
    if(!d){
      // Crossing drivers already moving through the path hurry across.
      // Those still approaching it hold back on their own side.
      const side=Math.sign(Math.abs(across)<4&&Math.abs(crossing)>.55?crossing:across)||1
      d={x,z,time:this.time,side,dx:0,dz:0,warned:false}
      this.drivers.set(car,d)
    }
    const dt=this.time-d.time
    let target=0,hold=false
    const width=(truck?8.5:7.7)+Math.abs(crossing)*(truck?5:1.35)
    if(danger){
      const low=clamp((this.ceiling-gap)/(this.ceiling-3),0,1)
      const near=clamp((reach-along)/(reach-10),0,1)
      if(d.side*across< -5)d.side=-d.side
      const offset=d.side*across
      const incoming=crossing*d.side<-.55
      hold=incoming&&offset<width+1.6
      // Make room for both six-metre wings and spread adjacent lanes
      // progressively less, so neighbouring cars don't all aim at one point.
      const shift=incoming?Math.max(0,width-offset):(width+.35)*(1-offset/18)
      target=d.side*low*near*shift
      const distance=Math.hypot(u,v)
      if(!d.warned&&this.time>=this.nextHorn&&(hold||Math.abs(across)<9)&&distance<52&&
          distance<(this.nearest?.distance??Infinity)){
        this.nearest={driver:d,distance,pan:clamp(across/12,-1,1),truck}
      }
    }
    const rate=target?6:1.9
    let dx=approach(d.dx,target*this.cos,rate,dt)
    let dz=approach(d.dz,target*this.sin,rate,dt)
    // A sharp turn or fast descent can put a car directly under the nose.
    if(danger&&Math.abs(ahead)<10&&gap<3){
      const missing=Math.max(0,width-d.side*(across+dx*this.cos+dz*this.sin))
      dx+=d.side*missing*this.cos
      dz+=d.side*missing*this.sin
    }
    if(!danger&&Math.abs(dx)+Math.abs(dz)<.02){
      this.drivers.delete(car)
      return
    }
    const drift=(dx-d.dx)*Math.cos(angle)-(dz-d.dz)*Math.sin(angle)
    const turn=dt?clamp(Math.atan2(drift,speed*dt),-.39,.39):0
    d.dx=dx;d.dz=dz;d.time=this.time;d.x=x;d.z=z
    return {x:x+dx,z:z+dz,angle:angle+turn,hold}
  }

  horn():Horn|undefined{
    if(!this.nearest)return
    const {driver,...horn}=this.nearest
    driver.warned=true
    this.nearest=undefined
    // Let the initial burst settle down while the plane is parked.
    this.nextHorn=this.time+.38+horn.distance*.007+(this.plane.speed<2?.8:0)
    return horn
  }
}
