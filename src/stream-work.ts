import type {State} from './flight.ts'

// The offline scenery audits and a map jump need the finished model immediately.
// Flight consumes the exact same builders a few steps at a time.
export function complete<T>(work:Generator<unknown,T>){
  let step=work.next()
  while(!step.done)step=work.next()
  return step.value
}

// Sort by distance to the near future as well as the current position.
// A crosswind turn should not starve the sector directly under the player.
export function flightPriority(s:State,distance:(id:string,x:number,z:number)=>number){
  const ahead=Math.min(530,s.speed*3.2)*Math.cos(s.pitch)
  const x=s.x,z=s.z,dx=Math.sin(s.yaw)*ahead,dz=-Math.cos(s.yaw)*ahead
  return (id:string)=>Math.min(distance(id,x,z),distance(id,x+dx*.5,z+dz*.5)+54,distance(id,x+dx,z+dz)+145)
}

// Extra separation between entry and exit keeps a gentle climb, descent
// or throttle adjustment from repeatedly rebuilding the same blocks.
export function aerialView(s:State,active:boolean,mobile=false){
  // Above the lower roofs the screen can't resolve shop interiors. Keep
  // the same measured shells, collisions and rooftop equipment in flight.
  return mobile&&s.speed>=15&&s.y>(active?16:24)||
    s.speed>(active?64:74)||s.speed>(active?37:46)&&s.y>(active?27:35)||s.y>(active?104:122)
}

// Leave a rendering opportunity between slices, even when idle callbacks
// are unavailable. Timers keep the build moving in a background tab.
export async function assemble<T>(work:Generator<unknown,T>){
  let deadline=performance.now()+6
  for(;;){
    const step=work.next()
    if(step.done)return step.value
    if(performance.now()>=deadline){
      await new Promise<void>(done=>setTimeout(done,0))
      deadline=performance.now()+6
    }
  }
}
