import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {openingFlight,openingDuration,openingCamera} from '../src/opening.ts'
import {ElevationGrid} from '../src/terrain.ts'
import {initial,boostLimit} from '../src/flight.ts'
import {contains} from '../src/atlas.ts'

test('opening climb, dive, knife edge and level handoff over La Bombonera',()=>{
  const start=initial()
  let last=openingFlight(0)
  for(const key of Object.keys(start))assert.ok(Math.abs(last[key]-start[key])<1e-6)
  for(let i=1;i<=Math.round(openingDuration*100);i++){
    const s=openingFlight(i/100)
    if(i<=600)assert.ok(s.y>last.y)
    assert.ok(Math.abs(s.yaw-last.yaw)<.03&&Math.abs(s.pitch-last.pitch)<.04)
    assert.ok(s.speed<=boostLimit&&s.speed>=26)
    last=s
  }
  assert.ok(openingFlight(6).y>450&&openingFlight(10).y<30)
  assert.ok(Math.abs(openingFlight(10).bank)>1.4)
  assert.ok(Math.abs(openingCamera(3).orbit)>1.5)
  assert.ok(openingCamera(6.8).overhead>.6)
  for(const time of [0,10,22,68,98,102])
    assert.deepEqual(openingCamera(time),{orbit:0,overhead:0})
  assert.deepEqual([last.x,last.z,last.pitch,last.bank],[1372,3611,0,0])
  assert.ok(last.y>350&&openingCamera(openingDuration).overhead>.9)
  assert.ok(last.speed<31)
})

test('Planetario climb, four-second city view and fast runs to Congreso and La Boca',()=>{
  for(const [time,x,y,z] of [[39.4,-2573,41,-3915],[75.9,-1048,117,760],[88,-99,486,1081]]){
    const s=openingFlight(time)
    assert.ok(Math.hypot(s.x-x,s.y-y,s.z-z)<1e-6)
  }
  for(let i=3941;i<=4540;i++)assert.ok(openingFlight(i/100).y>openingFlight((i-1)/100).y)
  for(let i=4540;i<=4940;i++){
    assert.equal(openingFlight(i/100).y,620)
    assert.ok(openingCamera(i/100).overhead>=.23)
  }
  assert.ok(openingCamera(45.4).overhead>.9&&openingCamera(49.4).overhead<.3)
  for(const [start,end] of [[52,61],[86,92]]){
    for(let t=start;t<=end;t+=.1)assert.ok(openingFlight(t).speed*3.6>720)
  }
})

test('fast street passes bracket a camera turn looking toward Congreso',()=>{
  for(const [start,end] of [[67,71.3],[96.6,103.2]]){
    for(let t=start;t<=end;t+=.05){
      const s=openingFlight(t)
      assert.ok(s.y<30&&s.speed*3.6>490)
    }
  }
  for(let t=73.6;t<=81.6;t+=.05){
    const s=openingFlight(t)
    const bearing=Math.atan2(-1048-s.x,s.z-625)
    assert.ok(Math.cos(bearing-s.yaw-openingCamera(t).orbit)>.96)
    assert.ok(Math.abs(Math.hypot(s.x+1048,s.z-625)-135)<5)
  }
})

test('opening clears packed building footprints across tile boundaries',()=>{
  const unpack=id=>JSON.parse(gunzipSync(readFileSync(new URL('../public/metro/'+id+'.bin',import.meta.url))))
  const ground=new ElevationGrid(unpack('terrain'))
  const cache=new Map()
  function nearby(x,z){
    const i=Math.floor(x/384),j=Math.floor(z/384),key=i+'_'+j
    if(!cache.has(key)){
      const buildings=[]
      for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
        for(const p of unpack(u+'_'+v)[0]){
          const xs=[],zs=[]
          for(let k=3;k<p.length;k+=2){xs.push(p[k]/4);zs.push(p[k+1]/4)}
          const left=Math.min(...xs),right=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs)
          const top=p[0]/4+ground.height((left+right)/2,(north+south)/2)
          buildings.push({p,top,left,right,north,south})
        }
      }
      cache.set(key,buildings)
    }
    return cache.get(key)
  }
  for(let i=0;i<=openingDuration*100;i++){
    const s=openingFlight(i/100)
    const altitude=s.y+ground.height(s.x,s.z)
    for(const {p,top,left,right,north,south} of nearby(s.x,s.z)){
      if(top<altitude-9||left>s.x+7||right<s.x-7||north>s.z+7||south<s.z-7)continue
      for(const wing of [-6.2,-3,0,3,6.2]){
        const side=wing*Math.cos(s.bank),up=-wing*Math.sin(s.bank)
        const x=s.x+side*Math.cos(s.yaw)-up*Math.sin(s.pitch)*Math.sin(s.yaw)
        const z=s.z+side*Math.sin(s.yaw)+up*Math.sin(s.pitch)*Math.cos(s.yaw)
        if(top>=altitude+up*Math.cos(s.pitch)-2&&contains(p,3,x*2,z*2))
          assert.fail(JSON.stringify({s,wing,h:p[0]/4}))
      }
    }
  }
})
