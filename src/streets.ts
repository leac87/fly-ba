import {boulevard} from './boulevard'
import {carriageway,julioGrade,mainLanes,localLanes} from './nueve'
import {julioFlight} from './metrobus-scene'
import {expressLane} from './metrobus-lanes'
import * as T from 'three'
import {trunks,trunkMaterial,twigs,sprayMaterial} from './tree-art'
import {crowd} from './pedestrians'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Segment} from './ground'
import type {Coach} from './bus-service'
import {giveWay,StreetCar,streetFlow} from './street-traffic'
import type {State} from './flight'
import type {LandingTraffic} from './landing-traffic'
import { Batch, random } from './shapes'
import {mujerAxis} from './puente'
const pi=Math.PI
const charcoal='#4e5860',cream='#e2d6bc'

export function streets(group:T.Group,b:Batch){
  avenue(b)(group,b)
}

// Keep the seed sequence for quay pedestrians and side-street furniture
// while letting the first flight start with the avenue and its platforms.
export function avenue(b:Batch){
  const rng=random(767)
  const pick=<V>(list:V[])=>list[Math.floor(rng()*list.length)]
  // These features stay visible even when the street-detail tiles unload.

  const greens=['#6fa448','#4e8c53','#9aba51','#92b957','#65994d','#489269','#689c44']
  function tree(x:number,z:number,size:number,flower=false,short=false){
    const hue=flower?pick(['#a588d1','#b991de','#a679c8','#c192d9']):pick(greens)
    const base=size*(short?0.85:1.5)
    const start=rng()*4
    b.add(trunks[0],x,0,z,.28,base+size*.44,.28,'#85674b',start,0,0,trunkMaterial())
    b.crown(x,base+size*.42,z,size*.85,size*.9,size*.85,hue,start)
    b.add(twigs,x,base+size*.47,z,size*1.21,size*1.16,size*1.22,hue,start+.23,0,0,sprayMaterial())
    if(Math.abs(z)<395&&Math.abs(x)<225){
      const tone=new T.Color(hue)
      for(let i=0;i<3;i++){
        const a=i*2.1+rng()*0.7
        b.add(twigs,x+Math.cos(a)*size*0.59,base+size*(0.25+rng()*0.62),z+Math.sin(a)*size*0.59,
          size*.8,size*(.68+rng()*.35),size*.83,tone.clone().multiplyScalar(.84+rng()*.41),rng()*2,0,0,sprayMaterial())
      }
    }
  }
  boulevard(b,tree,rng)
  julioFlight(b)
  return (group:T.Group,rest:Batch)=>{
    b=rest
    expressLane(b)
    // Quay furniture follows the two shorelines of Dique 3. Leave room
    // beside the approaches and the gangway of the Fragata Sarmiento.
    const quay=(side:number,z:number)=>side<0?1396.72+(z-425)*.04332:1557.01+(z-425)*.04417
    const approach=(x:number,z:number,r:number)=>
      Math.abs(z-mujerAxis.z+(x-mujerAxis.x)*Math.tan(mujerAxis.a))<3.57+r||
      x<1430&&Math.abs(z-675)<1.64+r
    const dress=random(1811)
    const walkers:[number,number][]=[]
    const people=crowd()
    function space(x:number,z:number,gap:number){
      if(walkers.some(([u,v])=>(x-u)**2+(z-v)**2<gap*gap))return false
      walkers.push([x,z])
      return true
    }
    for(let i=0;i<480;i++){
      const z=310+rng()*609,side=rng()>.5?1:-1,offset=3.22+rng()*4.58
      const x=quay(side,z)+side*offset
      const color=pick(['#4e6688','#d5ccae','#ed8d56','#e7c3a2','#22465e','#9d5744'])
      if(approach(x,z,.58))continue
      const size=.88+dress()*.18,forward=dress()<.5?1:-1
      const skin=['#a66c4d','#e7ad86','#d79977','#ad765a'][i%4]
      const hair=['#39302a','#5c3b2b','#3c3331','#b28c60','#392c23'][i%5]
      if(space(x,z,1.03))
        people.add(x,z,.236,(forward>0?0:pi)+Math.sin(i*58)*.32,size,i+107,color,skin,hair,i%6!==0)
    }
    walkers.length=0
    for(let j=0;j<36;j++){
      const z=288+j*18
      for(const side of [-1,1]){
        const x=quay(side,z)+side*1.41
        if(!approach(x,z,.68)){
          b.column(x,2.931,z,.084,5.38,charcoal)
          b.column(x,.638,z,.148,.791,charcoal)
          b.box(x,5.684,z,.684,.189,.647,cream)
          b.box(x,5.831,z,.779,.128,.735,charcoal)
        }
        const u=quay(side,z+10)+side*1.74
        if(!approach(u,z+10,1.53)){
          for(const k of [-1,1]){
            b.box(u,.458,z+10+k*.874,.563,.456,.092,charcoal,.044)
            b.box(u+side*.297,1.007,z+10+k*.874,.082,.826,.083,charcoal,.044)
          }
          for(let k=-1;k<=1;k++){
            b.box(u+k*.195,.704,z+10,.171,.076,2.41,'#976849',.044)
            b.box(u+side*.261,1.127+k*.164,z+10,.073,.131,2.41,'#8b5d3d',.044)
          }
        }
        if((z<535||z>569)&&side<0)tree(x-1.6,z+6,1.93+rng()*1.08)
        if(side>0&&z>580&&z<716)tree(x+12,z+5,2.72+rng()*1.08)
      }
    }
    // Small groups waiting at the crossings and walking along the shop windows.
    for(let i=0;i<155;i++) {
      const side=rng()>.5?1:-1
      let x=(side>0?65.5:-68)+rng()*1.9-.95
      const z=i<82?(rng()-.5)*382:i%2?-19-rng()*36:8+rng()*18
      if(z>-15&&z<7)continue
      const size=.862+rng()*.195
      const coat=pick(['#c8b49c','#293747','#d58447','#508b96','#efebde','#903e3a','#6a7b6c','#506374'])
      const skin=pick(['#a67152','#d29a70','#bc7953','#edc098']),hair=pick(['#46312b','#242328','#85604c','#ad9480'])
      if(b.cuts?.overlaps(x,z,.52,1.85))x=side>0?66.66+(x-65.5)*.15:-68.32
      if(b.cuts?.overlaps(x,z,.35,1.55)||!space(x,z,1.02))continue
      const waiting=Math.abs(z)<24&&i%4===0
      const a=(waiting?-side*pi*.5:i%2?pi:0)+.341*Math.sin(i*44.3)
      people.add(x,z,side>0&&Math.abs(z)<49?.27:.225,a,size,67+i,coat,skin,hair,!waiting)
    }
    people.mount(group)
  }
}

