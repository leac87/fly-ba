import {cityDistance,contains,type Atlas,type Destination} from './atlas.ts'
import approaches from './garden-approaches.json' with {type:'json'}
import {initial,clamp,HEIGHT_LIMIT,type State} from './flight.ts'
import {boedoView} from './boedo.ts'
import {trunkRadius,treeFamily} from './tree-forms.ts'

// Keep entrance cameras behind the coping and rail on both sides
// of the four basins, including near the channel between two docks.
export function clearOfDocks(data:Atlas,x:number,z:number){
  if(!data.port||x<1270||x>1780||z< -565||z>2335)return true
  let water=false
  for(const r of data.port.rings){
    if(contains(r,0,x*5,z*5))water=!water
    for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
      const az=r[j+1]/10,bz=r[i+1]/10
      if(z<Math.min(az,bz)-1.43||z>Math.max(az,bz)+1.43)continue
      const a=r[j]/10,dx=r[i]/10-a,dz=bz-az
      const t=clamp(((x-a)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1)
      if((x-a-t*dx)**2+(z-az-t*dz)**2<1.43**2)return false
    }
  }
  return !water
}

// Tangent offsets reviewed from the street, in the local wall frame.
// Keep shared gallery doors and the Martín Fierro sign clear of obstructions.
const sideViews:Record<string,[number,number,number,number?]>={
  // See the terrace panel on Vicente López and look past the street
  // fixtures on Lavalle and Cerrito. Keep the corner returns in view.
  '-4576/-7143':[8.68,4.36,.087,-.25],
  '710/-547':[8.11,2.92,.107],
  '-283/304':[6.44,-1.63,.145],
  '-2912/-1028':[7.75,-.86,.146],
  // Look past the bus stops and lamps on the approach to shop windows.
  '-20516/5383':[7.75,-5.27,.152],
  '-53818/10993':[6.13,4.11,.18],
  '-2474/10212':[9.84,-6.69,.123],
  '-38818/-4815':[5.95,-4.05,.19],
  '-51019/669':[6.87,1.51,.142],
  // Stand obliquely to see the corner windows and to avoid street furniture.
  '-51/10733':[8.3,1,.15],
  '-350/10735':[7.3,.38,.14],
  '5597/2973':[7.47,-3.75,.155],
  '5554/1939':[7.46,2.94,.148],
  '3882/6648':[7.4,2.1,0.137],
  '2390/7174':[5.97,3.87,0.144],
  '2763/5627':[9,-13,0.122,-3.5],
  '-15677/-8914':[9,-10,0.127],
  '-14600/2598':[9.84,7.73,0.145],
  '-1217/2339':[7,0.4,0.124],
  '1248/-2612':[9,7,0.123],
  '2396/4026':[6.58,-2.28,0.14],
  '2236/19204':[5.1,-2.9,0.138],
  '9035/13787':[6,-4.5,0.15],
  '-29722/11816':[6.5,3.55,0.156],
  '-13771/-7848':[6.2,-2.86,0.133],
  '4224/14298':[7,7.8,0.134,2.6],
  '-4874/8162':[9.7,-3.35,0.136],
  '2403/2221':[8.5,4.65,0.139],
  '-3026/-7194':[9,3.66,0.15],
  '-49065/6150':[7.8,3.2,.155],
  '-36862/-16617':[10.7,1.67,.137],
  '-44920/26757':[8.9,-1.12,.145],
  '-24443/-21815':[3.8,.93,.35],
  '-27385/-19391':[6,-2.4,.155],
}
export interface Launch {state:State;scout:boolean;destination:Destination}

