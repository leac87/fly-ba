import * as T from 'three'
import {motorNetwork} from './viaducts'
import {BAJO,RAMP,TUNNEL,BOTH,driveAt,laneAt,type Link} from './motor'
import type {Atlas} from './atlas'
import type {State} from './flight'
import type {LandingTraffic} from './landing-traffic'
import {random} from './shapes'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

type Model=(tint:string,taxi:boolean)=>T.BufferGeometry
type Route={arcs:Link[];ends:number[];length:number;left:number;right:number;top:number;bottom:number}
function trace(start:Link,roads:Link[],used:Set<number>){
  let road:Link|undefined=start
  const chain:Route={arcs:[],ends:[],length:0,left:Infinity,right:-Infinity,top:Infinity,bottom:-Infinity}
  while(road&&!used.has(road.id)){
    used.add(road.id)
    chain.arcs.push(road)
    chain.length+=road.length;chain.ends.push(chain.length)
    for(const p of road.p){
      chain.left=Math.min(chain.left,p.x);chain.right=Math.max(chain.right,p.x)
      chain.top=Math.min(chain.top,p.z);chain.bottom=Math.max(chain.bottom,p.z)
    }
    road=roads[road.after]?.before===road.id?roads[road.after]:undefined
  }
  return chain
}

function lorry(paint:string){
  const parts:T.BufferGeometry[]=[]
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,tint:string)=>{
    const g=new T.BoxGeometry(w,h,d).translate(x,y,z)
    const c=new T.Color(tint),rgb=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<rgb.length;i+=3){rgb[i]=c.r;rgb[i+1]=c.g;rgb[i+2]=c.b}
    g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g)
  }
  const rubber='#2c3033',bright='#dedaca',cab='#e6e2d7',edge='#a8a6a1'
  box(0,.734,0,2.13,.526,12.2,rubber)
  box(0,2.48,-1.521,2.461,2.856,9.3,paint)
  for(const y of [1.11,3.887])box(0,y,-1.52,2.55,.105,9.411,edge)
  box(0,1.68,4.739,2.419,1.48,2.63,cab)
  box(0,2.675,4.756,2.311,.88,2.288,'#394958')
  box(0,3.215,4.736,2.39,.301,2.486,cab)
  box(0,3.43,4.189,2.278,.5,1.231,bright)
  box(0,1.482,6.075,1.422,.762,.06,rubber)
  box(0,.779,6.071,2.411,.432,.105,edge)
  for(const s of [-1,1]){
    for(let k=0;k<16;k++)box(s*1.239,2.488,-5.921+k*.568,.041,2.59,.064,paint)
    box(s*.91,.865,6.151,.401,.211,.078,'#fff7cf')
    box(s*.89,.887,-6.156,.435,.316,.122,'#c22a20')
    box(s*.339,2.491,-6.21,.05,2.771,.066,edge)
    for(const z of [-5.03,-3.888,1.811,4.664]){
      box(s*1.046,.5,z,.442,1.01,1.005,rubber)
      box(s*1.286,.497,z,.041,.547,.542,edge)
    }
  }
  return mergeGeometries(parts)
}

