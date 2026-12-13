import assert from 'node:assert/strict'
import {read,sha} from './archive.mjs'
import {readFileSync} from 'node:fs'
const id=Number(process.argv[2]??53)
const m=read('performance/history.json').find(r=>r.id===id)
const bytes=readFileSync(m.folder+'/trace.json')
assert.equal(sha(bytes),m.sha256)
const t=JSON.parse(bytes)
assert.deepEqual(t.events,[])
assert.equal(t.atlas.length,2)
for(const a of t.atlas){
  assert.equal(a.panels.length,196)
  assert.equal(a.size*14,a.width)
  assert.equal(a.width,a.height)
  assert.equal(a.area,a.width*a.height)
  assert.equal(a.alpha,0)
  assert.equal(a.totals.reduce((n,x)=>n+x,0),a.area)
  assert.equal(a.panels.reduce((n,p)=>n+p.changed,0),a.area-a.totals[0])
  assert.ok(Math.abs(a.panels.reduce((s,p)=>s+p.mae,0)/196-a.mae)<1e-6)
  assert.equal(a.totals.findLastIndex(v=>v>0),a.max)
  for(const k of ['before','after'])assert.ok(a[k].startsWith('data:image/png;base64,'))
  let cum=0
  const p99=a.totals.findIndex(n=>(cum+=n)>=.99*a.area)
  console.log(a.width,{pixels:a.area,unchanged:a.totals[0],alphaDifferences:a.alpha,meanAbsolute:a.mae,
    rms:a.rms,p99,peak:a.max,worst:a.panels.reduce((p,v)=>p.mae>v.mae?p:v)})
}