// Merge each vehicle model once so wheels and trim cost no extra work per frame.
export function vehicleModel(color:string,taxi:boolean,distant=false,painted?:T.BufferGeometry[]){
  const parts:T.BufferGeometry[]=[]
  function part(shape:T.BufferGeometry,x:number,y:number,z:number,shade:string){
    if(painted&&shade===color){
      painted.push(shape.translate(x,y,z))
      return
    }
    const c=new T.Color(shade)
    const count=shape.attributes.position.count
    const colors=new T.BufferAttribute(new Float32Array(count*3),3)
    for(let i=0;i<count;i++)colors.setXYZ(i,c.r,c.g,c.b)
    shape.setAttribute('color',colors)
    parts.push(shape.translate(x,y,z))
  }
  function box(y:number,z:number,w:number,h:number,d:number,shade:string,x=0){
    part(new T.BoxGeometry(w,h,d),x,y,z,shade)
  }
  const finish=taxi?'#22242c':color
  const length=4.35,width=1.91
  box(.145,0,width*.87,.12,length*.91,'#292c32')
  box(.68,0,width,.77,length,finish)
  {
    const cabin=new T.BoxGeometry(1.78,.54,3.06)
    const p=cabin.getAttribute('position')
    for(let j=0;j<p.count;j++)if(p.getY(j)>0){
      p.setZ(j,p.getZ(j)*.69-.11)
      p.setX(j,p.getX(j)*.9)
    }
    cabin.computeVertexNormals()
    part(cabin,0,1.307,-.16,'#365468')
    box(1.29,-.26,1.771,.55,.106,finish)
    box(1.583,-.27,1.63,.128,2.16,color)
    if(distant)return mergeGeometries(parts)
    box(1.24,-1.49,1.75,.087,.1,finish)
    box(1.07,.985,1.894,.05,1.65,finish)
    box(.5,2.198,1.87,.17,.094,'#30333b')
    box(.709,2.183,.93,.235,.09,'#21252d')
    box(.47,-2.196,1.81,.139,.13,'#30333c')
    box(.85,-2.192,.59,.152,.072,'#e7e3d2')
    box(.69,2.23,.49,.116,.043,'#f4ebdc')
    if(taxi){
      box(1.746,.41,.59,.201,.194,'#f8c03b')
      box(1.74,.521,.4,.109,.03,'#41351f')
    }
  }
  for(const s of [-1,1]){
    const x=s*(width/2-.23)
    box(.85,length*.5,.31,.17,.09,'#fff5ce',x)
    box(.86,-length*.5,.33,.22,.09,'#ce3529',x)
    {
      box(.92,.24,.057,.056,.21,'#bebdb8',s*.954)
      box(1.167,.95,.23,.136,.174,finish,s*.96)
      box(.614,-.25,.049,.06,2.22,'#4c5053',s*.948)
      box(.944,-2.18,.371,.071,.106,'#e86632',s*.71)
    }
    const radius=.33
    for(const end of [-1,1]){
      const tire=new T.CylinderGeometry(radius,radius,.28,10).rotateZ(pi/2)
      part(tire,s*(width*.5-.09),radius,end*1.39,'#21232a')
      const hub=new T.CylinderGeometry(radius*.56,radius*.56,.066,8).rotateZ(pi/2)
      part(hub,s*(width*.5+.04),radius,end*1.39,'#a2a5a4')
    }
  }
  return mergeGeometries(parts)
}

