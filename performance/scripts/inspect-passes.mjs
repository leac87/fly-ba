import {read} from './archive.mjs'
import {passStats} from './pass-stats.mjs'
const args=process.argv.slice(2).map(Number)
const format=v=>typeof v==='number'?Number(v.toFixed(2)):v
const line=(label,s)=>({label,...Object.fromEntries(Object.entries(s).map(([k,v])=>[k,format(v)]))})
for(const h of read('performance/history.json').filter(h=>h.series==='passes'&&(!args.length||args.includes(h.id)))){
  const p=passStats(read(h.folder+'/trace.json'))
  console.log(h.id,h.description,'timer',p.timer,'disjoint',p.disjoint,'unresolved',p.unresolved)
  console.table([line('Refresh',p.refresh),line('Ordinary',p.ordinary),...p.flights.map(f=>line(f.label,f.refresh))])
  console.log('Startup stages in ms',Object.fromEntries(p.stages.map(s=>[s.name,format(s.ms)])))
  console.table(Object.fromEntries(Object.entries(p.groups).sort((a,b)=>b[1].triangles-a[1].triangles).slice(0,10)))
}
