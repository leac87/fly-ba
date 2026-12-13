import {base,directories,read} from './archive.mjs'
import {metrics,mean} from './metrics.mjs'
const ids=process.argv.slice(2).map(Number)
const fmt=x=>Number.isFinite(x)?+x.toFixed(2):null
for(const dir of directories()){
  if(ids.length&&!ids.includes(+dir.split('-')[3]))continue
  const d=read(base+'/'+dir+'/trace.json'),m=read(base+'/'+dir+'/record.json')
  console.log(dir,m.errors,d.gpu,d.host&&'Min available MiB '+Math.round(Math.min(...d.host.freeBytes.map(v=>v[1]))/1048576))
  const fields='n fps p95 p99 max loss slow hang cpu slowOutside lag calls triangles shadows heap reduced gpu gpuN upload'.split(' ')
  const pick=s=>Object.fromEntries(fields.map(k=>[k,fmt(s[k])]))
  console.table(Object.fromEntries([['all',pick(m.summary)],...m.passes.map((p,i)=>['pass '+(i+1),pick(p)]),
    ...m.scenarios.map(s=>[s.key,pick(s)])]))
  const frames=d.runs.flatMap(r=>r.frames)
  for(const v of [0,1]){
    const f=frames.filter(r=>r[19]===v)
    if(!f.length)continue
    const s=metrics(f)
    console.log(v?'shadow':'ordinary',f.length,'mean interval, render, gpu, slow%, stream',...[mean(f.map(r=>r[0])),s.render,s.gpu,100*s.slow/s.n,s.stream].map(fmt))
  }
  if(d.diagnostic){
    const {calls,timer,disjoint,unresolved,samples}=d.diagnostic
    console.log({calls,timer,disjoint,unresolved})
    for(const {label,draws} of samples.slice(0,3))
      console.log(label,Object.entries(draws).sort((a,b)=>b[1].triangles-a[1].triangles).slice(0,8).map(([key,v])=>[key,Math.round(v.triangles),v.calls]))
  }
}
