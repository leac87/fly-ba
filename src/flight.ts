import {heightOnRoof,type RoofShape} from './roof-profile.ts'

// Metres, seconds and radians. -Z follows the avenue, 2.86° west of true north.
export const DEG = Math.PI / 180
export const BLOCK = 124
export const LIMIT = 790
export const OFFICE={x:1641,z:644}
export const PROVIDENCIA={x:-520.5,z:2228.25}
export const HEIGHT_LIMIT = 3500
export const OBELISK = 67.5
export const clamp = (v:number, min:number, max:number) => Math.max(min, Math.min(v, max))
export const approach = (a:number, b:number, rate:number, dt:number) => a + (b-a)*(1-Math.exp(-rate*dt))
export const angleDelta = (a:number, b:number) => Math.atan2(Math.sin(b-a), Math.cos(b-a))

export interface State {
  x:number; y:number; z:number; yaw:number; pitch:number; bank:number; speed:number; time:number
  runway?:'roll'|'taxi'|'climb'
  // During a roll and its recovery, steering is independent of wing attitude.
  steeringBank?:number
  // A short chase camera follows the plane until it clears the street.
  entrance?:{x:number;z:number;glide?:number}
}

export function initial():State {
  return {x:17, y:39, z:-176, yaw:Math.PI, pitch:0, bank:10*DEG, speed:27, time:0}
}

export interface Controls { turn:number; lift:number; gas:number; boost?:boolean; tightTurn?:boolean; maneuver?:'bank'|'roll' }
const knifeEdge=84*DEG // peak bank in the opening flight
const rollRate=Math.PI

function updateBank(s:State,target:number,rate:number,dt:number,turn:number,maneuver?:Controls['maneuver']){
  if(maneuver&&turn){
    s.steeringBank=0
    // The model folds bank toward level in the final six metres of landing.
    // Hold knife edge there so a wrapped roll cannot flip across the runway.
    const step=maneuver==='roll'&&s.y>=6?turn*rollRate*dt:
      clamp(angleDelta(s.bank,turn*knifeEdge),-rollRate*dt,rollRate*dt)
    s.bank=angleDelta(0,s.bank+step)
  }else if(s.steeringBank!==undefined){
    // Resume steering immediately while the wings take the shortest way back.
    s.steeringBank=approach(s.steeringBank,target,rate,dt)
    const delta=angleDelta(s.bank,s.steeringBank)
    if(Math.abs(delta)<=rollRate*dt){
      s.bank=s.steeringBank
      s.steeringBank=undefined
    }else s.bank=angleDelta(0,s.bank+Math.sign(delta)*rollRate*dt)
  }else s.bank=approach(s.bank,target,rate,dt)
  return s.steeringBank??s.bank
}
export const minSpeed=2/3.6,cruiseLimit=55,boostLimit=800/3.6
// Below 15 m/s, keep the same steering response so sightseeing turns stay controllable.
const minTurnSpeed=15

// W and touch + both reach full speed. Shift only shortens the acceleration
// time. Keep small throttle adjustments precise at sightseeing speeds.
export function airspeed(speed:number,gas:number,dt:number,boost=false,pitch=0){
  const power=boost||gas<0&&speed>cruiseLimit ? 38 : 11+19*clamp((speed-27)/(cruiseLimit-27),0,1)
  return clamp(speed+(gas*power-Math.sin(pitch)*2.6)*dt,minSpeed,boostLimit)
}
export interface Solid { x:number; z:number; w:number; d:number; h:number; rotation:number; outline?:number[]; courts?:number[][]; terrace?:boolean; azotea?:import('./azoteas.ts').Azotea; minY?:number; foundation?:number; elevation?:import('./elevations.ts').Elevation;roof?:RoofShape }
export type Crash = 'Building' | 'Obelisco'

// Footprint coordinates are packed in half-metres after the height and facade fields.
function inside(x:number,z:number,path:number[]) {
  let odd=false
  x*=2;z*=2
  for(let i=2,j=path.length-2;i<path.length;j=i,i+=2){
    const ax=path[i],az=path[i+1],bx=path[j],bz=path[j+1]
    if((az>z)!==(bz>z) && (x<ax+(bx-ax)*(z-az)/(bz-az)))odd=!odd
  }
  return odd
}
export function hit(s:State, solids:Solid[], ground?:import('./terrain.ts').GroundLevel,walking=false):Crash | null {
  const radius = 3.6 - 1.85 * (s.y / OBELISK)
  if (s.y < OBELISK+0.9 && Math.max(Math.abs(s.x), Math.abs(s.z)) < radius + 1.6) return 'Obelisco'
  const altitude=ground?s.y+ground.height(s.x,s.z):s.y
  for (const b of solids) {
    const y=ground&&b.foundation!==undefined?altitude-b.foundation:s.y
    // A pedestrian can pass under low awnings that would catch the plane.
    if (y > b.h+0.9+(b.roof?.rise??0) || b.minY!==undefined&&y<b.minY-(walking ? .19 : .9)) continue
    const dx=s.x-b.x, dz=s.z-b.z
    if (Math.abs(dx)+Math.abs(dz) > b.w+b.d+4) continue
    if(b.outline){
      if(Math.abs(dx)<=b.w/2+1 && Math.abs(dz)<=b.d/2+1 && inside(s.x,s.z,b.outline)){
        if(b.courts?.some(p=>inside(s.x,s.z,p)))continue
        if(b.roof&&y>b.h+.9+heightOnRoof(b.roof,s.x,s.z))continue
        return 'Building'
      }
      continue
    }
    const c = Math.cos(b.rotation), a = Math.sin(b.rotation)
    if (Math.abs(dx*c-dz*a)<b.w/2+1.7 && Math.abs(dx*a+dz*c)<b.d/2+1.7) return 'Building'
  }
  return null
}

