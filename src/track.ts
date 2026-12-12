// Each alignment carries distance along the route followed by east, south
// and deck elevation. Distances and positions are in game metres.
export interface Railway{
  line:string;relation:number;path:number[]
  stations:[string,number,number,number,number?,number?][]
}

export function railPoint(r:Railway,metres:number){
  const p=r.path
  let lo=0,hi=p.length/4-1
  while(hi-lo>1){
    const mid=(lo+hi)>>>1
    if(p[mid*4]<metres)lo=mid
    else hi=mid
  }
  const i=4*lo,j=i+4
  const t=(metres-p[i])/(p[j]-p[i])
  const dx=p[j+1]-p[i+1],dz=p[j+2]-p[i+2],dy=p[j+3]-p[i+3]
  const length=Math.hypot(dx,dz)
  const x=p[i+1]+t*dx,z=p[i+2]+t*dz,y=p[i+3]+t*dy
  return {x,z,y,dx:dx/length,dz:dz/length,yaw:Math.atan2(dx,dz),slope:-Math.atan2(dy,length)}
}
export function railStops(routes:Railway[]){
  const seen=new Set<string>()
  const stops=[]
  for(const r of routes){
    for(const [name,d,side,length,offset=0,direction=-1] of r.stations){
      const id=r.line+'/'+name
      if(seen.has(id))continue
      seen.add(id)
      const loc=railPoint(r,d+offset)
      const a=loc.yaw-side*Math.PI/2
      const x=loc.x+4.16*side*loc.dz,z=loc.z-4.16*side*loc.dx
      const far=loc.y>2
      const forward=far?19:9.32,along=-direction*(far?23:12.75)
      const ox=forward*Math.sin(a)-along*loc.dx,oz=forward*Math.cos(a)-along*loc.dz
      const eye:[number,number,number,number]=[x+ox,z+oz,Math.atan2(-ox,oz),Math.atan2(loc.y+1.65,Math.hypot(ox,oz))]
      if(far){
        const palermo=name==='Palermo'&&r.line==='San Martín'
        const distance=palermo?24:20
        const ex=loc.x-side*loc.dz*distance-loc.dx*(palermo?13:12)
        const ez=loc.z+side*loc.dx*distance-loc.dz*(palermo?13:12)
        const ox=palermo?10:17.7,oz=palermo?5:12
        eye[0]=ex;eye[1]=ez
        eye[2]=Math.atan2(side*loc.dz*ox+loc.dx*oz,side*loc.dx*ox-loc.dz*oz)
        eye[3]=Math.atan2((palermo?4.88:loc.y)-1.75,Math.hypot(ox,oz))+.086
      }
      stops.push({name,route:r,d,side,length,offset,loc,angle:a,
        item:{label:'Estación '+name,note:'Tren · '+r.line,x,z,yaw:-a,entrance:13,view:eye}})
    }
  }
  return stops
}

// Constant acceleration at departure, cruise, a smooth stop and a dwell.
// The timetable is a game animation and has no relation to operating hours.
export function trainCycle(r:Railway){
  const end=r.path.at(-4)!
  const calls=[...r.stations.map(s=>s[1]).filter(d=>d>132&&d<end-140),end]
  const legs:{start:number;from:number;to:number;accel:number;speed:number;ramp:number;run:number}[]=[]
  let from=0,duration=0
  for(const to of calls){
    const distance=to-from,accel=.85
    const speed=Math.min(18.9,Math.sqrt(accel*distance))
    const ramp=speed/accel,run=distance/speed+ramp
    legs.push({start:duration,from,to,accel,speed,ramp,run})
    duration+=run+10
    from=to
  }
  function position(time:number){
    const t=(time%duration+duration)%duration
    for(const leg of legs){
      const {start,from,to,accel,speed,ramp,run}=leg
      const tau=t-start
      if(tau>=run+10)continue
      if(tau>=run)return to
      if(tau<ramp)return from+.5*accel*tau*tau
      if(run-tau<ramp)return to-.5*accel*(run-tau)**2
      return from+speed*(tau-ramp*.5)
    }
    return end
  }
  return {duration,legs,position}
}
