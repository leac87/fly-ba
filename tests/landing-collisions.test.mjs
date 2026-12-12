import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Matrix4} from 'three'
import {createServer} from 'vite'
import {createCanvas} from '@napi-rs/canvas'
import {initial} from '../src/flight.ts'
import {LandingTraffic} from '../src/landing-traffic.ts'

const parked=()=>({...initial(),x:0,y:0,z:0,speed:0,yaw:0,bank:0})

function assertClear(plane,vehicle) {
  const x=vehicle.x-plane.x, z=vehicle.z-plane.z
  const sin=Math.sin(plane.yaw), cos=Math.cos(plane.yaw)
  const c=Math.abs(Math.cos(vehicle.angle+plane.yaw)), k=Math.abs(Math.sin(vehicle.angle+plane.yaw))
  const noseGap=Math.abs(x*sin-z*cos)-c*vehicle.halfLength-k*vehicle.halfWidth
  const wingGap=Math.abs(x*cos+z*sin)-k*vehicle.halfLength-c*vehicle.halfWidth
  assert.ok(noseGap>=5.59||wingGap>=7.09, 'vehicle entered the aircraft footprint')
}

test('oncoming and crossing vehicles stay clear during an angled touchdown',()=>{
  for(const yaw of [0,Math.PI,.41,-1.2]){
    const path=new LandingTraffic(),plane={...parked(),yaw,speed:25,pitch:-.22}
    const cars=[{x:-1,z:-52,angle:0},{x:2,z:-54,angle:0},{x:-22,z:-42,angle:Math.PI/2,truck:true}]
    const sin=Math.sin(yaw),cos=Math.cos(yaw)
    let checked=0
    for(let frame=0;frame<90;frame++){
      const t=frame/20
      plane.x=25*t*sin;plane.z=-25*t*cos
      plane.y=Math.max(0,8-6*t)
      path.begin(plane,t,false)
      for(const car of cars){
        if(!car.pose?.hold){
          car.x+=.5*Math.sin(car.angle)
          car.z+=.5*Math.cos(car.angle)
        }
        car.pose=path.avoid(car,car.x*cos-car.z*sin,0,car.x*sin+car.z*cos,car.angle-yaw,10,car.truck)
      }
      path.resolve()
      if(plane.y<4)for(const car of cars){
        if(!car.pose)continue
        checked++
        assertClear(plane,car.pose)
      }
    }
    assert.ok(checked>50)
  }
})

test('stopped traffic piles up once, stays separated and clears after takeoff',()=>{
  const path=new LandingTraffic()
  const plane=parked()
  const queue=Array.from({length:7},(_,i)=>({z:-18-i*14}))
  let hits=0
  for(let frame=1;frame<=280;frame++){
    const t=frame/20
    if(frame===245)plane.y=24
    path.begin(plane,t,false)
    for(const car of queue){
      if(!car.pose?.hold)car.z+=11/20
      car.pose=path.avoid(car,0,0,car.z,0,11)
    }
    path.resolve()
    hits+=path.impacts.filter(hit=>hit.time===t).length
    if(plane.y===0){
      for(const car of queue)if(car.pose)assertClear(plane,car.pose)
      if(frame>=160){
        assert.ok(queue.every(car=>car.pose?.hold))
        for(let i=1;i<queue.length;i++){
          const front=queue[i-1].pose, back=queue[i].pose
          assert.ok(front.z-back.z>3.8,'vehicles drove through the queue')
        }
      }
    }
  }
  assert.equal(hits,6, 'each new arrival should cause one impact without repeated hits while stopped')
  assert.ok(queue.every(car=>!car.pose?.hold))
})

test('a bus cannot pass through a stopped plane from either direction',()=>{
  for(const direction of [-1,1]){
    const path=new LandingTraffic()
    const plane={...parked(),yaw:Math.PI}
    const bus={}
    let z=-direction*38, pose
    for(let frame=0;frame<200;frame++){
      path.begin(plane,frame/20,false)
      if(!pose?.hold)z+=direction*.5
      pose=path.avoid(bus,0,0,z,direction===1?0:Math.PI,10,true)
      path.resolve()
      if(pose)assertClear(plane,pose)
    }
    assert.ok(pose?.hold)
    assert.ok(pose.z*direction<0)
  }
})

test('a stopped aircraft leaves clear lanes and the next crossing open',()=>{
  const path=new LandingTraffic(),plane=parked(),next={},outside={}
  for(let i=0;i<40;i++){
    path.begin(plane,i/20,false)
    assert.equal(path.avoid(next,-11+i*.5,0,-40,Math.PI/2,10),undefined)
    assert.equal(path.avoid(outside,12,0,-12+i*.5,0,10),undefined)
    path.resolve()
    assert.equal(path.horn(),undefined)
    assert.equal(path.impacts.length,0)
  }
})

test('a scheduled bus stops off camera, takes a rear impact and resumes without jumping',async t=>{
  const doc=globalThis.document
  globalThis.document={createElement:()=>createCanvas(1,1)}
  t.after(()=>{globalThis.document=doc})
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  t.after(()=>server.close())
  const {colectivos}=await server.ssrLoadModule('/src/colectivos.ts')
  const {trafficEffects}=await server.ssrLoadModule('/src/traffic-effects.ts')
  const city=new Group(),effects=new Group(),path=new LandingTraffic(),plane=parked()
  const {update}=colectivos(city,[[2,59,'Test','red',0,[[[0,-2350,0,2350],[]]]]])
  const signals=trafficEffects(effects,path),matrix=new Matrix4(),car={}
  let z=-170,pose,previous,stopped=0,hits=0,horns=0
  for(let frame=0;frame<=250;frame++){
    const time=frame/10,visible=frame>=130
    if(frame===200)plane.y=26
    path.begin(plane,time,false)
    const [bus]=update(time,plane,()=>visible,false,path)
    if(!pose?.hold)z+=1.1
    pose=path.avoid(car,0,0,z,0,11)
    path.resolve()
    if(path.horn()?.truck)horns++
    if(previous)assert.ok(Math.abs(bus.z-previous.z)<1.1)
    previous=bus
    if(bus.bus.waiting)stopped++
    assert.equal(city.children[0].count,visible?1:0)
    if(visible){
      city.children[0].getMatrixAt(0,matrix)
      assert.ok(Math.abs(matrix.elements[14]-bus.z)<.001)
    }
    if(plane.y===0){
      assert.ok(bus.z< -11.9)
      if(pose)assertClear(plane,pose)
    }
    for(const impact of path.impacts)if(impact.time===time){
      hits++
      signals(time,false)
      const count=effects.children[0].count
      signals(time,true)
      assert.ok(effects.children[0].count>0&&effects.children[0].count<count)
    }
  }
  assert.equal(hits,1)
  assert.equal(horns,1)
  assert.ok(stopped>60&&previous.z>20)
})

