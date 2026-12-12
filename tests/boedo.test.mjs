import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {atSite,siteLink} from '../src/atlas.ts'
import {boedoCell,boedoRow,boedoFronts} from '../src/boedo.ts'
import {streetView} from '../src/navigation.ts'
import {parcelPicker} from '../src/parcel-view.ts'
import {boedoSidewalk,sidewalkStyle} from '../src/vereda.ts'
import {perfumery} from '../src/boutiques.ts'
import {glazing} from '../src/shopfront.ts'

const file=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
const data=file('index'),tile=file(boedoCell)

test('site links reach the same entrances as Explore and respect redirects and closures',()=>{
  for(const id of [14486,20551,20540,1991,613])assert.deepEqual(siteLink(data,'#p'+id),atSite(data,id))
  for(const hash of ['#P99999','#P1?x=1','P14486','#D02','#P-1','#P123456',''])assert.equal(siteLink(data,hash),undefined)
  const [from,to]=Object.entries(data.redirects)[0]
  assert.deepEqual(siteLink(data,'#P'+from),atSite(data,to))
  assert.equal(siteLink({...data,places:[[0,0,'shoe_store','Cerrado permanentemente','',3]],redirects:{}},'#P0'),undefined)
})

test('shoe and perfume aisles follow the tenant and leave pharmacy counters alone',()=>{
  assert.equal(perfumery('pigmento','cosmetics','pigmento'),true)
  assert.equal(perfumery('perfumeria'),true)
  assert.equal(perfumery('farmacia y perfumeria'),false)
  assert.equal(perfumery('perfumeria','pharmacy'),false)
  assert.equal(glazing('shoes',true,2),'shoe-aisle')
  assert.equal(glazing('fragrance',true,3),'fragrance-aisle')
  assert.equal(glazing('shoes',false,2),'shoes')
  assert.equal(glazing('fragrance',false,2),'fragrance')
})

test('three distinct addresses on Boedo share camera, frontage and archive coordinates',()=>{
  const rows=structuredClone(tile[1])
  const photos=boedoRow.map(s=>structuredClone(data.places[s.id]))
  boedoFronts(data,rows)
  assert.deepEqual(rows,tile[1])
  assert.deepEqual(photos,boedoRow.map(s=>data.places[s.id]))
  for(const [id,door,smp] of [[20551,831,'36-128-037'],[20540,825,'36-128-038'],[14486,819,'36-128-039']]){
    const target=atSite(data,id)
    const eye=streetView(target,data)
    const front=rows.find(r=>r[6]===id)
    assert.deepEqual([front[5],front[10]],[door,smp])
    assert.deepEqual([target.x,target.z],[front[0]/4,front[1]/4])
    const dx=target.x-eye.x,dz=target.z-eye.z
    assert.ok(Math.hypot(dx,dz)>8&&Math.hypot(dx,dz)<13)
    assert.ok((dx*Math.sin(eye.yaw)-dz*Math.cos(eye.yaw))/Math.hypot(dx,dz)>.999)
    for(const focus of [undefined,id]){
      const picker=parcelPicker(eye,focus,data)
      picker.consider(rows)
      assert.equal(picker.selected()?.[10],smp)
    }
  }
  assert.deepEqual(rows.filter(r=>r[10]==='36-128-039').map(r=>r[5]).sort(),[817,819,821])
})

test('the tiled strip and tree band partition three measured pavements without gaps',()=>{
  const area=p=>p.reduce((sum,x,i)=>i%2?sum:sum+x*p[(i+3)%p.length]-p[i+1]*p[(i+2)%p.length],0)/200
  let n=0
  const profiles=new Set()
  for(const p of tile[3]){
    const split=boedoSidewalk(p)
    const {tint,finish}=sidewalkStyle(p[0],p[1])
    assert.match(tint,/^#[a-f\d]{6}$/i)
    profiles.add(finish)
    if(!split)continue
    const {curb,tiles}=split
    assert.ok(Math.abs(area(curb)+area(tiles)-area(p))<.00001)
    assert.ok(Math.abs(area(curb)/area(p)-.21)<.01)
    assert.deepEqual([...curb.slice(2,6)],[...tiles.slice(0,2),...tiles.slice(6)])
    n++
  }
  assert.deepEqual(profiles,new Set([1,5,8,9,10]))
  assert.equal(n,3)
})
