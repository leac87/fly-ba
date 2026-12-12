import {approach,boostLimit,clamp,type State} from './flight.ts'

// Keep the plane in frame. Look a few degrees into the turn as the
// aircraft banks, then let the horizon settle as it rolls out.
export class FlightView {
  speed=0
  lead=0
  update(s:State,dt:number,snap:boolean,reduced:boolean){
    const t=reduced?0:clamp((s.speed-29)/(boostLimit-29),0,1)
    const speed=t*(2-t)
    this.speed=snap||reduced?speed:approach(this.speed,speed,5,dt)
    const angle=this.speed*s.bank*.072
    this.lead=snap||reduced?angle:approach(this.lead,angle,12,dt)
  }
  fov(portrait:boolean,mode:number,scout:boolean){
    const base=portrait?63:54
    if(scout||mode===1)return base
    return base+this.speed*(portrait?4:mode===0?8:5)
  }
}
