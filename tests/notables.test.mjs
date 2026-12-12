import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {directory,districtAt,sector} from '../src/atlas.ts'
import {cafes,joinCafeBays,returns} from '../src/notables.ts'
import {atlasPoint} from '../src/navigation.ts'
import {curbViews} from '../src/curb-views.ts'
import {parkedCar} from '../src/parked.ts'
import {Batch} from '../src/shapes.ts'
import {Group} from 'three'
import seating from '../src/terraces.json' with {type:'json'}

const root=process.env.FLY_OUTPUT||'public/metro'
const load=k=>JSON.parse(gunzipSync(readFileSync(root+'/'+k+'.bin')))
const data=load('index'),list=directory(data)

test('historic cafés resolve by name, public site ID and barrio',()=>{
  const matches=list.search('bares notables')
  assert.equal(matches.length,74)
  assert.equal(new Set(matches.map(d=>d.site)).size,cafes.length)
  assert.equal(new Set(cafes.map(b=>b[1])).size,74)
  assert.equal(new Set(matches.map(d=>districtAt(data,d.x,d.z)[0])).size,24)
  const inSanTelmo=list.search('bar notable San Telmo')
  assert.equal(inSanTelmo.length,6)
  for(const d of inSanTelmo)assert.equal(districtAt(data,d.x,d.z)[0],'San Telmo')
  for(const [site,,name] of cafes){
    const [byId]=list.search('P'+site)
    assert.equal(byId.label,name)
    assert.ok(byId.note.startsWith('Bar notable'))
    const search=list.search(name)
    assert.ok(search.find(p=>p.site===site),name)
    if(name!=='9 de Julio')assert.equal(search[0].site,site,name)
    for(const level of [1.75,135,700,3000]){
      const {scout,state}=atlasPoint(byId,level,data)
      assert.equal(scout,level===1.75)
      assert.ok([state.x,state.y,state.z,state.yaw,state.pitch].every(Number.isFinite))
      assert.equal(state.y,level)
    }
  }
  assert.equal(list.search('9 de Julio')[0].label,'Subte 9 de Julio')
  assert.equal(list.search('notables café las violetas')[0].site,2575)
})

test('corner extensions dress only vacant frontages on the same parcel',()=>{
  const cells=new Set()
  for(const id of returns.values()){
    const p=data.places[id]
    cells.add(sector(p[6]/4,p[7]/4))
  }
  const rows=[...cells].flatMap(cell=>joinCafeBays(load(cell)[1]))
  for(const [pos,id] of returns){
    const edge=rows.find(r=>r[0]+'/'+r[1]===pos)
    assert.ok(edge,pos)
    assert.equal(edge[6],-1)
    assert.equal(edge[10],rows.find(r=>r[6]===id)[10])
  }
})

test('terraces stream from named fronts in all 48 barrios',()=>{
  const coverage=new Set(),sources=[0,0,0,0]
  let n=0
  for(const [id,[source,...pairs]] of Object.entries(seating)){
    const p=data.places[id]
    assert.equal(data.redirects[id],undefined)
    assert.ok(p.length>=10)
    assert.ok(pairs.length>0&&pairs.length%2===0)
    assert.ok(pairs.every(Number.isInteger))
    coverage.add(districtAt(data,p[6]/4,p[7]/4)?.[0])
    sources[source]++
    for(let i=0;i<pairs.length;i+=2){
      assert.ok(pairs[i+1]>=116&&pairs[i+1]<=357)
      for(let j=0;j<i;j+=2)assert.ok(Math.abs(pairs[i]-pairs[j])>=185)
      n++
    }
  }
  assert.equal(coverage.size,48)
  assert.deepEqual(sources,[1235,298,583,5])
  assert.ok(!seating[14933]&&!seating[32005])
  assert.equal(n,4701)
})

test('protect the street launch point and sightline for every named entrance',()=>{
  const occupied=curbViews(data)
  assert.equal(occupied,curbViews(data))
  let views=0
  for(const [site,p] of data.places.entries()){
    if(p.length<10||data.redirects[site]!==undefined)continue
    const [point]=list.search('P'+site)
    if(!point)continue
    const {state:s}=atlasPoint(point,1.75,data)
    assert.ok(occupied(s.x,s.z,false))
    assert.ok(occupied(s.x,s.z,true))
    assert.ok(occupied(s.x+Math.sin(s.yaw)*1.5,s.z-Math.cos(s.yaw)*1.5,true))
    views++
  }
  assert.ok(views>42000)
  assert.equal(occupied(45000,45000,true),false)
})

test('each parked silhouette reuses a body and trim mesh across paint colours',()=>{
  const group=new Group(),batch=new Batch()
  for(let style=0;style<3;style++)for(const color of ['#ffffff','#402222'])parkedCar(batch,0,0,0,color,style)
  batch.mount(group)
  assert.equal(group.children.length,6)
  for(const mesh of group.children){
    assert.equal(mesh.count,2)
    const g=mesh.geometry
    assert.ok(g.attributes.position.array.every(Number.isFinite))
    if(mesh.material.vertexColors)assert.equal(g.attributes.position.count,g.attributes.color.count)
    g.computeBoundingBox()
    const {min,max}=g.boundingBox
    assert.ok(min.z>=-2.2&&max.z<=2.2&&min.x>=-1.045&&max.x<=1.045)
  }
})
