import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {ShapeUtils} from 'three'
import {cutouts,roofFaces} from '../src/cutouts.ts'
import {playfields} from '../src/fields.ts'
import {youthPark,halls} from '../src/olympic-park.ts'
import {contains,directory,sportViews,districtAt,sector} from '../src/atlas.ts'
import {Batch} from '../src/shapes.ts'
import {hit} from '../src/flight.ts'
import {scoutNear} from '../src/flight-resolution.ts'

test('free camera preserves street clearance and resolves adjoining surfaces from above',()=>{
  for(const h of [1.75,7,42,66])assert.equal(scoutNear(h),.09)
  assert.ok(scoutNear(135)<.4)
  for(const h of [320,487,700,3000]){
    const near=scoutNear(h)
    const step=(1/near-1/28000)*(1.5*h)**2/(2**24-1)
    assert.ok(step<.007)
    assert.ok(near<h-270)
  }
})

const atlas=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
const {fields}=atlas
const inside=(p,x,z)=>contains(p,0,x/2,z/2)
test('mapped circuit boundaries leave the surveyed infields open, including the Palermo chute',()=>{
  assert.equal(fields.tracks.length,19)
  assert.equal(Object.keys(fields.events).length,80)
  const count={polygons:0,strips:0}
  const sheet={
    polygon(p,h,tint,s,finish,holes=[]){
      count.polygons++
      assert.match(tint,/^#[a-f\d]{6}$/)
      const path=cutouts([p],s)[0],inner=cutouts(holes,.25)
      const points=[...path,...inner.flat()]
      const expected=Math.abs(ShapeUtils.area(path))-inner.reduce((sum,r)=>sum+Math.abs(ShapeUtils.area(r)),0)
      const area=roofFaces(path,inner).reduce((sum,tri)=>sum+Math.abs(ShapeUtils.area(tri.map(i=>points[i]))),0)
      assert.equal(area,expected)
    },
    strip(x,z,u,v,width,y,tint){
      assert.ok([x,z,u,v,width,y].every(Number.isFinite)&&width>0)
      assert.match(tint,/^#[a-f\d]{6}$/)
      count.strips++
    }
  }
  playfields(fields,atlas.areas,new Batch(),()=>sheet)
  assert.ok(count.polygons>300&&count.strips>1500)
  for(const [tone,lanes,w,outer,inner] of fields.tracks){
    assert.ok(w>0)
    for(let i=0;i<inner.length;i+=2)assert.ok(inside(outer,inner[i],inner[i+1]))
    if(tone===0)assert.equal(lanes,8)
    if(tone===7)assert.ok(outer.includes(-4728*4))
  }
})
test('54 flagsticks stand on greens, including the reversed opening hole in Palermo',()=>{
  let count=0
  for(const [idx,[pins,surfaces]] of Object.entries(fields.golf)){
    assert.equal(atlas.areas[idx][0],'golf_course')
    for(const [x,z] of pins){
      assert.ok(surfaces.some(([type,p])=>type===1&&inside(p,x,z)))
      assert.ok(!surfaces.some(([type,p])=>type===2&&inside(p,x,z)))
      count++
    }
  }
  assert.equal(count,54)
  assert.deepEqual(fields.golf[1109][0][0],[-18820,-22465])
  const cells=new Set(atlas.tiles.map(([i,j])=>i+'_'+j))
  for(const [cell,rows] of Object.entries(fields.crowns)){
    assert.ok(cells.has(cell))
    for(const [x,z] of rows)assert.equal(sector(x/2,z/2),cell)
  }
})
test('five Olympic sports halls and annex have collision, with clearance under the covered paths',()=>{
  const solids=[]
  youthPark(new Batch(),solids)
  for(const [x,z,,,,height] of halls)assert.equal(hit({x,z,y:height/2},solids),'Building')
  for(const {x,z,minY,h} of solids.filter(p=>p.minY)){
    assert.ok(minY>3)
    assert.equal(hit({x,z,y:1.75},solids),null)
    assert.equal(hit({x,z,y:h},solids),'Building')
  }
  const find=directory(atlas)
  assert.equal(find.search('Pistas y campos').length,20)
  assert.equal(find.search('Golf Palermo').length,2)
  assert.equal(find.search('Pistas CeNARD').length,3)
  for(const {id,item} of sportViews){
    assert.deepEqual(find.search(id),[item])
    const {x,z,eye:y}=item
    assert.ok(item.note.includes(districtAt(atlas,x,z)[0]))
    assert.equal(hit({x,z,y},solids),null)
  }
})
