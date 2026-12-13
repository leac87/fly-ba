import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {base,directories,read,sha} from './archive.mjs'
import {problems,summarize} from './metrics.mjs'
import {scenarios} from './scenarios.mjs'
import {unpackArchive} from './offline.mjs'
test('index entries point at distinct, verifiable raw sessions',()=>{
  const history=read('performance/history.json')
  const attempts=read('performance/experiments.json')
  const ids=new Set()
  for(const item of attempts.filter(e=>e.failed)){
    assert.equal(item.status,'rejected')
    assert.ok(fs.existsSync(item.folder+'/failure.json'))
    assert.ok(!history.some(row=>row.id===item.id))
  }
  for(const m of history){
    assert.ok(!ids.has(m.id))
    ids.add(m.id)
    assert.equal(m.folder,base+'/'+directories().find(n=>+n.split('-')[3]===m.id))
    const raw=fs.readFileSync(m.folder+'/trace.json'),trace=JSON.parse(raw)
    assert.equal(m.sha256,sha(raw))
    assert.equal(m.bundle,trace.bundle)
    if(m.id)assert.match(m.date,/T\d\d:\d\d:\d\d-03:00$/)
    const {summary,individual,passes,scenarios}=summarize(trace)
    for(const [k,v] of Object.entries({summary,individual,passes,scenarios}))assert.deepEqual(m[k],v)
    if(m.id){
      const plan=read(m.folder+'/plan.json')
      assert.equal(plan.tree,m.tree)
      assert.equal(plan.bundle,m.bundle)
      assert.equal(plan.queue.length,trace.runs.length)
      assert.deepEqual(plan.columns,trace.columns)
      for(const r of trace.runs)assert.ok(r.frames.every(f=>f.length===trace.columns.length))
    }
    if(m.series==='views'){
      const queue=read(m.folder+'/plan.json').queue
      assert.ok(queue.length===6||queue.length===8)
      assert.deepEqual(trace.shots.map(v=>v.label),queue.map(v=>v.label))
      for(const view of trace.shots.filter(s=>s.label.startsWith('MB')))assert.equal(view.scale,1)
    }
    if(m.series==='supplement'){
      assert.ok(m.firstInteractionMs>0)
      assert.ok(m.walkInputMs>0)
      assert.equal(m.coverage.length,6)
    }
    if(m.series==='visibility'){
      assert.equal(m.visibility.length,5)
      for(const row of m.visibility)assert.ok(row.queries>0&&row.queries>=row.failed&&row.tested>=row.zeroTriangles)
    }
    if(m.series==='matrix'){
      assert.deepEqual(problems(trace,m.id===0),m.errors)
      if(m.id&&m.comparable){
        assert.equal(m.baseline.id,0)
        assert.ok(m.previousAccepted.id<m.id)
        assert.equal(m.scenarios.length,9)
        assert.ok(m.scenarios.every(r=>r.flights>=3))
      }
    }else assert.equal(m.comparable,false)
    if(m.status==='accepted')assert.equal(m.errors.length,0)
  }
})
test('the offline dashboard embeds all recorded flights and images',async()=>{
  const html=fs.readFileSync('performance/dashboard.html','utf8')
  assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href=|__ARCHIVE__|__CODE__/)
  const embedded=await unpackArchive(html.split('<script id="archive" type="application/octet-stream">')[1].split('</script>')[0])
  assert.deepEqual(embedded.history,read('performance/history.json'))
  for(const m of embedded.history){
    const trace=embedded.traces[m.id]
    assert.equal(trace.runs.flatMap(r=>r.frames).length,m.summary.n)
    for(const view of trace.shots??[])assert.ok(embedded.views.some(v=>v.id===m.id&&v.label===view.label&&v.url.startsWith('data:image/webp;base64,')))
  }
})
test('supplemental flight and inspection plans stay outside the matrix',()=>{
  const [guide,walk,dense,climb,max,long]=scenarios('supplement')
  assert.ok(guide.guided&&walk.scout&&walk.walk&&dense.x>0&&climb.climb)
  assert.equal(max.speed,800)
  assert.ok(long.ms>=120000)
  assert.equal(scenarios('views').length,6)
  assert.equal(scenarios('windows').length,2)
  assert.ok(scenarios('windows').every(r=>r.scout&&r.ms>r.at&&r.speed===0))
  assert.ok(scenarios('views').every(r=>r.ms>r.at))
})
