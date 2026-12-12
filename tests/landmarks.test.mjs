import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {sites,grounds,collections,destinations,matchSites} from '../src/sites.ts'
import {publicDoor} from '../src/public-doors.ts'
import {atlasPoint,clearStreet,trunkInView} from '../src/navigation.ts'
import {cityDistance} from '../src/atlas.ts'
import {hit} from '../src/flight.ts'
import {guide,pathLength} from '../src/guide.ts'
import {initial} from '../src/flight.ts'
import {iconCounts,gardenCounts,historicCounts,stadiumCounts,towerCounts,clubCounts} from '../scripts/detail-audit.mjs'
const data=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
const index=destinations([])
test('attractions stay searchable without producing storefronts, and civic entrances get plaques',()=>{
  const labels=new Set()
  for(const p of data.places.filter(p=>p[2]==='attraction')){
    labels.add(p[3])
    assert.ok(publicDoor(p[2],p[3],6,4,true,()=>assert.fail(p[3]),()=>assert.fail(p[3])))
  }
  for(const name of ['Obelisco','Caminito','Plaza Dorrego','Palacio Barolo'])assert.ok(labels.has(name))
  const block=(x,y,z,w,h,d)=>assert.ok(Number.isFinite(x+y+z+w+h+d)&&w>0&&h>0&&d>0)
  for(const kind of ['library','museum','place_of_worship','clinic','hospital','cultural_center']){
    for(const w of [1.1,2.7,3.5,5.2,9,14])for(const wall of [false,true]){
      let emitted=0
      assert.ok(publicDoor(kind,'Example',w,3.6,wall,block,(x,y,z,width,height,name)=>{
        assert.ok(Number.isFinite(x+y+z+width+height)&&width>0&&height>0&&width<=w)
        assert.equal(name,'Example')
        emitted++
      }))
      assert.equal(emitted,1)
    }
  }
  for(const kind of ['school','college','restaurant','cafe','fast_food'])assert.equal(publicDoor(kind,'Example',8,4,true,assert.fail,assert.fail),false)
})
test('street cameras step clear of trunks and keep the sign in view',()=>{
  const s={...initial(),x:276.74,z:580.15,y:1.75,yaw:0}
  const tree=[[554,1160,24,3]],target={x:276.74,z:569,site:0}
  assert.ok(trunkInView(s,tree))
  clearStreet(s,target,point=>trunkInView(point,tree))
  assert.equal(trunkInView(s,tree),false)
  assert.ok(s.z<579.1&&s.z>575)
  assert.equal(s.yaw,0)
  assert.equal(trunkInView(s,[[554,1148,13,4]]),true)
  assert.equal(trunkInView(s,[[562,1148,13,4]]),false)
})
test('the 50 outdoor sites add detail, leave room for exploration and clear the guide',()=>{
  const models=[...iconCounts(),...gardenCounts()]
  assert.deepEqual(models.map(p=>p.id).sort(),sites.slice(150).map(s=>s.id))
  const solids=models.flatMap(m=>m.solids)
  for(const p of models){
    assert.ok(p.total>p.distant&&p.distant>0,p.id)
    if(p.previous)assert.ok(p.total>=10*p.previous,p.id+' '+p.total+' / '+p.previous)
    const {item}=index.find(s=>s.id===p.id)
    assert.equal(hit(atlasPoint(item,1.75,data).state,solids),null,p.id)
  }
  const state=initial()
  for(let t=0;t<pathLength+710;){
    t=guide(state,t,1/30,0)
    assert.equal(hit(state,solids),null,'Scenery on approach near '+Math.round(state.x)+', '+Math.round(state.z))
  }
  const underSpan={x:2127.38,z:3974.02,y:24}
  assert.equal(hit(underSpan,solids),null)
  assert.equal(hit({...underSpan,y:38},solids),'Building')
  const mast={x:-6634.25,z:7345.75,y:206}
  assert.equal(hit(mast,solids),'Building')
  assert.equal(hit({...mast,y:210},solids),null)
})
test('architecture solids clear the guided flight and close views exceed their earlier models',()=>{
  const models=historicCounts()
  assert.equal(models.length,43)
  const meshOnly=['A01','A02','A03','A04','A05','A08','A13']
  assert.deepEqual([...models.map(s=>s.id),...meshOnly].sort(),sites.slice(0,50).map(s=>s.id))
  for(const p of models){
    assert.ok(p.total>=10*p.previous&&p.total>p.distant&&p.distant>0,p.id+' '+p.total+' / '+p.previous)
  }
  const solids=models.flatMap(p=>p.solids),state=initial()
  for(let t=0;t<pathLength+710;){
    t=guide(state,t,1/30,0)
    assert.equal(hit(state,solids),null,'Building on approach near '+Math.round(state.x)+', '+Math.round(state.z))
  }
})
test('the remaining thirty sports sites model both aerial and ground detail',()=>{
  const profiles=clubCounts()
  assert.equal(profiles.length,30)
  for(const p of profiles){
    assert.ok(p.total>=10*p.previous&&p.total>p.distant&&p.distant>0,p.id)
  }
  assert.equal(profiles.find(p=>p.id==='S26').solids.length,25)
  assert.equal(profiles.find(p=>p.id==='S22').solids.length,1)
})
test('all fifty office and hotel profiles clear the guided flight, including its orbit',()=>{
  const profiles=towerCounts()
  assert.equal(profiles.length,50)
  for(const p of profiles){
    assert.ok(p.previous>0&&p.total>=10*p.previous,p.id)
    assert.ok(p.distant<p.total,p.id)
    if(p.id!=='B09')assert.ok(p.solids.length,p.id)
  }
  const state=initial(),solids=profiles.flatMap(p=>p.solids)
  for(let t=0;t<pathLength+710;){
    t=guide(state,t,1/30,0)
    assert.equal(hit(state,solids),null,'Tower on approach near '+Math.round(state.x)+', '+Math.round(state.z))
  }
})
test('four collections of 50 distinct destinations with club aliases and map shortcuts',()=>{
  assert.equal(sites.length,200)
  assert.equal(new Set(sites.map(p=>p.x+','+p.z)).size,200)
  for(const key of Object.keys(collections))assert.equal(matchSites(index,'',key).length,50)
  for(const {id,x,z} of sites){
    assert.equal(matchSites(index,id,'')[0].x,x)
    assert.ok(cityDistance(data,x,z)<100,id)
  }
  assert.equal(matchSites(index,'el fortin','S')[0].label,'Estadio José Amalfitani')
  assert.equal(matchSites(index,'river plate','S')[0].label,'Estadio Monumental')
  assert.equal(matchSites(index,'river plate','B').length,0)
})
test('all 200 destinations have finite street views and launches at three altitudes',()=>{
  for(const {id,item} of index)for(const y of [1.75,135,700,3000]){
    const {state:s}=atlasPoint(item,y,data)
    assert.ok(Number.isFinite(s.x+s.z+s.yaw+s.pitch)&&s.y===y,id)
    assert.ok(cityDistance(data,s.x,s.z)<100,id+' '+y)
  }
})
test('stadium stand dimensions, close detail counts and field access',()=>{
  const counts=stadiumCounts()
  assert.equal(counts.length,20)
  for(const [i,m] of counts.entries()){
    const {item}=index.find(p=>p.id===m.id)
    const {state}=atlasPoint(item,1.75,data)
    assert.ok(m.solids.length>0&&m.seats>0&&m.panels>0,m.id)
    assert.equal(hit(state,m.solids),null,m.id+' midfield')
    assert.equal(m.id,grounds[i].id)
    assert.ok(m.distant<m.total,m.id)
    if(m.previous)assert.ok(m.total>=m.previous*10,m.id+' has '+m.total+' vs '+m.previous)
  }
})
