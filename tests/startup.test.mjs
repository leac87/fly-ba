import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {launchPack} from '../scripts/launch-pack.mjs'
import {ElevationGrid} from '../src/terrain.ts'
import {districtAt,sector} from '../src/survey.ts'
import {initial} from '../src/flight.ts'
import {assemble,complete} from '../src/stream-work.ts'

const read=id=>JSON.parse(gunzipSync(readFileSync(new URL('../public/metro/'+id+'.bin',import.meta.url))))
const packed=launchPack()
const {atlas,tiles,far,heights}=JSON.parse(gunzipSync(packed))

test('the opening archive covers the aircraft and all four sides of the Obelisco',()=>{
  assert.ok(packed.length<300000,'Keep the cold scenery transfer under 300 kB')
  const start=initial()
  assert.ok(tiles[sector(start.x,start.z)])
  assert.ok(districtAt(atlas,start.x,start.z))
  const roofs=read('rooftops'),data=read('index')
  for(const x of [-1,1])for(const z of [-1,1]){
    const id=sector(x,z)
    assert.deepEqual(tiles[id][0],read(id)[0])
    assert.deepEqual(atlas.rooftops[id],roofs[id])
    assert.deepEqual(atlas.lightwells[id],data.lightwells[id])
    assert.ok(!far.some(([i,j])=>i+'_'+j===id),'Never draw two buildings on the same site')
  }
  for(const [id,rows] of Object.entries(data.civic)){
    if(/^(0|-1)_/.test(id))assert.deepEqual(atlas.civic[id],rows.filter(row=>row[0]<=1))
  }
  assert.ok(atlas.roads.length>0)
  assert.equal(atlas.roads.length,atlas.profiles.length)
  for(const [name] of atlas.roads)assert.equal(atlas.names[name],data.names[name])
})

test('terrain replacement keeps the exact heights under the flight and across tile seams',()=>{
  const local=new ElevationGrid(heights),full=new ElevationGrid(read('terrain'))
  for(const z of [-1152,-768.25,-384,-176,0,384.1,768,1152])
    for(const x of [-1152,-384.25,-17,0,17,384,768.5,1152])
      assert.ok(Math.abs(local.height(x,z)-full.height(x,z))<1e-9)
})

test('background construction preserves order, result and failure semantics',async()=>{
  function* steps(){
    const values=[]
    for(let i=0;i<100;i++){values.push(i);yield}
    return values
  }
  assert.deepEqual(await assemble(steps()),complete(steps()))
  await assert.rejects(assemble((function*(){yield;throw Error('scenery')})()),/scenery/)
})
