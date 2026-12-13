import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {atSite,siteLink,directory,districtAt} from '../src/atlas.ts'
import {portals,portalCells} from '../src/portales.ts'
import {portalStreet,flightPortals} from '../src/portal-front.ts'
import {streetView} from '../src/navigation.ts'
import gates from '../src/colegio-views.json' with {type:'json'}

const read=cell=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+cell+'.bin')))
const city=read('index')
const {search}=directory(city)
test('School approaches cover the whole registry and preserve the 997 earlier studies',()=>{
  const places=Object.keys(city.schools).map(Number)
  const newer=[...portalCells.values()].flat().map(p=>p.site)
  assert.equal(portals.size,756)
  assert.equal(newer.length,817)
  assert.deepEqual([...newer,...Object.keys(gates).map(Number)].sort((a,b)=>a-b),places)
  const stops=search('Colegios desde arriba')
  assert.equal(stops.length,48)
  assert.equal(new Set(stops.map(p=>districtAt(city,p.x,p.z)?.[0])).size,48)
  const tours=city.districts.flatMap(([name])=>search('Colegios desde arriba '+name))
  assert.deepEqual(tours.map(t=>t.site).sort((a,b)=>a-b),places)
  assert.equal(search('Escuelas desde arriba Devoto').length,51)
  for(const {site,lookout} of tours){
    const key='P'+site+'A',item=siteLink(city,'#'+key)
    assert.equal(lookout,key)
    assert.equal(item.site,site)
    assert.ok(item.eye>4&&item.view.every(Number.isFinite)&&item.view[3]<0,key)
  }
  assert.equal(siteLink(city,'#P10726A'),undefined)
})
test('Street and air passes pin the same primary lettering and stay finite',()=>{
  const boxes=[],glass={add(){}},batch={box(...args){boxes.push(args)}}
  let count=0
  for(const [cell,rows] of portalCells){
    const air=[]
    flightPortals(cell,batch,city,glass,air)
    const raw=read(cell)[1]
    for(const p of rows){
      if(!('style' in p))continue
      const row=raw.find(r=>r[6]===p.site)
      assert.ok(row,'P'+p.site)
      const street=[]
      assert.ok(portalStreet(batch,city,glass,street,p.site,row[10],row[0],row[1]),'P'+p.site)
      assert.deepEqual(air.find(q=>q.site===p.site),street.find(q=>q.site===p.site))
      assert.ok(street.some(q=>q.site===p.site&&q.school&&q.name))
      count++
    }
    assert.ok(boxes.every(b=>b.slice(0,6).every(Number.isFinite)&&b.slice(3,6).every(d=>d>0)),cell)
    boxes.length=0
  }
  assert.equal(count,756)
})
test('Devoto schools keep the old pin for imports and the physical gate for the camera',()=>{
  const old=atSite(city,1527),gate=siteLink(city,'#P1527')
  assert.equal(old.x,-11645.5)
  assert.equal(gate.x,-11662.5)
  assert.equal(gate.z,-1486)
  assert.equal(portals.get(1527).smp,'83-148-023')
  assert.equal(portals.get(1527).door,3674)
  for(const id of [1527,1773,583,610,1232]){
    const p=siteLink(city,'#P'+id+'A'),v=streetView(p,city)
    assert.equal(v.x,p.view[0])
    assert.ok(Math.hypot(v.x-p.x,v.z-p.z)>4)
  }
})
