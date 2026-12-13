import {launchComparison} from './launch-comparison.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {read,sha} from './archive.mjs'
import {startupStats} from './startup.mjs'
const ledger=read('performance/history.json')
const first=Number(process.argv[2]??40)
const order='ABBABAABABBA'
const launches=[...order].map((arm,i)=>{
  const r=ledger.find(m=>m.id===first+i)
  assert.ok(r?.series==='startup'&&!r.errors.length)
  const data=readFileSync(r.folder+'/trace.json')
  assert.equal(sha(data),r.sha256)
  const t=JSON.parse(data)
  assert.equal(t.bundle,r.bundle)
  assert.equal(t.runs.length,1)
  assert.equal(t.runs[0].crash,false)
  assert.equal(t.events.length,0)
  assert.ok(t.runs[0].frames.every(f=>!f[12]&&f[13]===1280&&f[14]===720))
  const p=startupStats(t)
  assert.equal(p.terrain['Window grain'].n,196)
  const stage=p.stages.find(s=>s.name==='Shop window atlas')
  assert.ok(p.firstInput>0&&stage.ms>0)
  return {r,id:r.id,arm,first:p.first,atlas:stage.ms,grain:p.terrain['Window grain'].ms,input:p.firstInput,fps:r.summary.fps}
})
const round=n=>Number(n.toFixed(2))
const byArm=arm=>launches.filter(row=>row.arm===arm)
for(const {r,arm} of launches){
  for(const k of ['tree','manifest'])assert.equal(r[k],byArm(arm)[0].r[k])
  for(const k of ['ua','gpu','dpr','size','city','method'])assert.deepEqual(r[k],launches[0].r[k])
}
assert.notEqual(launches[0].r.tree,launches[1].r.tree)
const keys=['first','atlas','grain','input','fps']
console.table(launches.map(v=>({id:v.id,arm:v.arm,...Object.fromEntries(keys.map(k=>[k,round(v[k])]))})))
console.table(launchComparison(launches))
