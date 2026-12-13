import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {contains} from '../src/atlas.ts'
import {detailView} from '../src/close-views.ts'
import {initial,boostLimit,HEIGHT_LIMIT,hit} from '../src/flight.ts'
import {planFlight} from '../src/fly-to.ts'
import {atlasPoint} from '../src/navigation.ts'
import {pilot} from '../src/runway.ts'
import {ElevationGrid} from '../src/terrain.ts'

const unpack=id=>JSON.parse(gunzipSync(readFileSync(new URL('../public/metro/'+id+'.bin',import.meta.url))))
const data=unpack('index')
data.elevation=new ElevationGrid(unpack('terrain'))
data.rooftops=unpack('rooftops')
const survey=async id=>unpack(id)
const flyTo=(start,target,height=20)=>planFlight(start,atlasPoint(target,height,data),data,[],survey)
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

test('Fly here climbs from the current pose, banks along Salta at full speed and levels out near the pin',async()=>{
  const start=initial(),target=detailView('D12')
  const f=await flyTo(start,target)
  let prev=f.sample(0),peak=0,fast=0,orbit=0
  for(const key of Object.keys(start))assert.equal(prev[key],start[key])
  for(let i=1;i<=Math.ceil(f.duration*60);i++){
    const t=i/60,s=f.sample(t),camera=f.camera(t)
    assert.ok(Math.hypot(s.x-prev.x,s.y-prev.y,s.z-prev.z)<=boostLimit/60+.001)
    assert.ok(Math.abs(s.yaw-prev.yaw)<.05&&Math.abs(s.pitch-prev.pitch)<.05)
    assert.ok(s.speed>0&&s.speed<=boostLimit&&s.y<=HEIGHT_LIMIT)
    if(t<3)assert.ok(s.y>prev.y)
    if(t>f.duration-4)assert.ok(s.speed<=prev.speed)
    peak=Math.max(peak,s.y)
    orbit=Math.max(orbit,Math.abs(camera.orbit))
    if(s.y<30&&s.speed>boostLimit-.1&&Math.abs(s.bank)>1.35){
      assert.ok(Math.abs(s.x+203)<8)
      assert.equal(camera.orbit,0)
      fast++
    }
    prev=s
  }
  assert.ok(peak>300&&orbit>1&&fast>25)
  assert.ok(gap(prev,target)<14&&prev.y<40&&prev.speed<15)
  assert.equal(prev.bank,0)
  assert.equal(prev.pitch,0)
})

test('nearby, reversed, stationary and mid-flight departures stay continuous across north',async()=>{
  const pin={x:17,z:-176,label:'Here',note:'Map location'}
  for(const yaw of [0,Math.PI,Math.PI*6.99]){
    const start={...initial(),yaw,speed:0,y:1.75,time:42}
    const first=await flyTo(start,pin)
    const moving=first.sample(first.duration*.45)
    const next=await flyTo(moving,detailView('D05'))
    assert.deepEqual(next.sample(0),moving)
    assert.ok(next.sample(2).y>moving.y)
    const end=next.sample(next.duration)
    assert.ok(gap(end,detailView('D05'))<60&&end.speed<15)
    assert.ok(gap(first.sample(first.duration),pin)<20)
  }
})

test('an aerial selection flies to the requested framing and altitude',async()=>{
  for(const height of [135,700,3000]){
    const launch=atlasPoint(detailView('D36'),height,data)
    const f=await planFlight(initial(),launch,data,[],survey)
    const end=f.sample(f.duration)
    assert.ok(gap(end,launch.state)<.01)
    assert.ok(Math.abs(end.y-height)<.01&&Math.cos(end.yaw-launch.state.yaw)>.999)
    assert.equal(end.speed,launch.state.speed)
  }
})

test('a nearby pin with no mapped road still gets a high turn and a low, slow arrival',async()=>{
  const start={...initial(),x:3500,z:1000,y:3000,yaw:0}
  const target={x:3500,z:-100,label:'Map pin',note:'Map location'}
  const f=await planFlight(start,{state:{...initial(),y:20},destination:target},{roads:[],tiles:[]},[],survey)
  let lowRun=0
  assert.ok(f.sample(2).y>start.y)
  for(let t=0;t<f.duration;t+=.05){
    const s=f.sample(t)
    assert.ok(s.y>=19.99&&s.y<=HEIGHT_LIMIT&&s.speed<=boostLimit)
    if(s.y<25&&s.speed>220)lowRun++
  }
  assert.ok(lowRun>10)
  const end=f.sample(f.duration)
  assert.ok(gap(end,target)<.01&&end.speed===12&&end.y===20)
})

test('an obstructed street rises over the obstacle before handing off',async()=>{
  const start={...initial(),x:1000,z:3500,yaw:0}
  const target={x:1000,z:500,label:'Street',note:'Map location'}
  const streets={roads:[[1,1,0,0,0,0,2000,0,2000,9000]],tiles:[]}
  const wall={x:1000,z:775,w:45,d:30,h:74,rotation:.25}
  const f=await planFlight(start,{state:{...initial(),y:20},destination:target},streets,[wall],survey)
  let over=false
  for(let t=0;t<f.duration;t+=.01){
    const s=f.sample(t)
    assert.equal(hit(s,[wall]),null)
    if(gap(s,wall)<5&&s.y>wall.h+6)over=true
  }
  assert.ok(over)
  assert.ok(f.sample(f.duration).y<25)
})

test('wings clear surveyed buildings on narrow and curved streets across tile seams',async()=>{
  for(const id of ['D10','D12','D18','D37']){
    const target=detailView(id),launch=atlasPoint(target,target.arrivalKmh?'entrance':20,data)
    const buildings=[]
    const f=await planFlight(initial(),launch,data,[],async cell=>{
      const tile=unpack(cell)
      for(const p of tile[0]){
        const x=[],z=[]
        for(let i=3;i<p.length;i+=2){x.push(p[i]/4);z.push(p[i+1]/4)}
        const l=Math.min(...x),r=Math.max(...x),a=Math.min(...z),b=Math.max(...z)
        buildings.push({p,l,r,a,b,top:p[0]/4+data.elevation.height((l+r)/2,(a+b)/2)})
      }
      return tile
    })
    for(let t=f.duration;t>0;t-=1/60){
      const s=f.sample(t)
      if(s.y>275)continue
      const alt=s.y+data.elevation.height(s.x,s.z)
      for(const {p,l,r,a,b,top} of buildings){
        if(top<alt-9||s.x<l-7||s.x>r+7||s.z<a-7||s.z>b+7)continue
        for(const wing of [-6.2,-3,0,3,6.2]){
          const side=wing*Math.cos(s.bank),up=-wing*Math.sin(s.bank)
          const x=s.x+side*Math.cos(s.yaw)-up*Math.sin(s.pitch)*Math.sin(s.yaw)
          const z=s.z+side*Math.sin(s.yaw)+up*Math.sin(s.pitch)*Math.cos(s.yaw)
          if(alt+up*Math.cos(s.pitch)-2<top)assert.ok(!contains(p,3,x*2,z*2),id+' at '+t)
        }
      }
    }
    if(target.arrivalKmh){
      const s=f.sample(f.duration)
      assert.ok(gap(s,launch.state)<.01&&Math.abs(s.y-launch.state.y)<.01)
      assert.equal(s.time,0)
      pilot(s,{gas:0,lift:0,turn:0},3,false)
      assert.equal(s.speed,0)
      assert.ok(gap(s,launch.state.entrance)<.01)
    }
  }
})
