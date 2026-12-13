// Keep every frame in the reported statistics. This table locates the
// longest intervals in their original flights, without assigning a cause.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {read,sha} from './archive.mjs'
import {mean} from './metrics.mjs'

const history=read('performance/history.json')
const ids=process.argv.slice(2).map(Number)
const round=x=>Number.isFinite(x)?Number(x.toFixed(2)):null
for(const id of ids){
  const m=history.find(r=>r.id===id)
  assert.ok(m?.comparable&&m.host,'Expected a matrix with host observations')
  const bytes=readFileSync(m.folder+'/trace.json')
  assert.equal(sha(bytes),m.sha256)
  const t=JSON.parse(bytes)
  const table=[]
  for(const [i,r] of t.runs.entries()){
    const stalls=r.frames.filter(f=>f[0]>100)
    if(!stalls.length)continue
    const sections=f=>f.slice(1,6).reduce((s,x)=>s+x,0)
    const worst=stalls.reduce((a,b)=>a[0]>=b[0]?a:b)
    const end=t.runs[i+1]?.start??r.start+8000
    const available=t.host.freeBytes.filter(([time])=>time>=t.epoch+r.start+1500&&time<t.epoch+end)
    const tasks=t.tasks?.filter(([time,duration])=>time+duration>r.start+1500&&time<end)
    table.push({
      flight:i+1,route:r.alt+'/'+r.speed,over100:stalls.length,peak:round(worst[0]),
      gameAtPeak:round(sections(worst)),outsideMean:round(mean(stalls.map(f=>f[0]-sections(f)))),
      refresh:stalls.filter(f=>f[19]).length,streamOver5:stalls.filter(f=>f[3]>5).length,
      minFreeMiB:round(Math.min(...available.map(([,v])=>v/1048576))),
      windowLongTasks:tasks?.length??null
    })
  }
  assert.equal(table.reduce((s,row)=>s+row.over100,0),m.summary.hang)
  console.log(id,m.summary.hang,'intervals over 100 ms')
  if(table.length)console.table(table)
}
