import {mean,aggregate} from './metrics.mjs'
import {read} from './archive.mjs'
const history=read('performance/history.json')
const get=id=>history.find(m=>m.id===+id)
const matrix=history.filter(h=>h.comparable)
const control=get(process.argv[2]??matrix[0].id)
const ids=process.argv.slice(3).map(Number)
const fmt=v=>Number.isFinite(v)?Number(v.toFixed(2)):null
const keys=['fps','p95','p99','loss','max','startup','calls','triangles','cpu','stream','shadows','heap']
const pooled=m=>aggregate(read(m.folder+'/trace.json').runs.slice(0,18),m.buffer)
const summary=m=>Object.fromEntries(keys.map(k=>[k,fmt(m.summary[k])]))
const rows=[control,...matrix.filter(m=>m!==control&&(!ids.length||ids.includes(m.id)))]
console.table(rows.map(m=>({id:m.id,...summary(m),first18:fmt(pooled(m).fps),loss18:fmt(pooled(m).loss)})))
for(const m of rows.slice(1)){
  console.log('Compared with',control.id,'→',m.id)
  const scored=control.individual.flatMap((r,i)=>{
    const b=m.individual[i]
    if(!b||b.alt!==r.alt||b.speed!==r.speed)return []
    return [{fps:b.fps-r.fps,loss:b.loss-r.loss,triangles:b.triangles-r.triangles,calls:b.calls-r.calls}]
  })
  const wins=k=>scored.filter(r=>k==='fps'?r[k]>0:r[k]<0).length
  console.log('Matched flights',scored.length,'FPS wins',wins('fps'),'delay wins',wins('loss'),'fewer triangles',wins('triangles'))
  console.table(m.scenarios.map(r=>{
    const a=control.scenarios.find(x=>x.key===r.key)
    return {key:r.key,fps:fmt(r.fps),change:fmt(r.fps-a.fps),withinSD:fmt(r.fpsSD),loss:fmt(r.loss),delayChange:fmt(r.loss-a.loss),
      calls:fmt(r.calls-a.calls),triangles:Math.round(r.triangles-a.triangles)}
  }))
  console.log('Pass FPS / loss',m.passes.map(r=>[fmt(r.fps),fmt(r.loss)]),
    'mean within-cell SD',fmt(mean(m.scenarios.map(r=>r.fpsSD))))
}
