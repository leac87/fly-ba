import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { fly,hit,initial,LIMIT,OFFICE,PROVIDENCIA,HEIGHT_LIMIT,boostLimit,angleDelta,DEG } from '../src/flight.ts'
import { FlightView } from '../src/flight-view.ts'
import { guide,pathLength } from '../src/guide.ts'

import {ElevationGrid} from '../src/terrain.ts'
import {cityDistance} from '../src/atlas.ts'
const unpack=name=>JSON.parse(gunzipSync(readFileSync(new URL('../public/metro/'+name+'.bin',import.meta.url))))
const data=unpack('index')
const terrain=new ElevationGrid(unpack('terrain'))
const buildings=data.tiles.filter(([i,j])=>i>=-1&&i<=5&&j>=-1&&j<=2).flatMap(([i,j])=>
  unpack(i+'_'+j)[0].map(([h,style,,...pts])=>[h/2,style,...pts.map(a=>a/2)]))
const solids=buildings.map(outline=>{
  const xs=[],zs=[]
  for(let i=2;i<outline.length;i+=2){xs.push(outline[i]/2);zs.push(outline[i+1]/2)}
  const w=Math.max(...xs)-Math.min(...xs), d=Math.max(...zs)-Math.min(...zs)
  const x=Math.min(...xs)+w/2,z=Math.min(...zs)+d/2
  return {x,z,w,d,h:outline[0]/2,rotation:0,outline,foundation:terrain.height(x,z)}
})
test('the guided flight clears the surveyed buildings and arrives at Colegio La Providencia',()=>{
  const state=initial()
  let progress=0,closest=Infinity
  while(progress<pathLength+710){
    progress=guide(state,progress,1/30,0)
    if(Math.floor(progress)%20===0)assert.ok(cityDistance(data,state.x,state.z)<LIMIT)
    assert.equal(hit(state,solids),null,'Obstacle near '+Math.round(state.x)+', '+Math.round(state.z))
    assert.equal(hit(state,solids,terrain),null,'Leveled roof near '+Math.round(state.x)+', '+Math.round(state.z))
    closest=Math.min(closest,Math.hypot(state.x-PROVIDENCIA.x,state.z-PROVIDENCIA.z))
  }
  assert.ok(closest<1)
  assert.ok(Math.abs(Math.hypot(state.x-PROVIDENCIA.x,state.z-PROVIDENCIA.z)-90)<.1)
})
test('the guided route leaves the Obelisco southbound toward Constitución',()=>{
  const s=initial()
  assert.ok(s.z<-55 && Math.cos(s.yaw)<0)
  let progress=0
  while(progress<300){
    progress=guide(s,progress,1/60,0)
  }
  assert.ok(s.z>50)
  assert.ok(Math.cos(s.yaw)<0)
})
const neutral={turn:0,gas:0,lift:0}
for(const turn of [-1,1]){
  test(`knife edge and continuous roll keep course in direction ${turn}`,()=>{
    const state={...initial(),speed:boostLimit}
    const view=new FlightView()
    const input={...neutral,turn,boost:true,maneuver:'bank'}
    run(state,input,1)
    assert.ok(Math.abs(state.bank-turn*84*DEG)<1e-8)
    for(let i=0;i<360;i++){
      const before=state.bank
      fly(state,{...input,maneuver:'roll'},1/90,false)
      assert.ok(Math.abs(angleDelta(before,state.bank)-turn*2*DEG)<1e-8)
      view.update(state,1/90,false,false)
      assert.equal(view.lead,0)
      assert.equal(state.yaw,Math.PI)
    }
    run(state,{...input,maneuver:'roll'},.5)
    assert.ok(Math.cos(state.bank)<-.99)
    run(state,neutral,1.1)
    assert.equal(state.bank,0)
    assert.equal(state.yaw,Math.PI)
    assert.equal(state.y,39)
    assert.equal(state.steeringBank,undefined)
  })
}
test('releasing Ctrl settles back to knife edge and Shift release resumes steering',()=>{
  const state={...initial(),bank:0}
  const input={...neutral,turn:1,maneuver:'roll'}
  run(state,input,1.25)
  run(state,{...input,maneuver:'bank'},1)
  assert.ok(Math.abs(state.bank-84*DEG)<1e-8)
  assert.equal(state.yaw,Math.PI)
  run(state,{...neutral,turn:1},1)
  assert.ok(state.yaw>Math.PI)
  assert.equal(state.steeringBank,undefined)
})
function run(state,input,seconds,returning=false){
  for(let i=0;i<90*seconds;i++)fly(state,input,1/90,returning)
}
test('the unassisted opening clears the Obelisco',()=>{
  const state=initial()
  for(let i=0;i<720;i++){
    fly(state,neutral,1/90,false)
    assert.equal(hit(state,solids),null)
  }
  assert.ok(state.z>0)
})
test('banking and climbing change course and releasing the controls levels the plane',()=>{
  const state=initial()
  run(state,{turn:1,lift:1,gas:1},1)
  assert.ok(state.yaw>Math.PI&&state.bank>0&&state.y>42&&state.speed>30)
  run(state,neutral,3)
  assert.ok(Math.abs(state.pitch)<.001&&Math.abs(state.bank)<.001)
})
test('throttle and altitude limits',()=>{
  const state=initial()
  run(state,{turn:0,gas:1,lift:1},125)
  assert.equal(state.speed,boostLimit)
  assert.equal(state.y,HEIGHT_LIMIT)
  assert.equal(HEIGHT_LIMIT,3500)
  run(state,{turn:0,gas:-1,lift:0},9)
  assert.equal(state.speed*3.6,2)
})
test('ground, tower and nonrectangular footprint collision checks',()=>{
  const state={...initial(),x:0,z:0}
  assert.equal(hit(state,[]),'Obelisco')
  assert.equal(hit({...state,y:72},[]),null)
  assert.equal(hit({...state,y:0},[]),'Obelisco')
  for(const y of [0,.01,1.49])assert.equal(hit({...state,x:21,y},[]),null)
  const triangle=[{x:30,z:30,w:20,d:20,h:65,rotation:0,outline:[130,1,40,40,80,40,40,80]}]
  assert.equal(hit({...state,x:22,z:22},triangle),'Building')
  assert.equal(hit({...state,x:22,z:22,y:0},triangle),'Building')
  assert.equal(hit({...state,x:36,z:36},triangle),null)
})
test('the flyable corridor includes four blocks in both directions at the endpoints and on the route',()=>{
  for(const [x,z] of [[0,0],[810,550],[OFFICE.x,OFFICE.z]]){
    for(const side of [-1,1]){
      assert.ok(cityDistance(data,x+side*520,z)<LIMIT)
      assert.ok(cityDistance(data,x,z+side*520)<LIMIT)
    }
  }
})
test('the turn-back assist steers the plane back into the district',()=>{
  const s={...initial(),x:-14800,z:4620,yaw:-Math.PI/2}
  assert.ok(cityDistance(data,s.x,s.z)>LIMIT)
  run(s,neutral,30,true)
  assert.ok(cityDistance(data,s.x,s.z)<LIMIT-35)
})


test('paired steering tightens both turns without changing speed',()=>{
  for(const turn of [-1,1]){
    const normal={...initial(),bank:0},tight={...normal}
    for(let i=0;i<60;i++){
      fly(normal,{turn,lift:0,gas:0},1/60,false)
      fly(tight,{turn,lift:0,gas:0,tightTurn:true},1/60,false)
    }
    assert.ok(turn*(tight.yaw-normal.yaw)>.1)
    assert.equal(tight.speed,normal.speed)
  }
})
