import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {contains,directory,districtAt,parkViews,sector} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {rides} from '../src/roundabouts.ts'
const root=process.env.FLY_OUTPUT||'public/metro'
const load=id=>JSON.parse(gunzipSync(readFileSync(root+'/'+id+'.bin')))
const atlas=load('index')
const plazas=load('plazas')
const features=Object.values(plazas).flat()
const courts=['basket','tenis','futbol','voley','ping','padel']
const play=['slide','tower','seesaw','springy','sandpit','swing','climbingframe','roundabout']

test('every park feature streams with its sector and the layer reaches all 48 barrios',()=>{
  const cells=new Set(atlas.tiles.map(([x,z])=>x+'_'+z)),covered=new Set()
  let measured=0,estimated=0
  for(const [key,rows] of Object.entries(plazas)){
    assert.ok(cells.has(key))
    for(const [kind,u,v,angle,...etc] of rows){
      const x=u/4,z=v/4
      assert.equal(sector(x,z),key)
      assert.ok([u,v,angle,...etc].every(Number.isFinite))
      const barrio=districtAt(atlas,x,z)
      if(barrio)covered.add(barrio[0])
      if(kind==='rubber'||kind==='canil'){
        assert.ok(etc.length>=6&&etc.length%2===0)
      }else if(courts.includes(kind)){
        assert.ok(etc[0]>0&&etc[1]>=etc[0])
      }else if(play.includes(kind)){
        if(etc[0])estimated++
        else measured++
        for(const r of rides)assert.ok(Math.hypot(x-r.x,z-r.z)>r.r+1)
      }
    }
  }
  assert.equal(covered.size,48)
  assert.equal(features.length,4133)
  assert.equal(features.filter(row=>courts.includes(row[0])).length,657)
  assert.equal(measured,514)
  assert.equal(estimated,275)
})

test('park searches prioritize a feature inside a named ground and support accent-free queries',()=>{
  const index=directory(atlas)
  for(const [query,label,note] of [
    ['basquet las toscaneras','Las Toscaneras','Básquet'],
    ['ajedrez ricchieri','Ricchieri','Ajedrez'],
    ['hamacas saavedra lamas','Saavedra Lamas','Hamacas'],
    ['tobogan plaza irlanda','Irlanda','Tobogán'],
    ['futbol onega','Onega','Fútbol']
  ]){
    const first=index.search(query)[0]
    assert.ok(first.park&&first.label.includes(label)&&first.note.startsWith(note),query)
  }
  assert.ok(index.search('ajedrez Villa Devoto').filter(p=>p.park).length>=2)
  assert.equal(index.search('P707')[0].note,'Carhue 2970 · Approximate entrance')
})

test('park cameras face the feature and start clear of surveyed walls',()=>{
  const known=new Set(atlas.tiles.map(([i,j])=>i+'_'+j))
  const tiles=new Map()
  let count=0
  for(const {options} of parkViews)for(const {item,id} of options){
    const {state:p}=atlasPoint(item,1.75,atlas)
    const dx=item.x-p.x,dz=item.z-p.z
    assert.ok(dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw)>2,id)
    assert.ok(Math.abs(dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw))<.025,id)
    const key=sector(p.x,p.z)
    if(known.has(key)){
      if(!tiles.has(key))tiles.set(key,load(key)[0])
      for(const row of tiles.get(key))assert.equal(contains(row,3,p.x*2,p.z*2),false,id)
    }
    count++
  }
  assert.equal(count,974)
})

test('reviewed school gates retain the registry address, the chosen street and their sign',()=>{
  const rows=JSON.parse(readFileSync('scripts/school-gates.json'))
  assert.equal(rows.length,27)
  for(const [id,address,,,oldX,oldZ,wall,x,z,theta,,road,h,n] of rows){
    const school=atlas.places[id]
    assert.equal(school[4],address)
    assert.deepEqual(school.slice(6,9),[x,z,theta])
    assert.notDeepEqual([oldX,oldZ],[x,z])
    const fronts=load(sector(x/4,z/4))[1].filter(r=>r[6]===id)
    assert.equal(fronts.length,1)
    const r=fronts[0]
    assert.deepEqual([r[7],r[8],r[5]],[road,h,n])
    if(wall)assert.ok(h>0&&!n)
    if(n)assert.ok(address.includes(String(n)))
    else assert.ok(school[11])
    if(id===707)assert.equal(atlas.names[road],'CARHUE')
  }
})

