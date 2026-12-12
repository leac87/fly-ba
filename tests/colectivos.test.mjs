import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {network,positions,callAt,poseAt,dwell,trafficLane} from '../src/bus-service.ts'
import {busViews,districtAt,directory,medianBay,stopPlacement} from '../src/atlas.ts'
const load=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
const data=load('index')
data.buses=load('colectivos')
const trips=network(data.buses)

test('route legs are continuous and timed in metres across the whole collection',()=>{
  assert.equal(new Set(data.buses.map(a=>a[1])).size,118)
  assert.equal(new Set(data.buses.map(a=>a[0])).size,230)
  assert.equal(trips.length,493)
  let calls=0
  for(const tr of trips){
    assert.ok(tr.route[2]&&tr.route[3])
    assert.ok(tr.duration>0&&tr.spacing>0)
    for(let i=1;i<tr.along.length;i++)assert.ok(tr.along[i]>tr.along[i-1]&&tr.along[i]-tr.along[i-1]<150)
    for(const {d,t,leave} of tr.times.slice(1,-1)){
      assert.equal(callAt(tr,t+2).open,1)
      assert.equal(callAt(tr,leave).open,0)
      assert.ok(Math.abs(leave-t-dwell)<.00001)
      assert.equal(callAt(tr,leave).d,d)
      assert.ok(d>callAt(tr,t-.5).d&&d<callAt(tr,leave+.5).d)
      const p=poseAt(tr,d)
      assert.ok(Number.isFinite(p.x+p.z+p.angle))
      calls++
    }
  }
  assert.equal(calls,8764)
})

test('each street launch finds the selected service with doors open in the right barrio',()=>{
  const seen=new Set()
  for(const {id,item,line} of busViews){
    const [x,z,yaw]=item.view
    const [a]=positions(trips,54,x,z,860,item.bus,0)
    assert.ok(a,id)
    assert.equal(a.trip.route[0],item.bus[0],id)
    assert.equal(a.trip.route[1],line,id)
    assert.equal(a.trip.part,item.bus[1],id)
    assert.equal(a.open,1,id)
    const dist=Math.hypot(a.x-x,a.z-z)
    assert.ok(dist>9&&dist<18,id)
    assert.ok(Math.hypot(a.x-item.x,a.z-item.z)<.015,id)
    assert.ok(((a.x-x)*Math.sin(yaw)-(a.z-z)*Math.cos(yaw))/dist>.95,id)
    const barrio=districtAt(data,item.x,item.z)[0]
    assert.equal(item.note,'Colectivo · '+barrio)
    seen.add(barrio)
  }
  assert.equal(seen.size,48)
  assert.equal(busViews.length,data.buses.length)
})

test('local expressions, line numbers, termini and barrio queries find a colectivo',()=>{
  const listing=directory(data)
  for(const key of ['Línea 152','bus 152','colectivo 152','bondi 152']){
    assert.deepEqual(listing.search(key).map(a=>a.label),['Línea 152 · La Boca','Línea 152 · Olivos'])
  }
  assert.equal(listing.search('Colectivo 59 Munro')[0].bus[0],3807303)
  assert.ok(listing.search('colectivo Caballito').some(a=>a.bus&&/Caballito/i.test(a.note)))
  assert.equal(listing.search('Corrientes 992')[0].bus,undefined)
})

test('parking respects both ends of a car on the edge of a bus lane',()=>{
  const near=trafficLane([[1,3,'Test','red',0,[[[-600,-1200,-600,1200],[1200]]]]])
  assert.ok(near(-55,-10,0,1))
  assert.ok(!near(-55,-30,0,1))
  const occupied=trafficLane([[1,3,'Test','red',0,[[[-600,-1200,-600,1200],[850]]]]])
  assert.equal(occupied(-60,56,0,1),true)
  assert.equal(occupied(-56.4,53,-1,0),true)
  assert.equal(occupied(-56.4,53,0,1),false)
  const check=trafficLane(data.buses)
  for(const {item} of busViews)assert.ok(check(item.x,item.z,0,1))
})

test('the two Metrobus boarding edges are clear of line 59 and face its doors',()=>{
  for(const id of [3807303,3807504]){
    const trip=trips.find(t=>t.route[0]===id&&t.minZ<0&&t.maxZ>0)
    const sign=id===3807303?-1:1
    const bay=medianBay(2,sign*42,-640,sign*1571)
    for(let d=0;d<trip.along.at(-1);d+=1){
      const {x,z}=poseAt(trip,d)
      if(Math.abs(z)<60)assert.ok(x*sign>21)
      if(Math.abs(z+160)<14)assert.ok((x-bay.x)*Math.sin(bay.a)>3.1)
    }
  }
  assert.equal(medianBay(2,824,320,1500),undefined)
})

test('busway surfacing and moved boarding furniture use consistent units',()=>{
  let compact=0,omitted=0,shifted=0
  for(const [kind,x,z,a,name] of Object.values(data.civic).flat()){
    const point=stopPlacement(kind,x,z,a)
    if(!point){
      assert.equal(kind,5)
      assert.equal(name,'')
      omitted++
    }else if(point.compact){
      assert.equal(kind,2)
      assert.ok(name)
      compact++
    }else if(!point.median&&Math.hypot(point.x-x/4,point.z-z/4)>.01){
      assert.ok(Math.hypot(point.x-x/4,point.z-z/4)<6.6)
      shifted++
    }
  }
  assert.equal(stopPlacement(5,-41795,-6990,-980),undefined)
  assert.ok(stopPlacement(6,-41862,-6998,2162))
  assert.deepEqual([compact,omitted,shifted],[8,81,453])
  const fill=load('busways')
  assert.equal(fill.length,4233)
  for(const [layer,x,z,u,v] of fill){
    assert.ok(layer===1||layer===2)
    const l=Math.hypot(x-u,z-v)/10
    assert.ok(l>0&&l<150)
  }
})

