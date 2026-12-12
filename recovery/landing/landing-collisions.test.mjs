import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'

const server = await createServer({configFile:false,server:{middlewareMode:true,hmr:false},appType:'custom'})
const {LandingTraffic} = await server.ssrLoadModule('/src/landing-traffic.ts')
await server.close()

function assertClear(plane,vehicle) {
  const x=vehicle.x-plane.x, z=vehicle.z-plane.z
  const sin=Math.sin(plane.yaw), cos=Math.cos(plane.yaw)
  const c=Math.abs(Math.cos(vehicle.angle+plane.yaw)), k=Math.abs(Math.sin(vehicle.angle+plane.yaw))
  const noseGap=Math.abs(x*sin-z*cos)-c*vehicle.halfLength-k*vehicle.halfWidth
  const wingGap=Math.abs(x*cos+z*sin)-k*vehicle.halfLength-c*vehicle.halfWidth
  assert.ok(noseGap>=4.7||wingGap>=6.65, 'vehicle entered the aircraft footprint')
}

test('stopped traffic piles up once, stays separated and clears after takeoff',()=>{
  const path=new LandingTraffic()
  const plane={x:0,y:0,z:0,speed:0,yaw:0}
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
    const plane={x:0,y:0,z:0,speed:0,yaw:Math.PI}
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

