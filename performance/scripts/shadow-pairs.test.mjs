import test from 'node:test'
import assert from 'node:assert/strict'
import {shadowPairs} from './shadow-pairs.mjs'
import {pairStats} from './pair-stats.mjs'

test('diagnostic alternates orders, restores production path and compares full shadow bytes',()=>{
  const counts={calls:0,triangles:0},order=[]
  const renderer={getContext:()=>({getExtension:()=>null}),info:{render:counts},
    shadowMap:{render(){order.push(window.B.skipCompact);counts.calls++;counts.triangles+=10;this.needsUpdate=false}},
    readRenderTargetPixels(target,x,y,w,h,bytes){bytes.fill(128)}}
  const info={runs:[{label:'flight'}]}
  globalThis.window={B:{}}
  const probe=shadowPairs(renderer,info)
  for(const age of [1800,2200,6100]){
    probe.begin([],info.runs[0],age)
    renderer.shadowMap.render([{shadow:{map:{width:4,height:3}}}])
    assert.equal(window.B.skipCompact,false)
  }
  probe.finish()
  delete globalThis.window
  const s=pairStats(info.shadowPairs)
  assert.deepEqual(order,[true,false,false,true,true,false])
  assert.equal(s.total,2);assert.equal(s.rows[0].n,0)
  assert.equal(s.images[0].bytes,48);assert.equal(s.images[0].nonwhite,48)
  assert.equal(s.images[0].mismatch,0);assert.equal(s.mismatchedDraws,0)
})
test('only complete query pairs enter medians and failed workload matches are visible',()=>{
  const pairs=[1,8,2,4,null].map((gpu,i)=>({first:i%2?'compact':'original',flight:1,label:'test',
    original:{cpu:2,gpu:4,calls:1,triangles:10},compact:{cpu:2,gpu,calls:i===0?2:1,triangles:10}}))
  const s=pairStats({pairs,images:[]})
  assert.equal(s.rows[0].change,-1)
  assert.equal(s.rows[0].wins,2);assert.equal(s.rows[0].n,4)
  assert.equal(s.mismatchedDraws,1)
})
