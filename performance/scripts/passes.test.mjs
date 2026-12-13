import test from 'node:test'
import assert from 'node:assert/strict'
import {passes} from './passes.mjs'
import {passStats} from './pass-stats.mjs'

function setup(available=true){
  let enabled=false,disjoint=false,serial=0,active=false
  const gl={
    getExtension:()=>available?{TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2}:null,
    getParameter:()=>disjoint,createQuery:()=>++serial,deleteQuery(){},
    beginQuery(){assert.equal(active,false);active=true},
    endQuery(){assert.equal(active,true);active=false},
    QUERY_RESULT_AVAILABLE:3,QUERY_RESULT:4,
    getQueryParameter(q,k){if(k===3)return enabled;assert.ok(enabled);return q*1e6}
  }
  const renderer={getContext:()=>gl,info:{render:{triangles:5,calls:4}},
    renderBufferDirect(){renderer.info.render.triangles+=32;renderer.info.render.calls++},
    shadowMap:{needsUpdate:true,render(){
      if(this.needsUpdate)renderer.renderBufferDirect(null,null,{attributes:{},type:'BoxGeometry'},{},{isInstancedMesh:true,count:3})
    }}}
  const info={}
  globalThis.window={B:{phases:[['Load',140]]}}
  const diag=passes(renderer,info)
  delete globalThis.window
  function frame(refresh=true){
    const f=Array(27).fill(null)
    f[0]=16;f[19]=Number(refresh)
    renderer.shadowMap.needsUpdate=refresh
    diag.begin(f);renderer.shadowMap.render();diag.end(f)
    assert.equal(f.length,33)
    return f
  }
  return {info,frame,diag,ready:()=>enabled=true,reset:()=>disjoint=true}
}
test('pass timers do not overlap or read unavailable queries and preserve main counters',()=>{
  const {frame,ready,diag,info}=setup()
  const f=frame()
  assert.deepEqual([f[27],f[29],f[30],f[31]],[null,1,32,null])
  ready()
  const g=frame(false)
  diag.finish()
  assert.deepEqual([f[27],f[31],g[27],g[30]],[1,2,null,null])
  assert.equal(info.passes.groups['BoxGeometry instances'].triangles,32)
  const s=passStats({...info,runs:[{frames:[f,g]}],first:200})
  assert.equal(s.refresh.shadowGpu,1);assert.equal(s.ordinary.shadowGpu,null)
  assert.deepEqual(s.stages.map(r=>r.ms),[140,60])
})
test('disjoint, incomplete and unsupported timings remain missing',()=>{
  const a=setup(),f=a.frame()
  a.reset();a.frame(false);a.diag.finish()
  assert.equal(a.info.passes.disjoint,1);assert.equal(f[27],null)
  const b=setup()
  b.frame();b.diag.finish();assert.equal(b.info.passes.unresolved,2)
  const c=setup(false),g=c.frame()
  assert.equal(c.info.passes.timer,false);assert.equal(g[27],null);assert.equal(g[30],32)
})
