import fs from 'node:fs'
import {base,directories,read,importOriginal,sha} from './archive.mjs'
import {startupStats} from './startup.mjs'
import {pairStats} from './pair-stats.mjs'
import {passStats} from './pass-stats.mjs'
import {summarize,problems} from './metrics.mjs'
import assert from 'node:assert/strict'

export function buildHistory(){
  importOriginal()
  const history=[],experiments=[],traces={},views=[]
  const delta=(m,ref)=>ref&&({id:ref.id,changes:Object.fromEntries(Object.entries(m.summary)
    .filter(([k,v])=>Number.isFinite(v)&&Number.isFinite(ref.summary[k]))
    .map(([k,v])=>[k,{difference:v-ref.summary[k],percent:ref.summary[k]?100*(v/ref.summary[k]-1):null}]))})
  for(const name of directories()){
    const dir=base+'/'+name
    if(fs.existsSync(dir+'/failure.json')){
      const {queue,columns,...plan}=read(dir+'/plan.json')
      experiments.push({...plan,...read(dir+'/failure.json'),failed:true})
      continue
    }
    if(!fs.existsSync(dir+'/record.json')){console.warn('Incomplete capture',dir);continue}
    const record=read(dir+'/record.json'),id=record.id
    const bytes=fs.readFileSync(dir+'/trace.json')
    assert.equal(sha(bytes),record.sha256,dir+' checksum mismatch')
    const trace=JSON.parse(bytes)
    assert.equal(record.bundle,trace.bundle)
    if(!id)assert.ok(bytes.equals(fs.readFileSync('perf-2026-12-12/trace.json')))
    if(record.series==='matrix')assert.deepEqual(problems(trace,id===0),record.errors)
    const results=summarize(trace)
    // Archives 000–004 used concatenated sequences for episode counts.
    // Compare the other fields and derive corrected streaks from raw flights.
    const recorded={...record.summary}
    if(id<=4)for(const key of ['perMin','streak'])recorded[key]=results.summary[key]
    assert.deepEqual(results.summary,recorded)
    const reviews=fs.readdirSync(dir).filter(f=>/^review-\d+\.json$/.test(f)).sort().map(f=>read(dir+'/'+f))
    const review=reviews.at(-1)
    const m={...record,...results,reviews,status:review?.status??record.status,
      tests:review?.tests??record.tests,visual:review?.visual??record.visual,notes:review?.notes,
      comparedTo:review?.comparedTo,viewId:review?.viewId}
    if(fs.existsSync(dir+'/host-samples.json'))m.systemSamples=read(dir+'/host-samples.json')
    if(trace.startup)m.startupProfile=startupStats(trace)
    if(trace.shadowPairs)m.shadowPairs=pairStats(trace.shadowPairs)
    if(trace.passes)m.passesProfile=passStats(trace)
    if(trace.diagnostic)m.diagnostic=trace.diagnostic
    if(trace.visibility)m.visibility=trace.visibility.map(({label,totalTriangles,draws})=>{
      const total=(key,group)=>group.reduce((n,d)=>n+(d[key]??0),0)
      const failed=draws.filter(d=>d.passed===false)
      const instances=draws.filter(d=>d.instances)
      return {label,totalTriangles,queries:draws.length,unresolved:draws.filter(d=>d.passed===null).length,
        tested:total('triangles',draws),failed:failed.length,zeroTriangles:total('triangles',failed),
        instances:total('instances',instances),outside:total('outside',instances),
        subpixel:total('subpixel',instances),fogged:total('fogged',instances)}
    })
    if(trace.firstInteractionMs)m.firstInteractionMs=trace.firstInteractionMs
    if(trace.host){
      m.host={cpu:trace.host.cpu,totalBytes:trace.host.totalBytes,
        minAvailableMiB:Math.min(...trace.host.freeBytes.map(r=>r[1]/1048576))}
    }
    if(m.series==='supplement'){
      m.walkInputMs=trace.walkInputMs
      m.coverage=trace.runs.map(r=>({
        label:r.label,
        surveyed:r.frames.filter(f=>f[27]!=null).length,
        missing:r.frames.filter(f=>f[27]===false).length,
        surveyedAhead:r.frames.filter(f=>f[28]!=null).length,
        late:r.frames.filter(f=>f[28]===false).length
      }))
    }
    m.comparable=m.series==='matrix'&&m.errors.length===0
    if(m.status==='accepted'&&id>0){
      assert.ok(m.comparable&&m.tests&&m.visual&&m.scenarios.length===9&&m.scenarios.every(s=>s.flights>=3))
    }
    if(m.comparable&&id){
      m.baseline=delta(m,history[0])
      m.previousAccepted=delta(m,history.findLast(h=>h.status==='accepted'&&h.comparable))
      m.previous=delta(m,history.findLast(h=>h.comparable))
    }
    if(trace.shots)trace.shots.forEach((shot,i)=>{
      const file=dir+'/view-'+i+'.webp'
      if(fs.existsSync(file))views.push({...shot,id,file,url:'data:image/webp;base64,'+fs.readFileSync(file).toString('base64')})
    })
    history.push(m)
    experiments.push({id,date:m.date,series:m.series,description:m.description,status:m.status,
      notes:m.notes,tests:m.tests,visual:m.visual,comparedTo:m.comparedTo,folder:dir,errors:m.errors})
    traces[id]=trace
  }
  for(const [name,data] of Object.entries({history,experiments}))
    fs.writeFileSync('performance/'+name+'.json',JSON.stringify(data,null,2)+'\n')
  return {history,experiments,traces,views}
}
if(process.argv[1]?.endsWith('history.mjs'))console.log(buildHistory().history.map(m=>[m.id,m.status,m.summary.fps]))
