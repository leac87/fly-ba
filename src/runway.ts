import {angleDelta,approach,clamp,fly,initial,type State,type Controls} from './flight.ts'
import {airportX,airportZ,airportYaw,onRunway} from './aep-frame.ts'
import type {Destination} from './atlas.ts'
import type {Launch} from './navigation.ts'

// The yellow aeroplane's wheels reach 1.483 m below its origin. Seat them
// on the painted strip. These speeds and assists belong to the arcade game.
const wheels=1.483+.404
export function takeoffPoint(destination:Destination):Launch{
  const state:State={...initial(),x:airportX(383,0),z:airportZ(383,0),y:wheels,
    yaw:airportYaw,pitch:0,bank:0,speed:0,time:0,runway:'roll'}
  return {destination,scout:false,state}
}

export function pilot(s:State,input:Controls,dt:number,returning:boolean,ground?:import('./terrain.ts').GroundLevel){
  if(s.runway==='roll'||s.runway==='taxi'){
    if(input.gas<0)s.runway='taxi'
    if(input.gas>0)s.runway='roll'
    const power=s.runway==='roll'
    s.speed=clamp(s.speed+(power?(input.gas>0?5.9:4.65):input.gas<0?-8.7:-2.94)*dt,0,55)
    const reverse=Math.cos(s.yaw-airportYaw)<0
    const desired=airportYaw+(reverse?Math.PI:0)
    const steer=clamp(angleDelta(s.yaw,desired),-.185,.185)
    s.yaw+=(steer*2.44+input.turn*.087)*dt*Math.min(1,s.speed/3)
    s.pitch=approach(s.pitch,0,7,dt)
    s.bank=approach(s.bank,0,7,dt)
    s.x+=Math.sin(s.yaw)*dt*s.speed
    s.z-=Math.cos(s.yaw)*dt*s.speed
    s.y=wheels;s.time+=dt
    if(!onRunway(s.x,s.z))return 'overrun'
    if(power&&s.speed>=25){
      s.runway='climb'
      return 'takeoff'
    }
    return
  }
  if(s.runway==='climb'){
    // Clear the runway before releasing bank and pitch to free flight.
    fly(s,{gas:s.speed<31?.52:0,lift:.49,turn:0},dt,false,ground)
    if(s.y>16){
      s.runway=undefined
      return 'free'
    }
    return
  }
  const prev=s.y
  fly(s,input,dt,returning,ground)
  if(prev<wheels||s.y>wheels||!onRunway(s.x,s.z))return
  const aligned=Math.abs(Math.sin(s.yaw-airportYaw))<.217
  if(!aligned||Math.abs(s.bank)>.21||s.pitch<-.189||s.speed>42)return 'hard'
  s.y=wheels;s.pitch=0;s.bank=0;s.runway='taxi'
  return 'landing'
}