export function traffic(group:T.Group,streets:Map<string,Segment[]>){
  const rng=random(12)
  const cars=['#ffc332','#ffbf24','#ffbf24','#a8bec7','#e3e2da','#f5f5ec','#e14c36','#487eaf','#414d5d','#c6d5db']
    .map((shade,i)=>({color:new T.Color(shade),taxi:i<3}))
  type Vehicle={lane:number; speed:number; offset:number; color:T.Color; taxi:boolean; side:number; street?:StreetCar
    x:number;z:number;angle:number;waiting:boolean;move?:ReturnType<LandingTraffic['avoid']>}
  const vehicle:Vehicle[]=[]
  const pose={x:0,z:0,angle:0,waiting:false}
  for(const s of [-1,1])for(let i=1;i<=mainLanes+localLanes;i++){
    const num=27
    for(let j=0;j<num;j++){
      const paint=cars[Math.floor(cars.length*rng())]
      vehicle.push({offset:((j+rng()*0.56)/num-0.5)*1100,side:s,
        lane:i-1,
        speed:9.5+(i%5)*1.13,...paint,...pose})
    }
  }
  const pool=Array.from({length:440},()=>{
    const street=new StreetCar()
    vehicle.push({speed:0,side:1,offset:0,lane:0,...cars[Math.floor(rng()*cars.length)],street,...pose})
    return street
  })
  const update=streetFlow(streets,pool)
  // Paint and fixed trim share a single transform buffer. Two silhouettes
  // at two distances cost at most eight calls, regardless of paint variety.
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const enamel=new T.MeshLambertMaterial()
  const fleets=[false,true].map(taxi=>{
    const list=vehicle.filter(v=>v.taxi===taxi)
    function fleet(distant:boolean){
      const panels:T.BufferGeometry[]=[]
      const trim=new T.InstancedMesh(vehicleModel('#ffffff',taxi,distant,panels),material,list.length)
      const paint=new T.InstancedMesh(mergeGeometries(panels),enamel,list.length)
      trim.frustumCulled=paint.frustumCulled=false
      trim.receiveShadow=paint.receiveShadow=true
      trim.instanceMatrix=paint.instanceMatrix.setUsage(T.DynamicDrawUsage)
      paint.instanceColor=new T.InstancedBufferAttribute(new Float32Array(list.length*3),3).setUsage(T.DynamicDrawUsage)
      group.add(trim,paint)
      return {trim,paint}
    }
    return {body:fleet(false),far:fleet(true),list}
  })
  const transform=new T.Matrix4()
  let previous=0
  return (t:number,s:State,buses:Coach[],inView:(x:number,y:number,z:number,r:number)=>boolean,scout=false,landing?:LandingTraffic)=>{
    const dt=Math.max(0,Math.min(.1,t-previous))
    previous=t
    update(t,s.x,s.z,dt)
    // Keep the 9 de Julio loop seam at least half a kilometre away
    // while flying along the central avenue.
    const center=Math.max(-662,Math.min(1229,s.z))
    const avenue=Math.abs(s.x)<=1300&&s.z>=-2100&&s.z<=2660
    // Stage all colours and both directions before committing matrices.
    // This also simulates queued cars that are behind the camera.
    for(const v of vehicle){
      if(v.street){
        if(!v.street.current)continue
        v.x=v.street.x;v.z=v.street.z;v.angle=v.street.angle
      }else{
        if(!avenue)continue
        if(v.waiting)v.offset-=dt*v.speed
        const z=v.z=((v.offset+1650+t*v.speed+center*v.side)%1100-550)*-v.side+center
        v.x=carriageway(v.side,v.lane,z)
        const bend=Math.atan2(carriageway(v.side,v.lane,z+1)-carriageway(v.side,v.lane,z-1),2)
        v.angle=bend+(v.side>0?pi:0)
      }
      v.move=landing?.avoid(v,v.x,v.street?.y??julioGrade(v.z),v.z,v.angle,v.street?.speed??v.speed)
    }
    landing?.resolve()
    for(const {body,far,list} of fleets){
      body.paint.count=far.paint.count=0
      for(const v of list){
        if(v.street?!v.street.current:!avenue)continue
        const {x,z,angle:a}=v.move??v
        const y=v.street?.y??julioGrade(z)
        const visible=inView(x,y+1,z,3.4)
        const blocked=v.move?.hold||visible&&giveWay(x,z,a,buses)
        if(v.street)v.street.waiting=blocked
        else v.waiting=blocked
        if(!visible)continue
        // Only clear the eye itself when walking. The chase camera sits
        // behind the aircraft and can still see the car underneath it.
        if(scout&&s.y<5&&Math.abs(x-s.x)+Math.abs(z-s.z)<3.2)continue
        if(scout&&s.y<4&&buses[0]?.priority===-1&&buses[0].open&&Math.hypot(x-s.x,z-s.z)<10.5)continue
        transform.makeRotationY(a).setPosition(x,y,z)
        const fleet=((x-s.x)**2+(z-s.z)**2+s.y*s.y<160**2?body:far).paint
        fleet.setColorAt(fleet.count,v.color)
        fleet.setMatrixAt(fleet.count++,transform)
      }
      for(const {trim,paint} of [body,far]){
        trim.count=paint.count
        trim.visible=paint.visible=paint.count>0
        if(!paint.visible)continue
        for(const attr of [paint.instanceMatrix,paint.instanceColor!]){
          attr.clearUpdateRanges()
          attr.addUpdateRange(0,paint.count*attr.itemSize)
          attr.needsUpdate=true
        }
      }
    }
  }
}

