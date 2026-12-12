import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {pitches} from '../src/dorrego.ts'
import {fountains} from '../src/spray.ts'
import {pools,jetPoint} from '../src/fountains.ts'
import {arenaPanels} from '../src/clubs.ts'
import gardens from '../src/gardens.json' with {type:'json'}
import {sites,destinations} from '../src/sites.ts'
import {clubCounts,iconCounts,gardenCounts} from '../scripts/detail-audit.mjs'
import {local} from '../src/park-kit.ts'
import {contains} from '../src/atlas.ts'
import {hit,initial} from '../src/flight.ts'

test('the Plaza Dorrego market leaves open aisles and fits inside the plaza footprint',()=>{
  const site=sites.find(s=>s.id==='L41')
  const halfMetres=site.ring.map(v=>v/2)
  assert.equal(pitches.length,56)
  for(const [i,{x,z,a}] of pitches.entries()){
    for(const u of [-1.528,1.528])for(const v of [-1.187,1.187]){
      const [px,pz]=local(x,z,a,u,v)
      assert.ok(contains(halfMetres,0,px,pz))
    }
    assert.ok(Math.abs(x-804)>2.43)
    for(const t of pitches.slice(0,i)){
      const du=t.x-x,dv=t.z-z
      const across=Math.abs(du*Math.cos(a)-dv*Math.sin(a)),along=Math.abs(du*Math.sin(a)+dv*Math.cos(a))
      assert.ok(across>3.079||along>2.411)
    }
  }
})
test('the perforated screen rotates between six angles and leaves room for the vestibule',()=>{
  const pattern=side=>{
    const rotations=new Set()
    let n=0
    arenaPanels((x,y,z,w,h,d,c,a=0)=>{
      assert.ok(w>0&&h>0&&d>0&&Number.isFinite(x+y+z+a))
      if(a!==0)assert.ok(a>0&&a<=75*Math.PI/180+.0001)
      if(y<17&&x>1&&x<18)n++
      rotations.add(Math.round(a*180/Math.PI))
    },40,side)
    assert.deepEqual([...rotations].sort((a,b)=>a-b),[0,15,30,45,60,75])
    return n
  }
  assert.ok(pattern(6)<pattern(0)*.15)
})
test('flow follows the parabolic jets, keeps landing at the pool, and switches off away from the plaza',()=>{
  const s=new T.Group(),update=fountains(s),spray=s.children[0]
  assert.equal(pools.length,3)
  for(const {x,z,arcs} of pools){
    assert.ok(arcs.length>=24)
    for(const arc of arcs){
      const [x,y,z,tx,ty,tz,h]=arc
      assert.deepEqual(jetPoint(arc,0),[x,y,z])
      assert.ok(Math.abs(jetPoint(arc,.5)[1]-(y+ty)*.5-h)<1e-6)
      assert.ok(Math.hypot(...jetPoint(arc,1).map((t,i)=>t-[tx,ty,tz][i]))<1e-6)
    }
    update(3,{x,y:2,z})
    assert.ok(spray.visible)
    const count=spray.geometry.drawRange.count
    assert.equal(count,arcs.length*24)
    const buffer=spray.geometry.getAttribute('position').array
    assert.ok(buffer.length>=count*3&&buffer.every(Number.isFinite))
    const previous=buffer.slice()
    update(3.166,{x,y:2,z})
    assert.notDeepEqual(previous,buffer)
    update(4,{x,y:700,z})
    assert.ok(!spray.visible)
  }
  const [x,z]=destinations([]).find(s=>s.id==='L12').item.view
  const center=sites.find(s=>s.id==='L12')
  const outline=gardens.L46.water[0].map(v=>v*.5)
  assert.ok(!contains(outline,0,x,z)&&x>center.x+39)
  for(const [,y,,u,h,v] of pools.find(p=>p.x===center.x).arcs){
    if(h<1)assert.ok(contains(outline,0,u,v),'Spray ends in the lower basin')
    else assert.ok(y>1&&u<center.x+8,'Upper basin jets')
  }
})
test('first dedicated versions stay comparable after replacing the six early models',()=>{
  const current=[...iconCounts(),...gardenCounts(),...clubCounts()]
  for(const [id,previous] of Object.entries({L06:1220,L11:565,L12:772,L13:528,L41:1527,S22:5248})){
    const item=current.find(m=>m.id===id)
    assert.equal(item.previous,previous)
    assert.ok(item.total>=10*previous&&item.distant<item.total*.1)
  }
  const {solids}=current.find(s=>s.id==='L06')
  const car=solids.find(s=>s.w===12&&s.d===8)
  assert.equal(hit({...initial(),x:car.x,y:4,z:car.z},solids),'Building')
  assert.equal(hit({...initial(),x:car.x,y:13,z:car.z},solids),null)
})
