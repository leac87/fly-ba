// Each alignment carries distance along the route followed by east, south
// and deck elevation. Distances and positions are in game metres.
export interface Railway{
  line:string;relation:number;path:number[];gauge?:number;decks?:Record<string,Deck[]>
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
// One point every ~9 m, in decimetres. The path follows the platform
// centre, independently of the curvature of the passenger track.
export interface Deck{
  way:number;ref:string;path:number[];side:number;island:boolean;cover:number[]
}
export interface Trackside{tracks:number[][];skip:number[][]}
export function deckLength({path:p}:Deck){
  let length=0
  for(let i=3;i<p.length;i+=3)length+=Math.hypot(p[i]-p[i-3],p[i+1]-p[i-2])
  return length*.1
}
export function deckPoint({path:p}:Deck,t:number,across=0){
  const f=Math.max(0,Math.min(1,t))*(p.length/3-1),i=Math.min(p.length-6,Math.floor(f)*3)
  const u=f-i/3,dx=p[i+3]-p[i],dz=p[i+4]-p[i+1]
  const a=Math.atan2(dx,dz),c=Math.cos(a),s=Math.sin(a)
  const w=(p[i+2]+(p[i+5]-p[i+2])*u)*.1
  return {x:(p[i]+dx*u)*.1+across*c,z:(p[i+1]+dz*u)*.1-across*s,w,a,c,s}
}
export function deckHeight(route:Railway){
  return route.line==='Belgrano Norte'?.48:route.line==='Urquiza'?.91:1.07
}
export function boardingView(route:Railway,name:string,d:number,deck:Deck){
  const origin=railPoint(route,d)
  const length=deckLength(deck)
  let at=0,nearest=Infinity
  for(let i=0;i<=100;i++){
    const p=deckPoint(deck,i/100)
    const di=Math.hypot(p.x-origin.x,p.z-origin.z)
    if(di<nearest){nearest=di;at=i/100}
  }
  const t=Math.min(.85,at+26/length)
  const p=deckPoint(deck,t)
  const camera=deckPoint(deck,t,deck.side*(Math.min(1.09,p.w*.41)-p.w*.5))
  const signT=t-5.9/length
  const centre=deckPoint(deck,signT)
  const sign=deckPoint(deck,signT,deck.side*(Math.min(1.96,centre.w*.59)-centre.w*.5))
  const yaw=Math.atan2(sign.x-camera.x,camera.z-sign.z)-deck.side*.127
  const view:[number,number,number,number]=[camera.x,camera.z,yaw,.021]
  const train:[number,number]=[route.relation,d]
  const eye=Number((origin.y+deckHeight(route)+1.75).toFixed(2))
  const item={label:'Estación '+name,note:'Tren · '+route.line,x:sign.x,z:sign.z,yaw,eye,view,train}
  return {item,sign,signT,t,length}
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
