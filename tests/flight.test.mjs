import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { fly,hit,initial,LIMIT,OFFICE,PROVIDENCIA,HEIGHT_LIMIT,boostLimit } from '../src/flight.ts'
import { guide,pathLength,cornerPan,panAngle } from '../src/guide.ts'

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
test('the guided approach frames Corrientes 992 and clears the clock turret',()=>{
  const s=initial()
  const turret={x:74,z:14,w:10,d:10,h:40,rotation:0}
  assert.ok(s.z<-55 && Math.cos(s.yaw)<0)
  assert.equal(cornerPan(0),0)
  let progress=0
  while(progress<300){
    progress=guide(s,progress,1/60,0)
    assert.equal(hit(s,[turret]),null)
    if(progress>=120 && progress<=200){
      const bearing=Math.atan2(turret.x-s.x,s.z-turret.z)
      const camera=s.yaw-panAngle*cornerPan(progress)
      assert.ok(Math.abs(bearing-camera)<.28)
    }
  }
  assert.equal(cornerPan(progress),0)
})
const neutral={turn:0,gas:0,lift:0}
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

