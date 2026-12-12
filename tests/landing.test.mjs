import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,hit,boostLimit} from '../src/flight.ts'
import {pilot} from '../src/runway.ts'
import {LandingTraffic} from '../src/landing-traffic.ts'

const dt=1/90,level={lift:0,turn:0,gas:0}
const flight=()=>({...initial(),x:22,y:.25,z:-380,yaw:0,bank:0})

test('a low pass, touchdown, steer, full stop and departure stay in one flight',()=>{
  const s=flight()
  for(let i=0;i<90;i++){
    assert.equal(pilot(s,level,dt,false),undefined)
    assert.equal(s.y,.25)
    assert.equal(hit(s,[]),null)
  }
  assert.ok(s.z< -400)
  const events=[]
  for(let i=0;i<90;i++){
    const event=pilot(s,{...level,lift:-1},dt,false)
    if(event)events.push(event)
    assert.ok(s.y>=0)
  }
  assert.deepEqual(events,['landing'])
  assert.equal(s.y,0)
  assert.ok(s.speed>20)
  const before=s.z
  for(let i=0;i<360;i++)pilot(s,{...level,turn:1,gas:-1},dt,false)
  assert.ok(s.yaw>0&&s.x>22&&s.z<before)
  assert.equal(s.speed,0)
  const {x,z}=s
  pilot(s,{...level,lift:-1},dt,false)
  assert.deepEqual([s.x,s.y,s.z,s.bank,s.pitch],[x,0,z,0,0])
  for(let i=0;i<450;i++){
    const event=pilot(s,{...level,gas:1},dt,false)
    if(event)events.push(event)
  }
  assert.deepEqual(events,['landing','takeoff'])
  assert.ok(s.y>0&&s.speed>25)
})

test('rising pavement, a dive and a fast approach all settle on the terrain',()=>{
  const hill={height:(x,z)=>-z*.04}
  for(const [speed,lift] of [[22,0],[24,-1],[boostLimit,-1]]){
    const s={...flight(),speed}
    let landings=0
    for(let i=0;i<90;i++){
      if(pilot(s,{...level,lift},dt,false,hill)==='landing')landings++
      assert.ok(s.y>=0)
    }
    assert.equal(landings,1)
    assert.equal(s.y,0)
    assert.equal(pilot(s,{...level,lift:1},dt,false,hill),'takeoff')
    assert.ok(s.y>0)
  }
})

test('drivers split on approach, honk once each, clear the wings and return to their lanes',()=>{
  const traffic=new LandingTraffic(),left={},right={},horns=[]
  const s={...flight(),x:0,z:0,speed:25,pitch:-.3}
  let a,b
  for(let i=0;i<=180;i++){
    const t=i/30
    s.y=Math.max(0,13-9*t)
    s.z=-25*t
    const path=traffic.begin(s,t,false)
    a=path.avoid(left,-1,0,-60+10*t,0,10)
    b=path.avoid(right,2,0,-62+10*t,0,10)
    const horn=traffic.horn()
    if(horn)horns.push({...horn,t})
    if(i===30)assert.ok(a.x< -1&&b.x>2&&a.angle<0&&b.angle>0)
    if(i===52)assert.ok(a.x< -7.5&&b.x>7.5)
  }
  assert.equal(horns.length,2)
  assert.ok(horns[0].t<1.4&&horns[1].t-horns[0].t>=.38)
  assert.ok(horns[0].pan<0&&horns[1].pan>0)
  assert.equal(a,undefined)
  assert.equal(b,undefined)
})

test('cross traffic waits for a stopped aircraft and resumes after it climbs',()=>{
  const traffic=new LandingTraffic(),car={},s={...flight(),x:0,z:0,y:0,speed:0}
  let x=-14
  for(let i=0;i<120;i++){
    const pose=traffic.begin(s,i/30,false).avoid(car,x,0,0,Math.PI/2,10)
    if(!pose?.hold)x+=10/30
    assert.ok((pose?.x??x)< -9)
  }
  s.y=15
  assert.ok(!traffic.begin(s,4,false).avoid(car,x,0,0,Math.PI/2,10)?.hold)
})

test('walking, level flight above traffic, distant cars and separate decks stay quiet',()=>{
  const traffic=new LandingTraffic(),s={...flight(),x:0,z:0,y:14}
  assert.equal(traffic.begin(s,0,true),undefined)
  const path=traffic.begin(s,.1,false)
  assert.equal(path.avoid({},0,0,-12,0,10),undefined)
  s.y=0
  traffic.begin(s,.2,false)
  for(const [x,y,z] of [[0,7,-12],[25,0,-6],[0,0,-200],[0,0,25]]){
    assert.equal(path.avoid({},x,y,z,0,10),undefined)
  }
  assert.equal(traffic.horn(),undefined)
})
