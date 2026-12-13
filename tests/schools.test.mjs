import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {directory,districtAt,atSite,listedSite,schoolNames} from '../src/atlas.ts'
import {reviewed,districtSchools,schoolFinish,campusLabels,schoolTitle} from '../src/education.ts'
import {atlasPoint,streetView} from '../src/navigation.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
const data=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
const archive=JSON.parse(readFileSync('scripts/school-records.json'))
const joined=JSON.parse(readFileSync('scripts/school-aliases.json'))
const db=directory(data)

test('Escuelas por barrio takes one to a different documented entrance in each barrio',()=>{
  const stops=db.search('Escuelas por barrio')
  assert.deepEqual(stops.map(t=>t.site),districtSchools)
  assert.deepEqual(db.search('Escuelas porteñas'),stops)
  assert.deepEqual(db.search('school tour'),stops)
  assert.equal(stops.length,48)
  assert.deepEqual(new Set(stops.map(t=>districtAt(data,t.x,t.z)[0])),new Set(data.districts.map(r=>r[0])))
  for(const t of stops){
    assert.ok(t.schoolTour&&t.label&&!t.label.startsWith('-'))
    assert.equal(atlasPoint(t,1.75,data).state.y,1.75)
    assert.equal(atlasPoint(t,700,data).state.y,700)
    assert.equal(db.search('P'+t.site)[0].schoolTour,undefined)
  }
})
test('former duplicate listings still resolve by name and by place code',()=>{
  assert.equal(joined.length,52)
  for(const [old,gate,name,address] of joined){
    assert.equal(data.redirects[old],gate)
    assert.equal(data.places[old][3],name)
    assert.ok(data.schools[gate][4].includes(name))
    assert.equal(data.places[gate][4],address)
    for(const q of [name,'P'+old]){
      const entry=db.search(q)[0]
      assert.equal(entry.site,gate,q)
      assert.deepEqual(streetView(entry,data),streetView(listedSite(data,gate),data))
    }
  }
})
test('school numbers and school districts are scoped to the correct programme',()=>{
  for(const [q,id] of [['Escuela 1 DE 1',0],['Técnica 1 DE 4',134],['Normal 2',223],['Escuela de Comercio 26',25],['Normal Superior 6 DE 2',69]]){
    assert.equal(db.search(q)[0].site,id,q)
  }
  assert.equal(schoolTitle('PROGRAMA PRIMERA INFANCIA'),undefined)
  assert.equal(schoolTitle('JIN B DE 18'),undefined)
  const labels=id=>campusLabels(id,schoolNames(data.places[id][3],data.schools[id]),'')
  assert.match(labels(134).heading,/TÉCNICA Nº 1/)
  assert.equal(labels(134).label,'INGENIERO OTTO KRAUSE')
  assert.equal(labels(223).label,'MARIANO ACOSTA')
})
test('survey features, broad palettes and authored finishes retain their separate sources',()=>{
  assert.deepEqual(Object.keys(data.schoolFacades),Object.keys(data.schools))
  assert.equal(new Set(reviewed.map(r=>r[0])).size,53)
  assert.equal(Object.keys(archive).length,52)
  const custom=new Set([0,144,1232])
  for(const [id,type,wall,base,trim,sash,levels,bays,description] of reviewed){
    const result=schoolFinish(id,data.schools[id],data.schoolFacades[id])
    assert.deepEqual(result,{type,wall:'#'+wall,base:'#'+base,trim:'#'+trim,sash:'#'+sash,levels,bays})
    assert.ok(description.length>12)
    custom.add(id)
    if(id===134)continue
    const [smp,date,source]=archive[id]
    assert.match(smp,/^\d{3}-\d{3}[A-Z]?-\d{3}[A-Z]?$/)
    assert.match(date,/^\d\d\/\d\d\/(199[6-9]|200\d|2010)$/)
    assert.ok(source.length>4)
  }
  let fits=0,hints=0
  for(const [k,r] of Object.entries(data.schoolFacades)){
    const id=Number(k)
    assert.ok(r.length===7&&r.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=[260,2048,1,1,9,7,1][i]))
    assert.ok(r[1]>0)
    fits+=r[2]
    const finish=schoolFinish(id,data.schools[id],r)
    if(!custom.has(id)&&r[4])hints++
    if(!custom.has(id)&&!r[2])assert.equal(finish.type,'gate')
    for(const key of ['wall','base','trim','sash'])assert.match(finish[key],/^#[\dA-F]{6}$/i)
  }
  assert.equal(fits,1330)
  assert.equal(hints,571)
})
test('each new school camera looks toward its own gate and starts outside it',()=>{
  assert.equal(Object.keys(data.schoolViews).length,1811)
  assert.match(atSite(data,1577).note,/Approximate entrance/)
  for(const k in data.schools){
    if([0,144,1232].includes(+k))continue
    const t=atSite(data,+k)
    const {x,z,yaw,pitch}=streetView(t,data)
    assert.deepEqual([x,z,yaw,pitch],data.schoolViews[k])
    const dx=t.x-x,dz=t.z-z,d=Math.hypot(dx,dz)
    assert.ok(d>3&&d<27&&pitch>0&&pitch<.46,k)
    assert.ok((dx*Math.sin(yaw)-dz*Math.cos(yaw))/d>.95,k)
  }
})

