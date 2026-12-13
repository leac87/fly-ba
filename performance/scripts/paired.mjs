// Compare two fixed-resolution controls to two repeats run in reverse order.
// Differences use matched flight positions. Flights in the same session share
// conditions, so the win counts are descriptive and cannot support a p-value.
import assert from 'node:assert/strict'
import {read,sha} from './archive.mjs'
import {aggregate,mean,problems} from './metrics.mjs'
import {readFileSync,existsSync} from 'node:fs'

const ledger=read('performance/history.json')
const ids=process.argv.slice(2).map(Number)
assert.equal(ids.length,4,'Pass control, candidate, candidate, control in capture order')
const records=ids.map((id,i)=>{
  assert(i===0||id>ids[i-1],'Expected four distinct IDs in chronological order')
  const m=ledger.find(r=>r.id===id)
  assert(m?.comparable&&m.mode==='Fixed'&&m.individual.length===27,'Need full valid native matrices')
  const bytes=readFileSync(m.folder+'/trace.json')
  assert.equal(sha(bytes),m.sha256)
  const trace=JSON.parse(bytes)
  assert.deepEqual(problems(trace),[])
  assert.equal(trace.bundle,m.bundle)
  assert.equal(trace.fixed,true)
  assert.equal(m.summary.reduced,0)
  return {...m,runs:trace.runs}
})
const [a,b,c,d]=records
for(const key of ['method','city','gpu','ua','cores','dpr','size','buffer']){
  for(const rec of records.slice(1))assert.deepEqual(rec[key],a[key],key+' mismatch')
}
const fingerprints='performance/round-2-builds.json'
const historical=existsSync(fingerprints)?read(fingerprints):[]
const manifest=r=>r.manifest??historical.find(m=>m.found.some(f=>f.digest===r.bundle))?.manifest
for(const [first,last] of [[a,d],[b,c]]){
  assert.equal(first.tree,last.tree,'Source differs between repetitions')
  const plan=r=>read(r.folder+'/plan.json')
  assert.deepEqual(plan(first).queue,plan(last).queue)
  assert.deepEqual(plan(first).columns,plan(last).columns)
  if(first.bundle!==last.bundle){
    assert.ok(manifest(first),'Recheck differing bundle fingerprints with capture.mjs --check')
    assert.equal(manifest(first),manifest(last),'Sorted asset manifests differ')
  }
}

const pooled=group=>aggregate(group.flatMap(m=>m.runs),a.buffer)
const fixed=v=>Number(v.toFixed(2))
const summarize=group=>{
  const {n,fps,loss,slow,hang,max,p95,p99,calls,triangles,sd,heap}=pooled(group)
  return {ids:group.map(m=>m.id).join('+'),n,fps:fixed(fps),p95:fixed(p95),p99:fixed(p99),
    loss:fixed(loss),slow,hang,max:fixed(max),calls:fixed(calls),triangles:Math.round(triangles),
    pacingSD:fixed(sd),heap:fixed(heap),meanStartup:fixed(mean(group.map(m=>m.summary.startup)))}
}
const pairs=[[a,b],[d,c]]
console.table([...records.map(m=>summarize([m])),summarize([a,d]),summarize([b,c])])
const sd=v=>Math.sqrt(mean(v.map(x=>(x-mean(v))**2)))
function compare(set,key){
  const ref=set.map(p=>p[0]),cand=set.map(p=>p[1])
  const left=ref.flatMap(m=>m.individual),right=cand.flatMap(m=>m.individual)
  const diffs=right.map((r,i)=>{
    assert.equal(r.alt,left[i].alt)
    assert.equal(r.speed,left[i].speed)
    return r[key]-left[i][key]
  })
  const spread=rows=>mean(a.scenarios.map(s=>sd(rows.filter(r=>r.alt===s.alt&&r.speed===s.speed).map(r=>r[key]))))
  return {pairs:set.map(([r,s])=>r.id+'→'+s.id).join(', '),key,change:fixed(mean(diffs)),
    wins:diffs.filter(x=>key==='fps'?x>0:x<0).length,ties:diffs.filter(x=>x===0).length,
    n:diffs.length,controlSD:fixed(spread(left)),candidateSD:fixed(spread(right))}
}
console.log('Equal weight per flight, mean population SD within each of the nine conditions')
console.table([[pairs[0]],[pairs[1]],pairs].flatMap(p=>['fps','loss','calls','triangles'].map(k=>compare(p,k))))
console.log('Pooled by condition, six flights per build')
console.table(a.scenarios.map(s=>{
  const combine=group=>aggregate(group.flatMap(m=>m.runs.filter(r=>r.alt===s.alt&&r.speed===s.speed)),a.buffer)
  const x=combine([a,d]),y=combine([b,c])
  return {key:s.key,fpsA:fixed(x.fps),fpsB:fixed(y.fps),delta:fixed(y.fps-x.fps),sdA:fixed(x.fpsSD),sdB:fixed(y.fpsSD),
    lossA:fixed(x.loss),lossB:fixed(y.loss),calls:fixed(y.calls-x.calls),triangles:Math.round(y.triangles-x.triangles)}
}))
