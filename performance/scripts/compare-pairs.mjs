// Compare two opposite orderings at the same flight and trial number.
// Match by schedule, not by pixel identity between browser sessions.
import assert from 'node:assert/strict'
import {read,sha} from './archive.mjs'
import {readFileSync} from 'node:fs'
import {pairStats} from './pair-stats.mjs'
const history=read('performance/history.json')
const ids=process.argv.length===4?process.argv.slice(2).map(Number):[28,30]
const records=ids.map(id=>{
  const m=history.find(r=>r.id===id)
  assert.ok(m?.series==='shadow-pairs'&&!m.errors.length)
  const bytes=readFileSync(m.folder+'/trace.json')
  assert.equal(sha(bytes),m.sha256)
  const trace=JSON.parse(bytes)
  assert.deepEqual(trace.events,[])
  assert.equal(trace.bundle,m.bundle)
  const d=trace.shadowPairs,s=pairStats(d)
  assert.equal(s.mismatchedDraws,0)
  assert.equal(s.images.length,6)
  for(const image of s.images){
    assert.equal(image.mismatch,0)
    assert.equal(image.bytes,image.size[0]*image.size[1]*4)
    assert.ok(image.nonwhite>0&&image.nonwhite<image.bytes)
  }
  return {m,d}
})
const [a,b]=records
for(const key of ['method','tree','city','gpu','ua','size','buffer','dpr'])assert.deepEqual(a.m[key],b.m[key],key)
const balanced=[]
for(let flight=1;flight<=6;flight++){
  const trials=r=>r.d.pairs.filter(p=>p.flight===flight)
  const x=trials(a),y=trials(b)
  assert.equal(x.length,10);assert.equal(y.length,10)
  x.forEach((p,i)=>{
    const q=y[i]
    assert.equal(p.label,q.label)
    assert.notEqual(p.first,q.first)
    const row={flight,label:p.label}
    for(const key of ['original','compact']){
      if(!Number.isFinite(p[key].gpu)||!Number.isFinite(q[key].gpu))return
      row[key]={gpu:(p[key].gpu+q[key].gpu)/2,cpu:(p[key].cpu+q[key].cpu)/2}
    }
    balanced.push(row)
  })
}
const all={pairs:records.flatMap(r=>r.d.pairs),images:records.flatMap(r=>r.d.images)}
const stats=pairStats(all)
console.log('Compared bytes',stats.images.reduce((n,img)=>n+img.bytes,0),'different bytes',stats.images.reduce((n,img)=>n+img.mismatch,0))
console.log('Pooled observations, then means for matched schedule slots with opposite order')
const summary=(r,label)=>({...r,label})
const rows=[...stats.rows.slice(0,3),summary(pairStats({pairs:balanced,images:[]}).rows[0],'Order-balanced slots'),...stats.rows.slice(3)]
console.table(rows.map(row=>Object.fromEntries(Object.entries(row).map(([k,v])=>[k,typeof v==='number'?Number(v.toFixed(3)):v]))))
