import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {directory,activeListing,atSite,simplify} from '../src/atlas.ts'
import {fitBays} from '../src/bays.ts'
import {merchandise,shopTag} from '../src/shops.ts'
import {windowTypes,specialWindow} from '../src/shop-windows.ts'
import {glazing} from '../src/shopfront.ts'
import {atlasPoint,clearStreet} from '../src/navigation.ts'

const atlas=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
const index=directory(atlas)
test('the Corrientes corner has one view for its business and civic address',()=>{
  for(const q of ["McDonald's",'McDonalds Obelisco','McDonald’s Corrientes','Av Corrientes 992']){
    const result=index.search(q)[0]
    assert.deepEqual(result.view,[60,-3,2.18,.298])
    const {state}=atlasPoint(result,1.75,atlas)
    assert.equal(state.x,60)
    assert.equal(state.z,-3)
    assert.ok(Math.hypot(state.x-result.x,state.z-result.z)>17)
  }
  for(const id of [1991,613,1826,2244,2818,19947])assert.equal(index.search('P'+id)[0].site,id)
  assert.deepEqual(index.search('P40885'),[])
  const p=atSite(atlas,1991)
  assert.equal(p.site,1991)
  assert.equal(p.label,'McDonald’s')
})
test('closed records, unbranded fuel and pins on the monument do not become invented shop names',()=>{
  assert.equal(index.search('Cerrado Permanentemente').length,0)
  assert.equal(index.search('Bandera Blanca').length,0)
  assert.equal(atSite(atlas,16339).label,'Estación de servicio')
  assert.equal(activeListing(atlas.places[40885]),false)
  assert.equal(activeListing(atlas.places[1991]),true)
  assert.equal(atlas.places.filter((p,i)=>activeListing(p)&&atlas.redirects[i]===undefined).length,47129)
})
test('all twenty specialist windows have usable artwork and both variants draw',()=>{
  const art=createCanvas(320,320).getContext('2d')
  assert.equal(new Set(windowTypes).size,20)
  const hashes=new Set()
  for(const kind of windowTypes)for(const alt of [true,false]){
    art.clearRect(0,0,320,320)
    specialWindow(art,kind,()=>alt?.357:.72,alt)
    const image=art.getImageData(0,0,320,320).data
    assert.ok(image.every((v,i)=>i%4!==3||v===255),kind)
    const signature=image.reduce((v,t)=>Math.imul(v,31)+t|0,0)
    if(!alt)hashes.add(signature)
  }
  assert.equal(hashes.size,20)
})
test('specialty shops retain their own windows and use compatible doors',()=>{
  for(const [name,category,kind] of [
    ['Arias','hairdresser','salon'],['El Jevi','convenience','kiosk'],['RES','butcher','deli'],
    ['Flash Bike','bicycle','bikes'],['Gomería Carreño','car_repair','workshop'],
    ['Sport Club','sports_centre','fitness'],['El Molino','real_estate_service','property'],
    ['Laverap','laundry','laundry'],['Generación Óptica','optician','optics'],
    ['La Juvenil','pasta','pasta'],['Flores','furniture_store','furniture'],
  ]){
    assert.equal(merchandise(simplify(shopTag(name,category,'FARMACIA')),category),kind)
    assert.notEqual(glazing(kind,true,3),'aisle')
    assert.equal(glazing(kind,false,3),kind)
  }
  assert.equal(glazing('market',true,3),'aisle')
  assert.equal(glazing('hotel',true,3),'lobby')
})
test('two shops on the same wall share its width in geographic order without changing the directory',()=>{
  const raw=unpack('5-055-031A')
  function unpack(code){
    const rows=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/-1_-1.bin')))[1]
    return rows.filter(r=>r[10]===code&&[6652,20932].includes(r[6]))
  }
  assert.equal(raw.length,2)
  const saved=structuredClone(raw)
  const [a,b]=fitBays(raw,atlas).sort((a,b)=>a[1]-b[1])
  assert.equal(a[6],20932)
  assert.equal(b[6],6652)
  assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])>=(a[3]+b[3])/2-.01)
  assert.deepEqual(raw,saved)
  assert.ok(a[3]+b[3]<=raw[0][3])
})
test('a tree on the direct approach permits a lateral street view',()=>{
  const s={x:0,z:7.5,y:1.75,yaw:0,pitch:0}
  clearStreet(s,{x:0,z:0,site:8},point=>Math.abs(point.x)<1.4)
  assert.ok(Math.abs(s.x)>1.4&&s.z>5)
  assert.ok(Math.abs(s.yaw-Math.atan2(-s.x,s.z))<.0001)
})
test('service canopies have distinct cadastral parcels and valid pump islands',()=>{
  const stations=JSON.parse(readFileSync(new URL('../src/forecourts.json',import.meta.url)))
  assert.equal(new Set(stations.map(p=>p.lot)).size,225)
  assert.equal(stations.filter(r=>r.id===-1).length,36)
  for(const {id,rect,omit} of stations){
    assert.ok(rect.every(Number.isFinite)&&rect[3]>=5.49&&rect[4]>=5)
    if(id>=0)assert.equal(atlas.places[id][2],'fuel')
    for(const [,,h] of omit)assert.ok(h<=32)
  }
})
