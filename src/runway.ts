import {angleDelta,clamp,fly,initial,type State,type Controls} from './flight.ts'
import {airportX,airportZ,airportYaw,onRunway} from './aep-frame.ts'
import type {Destination} from './atlas.ts'
import type {Launch} from './navigation.ts'

const streetTakeoffSpeed=15

export function takeoffPoint(destination:Destination):Launch{
  const state:State={...initial(),x:airportX(383,0),z:airportZ(383,0),y:0,
    yaw:airportYaw,pitch:0,bank:0,speed:0,time:0,runway:'roll'}
  return {destination,scout:false,state}
}

export function pilot(s:State,input:Controls,dt:number,returning:boolean,ground?:import('./terrain.ts').GroundLevel){
  if(s.y===0&&s.runway!=='climb'){
    // On the street the pilot steers freely. Only Aeroparque holds a
    // centreline and keeps accelerating after the throttle is released.
    const strip=!!s.runway
    const gas=returning?1:input.gas
    if(strip&&gas)s.runway=gas<0?'taxi':'roll'
    const liftOff=input.lift>0&&gas>=0||gas>0&&input.lift===0&&s.speed>=25
    if(!strip&&s.speed>=streetTakeoffSpeed&&(returning||liftOff)){
      s.pitch=.22
      fly(s,input,dt,returning,ground)
      return 'takeoff'
    }
    const power=s.runway==='roll'||gas>0&&s.speed<25
    const drag=(gas<0?8.7:2.94)+Math.max(0,s.speed-42)*.7
    s.speed=Math.max(0,s.speed+(power?(gas>0?5.9:4.65):-drag)*dt)
    let steer=input.turn*Math.min(1.25,13/Math.max(1,s.speed))
    if(strip){
      const desired=airportYaw+(Math.cos(s.yaw-airportYaw)<0?Math.PI:0)
      steer=clamp(angleDelta(s.yaw,desired),-.185,.185)*2.44+input.turn*.087
    }
    s.yaw+=steer*dt*Math.min(1,s.speed/3)
    s.pitch=s.bank=0
    s.x+=Math.sin(s.yaw)*dt*s.speed
    s.z-=Math.cos(s.yaw)*dt*s.speed
    s.time+=dt
    if(!strip)return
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
  fly(s,input,dt,returning,ground)
  if(s.y>0)return
  if(onRunway(s.x,s.z)){
    const aligned=Math.abs(Math.sin(s.yaw-airportYaw))<.217
    if(!aligned||Math.abs(s.bank)>.21||s.pitch<-.189||s.speed>42)return 'hard'
    s.runway='taxi'
  }
  s.pitch=s.bank=0
  s.steeringBank=undefined
  return 'landing'
}
