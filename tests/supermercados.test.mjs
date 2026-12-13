import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {directory,districtAt,siteLink} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {supermercados,supermarkets,superAliases,superNext,superVisit} from '../src/supermercados.ts'
import {superPlan,superStreet,flightSuper,flightExtras} from '../src/super-front.ts'
import {superLettering} from '../src/super-art.ts'
import {flightStores} from '../src/flight-shops.ts'

const read=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
const data=read('index')
data.corners=read('corners')
const {search}=directory(data)

test('Each branch has a unique SEPA code, door, street camera and descent from low flight',()=>{
  const all=search('Sucursales'),route=search('Supermercados de barrio'),air=search('Supermercados desde arriba')
  assert.equal(all.length,582)
  assert.equal(supermarkets.size,582)
  assert.equal(new Set(supermercados.map(p=>p.code)).size,582)
  assert.equal(new Set(supermercados.map(p=>p.lot)).size,582)
  assert.equal(route.length,48)
  assert.equal(new Set(route.map(p=>districtAt(data,p.x,p.z)[0])).size,48)
  assert.deepEqual(air.map(p=>p.lookout),route.map(p=>p.lookout+'A'))
  assert.equal(search('Supermercados de Devoto').length,12)
  assert.equal(search('Sucursales desde arriba Devoto').length,12)
  assert.equal(superAliases.size,10)
  assert.equal(supermercados.filter(p=>p.bay).length,26)
  assert.equal(supermercados.filter(p=>p.form).length,363)
  assert.equal(new Set(supermercados.filter(p=>p.form).map(p=>p.barrio)).size,48)
  for(const [i,p] of supermercados.entries()){
    const street=superVisit(p),high=superVisit(p,true)
    assert.equal(districtAt(data,p.x,p.z)?.[0],p.barrio,p.id)
    assert.equal(all[i].lookout,p.id)
    assert.deepEqual(siteLink(data,'#'+p.id.toLowerCase()),street)
    assert.deepEqual(siteLink(data,'#'+p.id+'A'),high)
    assert.deepEqual(superNext(high.lookout),street)
    assert.equal(superNext(p.id).lookout,all[(i+1)%all.length].lookout)
    if(p.site>0)assert.deepEqual(siteLink(data,'#P'+p.site),street)
    if(p.alias)assert.deepEqual(siteLink(data,'#P'+p.alias),street)
    for(const item of [street,high]){
      const {state}=atlasPoint(item,1.75,data)
      const dx=p.x-state.x,dz=p.z-state.z
      assert.ok(Math.hypot(dx,dz)>=3.5,p.id)
      assert.ok(Math.abs(dx*Math.cos(state.yaw)+dz*Math.sin(state.yaw))<.001,p.id)
      assert.ok(item===high?state.y>=6&&state.pitch<0:state.y===1.75,p.id)
    }
  }
})

test('The doors on Sanabria and the two corner entrances have their own lookup and orientation',()=>{
  for(const [term,id] of Object.entries({'Carrefour Beiró 3345':'SM001','Carrefour Beiró 3335':'SM001',
    'Coto Sanabria 3320':'SM002','Carrefour Chivilcoy 3840':'SM003','Carrefour Market Beiró 5204':'SM004',
    'Día Sanabria 2930':'SM006','Sanabria 2930':'SM006','Av. San Martín 5930':'SM007',
    'Coto Lope de Vega 2503':'SM011','SM012A':'SM012A'})){
    assert.equal(search(term)[0]?.lookout,id,term)
  }
  assert.equal(siteLink(data,'#P6145').label,'Vidriera de autos')
  assert.equal(search('Supermercados Villa Devoto').some(s=>s.site===6145),false)
  assert.ok(Math.hypot(supermarkets.get(29300).x+13052.375,supermarkets.get(29300).z-396.375)<.01)
  assert.equal(supermarkets.get(26459).a,0)
  assert.equal(supermarkets.get(3418).w,34.16)
  assert.equal(siteLink(data,'#SM000'),undefined)
  assert.equal(siteLink(data,'#SM001B'),undefined)
})

test('Every fascia and door fits its bay and every airborne plate agrees with the street',()=>{
  const check=(x,y,z,w,h)=>assert.ok(Number.isFinite(x+y+z+w+h)&&w>0&&h>0)
  let boxes=0
  const batch=new Proxy({box(x,y,z,w,h,d,tint,a){
    check(x,y,z,w,h)
    assert.ok(d>0&&Number.isFinite(a+d)&&tint)
    boxes++
  }},{get:(obj,k)=>obj[k]??(()=>{})})
  const panes={add(x,y,z,a,w,h){check(x,y,z,w,h)},print(x,y,z,a,w,h){check(x,y,z,w,h)}}
  const air=new Map(),paint=createCanvas(512,64).getContext('2d')
  for(const cell of new Set(supermercados.map(p=>p.cell))){
    const plates=[]
    for(const _ of flightStores(batch,data,cell,plates)){}
    flightExtras(cell,batch,data,panes,plates)
    for(const s of plates)if(supermarkets.has(s.site)){
      assert.ok(!air.has(s.site))
      air.set(s.site,s)
    }
  }
  assert.equal(air.size,582)
  for(const p of supermercados){
    const {door,bay,shift,head}=superPlan(p)
    assert.ok(Math.abs(door)+bay/2<=p.w/2,p.id)
    assert.ok(head>0&&Math.abs(shift)+head/2<=p.w/2,p.id)
    const labels=[],before=boxes
    const [x,z,kind]=p.bay??[0,0,0]
    assert.ok(superStreet(batch,data,panes,labels,p.lot,p.site,x,z,kind))
    assert.ok(boxes-before>15,p.id)
    const matches=labels.filter(t=>t.name===p.label)
    assert.equal(matches.length,1,p.id)
    const s=matches[0],a=air.get(p.site)
    assert.equal(a.name,s.name,p.id)
    assert.equal(a.theme,s.theme,p.id)
    for(const k of ['x','z','y','a','width','h'])assert.ok(Math.abs(a[k]-s[k])<.00051,p.id+' '+k)
    paint.save()
    assert.ok(superLettering(paint,64*s.width/s.h,s))
    paint.restore()
    if(p.site>0)assert.ok(flightSuper(p.site,batch,data,panes))
    if(p.bay)assert.equal(superStreet(batch,data,panes,[],p.lot,p.site,x+1,z,kind),false)
  }
})
