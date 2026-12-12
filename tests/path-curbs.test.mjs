import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {compilePaths,crossing,pavementIntervals} from '../scripts/path-curbs.mjs'
import trims from '../src/path-curbs.json' with {type:'json'}
const unpack=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
test('trim both sides of a transverse path and leave parallel and off-road paving alone',()=>{
  const road={ax:0,az:0,dx:1,dz:0,length:50,width:10}
  const [a,b]=crossing(15,-10,15,10,road)
  assert.ok(Math.abs(a-.2455)<1e-6&&Math.abs(b-.7545)<1e-6)
  const [lo,hi]=crossing(8,-10,18,10,road)
  assert.ok(lo<a&&hi>b)
  assert.equal(crossing(15,2,50,3,road),undefined)
  assert.equal(crossing(55,-10,55,10,road),undefined)
  assert.deepEqual(pavementIntervals(70,[[.56,.63],[0,.1],[.35,.58],[.91,1]]),[1000,3500,6300,9100])
  assert.deepEqual(pavementIntervals(16,[[0,.65],[.22,1]]),[])
})
test('baked path trims stay in sync with the road and path indices, including Corrientes 3247',()=>{
  const atlas=unpack('index')
  const {sections}=compilePaths(atlas,unpack('motor'))
  assert.deepEqual(sections,trims)
  assert.deepEqual(atlas.ways[10788],['path',-5395,-200,-5388,-230])
  assert.deepEqual(trims[10788][2],[4274,10000])
})
