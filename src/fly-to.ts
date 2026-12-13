import {SIZE,key,type Atlas,type Tile} from './atlas.ts'
import {angleDelta,boostLimit,clamp,DEG,OBELISK,type Solid,type State} from './flight.ts'
import {bearing,flightRoute,smooth,type Point} from './flight-route.ts'
import type {Launch} from './navigation.ts'

type Sample=Point & {y:number;narrow:boolean;floor:number;rollout:boolean}
type Survey=(id:string)=>Promise<Tile>
const mix=(a:number,b:number,t:number)=>a+(b-a)*t

// Distance to a packed footprint, in metres. The centre line alone can
// clear a building while the outer six metres of wing are inside it.
function clearance(p:Point,ring:number[],start:number,scale:number){
  let odd=false,best=Infinity
  for(let i=start,j=ring.length-2;i<ring.length;j=i,i+=2){
    const x=ring[j]*scale-p.x,z=ring[j+1]*scale-p.z
    const dx=ring[i]*scale-p.x-x,dz=ring[i+1]*scale-p.z-z
    if((z>0)!==(z+dz>0)&&x-z*dx/dz>0)odd=!odd
    const t=clamp(-(x*dx+z*dz)/(dx*dx+dz*dz||1),0,1)
    best=Math.min(best,(x+dx*t)**2+(z+dz*t)**2)
  }
  return odd?0:Math.sqrt(best)
}

// Read only the footprints near the low portions of this particular route.
// No meshes, route cache or permanent city-wide navigation graph are needed.
async function protect(points:Sample[],data:Atlas,solids:Solid[],survey:Survey){
  const cells=new Map<string,Sample[]>()
  const height=(p:Point)=>data.elevation?.height(p.x,p.z)??0
  function nearby(p:Point,r:number,visit:(id:string)=>void){
    for(let i=Math.floor((p.x-r)/SIZE);i<=Math.floor((p.x+r)/SIZE);i++)
      for(let j=Math.floor((p.z-r)/SIZE);j<=Math.floor((p.z+r)/SIZE);j++)visit(key(i,j))
  }
  for(const p of points){
    if(p.y>275)continue
    nearby(p,105,id=>{
      if(!cells.has(id))cells.set(id,[])
      cells.get(id)!.push(p)
    })
  }
  function avoid(p:Sample,gap:number,top:number){
    if(top+9<p.y||gap>8)return
    if(gap<3.6)p.floor=Math.max(p.floor,top+11)
    else if(p.rollout&&gap<6.6)p.floor=Math.max(p.floor,top+6)
    else p.narrow=true
  }
  for(const b of [...solids,{x:0,z:0,w:8,d:8,rotation:0,h:OBELISK} as Solid]){
    const r=Math.hypot(b.w,b.d)*.5+10
    const c=Math.cos(b.rotation),s=Math.sin(b.rotation)
    nearby(b,r,id=>{
      for(const p of cells.get(id)??[]){
        const x=p.x-b.x,z=p.z-b.z
        if(Math.abs(x)>r||Math.abs(z)>r)continue
        const gap=b.outline?clearance(p,b.outline,2,.5):
          Math.max(Math.abs(x*c-z*s)-b.w*.5,Math.abs(x*s+z*c)-b.d*.5)
        avoid(p,gap,b.h+(b.roof?.rise??0)+(b.foundation===undefined?0:b.foundation-height(p)))
      }
    })
  }
  const available=new Set(data.tiles.map(([i,j])=>key(i,j)))
  await Promise.all([...cells].map(async ([id,samples])=>{
    if(!available.has(id))return
    const [rings]=await survey(id)
    for(const [index,ring] of rings.entries()){
      let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
      for(let i=3;i<ring.length;i+=2){
        x0=Math.min(x0,ring[i]/4);x1=Math.max(x1,ring[i]/4)
        z0=Math.min(z0,ring[i+1]/4);z1=Math.max(z1,ring[i+1]/4)
      }
      const eave=ring[0]/4+height({x:(x0+x1)/2,z:(z0+z1)/2})
      let top=eave
      const ridge=data.rooftops?.[id]?.[1][index]?.[0]
      if(ridge)for(let j=2;j<ridge.length;j+=3)top=Math.max(top,eave+ridge[j]/1000)
      for(const p of samples){
        if(p.x<x0-8||p.x>x1+8||p.z<z0-8||p.z>z1+8||p.y>top+9)continue
        avoid(p,clearance(p,ring,3,.25),top-height(p))
      }
    }
  }))
}

