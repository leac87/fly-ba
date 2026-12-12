import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {createCanvas} from '@napi-rs/canvas'
import {Group} from 'three'
import data from '../src/aep.json' with {type:'json'}
import {airportViews,directory,cityDistance} from '../src/atlas.ts'
import {takeoffPoint,pilot} from '../src/runway.ts'
import {onRunway,airportBody,airportX,airportZ,airportYaw} from '../src/aep-frame.ts'
import {hit,initial} from '../src/flight.ts'
import {atlasPoint} from '../src/navigation.ts'

const unpack=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
const atlas=unpack('index')
const dt=1/90,neutral={turn:0,lift:0,gas:0}
const place=(u,v=0)=>({x:airportX(u,v),z:airportZ(u,v)})
const ready=()=>takeoffPoint(airportViews[0].item).state
const approach=(dir=1)=>({...initial(),...place(1200),yaw:airportYaw+(dir<0?Math.PI:0),bank:0,speed:25,pitch:-.06,y:.008})

test('airport layout, alignment and survey replacements agree with the loaded sectors',()=>{
  assert.ok(data.length>2600&&data.length<2750)
  for(const [key,n] of Object.entries({bridges:10,gates:20,hangars:15,shell:43,skip:90,apron:5,service:17,stands:80,taxi:55}))assert.equal(data[key].length,n)
  assert.deepEqual(data.gates.map(([n])=>n),Array.from({length:20},(_,i)=>i+1))
  for(const [u,v,ok] of [[5,0,true],[1200,-21.8,true],[1200,22,false],[1,0,false],[data.length-3,0,false]]){
    assert.equal(onRunway(airportX(u,v),airportZ(u,v)),ok)
  }
  const rows=[]
  for(const [i,j] of atlas.tiles){
    if(i< -10||i> -4||j< -16||j> -10)continue
    for(const p of unpack(i+'_'+j)[0]){
      const xs=[],zs=[]
      for(let n=3;n<p.length;n+=2){xs.push(p[n]);zs.push(p[n+1])}
      const mid=a=>(Math.min(...a)+Math.max(...a))/8
      if(airportBody(mid(xs),mid(zs),p))rows.push(p.join(','))
    }
  }
  assert.deepEqual(rows.sort(),data.skip.map(p=>p.join(',')).sort())
})
test('Aeroparque searches, viewpoints and takeoff all use the same location',()=>{
  const places=directory(atlas)
  assert.equal(airportViews.length,6)
  assert.equal(places.search('Aeroparque')[0].label,'Aeroparque Jorge Newbery')
  for(const {id,item} of airportViews){
    assert.deepEqual(places.search(id),[item])
    assert.ok(item.airport)
    const {state,scout}=atlasPoint(item,1.75,atlas)
    assert.ok(scout&&state.y===item.eye&&state.x===item.view[0]&&state.z===item.view[1])
    const start=takeoffPoint(item)
    assert.ok(!start.scout&&start.state.runway==='roll')
    assert.ok(cityDistance(atlas,start.state.x,start.state.z)<1)
    for(const h of [135,700,3000])assert.equal(atlasPoint(item,h,atlas).state.y,h)
  }
})
test('ground braking stops the takeoff roll, a throttle input restarts, and an overrun ends it',()=>{
  const s=ready()
  for(let i=0;i<2/dt;i++)pilot(s,neutral,dt,false)
  assert.ok(s.speed>9)
  for(let i=0;i<2/dt;i++)pilot(s,{...neutral,gas:-1},dt,false)
  assert.equal(s.speed,0)
  assert.equal(s.runway,'taxi')
  const idle={...s}
  pilot(s,neutral,dt,false)
  assert.equal(s.x,idle.x);assert.equal(s.z,idle.z)
  pilot(s,{...neutral,gas:1},dt,false)
  assert.ok(s.speed>0&&s.runway==='roll')
  Object.assign(s,place(data.length-4.05),{speed:15})
  assert.equal(pilot(s,neutral,dt,false),'overrun')
})
test('a gentle approach can land in either direction, brake and go again',()=>{
  for(const dir of [-1,1]){
    const s=approach(dir)
    assert.equal(pilot(s,neutral,dt,false),'landing')
    assert.equal(s.runway,'taxi')
    assert.equal(s.y,ready().y)
    assert.equal(s.y,0)
    for(let i=0;i<3/dt;i++)pilot(s,{...neutral,gas:-1},dt,false)
    assert.equal(s.speed,0)
    const events=[]
    for(let i=0;i<9/dt;i++){
      const event=pilot(s,{...neutral,gas:1},dt,false)
      if(event)events.push(event)
    }
    assert.deepEqual(events,['takeoff','free'])
    assert.equal(s.runway,undefined)
    assert.ok(s.y>16)
  }
  for(const params of [{pitch:-.27},{bank:.4},{speed:49},{yaw:airportYaw+.29}]){
    assert.equal(pilot({...approach(),...params},neutral,dt,false),'hard')
  }
  const outside={...approach(),...place(1234,-45)}
  assert.equal(pilot(outside,neutral,dt,false),'landing')
  assert.equal(outside.runway,undefined)
})
test('the actual airport mesh allows departure and yields the runway to the player',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  const previous=globalThis.document
  globalThis.document={createElement:()=>createCanvas(4,4)}
  try{
    const {airport,departure}=await server.ssrLoadModule('/src/airport.ts')
    const root=new Group(),solids=[],update=airport(root,solids)
    const traffic=root.children[1].children[0]
    assert.equal(solids.filter(b=>b.outline).length,43)
    assert.equal(solids.filter(b=>b.d===36.93).length,20)
    assert.equal(hit({...initial(),...place(...data.tower),y:33},solids),'Building')
    assert.ok(solids.every(b=>Number.isFinite(b.x+b.z+b.w+b.d+b.rotation+b.h)))
    for(const {item} of airportViews)assert.equal(hit(atlasPoint(item,1.75,atlas).state,solids),null)
    const s=ready(),events=[]
    update(0,s,true)
    assert.ok(!traffic.visible)
    update(0,{...s,runway:undefined},true)
    assert.ok(traffic.visible)
    for(let i=0;i<60/dt;i++){
      const event=pilot(s,neutral,dt,false)
      if(event)events.push(event)
      assert.equal(hit(s,solids),null)
      assert.ok(onRunway(s.x,s.z))
    }
    assert.deepEqual(events,['takeoff','free'])
    assert.ok(s.speed>29&&s.y>16)
    update(16,s)
    assert.ok(!traffic.visible)
    update(16,{...s,y:155})
    assert.ok(traffic.visible)
    for(const t of [20,52,58,60]){
      const p=departure(t-39-.00001),q=departure(t-39)
      assert.ok(Math.hypot(q.x-p.x,q.v-p.v,q.h-p.h,q.pitch-p.pitch,q.yaw-p.yaw)<.005)
    }
    assert.ok(departure(12).h<.5&&departure(16).h>8&&departure(44).v< -100)
  }finally{
    if(previous===undefined)delete globalThis.document
    else globalThis.document=previous
    await server.close()
  }
})