// Place the eye on the street side of the surveyed entrance. Elsewhere use
// the closest public street, avoiding a start inside a closed building.
export function streetView(target:Destination,data:Atlas){
  const site=target.site===undefined?undefined:data.places[target.site]
  const boedo=target.site===undefined||target.view?undefined:boedoView(target.site,target.x,target.z)
  if(boedo){
    const [x,z,yaw,pitch]=boedo
    return {x,z,yaw,pitch}
  }
  if(Math.hypot(target.x+12308,target.z+499.75)<1.6){
    return {x:-12308+6.49*.83038+10.2*.55719,z:-499.75-6.49*.55719+10.2*.83038,yaw:-.591,pitch:.159}
  }
  if(Math.hypot(target.x-277,target.z-566)<8.65&&/Tortoni|del tango|de Mayo 829/i.test(target.label))
    return {x:276.74,z:577.45,yaw:0,pitch:.23}
  if(Math.hypot(target.x+1121,target.z+919)<12&&/Grand Splendid|Santa Fe 1860/i.test(target.label))
    return {x:-1114.31,z:-935.44,yaw:-3.066,pitch:.285}
  const camera=target.site===undefined?undefined:data.schoolViews?.[target.site]
  if(camera&&!target.view){
    const [x,z,yaw,pitch]=camera
    return {x,z,yaw,pitch}
  }
  const offset=site&&sideViews[site[6]+'/'+site[7]]
  if(offset&&!target.view){
    const a=site[8]*.001,[d,u,pitch,focus=0]=offset
    return {x:target.x+Math.sin(a)*d+Math.cos(a)*u,z:target.z+Math.cos(a)*d-Math.sin(a)*u,yaw:-a-Math.atan2(u-focus,d),pitch}
  }
  if(target.view){
    const [x,z,yaw,pitch]=target.view
    return {x,z,yaw,pitch}
  }
  if(target.label==='Obelisco')return {x:0,z:-75,yaw:Math.PI,pitch:.17}
  if(target.label==='Estadio Monumental'||target.label==='La Bombonera')
    return {x:target.x,z:target.z,yaw:target.yaw||0,pitch:.115}
  if(target.entrance&&target.yaw!==undefined){
      const depth=target.road!==undefined?(approaches as Record<string,number>)[target.x*4+'/'+target.z*4]:0
      const d=clamp(target.entrance*.85,depth?Math.max(6,depth*.1+4.75):6,16)
    const yaw=target.yaw
      return {x:target.x-Math.sin(yaw)*d,z:target.z+Math.cos(yaw)*d,yaw,pitch:Math.atan2(depth?.58:.85,d)}
  }
  if(site&&site.length>=10){
    const a=site[8]*.001
    let d=site[10]?site[10]/10:Math.min(13,Math.max(6,site[9]/4*.85))
    while(d>3.55&&!clearOfDocks(data,site[6]/4+Math.sin(a)*d,site[7]/4+Math.cos(a)*d))d-=.36
    return {x:site[6]/4+Math.sin(a)*d,z:site[7]/4+Math.cos(a)*d,yaw:-a,pitch:Math.atan2(1.08,d)}
  }
  let best=Infinity
  let result={x:target.x,z:target.z,yaw:target.yaw||0,pitch:.024}
  for(const [id,type,,,,,...p] of data.roads){
    if(type>2)continue
    for(let j=2;j<p.length;j+=2){
      const u=p[j-2]/2,v=p[j-1]/2,dx=p[j]/2-u,dz=p[j+1]/2-v
      const length=dx*dx+dz*dz
      if(!length)continue
      const t=clamp(((target.x-u)*dx+(target.z-v)*dz)/length,0,1)
      const x=u+t*dx,z=v+t*dz,d=Math.hypot(x-target.x,z-target.z)
      if(d<best){
        best=d
        result={x,z,yaw:target.note==='Barrio'||target.note==='Map location'||target.road===id||d<4?Math.atan2(dx,-dz):Math.atan2(target.x-x,z-target.z),pitch:d>21?.1:.024}
      }
    }
  }
  return result
}

// Trunks are visual obstacles only. Keep the eye clear and protect the first
// few metres of the viewing ray without changing the positions of the trees.
export function trunkInView(s:Pick<State,'x'|'z'|'yaw'>,trees:number[][]){
  const sin=Math.sin(s.yaw),cos=Math.cos(s.yaw)
  for(const [u,v,h,type,,profile] of trees){
    const x=u*.5,z=v*.5,dx=x-s.x,dz=z-s.z
    if(Math.abs(dx)>6||Math.abs(dz)>6||Math.abs(x)<74&&Math.abs(z)<1170)continue
    const d=dx*sin-dz*cos
    const trunk=trunkRadius(h,type,profile)*(treeFamily(type,profile)===12?1.44:1)
    if(dx*dx+dz*dz<(trunk+.57)**2)return true
    if(d>0&&d<5.6&&Math.abs(dx*cos+dz*sin)<trunk+.19+d*.052)return true
  }
  return false
}

