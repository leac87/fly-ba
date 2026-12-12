import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {directory,roofViews} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {heightOnRoof,roofShape} from '../src/roof-profile.ts'
import {walkCourts} from '../src/patio-data.ts'
import {hit,initial} from '../src/flight.ts'

const root=process.env.FLY_OUTPUT||'public/metro'
const load=name=>JSON.parse(gunzipSync(readFileSync(root+'/'+name+'.bin')))

test('low flights follow the actual pitched faces and foundation, including at the ridge',()=>{
  const roof=roofShape([24,0,1,400,400,400,424,440,424,440,400],
    [[3000,3000,1500,7000,3000,1500],[[0,1,4],[1,2,5,4],[2,3,5],[3,0,4,5]]])
  assert.equal(heightOnRoof(roof,105,103),1.5)
  assert.equal(heightOnRoof(roof,101,103),.5)
  assert.equal(heightOnRoof(roof,105,100.25),.125)
  assert.equal(heightOnRoof(roof,104,107),0)
  const house={x:105,z:103,w:10,d:6,h:6,rotation:0,foundation:12,outline:[12,0,200,200,200,212,220,212,220,200],roof}
  const ground={height:()=>11}
  const check=(x,y)=>hit({...initial(),x,y,z:103},[house],ground)
  assert.equal(check(105,9.2),'Building')
  assert.equal(check(105,9.5),null)
  assert.equal(check(101,9.2),null)
  assert.equal(check(101,8.2),'Building')
  assert.equal(check(111,4),null)
})

test('paired street and elevated views resolve to the same place at both heights',()=>{
  const data=load('index'),lookup=directory(data)
  const above=lookup.search('Tejados'),below=lookup.search('Tejados calle')
  assert.equal(above.length,16)
  assert.equal(below.length,16)
  assert.equal(roofViews.length,32)
  for(const [i,p] of above.entries()){
    const q=below[i]
    assert.equal(q.label,p.label)
    assert.equal(p.lookout+'P',q.lookout)
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<56)
    const target=lookup.search('Tejados '+roofViews[2*i].barrio)
    assert.ok(target.some(v=>v.lookout===p.lookout))
    for(const v of [p,q]){
      const launch=atlasPoint(lookup.search(v.lookout)[0],1.75,data)
      assert.ok(launch.scout)
      const {x,z,yaw,pitch,y}=launch.state
      assert.deepEqual([x,z,yaw,pitch],v.view)
      assert.ok(v===q?y===1.75&&pitch>0:y>=20&&y<40&&pitch<-.4)
    }
  }
})

test('courtyard records decode signed coordinates on both sides of a sector boundary',()=>{
  const encoded=Buffer.from(Int16Array.from([2,-8,-2,23,98,0x801,25,33]).buffer).toString('base64')
  const seen=[]
  walkCourts('-2_1',encoded,(k,p)=>seen.push([k,p]))
  assert.deepEqual(seen,[[0,[-768.4,383.9,-766.85,388.9]],[8,[-766.75,385.65]]])
  assert.throws(()=>walkCourts('0_0',encoded.slice(0,8),()=>{}),/Invalid patio/)
})