// World obstacles are stationary. Cache the broad phase across the 90 Hz
// physics steps, including a margin for travel in any direction. Rebuild
// immediately if a newly detailed landmark adds a collision shape.
export function localHit(solids:Solid[],ground?:import('./terrain.ts').GroundLevel){
  const near:Solid[]=[]
  let x=Infinity,z=Infinity,count=-1
  return (s:State,walking=false)=>{
    if(count!==solids.length||Math.abs(s.x-x)+Math.abs(s.z-z)>40){
      x=s.x;z=s.z;count=solids.length
      near.length=0
      for(const b of solids){
        if(Math.abs(x-b.x)+Math.abs(z-b.z)<=b.w+b.d+4+40)near.push(b)
      }
    }
    return hit(s,near,ground,walking)
  }
}

// Hold a level approach, then brake uniformly for the last second.
// Position is measured back from the stop so it never drifts into the gate.
function approachEntrance(s:State,dt:number){
  const {x,z,glide}=s.entrance!
  s.time+=dt
  const left=Math.max(0,2.5-s.time)
  s.speed=glide!*Math.min(1,left)
  const distance=left>1?s.speed*(left-.5):s.speed*left*.5
  s.x=x-Math.sin(s.yaw)*distance
  s.z=z+Math.cos(s.yaw)*distance
}

export function startEntrance(s:State,x:number,z:number,yaw:number,kmh:number){
  Object.assign(s,{y:.65,yaw,pitch:0,bank:0,time:0,entrance:{x,z,glide:kmh/3.6}})
  approachEntrance(s,0)
}

export function fly(s:State, input:Controls, dt:number, returning:boolean, ground?:import('./terrain.ts').GroundLevel) {
  if(s.entrance){
    const entry=s.entrance
    if(entry.glide){
      if(!returning&&!input.turn&&!input.lift&&!input.gas&&!input.boost)return approachEntrance(s,dt)
      entry.glide=undefined
    }
    if(s.y>16||Math.hypot(s.x-entry.x,s.z-entry.z)>30)s.entrance=undefined
  }
  let {turn,lift}=input
  if(returning){
    const home=Math.atan2(OFFICE.x/2-s.x,s.z-OFFICE.z/2)
    turn=clamp(angleDelta(s.yaw,home)*2,-1,1)
    lift=clamp((200-s.y)/15,-.5,1)
  }
  // More authority and quicker reversals at low airspeed. Keep the runway
  // climb and the automatic turn home on their original response curves.
  let bankLimit=.84,pitchLimit=lift>0 ? .62 : .52,rudder=.36,response=0
  if(!returning&&s.runway!=='climb'){
    const agility=clamp((boostLimit-s.speed)/(boostLimit-minTurnSpeed),0,1)**2
    bankLimit=.80+.20*agility
    pitchLimit=lift>0 ? .28+.50*agility : .23+.42*agility
    // Give the last few metres more travel on the controls. Keep enough
    // downward authority to reach the surface even with a partial stick.
    if(lift<0)pitchLimit=Math.min(pitchLimit,(.075+.05*s.y)*Math.max(1,15/Math.max(s.speed,1)))
    rudder=.31+.45*agility
    response=6*agility
  }
  if(input.tightTurn&&turn&&!returning&&!s.runway&&!input.maneuver){
    bankLimit+=.16
    rudder*=1.3
  }
  const bank=updateBank(s,turn*bankLimit,4.4+response,dt,turn,
    returning||s.runway?undefined:input.maneuver)
  s.pitch = approach(s.pitch, lift*pitchLimit, 3.2+response,dt)
  const speed=airspeed(s.speed,input.gas,dt,input.boost&&!returning,s.pitch)
  // Keep enough speed to get back inside the map even when braking mid-climb.
  s.speed=returning ? clamp(speed,minTurnSpeed,Math.max(cruiseLimit,s.speed-32*dt)) : speed
  s.yaw += (9.81*Math.tan(bank)/Math.max(s.speed,minTurnSpeed) + bank*rudder) * dt
  const x=s.x,z=s.z
  const dist = dt*s.speed
  s.x += Math.sin(s.yaw)*Math.cos(s.pitch)*dist
  s.z -= Math.cos(s.yaw)*Math.cos(s.pitch)*dist
  s.y += Math.sin(s.pitch)*dist
  // Free flight holds a level path over rising and falling ground.
  // Instruments, obstacles and runway operations use local clearance.
  if(ground)s.y+=ground.height(x,z)-ground.height(s.x,s.z)
  s.y=Math.max(0,s.y)
  if (s.y > HEIGHT_LIMIT) {
    s.y = HEIGHT_LIMIT
    s.pitch = Math.min(s.pitch,0)
  }
  s.time += dt
}

