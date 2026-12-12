import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {carouselViews,directory,districtAt,simplify} from '../src/atlas.ts'
import {rides,rideOutline,rideRoof,movement} from '../src/roundabouts.ts'
import {hit} from '../src/flight.ts'
import {atlasPoint} from '../src/navigation.ts'
const load=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
const data=load('index')

test('carousel entries are distinct, searchable by barrio and outside the ranked catalog',()=>{
  const index=directory(data)
  assert.equal(new Set(rides.map(r=>r.source)).size,65)
  assert.equal(new Set(rides.map(r=>r.barrio)).size,37)
  for(const [i,v] of carouselViews.entries()){
    const r=rides[i]
    assert.equal(index.search(v.id)[0].label,v.item.label)
    assert.equal(simplify(districtAt(data,r.x,r.z)?.[0]||''),simplify(r.barrio))
    assert.ok(index.search('calesita '+r.barrio).some(p=>p.label===v.item.label))
  }
  assert.equal(index.search('carrusel')[0].note.startsWith('C01'),true)
  assert.equal(index.search('calesitas').length,rides.length)
  assert.equal(index.search('sortija').length,rides.length)
  assert.equal(index.search('carrousel siglo xviii')[0].label,'Carrousel Siglo XVIII')
  assert.equal(index.search('calesita belgrano r')[0].label,'Calesita Elsa')
  assert.equal(index.search('calesita parque las heras')[0].note.slice(0,3),'C40')
  assert.equal(index.search('calesita parque rivadavia')[0].note.slice(0,3),'C58')
})

test('street cameras face the deck from outside the gates and circular flight volumes',()=>{
  const solids=rides.map(rideOutline)
  for(const {item} of carouselViews){
    const {state}=atlasPoint(item,1.75,data)
    const dx=item.x-state.x,dz=item.z-state.z
    assert.ok(Math.abs(dx*Math.cos(state.yaw)+dz*Math.sin(state.yaw))<1e-6)
    assert.ok(dx*Math.sin(state.yaw)-dz*Math.cos(state.yaw)>5)
    assert.equal(hit(state,solids),null)
    assert.equal(hit({...state,x:item.x,z:item.z},solids),'Building')
    assert.equal(hit({...state,x:item.x,z:item.z,y:12},solids),null)
  }
  assert.equal(rideRoof(-11301.875,-4709.375,5.75),true)
  assert.equal(rideRoof(-11301.875,-4709.375,15.75),false)
})

test('fixed seats, moving horses and stationary rides have different motion',()=>{
  for(const p of rides){
    const a=movement(p,0),b=movement(p,1)
    assert.equal(a.spin,0)
    assert.equal(b.spin===0,p.quiet)
    assert.equal(b.lift!==0,p.style==='gallop'||p.tall)
    assert.ok(Math.abs(b.lift)<=.106)
    assert.deepEqual(movement(p,1),b)
  }
})

