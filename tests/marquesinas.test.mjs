import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {directory,atSite,simplify,districtAt} from '../src/atlas.ts'
import {streetView} from '../src/navigation.ts'
import {shopStyle,merchandise} from '../src/shops.ts'
import {charcasFront} from '../src/charcas.ts'
import mounted from '../src/marquesinas.json' with {type:'json'}
import sameBranch from '../src/branch-views.json' with {type:'json'}

const unpack=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
const data=unpack('index'),db=directory(data)

test('local chains need the recorded business type as well as the name',()=>{
  for(const [name,kind,expected] of [
    ['Daniel','ice_cream','daniel'],['Helados Daniel','ice_cream','daniel'],
    ['Daniel','locksmith'],['Daniel','newsagent'],['Daniel','bakery'],
    ['Rex','paint','rex'],['Rex','pharmacy'],['Rex','theatre'],
    ['El Puente','cheese','puente'],['El Puente','furniture'],
    ['Patagonia','bank','patagonia'],['Patagonia','clothes'],
    ['Express','supermarket'],['Chungo','hardware'],['Alessandro','restaurant'],
    ['Buenos Aires Bakery','bakery','bakery'],['El Club de la Milanesa','restaurant','milanesa'],
    ['Tostado Café Club','cafe','tostado'],['Lave Rap','laundry','laverap']
  ])assert.equal(shopStyle(simplify(name),kind)?.id,expected,name+' '+kind)
  assert.equal(merchandise('empanadas','fast_food'),'empanadas')
  assert.equal(merchandise('granja','butcher'),'granja')
  assert.equal(merchandise('granja de flores','florist'),'flowers')
})

test('all mounted brands are reachable by barrio, including the curated walk',()=>{
  const seen=new Set()
  assert.equal(Object.keys(mounted).length,48)
  assert.equal(sameBranch.length,12)
  const secondary=new Set(sameBranch.flatMap(group=>group.slice(1)))
  for(const [area,ids] of Object.entries(mounted)){
    const q='Marquesinas '+area,rows=db.search(q)
    assert.deepEqual(new Set(rows.map(r=>r.site)),new Set(ids.filter(id=>!secondary.has(id))),area)
    for(const item of rows){
      assert.equal(item.shopTour,q)
      assert.ok(!seen.has(item.site))
      assert.equal(data.redirects[item.site],undefined)
      assert.equal(districtAt(data,item.x,item.z)[0],area)
      seen.add(item.site)
    }
  }
  assert.equal(seen.size,4072)
  assert.equal(seen.size+secondary.size,4085)
  assert.ok(seen.has(15577),'Café Martínez on Diagonal Norte')
  assert.deepEqual(db.search('Marquesinas Calzarte Boedo').map(p=>p.site),[20551])
  for(const ids of sameBranch)for(const id of ids){
    const p=data.places[id]
    assert.equal(simplify(p[4]),simplify(data.places[ids[0]][4]))
    assert.equal(db.search('P'+id)[0].site,id)
  }
  assert.deepEqual(db.search('Marquesinas San Juan 3599').map(p=>p.site),[40778])
  const walk=db.search('Marquesinas')
  assert.equal(walk.length,16)
  assert.equal(walk[0].site,13886)
  for(const item of walk){
    assert.ok(seen.has(item.site))
    const {x,z,yaw}=streetView(item,data)
    const distance=Math.hypot(item.x-x,item.z-z)
    assert.ok(distance>2&&distance<18)
    assert.ok((Math.sin(yaw)*(item.x-x)-Math.cos(yaw)*(item.z-z))/distance>.98)
  }
  const branches=db.search('Marquesinas Daniel')
  assert.ok(branches.length>40)
  assert.ok(branches.every(place=>/Daniel/.test(place.label)))
  assert.deepEqual(db.search('Marquesinas Charcas 2601').map(p=>p.site),[13886])
  assert.equal(db.search('Marquesinas Rex').some(r=>data.places[r.site][2]==='pharmacy'),false)
})

test('the Charcas corner, both neighbors, search and the archive use the same doors',()=>{
  const rows=unpack('-6_-3')[1].filter(r=>r[10]==='15-128-034A')
  const before=structuredClone(rows)
  for(const id of [13886,19472,21537]){
    const door=charcasFront(rows.find(r=>r[6]===id))
    const target=atSite(data,id),eye=streetView(target,data)
    assert.deepEqual([door[0]/4,door[1]/4,-door[2]*.001],[target.x,target.z,target.yaw])
    assert.ok(Math.abs(Math.atan2(target.x-eye.x,eye.z-target.z)-eye.yaw)<.0001)
  }
  assert.deepEqual(before,rows)
  assert.equal(db.search('Charcas 2601')[0].site,13886)
  const corner=atSite(data,13886)
  assert.equal(corner.x,(-8122-8099)/8)
  assert.equal(corner.z,(-4229-4235)/8)
})
