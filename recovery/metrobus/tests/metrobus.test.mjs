import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {carriageway,crossings,crossSection,busCenter,alignJulio,julioDecks} from '../src/nueve.ts'
import {platforms,metroAt,metroCell,stationPoint,stationLocal,metroClearance,expressway,busways} from '../src/metrobus.ts'
import {metroStops} from '../src/metrobus-views.ts'
import {boulevard} from '../src/boulevard.ts'

test('all 17 shared decks fit between cross streets with opposing boarding faces',()=>{
  const shared=platforms.filter(p=>p.shared)
  assert.equal(shared.length,17)
  assert.equal(shared.flatMap(p=>p.bays).length,62)
  for(const p of shared){
    assert.ok(julioDecks.some(([a,b,name])=>name===p.name&&Math.abs(p.length-(b-a))<.02))
    assert.ok(crossings.every(([at,w])=>Math.abs(p.z-at)>w+p.length/2+4),p.name)
    assert.deepEqual(new Set(p.bays.map(r=>r[2])),new Set([-1,1]))
    for(let s=-1;s<=1;s+=2)for(let u=-p.length*.5;u<=p.length*.5;u+=.5){
      const edge=stationPoint(p,u,s*p.width*.5)
      const gap=s*(busCenter(s,edge.z)-edge.x)
      assert.ok(gap>1.36&&gap<2.15,p.name+' gap '+gap)
    }
  }
})
test('the traffic cross-section stays outside the busway and bends clear of the Ministry',()=>{
  for(let z=-1150;z<=1150;z+=.5)for(const s of [-1,1]){
    const {inside,outside,service}=crossSection(s,z)
    assert.ok(outside-inside>16.2&&service-outside>6)
    assert.ok(s*carriageway(s,13.45,z)>s*busCenter(s,z)+3.7,z+' '+s)
    for(const lane of [13.45,17.55,21.65,25.75,29.85,33.95,56.4,60.7]){
      const x=carriageway(s,lane,z)
      if(z>=909&&z<=964)assert.ok(x> -25.6||x< -64.9,'MOP overlap '+z)
      assert.ok(Math.abs(carriageway(s,lane,z+.5)-x)<.36)
    }
  }
  for(const side of [-1,1])for(let z=1074;z<=1148;z++){
    const p=alignJulio(side*5.3,z,side<0?Math.PI:0)
    assert.ok(Math.abs(p.x-busCenter(side,z))<.01)
  }
})
test('no distance cutoff in the Ministry and Santa Fe blocks, or south of Belgrano',()=>{
  let marks=[],trees=[],signals=[]
  const b={box(x,y,z,w,h,d){if(h>1.6&&w===.655)signals.push(z)},ground(x,z,w,d){if(w===.74&&d===4.13)marks.push(z)},column(){},oval(){},crown(){}}
  boulevard(b,(x,z)=>trees.push(z),()=>.41)
  for(const [z,w] of crossings){
    if(Math.abs(z)<60)continue
    assert.ok(marks.filter(p=>Math.abs(p-z)<w+5).length>25,'zebra at '+z)
  }
  for(const [a,b] of [[-1055,-518],[520,1050],[1164,1779]]){
    assert.ok(trees.filter(z=>z>a&&z<b).length>65)
    assert.ok(signals.filter(z=>z>a&&z<b).length>=6)
  }
})
test('every CABA corridor has visible geometry and all stations have a unique cell owner',()=>{
  assert.equal(new Set(platforms.map(p=>p.line)).size,9)
  assert.ok(busways.length>200&&expressway.some(p=>p.length>100))
  assert.equal(metroStops.length,16)
  assert.equal(new Set(metroStops.map(row=>row[0])).size,16)
  for(const p of platforms){
    assert.ok(metroCell(p.cell).includes(p))
    assert.ok(p.length>=8&&p.width>=1.8&&p.name)
    for(const [x,z] of p.bays)assert.equal(metroAt(x,z),p)
    for(const u of [-p.length/2+.01,0,p.length/2-.01]){
      const q=stationPoint(p,u,.3),r=stationLocal(p,q.x,q.z)
      assert.ok(Math.abs(r.u-u)<.0001&&Math.abs(r.v-.3)<.0001)
      assert.ok(metroClearance(q.x,q.z))
    }
  }
  const archive='public/metro/index.bin'
  if(existsSync(archive)){
    const atlas=JSON.parse(gunzipSync(readFileSync(archive)))
    for(const [kind,x,z] of Object.values(atlas.civic).flat())if(kind===2)assert.ok(metroAt(x,z))
  }
})
