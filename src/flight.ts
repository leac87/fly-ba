// Metres, seconds and radians. North is -Z. Yaw increases clockwise.
export const DEG = Math.PI / 180
export const BLOCK = 124
export const AVENUE = 78
export const LIMIT = BLOCK * 8
export const HEIGHT_LIMIT = 265
export const OBELISK = 67.5
export const clamp = (v:number, min:number, max:number) => Math.max(min, Math.min(v, max))
export const approach = (a:number, b:number, rate:number, dt:number) => a + (b-a)*(1-Math.exp(-rate*dt))
export const angleDelta = (a:number, b:number) => Math.atan2(Math.sin(b-a), Math.cos(b-a))

export interface State {
  x:number; y:number; z:number; yaw:number; pitch:number; bank:number; speed:number; time:number
}

export function initial():State {
  return {x:19, y:42, z:159, yaw:-3*DEG, pitch:0, bank:7*DEG, speed:28, time:0}
}

export interface Controls { turn:number; lift:number; gas:number }
export interface Solid { x:number; z:number; w:number; d:number; h:number; rotation:number }
export type Crash = 'Street' | 'Building' | 'Obelisco'

export function hit(s:State, solids:Solid[]):Crash | null {
  if (s.y < 1.5) return 'Street'
  const radius = 3.6 - 1.85 * (s.y / OBELISK)
  if (s.y < OBELISK+0.9 && Math.max(Math.abs(s.x), Math.abs(s.z)) < radius + 1.6) return 'Obelisco'
  for (const b of solids) {
    if (s.y > b.h+0.9) continue
    const dx=s.x-b.x, dz=s.z-b.z
    if (Math.abs(dx)+Math.abs(dz) > b.w+b.d+4) continue
    const c = Math.cos(b.rotation), a = Math.sin(b.rotation)
    if (Math.abs(dx*c-dz*a)<b.w/2+1.7 && Math.abs(dx*a+dz*c)<b.d/2+1.7) return 'Building'
  }
  return null
}

export function fly(s:State, input:Controls, dt:number, returning:boolean) {
  // Coordinated turns with a little rudder assist, especially at low speed.
  const home = Math.atan2(-s.x, s.z)
  const turn = returning ? clamp(angleDelta(s.yaw,home)*2,-1,1) : input.turn
  const lift = returning ? clamp((96-s.y)/15, -0.5, 1) : input.lift
  const targetPitch = lift * (lift>0 ? 0.62 : 0.52)
  s.bank = approach(s.bank, turn * 0.84, 4.4,dt)
  s.pitch = approach(s.pitch, targetPitch, 3.2,dt)
  s.speed = clamp(s.speed + input.gas*dt*11 - Math.sin(s.pitch)*dt*2.6, 15, 55)
  s.yaw += (9.81*Math.tan(s.bank)/s.speed + s.bank*0.36) * dt
  const dist = dt*s.speed
  s.x += Math.sin(s.yaw)*Math.cos(s.pitch)*dist
  s.z -= Math.cos(s.yaw)*Math.cos(s.pitch)*dist
  s.y += Math.sin(s.pitch)*dist
  if (s.y > HEIGHT_LIMIT) {
    s.y = HEIGHT_LIMIT
    s.pitch = Math.min(s.pitch,0)
  }
  s.time += dt
}