export function motorwayTraffic(group:T.Group,atlas:Atlas,model:Model){
  const roads=motorNetwork(atlas).roads
  const used=new Set<number>(),randomUnit=random(9765)
  const runs:Route[]=[]
  for(const r of roads)if(roads[r.before]?.after!==r.id&&!used.has(r.id))runs.push(trace(r,roads,used))
  for(const r of roads)if(!used.has(r.id))runs.push(trace(r,roads,used))
  const material=new T.MeshLambertMaterial({vertexColors:true})
  const palette=['#e5e2d9','#ffffff','#a3a5a4','#2d3441','#505d66','#c24e41','#376492','#d9d1bf','#923e2a','#4c6378']
  const fleets=palette.map((tint,i)=>{
    const truck=i>=7
    const instance=new T.InstancedMesh(truck?lorry(tint):model(tint,false),material,truck?42:79)
    instance.frustumCulled=false
    instance.receiveShadow=true;instance.instanceMatrix.setUsage(T.DynamicDrawUsage)
    group.add(instance);return instance
  })
  const series=runs.filter(r=>r.length>=22).map(r=>{
    // Size a run by the lanes along its length. Basing it on the widest
    // section would put too many cars on the narrower links after a merge.
    const lanes=Math.round(r.arcs.reduce((sum,a)=>sum+a.length*a.lanes,0)/r.length)
    const merging=r.arcs.some(a=>a.lanes<lanes)
    const both=!!(r.arcs[0].flags&BOTH)
    const heavy=r.arcs.some(a=>a.flags&BAJO)
    const express=r.arcs.some(a=>!(a.flags&RAMP))
    const spacing=heavy?109:express?68:84
    const moving=[]
    for(let lane=0;lane<lanes;lane++){
      const reverse=both&&lane<lanes/2
      // Keep streams staggered at a common speed if they share a lane.
      const speed=Math.min(94,Math.max(29,r.arcs[0].speed))*.237*(1.03-(merging?(lanes-1)/2:lane)*.041)
      const n=Math.max(1,Math.floor(r.length/spacing))
      for(let j=0;j<n;j++){
        const truck=heavy||lane===lanes-1&&randomUnit()<.17
        const offset=merging?(lane+randomUnit()*.25)/lanes:randomUnit()*.48
        moving.push({lateral:(lane+.5)/lanes,speed,reverse,truck,waiting:false,at:(j+offset)*r.length/n,
          fleet:fleets[(truck?7:0)+Math.floor(randomUnit()*(truck?3:7))]})
      }
    }
    return {r,moving}
  })
  const matrix=new T.Matrix4(),euler=new T.Euler()
  type Car=typeof series[number]['moving'][number]
  const pending:{car:Car;move:NonNullable<ReturnType<LandingTraffic['avoid']>>;slope:number}[]=[]
  function draw(fleet:T.InstancedMesh,x:number,y:number,z:number,angle:number,slope:number){
    if(fleet.count>=fleet.instanceMatrix.count)return
    euler.set(slope,angle,0,'YXZ')
    matrix.makeRotationFromEuler(euler).setPosition(x,y+.022,z)
    fleet.setMatrixAt(fleet.count++,matrix)
  }
  let prevX=Infinity,prevZ=Infinity,previous=0,near:typeof series=[]
  return (time:number,s:State,inView?:(x:number,y:number,z:number,r:number)=>boolean,scout=false,landing?:LandingTraffic)=>{
    const dt=Math.max(0,Math.min(.1,time-previous))
    previous=time
    if(Math.hypot(prevX-s.x,prevZ-s.z)>114){
      prevX=s.x;prevZ=s.z
      const range=(r:Route)=>Math.hypot(Math.max(0,r.left-s.x,s.x-r.right),Math.max(0,r.top-s.z,s.z-r.bottom))
      near=series.filter(o=>range(o.r)<1300).sort((a,b)=>range(a.r)-range(b.r))
    }
    for(const m of fleets)m.count=0
    if(s.y>1370)return
    pending.length=0
    for(const {r,moving} of near){
      for(const car of moving){
        if(car.waiting){car.at-=dt*car.speed;car.waiting=false}
        const {lateral,speed,reverse,at,fleet,truck}=car
        if(fleet.count>=fleet.instanceMatrix.count)continue
        const phase=(time*speed+at)%r.length
        const d=reverse?r.length-phase:phase
        let lo=0,hi=r.ends.length-1
        while(lo<hi){
          const mid=(lo+hi)>>>1
          if(d>r.ends[mid])lo=mid+1
          else hi=mid
        }
        const link=r.arcs[lo]
        if(link.flags&TUNNEL)continue
        const along=d-(r.ends[lo]-link.length)
        let off=laneAt(link,Math.floor(lateral*link.lanes))
        // Meet the adjoining lane at the same offset from both sides,
        // including on short connectors between two changes in width.
        const gap=Math.min(along,link.length-along),blend=Math.min(20,link.length*.5)
        if(gap<blend){
          const other=r.arcs[lo+(along<link.length*.5?-1:1)]
          if(other&&(other.lanes!==link.lanes||other.width!==link.width))
            off+=(laneAt(other,Math.floor(lateral*other.lanes))-off)*.5*(1-gap/blend)
        }
        const q=driveAt(link,along,off)
        const range=(s.x-q.x)**2+(s.z-q.z)**2
        if(range>1070**2||scout&&range<49&&Math.abs(s.y-q.y)<4.2)continue
        const angle=q.yaw+(reverse?Math.PI:0),slope=reverse?-q.slope:q.slope
        const detour=landing?.avoid(car,q.x,q.y,q.z,angle,speed,truck)
        if(detour){pending.push({car,move:detour,slope});continue}
        if(inView&&!inView(q.x,q.y+1.7,q.z,9))continue
        draw(fleet,q.x,q.y,q.z,angle,slope)
      }
    }
    landing?.resolve()
    for(const {car,move,slope} of pending){
      car.waiting=move.hold
      if(!inView||inView(move.x,move.y+1.7,move.z,9))draw(car.fleet,move.x,move.y,move.z,move.angle,slope)
    }
    for(const m of fleets)if(m.count)m.instanceMatrix.needsUpdate=true
  }
}