// The same footprint test is used for flight and for street launches.
// Walk back along the viewing ray, then look to either side of a narrow alley.
export function clearStreet(s:State,target:Destination,blocked:(point:State)=>boolean){
  if(!blocked(s))return
  const fromX=s.x,fromZ=s.z
  const atDoor=target.entrance!==undefined||target.site!==undefined
  const tryAt=(x:number,z:number)=>{
    const candidate={...s,x,z}
    if(atDoor&&Math.hypot(target.x-x,target.z-z)>1){
      candidate.yaw=Math.atan2(target.x-x,z-target.z)
      candidate.pitch=Math.atan2(1.14,Math.hypot(target.x-x,target.z-z))
    }
    if(blocked(candidate))return false
    Object.assign(s,candidate)
    return true
  }
  if(atDoor){
    const rx=fromX-target.x,rz=fromZ-target.z,d=Math.hypot(rx,rz)
    // Keep the whole entrance in frame. On a treed pavement a small
    // sidestep usually works better than walking right up to the plaque.
    if(d>1){
      for(let t=.92;t*d>=3.65;t-=.08)if(tryAt(target.x+rx*t,target.z+rz*t))return
      for(const t of [1,.84,1.1,.67])for(const gap of [.92,1.71,2.54,3.65]){
        if(t*d<3.1||gap>d*.62)continue
        for(const side of [-1,1]){
          const delta=side*gap/d
          if(tryAt(target.x+rx*t+rz*delta,target.z+rz*t-rx*delta))return
        }
      }
      for(let t=.92;t>=.25;t-=.08)if(t*d<3.65&&tryAt(target.x+rx*t,target.z+rz*t))return
    }
  }
  for(let d=1;d<=120;d+=d<16?1:4){
    for(let j=0;j<24;j++){
      const a=s.yaw+j*Math.PI/12
      if(tryAt(fromX-Math.sin(a)*d,fromZ+Math.cos(a)*d))return
    }
  }
}

// Approach in first person. A chase camera would be inside the opposite
// building here. Integrate the last second of braking independently of FPS.
const brakeAt=1.5,stopAt=brakeAt+1
function approachDistance(t:number){
  const brake=clamp(t-brakeAt,0,1)
  return Math.min(brakeAt,t)+brake*(1-brake*.5)
}

export function atlasPoint(target:Destination,height:number|'entrance',data:Atlas,aspect=1):Launch{
  const state=initial()
  const scout=height==='entrance'||height<2
  if(scout){
    Object.assign(state,streetView(target,data),{y:target.eye??1.75,speed:0,bank:0})
    if(target.arrivalKmh){
      // In portrait, allow for the nearer edge of the six-metre sign
      // and the number on its right. Keep the measured street view on desktop.
      const margin=clamp(5.3/aspect-9.25,0,3.5)
      if(height==='entrance')state.glide=state.speed=target.arrivalKmh/3.6
      const d=margin+state.speed*approachDistance(stopAt)
      state.x-=Math.sin(state.yaw)*d
      state.z+=Math.cos(state.yaw)*d
    }
  }
  else{
    let yaw=target.yaw??(Math.atan2(-target.x,target.z)||Math.PI)
    const distance=height>1000?height*.61:height>400?height*1.12:height*2.09
    // Near the city limits, turn the approach toward the selected address
    // from inside the city. The normal return assist remains available.
    for(const step of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6]){
      const angle=yaw+step*Math.PI/6
      state.x=target.x-Math.sin(angle)*distance
      state.z=target.z+Math.cos(angle)*distance
      if(cityDistance(data,state.x,state.z)<60){yaw=angle;break}
      if(step===6){
        yaw=Math.atan2(target.x+5000,1000-target.z)
        state.x=target.x-Math.sin(yaw)*distance
        state.z=target.z+Math.cos(yaw)*distance
      }
    }
    state.y=height;state.yaw=yaw;state.pitch=0;state.bank=0
    state.speed=height>=700?50:29
  }
  return {state,scout,destination:target}
}

export function explore(s:State,dt:number,turn:number,forward:number,side:number,elevation:number,tilt:number,fast:boolean){
  if(s.glide){
    if(turn||forward||side||elevation||tilt||fast)s.glide=undefined
    else{
      const step=s.glide*(approachDistance(s.time+dt)-approachDistance(s.time))
      s.x+=Math.sin(s.yaw)*step
      s.z-=Math.cos(s.yaw)*step
      s.time+=dt
      s.speed=s.glide*clamp(stopAt-s.time,0,1)
      if(!s.speed)s.glide=undefined
      return
    }
  }
  s.yaw+=turn*dt*1.69
  s.pitch=clamp(s.pitch+tilt*dt*1.22,-1.54,1.41)
  const speed=Math.min(75,3.75+s.y*.105)*(fast?3:1)
  const step=dt*speed/Math.max(1,Math.hypot(forward,side))
  s.x+=step*(Math.sin(s.yaw)*forward+Math.cos(s.yaw)*side)
  s.z+=step*(-Math.cos(s.yaw)*forward+Math.sin(s.yaw)*side)
  s.y=clamp(s.y+elevation*dt*Math.min(320,6+s.y*.73)*(fast?3:1),1.75,HEIGHT_LIMIT)
  s.speed=Math.min(1,Math.hypot(forward,side))*speed
  s.time+=dt
}

