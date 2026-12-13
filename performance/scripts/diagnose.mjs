// Offline analysis of measured frames, with no replay or browser dependency.
import {read} from './archive.mjs'
import {mean,aggregate,metrics} from './metrics.mjs'
const f=x=>Number.isFinite(x)?Number(x.toFixed(2)):null
const ledger=read('performance/history.json')
const selected=process.argv.slice(2).map(Number)
for(const m of ledger.filter(m=>!selected.length||selected.includes(m.id))){
  const d=read(m.folder+'/trace.json')
  const frames=d.runs.flatMap(r=>r.frames)
  const slow=frames.filter(r=>r[0]>50)
  const cpu=r=>r.slice(1,6).reduce((a,b)=>a+b)
  const short=slow.filter(r=>cpu(r)<20)
  const gpu=frames.filter(r=>Number.isFinite(r[20]))
  const shadow=frames.filter(r=>r[19]===1)
  const plain=frames.filter(r=>r[19]===0)
  console.log(m.folder, m.errors)
  console.log('Slow frames / game under 20ms / shadows / stream >5ms / GPU samples',
    slow.length,short.length,shadow.filter(r=>r[0]>50).length,slow.filter(r=>r[3]>5).length,gpu.length)
  const stats=rows=>{
    const s=metrics(rows)
    return {n:rows.length,interval:f(mean(rows.map(r=>r[0]))),game:f(s.cpu),outside:f(s.outside),renderer:f(s.render),
      gpu:f(s.gpu),gpuN:s.gpuN,lag:f(s.lag),upload:f(s.upload)}
  }
  console.table({normal:stats(frames.filter(r=>r[0]<=50)),slow:stats(slow),shadow:stats(shadow),ordinary:stats(plain)})
  if(d.host&&m.series==='matrix'){
    // Characterize the conditions by the median sample during each measured window.
    const rows=d.runs.map((r,i)=>{
      const {n,sec,fps,loss,heap,triangles}=m.individual[i]
      const available=d.host.freeBytes.filter(([time])=>time>=d.epoch+r.start+1500&&time<=d.epoch+r.start+8000)
        .map(([,bytes])=>bytes/1048576).sort((a,b)=>a-b)
      return {flight:i+1,pass:1+Math.floor(i/9),n,sec,fps,loss,heap,triangles,available:available[Math.floor(available.length/2)]}
    })
    console.table(m.passes.map((p,i)=>{
      const pass=rows.filter(r=>r.pass===i+1)
      return {pass:i+1,fps:f(p.fps),loss:f(p.loss),meanHeap:f(p.heap),meanOfFlightMediansMiB:f(mean(pass.map(r=>r.available).filter(Number.isFinite)))}
    }))
    const spread=m.scenarios.map(r=>r.fpsSD)
    console.log('Within-cell mean SD',f(mean(spread)),'first two passes',f(aggregate(d.runs.slice(0,18),m.buffer).fps))
  }
  if(m.series==='supplement'){
    console.table(m.coverage)
    console.log('Launch / walk input to submission',f(d.firstInteractionMs),f(d.walkInputMs))
    for(const r of d.runs){
      const s=metrics(r.frames)
      console.log(r.label,'frames, FPS, loss, peak, crash',s.n,f(s.fps),f(s.loss),f(s.max),r.crash)
      if(!r.label.includes('Sustained'))continue
      let elapsed=0
      const segments=[[],[],[],[]]
      for(const frame of r.frames){
        segments[Math.min(3,Math.floor(elapsed/30000))].push(frame)
        elapsed+=frame[0]
      }
      console.table(segments.map(frames=>{
        const s=metrics(frames)
        return {n:s.n,sec:f(s.sec),fps:f(s.fps),loss:f(s.loss),heap:f(s.heap),geometries:f(s.geometries),textures:f(s.textures)}
      }))
    }
  }
}