// Keep a level shelf over each obstruction. Filter the extra lift, not
// the original dive, so the first and last metres still meet their marks.
function clearRoofs(points:Sample[],step:number,rise:number){
  const lift=points.map(()=>0)
  const radius=18
  for(let i=0;i<points.length;i++){
    const p=points[i]
    if(p.floor<=p.y)continue
    const span=Math.max(165,p.floor*1.65),reach=Math.ceil(span/step)+radius
    for(let j=Math.max(0,i-reach);j<=Math.min(points.length-1,i+reach);j++){
      const amount=1-smooth((Math.abs(i-j)-radius)*step/span)
      lift[j]=Math.max(lift[j],(p.floor-points[j].y)*amount)
    }
  }
  for(let i=0;i<points.length;i++){
    let sum=0
    for(let j=-radius;j<=radius;j++)sum+=lift[clamp(i+j,0,points.length-1)]
    points[i].y+=sum/(2*radius+1)
    if(i&&i*step<rise)points[i].y=Math.max(points[i].y,points[i-1].y)
  }
}

export async function planFlight(start:State,launch:Launch,data:Atlas,solids:Solid[],survey:Survey){
  const end=launch.state,route=flightRoute(data.roads,start,launch.destination,end)
  const {length,rise,level,dive}=route
  const n=Math.ceil(length/2.5),step=length/n
  // Inspect the first few seconds of manual flight as well as the handoff.
  const extra=end.entrance?0:Math.ceil(65/step)
  const points:Sample[]=Array.from({length:n+1},(_,i)=>({
    ...route.at(i*step),floor:0,rollout:!end.entrance&&(n-i)*step<44
  }))
  const last=points[n],heading=bearing(points[n-1],last)
  for(let i=1;i<=extra;i++)points.push({...last,x:last.x+i*step*Math.sin(heading),z:last.z-i*step*Math.cos(heading)})
  await protect(points,data,solids,survey)
  clearRoofs(points,step,rise)
  const side=angleDelta(start.yaw,bearing(start,launch.destination))<0?-1:1
  const frames:State[]=[]
  let distance=0,crest=0
  // Roll in ahead of a narrow block.
  for(let i=0;i<=n;i++){
    const p=points[i],d=i*step,left=length-d
    if(!i)p.y=start.y
    // The last metres of a surveyed entrance have their own short camera,
    // nose clearance and stopping point below the sign.
    if(end.entrance&&left<65)p.y=mix(end.y,p.y,smooth((left-3)/62))
    const before=points[Math.max(0,i-22)],after=points[Math.min(n,i+22)]
    const bend=angleDelta(bearing(before,p),bearing(p,after))
    const turn=clamp(bend*2.4,-1.18,1.18)
    let knife=0
    if(p.y<120){
      for(let j=Math.max(0,i-70);j<=Math.min(n,i+70);j++){
        if(points[j].narrow)knife=Math.max(knife,1-smooth((Math.abs(j-i)*step-35)/135))
      }
    }
    const levelOut=end.entrance?smooth((left-30)/110):smooth(left/58)
    const bank=mix(start.bank,mix(turn,side*81*DEG,knife*(1-smooth((p.y-32)/85)))*levelOut,smooth(d/115))
    const prev=frames[i-1]
    if(prev)distance+=Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z)
    if(d<=rise)crest=distance
    frames.push({x:p.x,y:p.y,z:p.z,bank,yaw:0,pitch:0,time:distance,speed:0})
  }
  // Parameterize by the distance actually flown in 3D. Integrate the
  // acceleration profile once so frame rate cannot change the route.
  const brake=Math.min(490,distance*.23),finish=end.entrance?end.speed:end.y>=100?end.speed:12
  const fast=Math.max(crest+1,distance-Math.max(brake+100,level*.9))
  let elapsed=0,travelled=0
  for(let i=0;i<=n;i++){
    const s=frames[i],d=s.time,left=distance-d,prev=frames[i-1]
    const span=end.entrance&&left<25?1:8
    const a=frames[Math.max(0,i-span)],b=frames[Math.min(n,i+span)]
    const yaw=prev?.yaw??start.yaw
    s.yaw=yaw+angleDelta(yaw,bearing(a,b))
    s.pitch=Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z))
    if(end.entrance&&left<20)s.yaw+=angleDelta(s.yaw,end.yaw)*(1-smooth(left/12))
    const climbSpeed=Math.max(110,start.speed*.8)
    const cruise=d<crest?mix(start.speed**2,climbSpeed**2,d/crest):
      mix(climbSpeed**2,boostLimit**2,Math.min(1,(d-crest)/(fast-crest)))
    const braking=mix(finish**2,boostLimit**2,Math.min(1,left/brake)**1.4)
    s.speed=Math.min(boostLimit,Math.sqrt(Math.min(cruise,braking)))
    if(end.entrance)s.speed=Math.min(s.speed,Math.hypot(finish,left*.59))
    if(prev)elapsed+=2*(d-travelled)/(s.speed+prev.speed)
    travelled=d
    s.time=elapsed
    s.pitch=mix(start.pitch,s.pitch,smooth(elapsed/.63))
    s.bank=mix(start.bank,s.bank,smooth(elapsed/.63))
    s.yaw=start.yaw+(s.yaw-start.yaw)*smooth(elapsed/.35)
  }
  Object.assign(frames[0],start,{time:0,entrance:undefined,runway:undefined})
  const duration=elapsed,top=frames[Math.round(rise/step)].time
  const descent=frames[Math.round((length-level-dive)/step)].time
  const exit=frames[n]
  exit.bank=exit.pitch=0
  function sample(time:number):State{
    if(time>=duration)return {...exit,time:end.entrance?0:start.time+duration,entrance:end.entrance}
    let lo=0,hi=n
    while(hi-lo>1){
      const mid=(lo+hi)>>1
      if(frames[mid].time>time)hi=mid
      else lo=mid
    }
    const a=frames[lo],b=frames[hi],t=clamp((time-a.time)/(b.time-a.time),0,1)
    const progress=t*(2*a.speed+t*(b.speed-a.speed))/(a.speed+b.speed)
    const entrance=end.entrance&&n-lo<16?{...end.entrance,glide:0}:undefined
    return {time:start.time+time,entrance,x:mix(a.x,b.x,progress),y:mix(a.y,b.y,progress),z:mix(a.z,b.z,progress),
      yaw:mix(a.yaw,b.yaw,t),pitch:mix(a.pitch,b.pitch,t),bank:mix(a.bank,b.bank,t),speed:mix(a.speed,b.speed,t)}
  }
  function camera(time:number){
    const reveal=smooth(time/top)*(1-smooth((time-top)/Math.min(4,(duration-top)*.45)))
    // On long crossings, show the opposite side of the aircraft before
    // settling behind it for the dive. Keep the street run in chase view.
    const crossing=descent-top>13?smooth((time-top-4)/4)*smooth((descent-time)/5):0
    return {orbit:side*(reveal*1.32-crossing*1.09),overhead:reveal*.51+crossing*.26,pullback:reveal*.42+crossing*.25}
  }
  return {sample,camera,duration}
}
