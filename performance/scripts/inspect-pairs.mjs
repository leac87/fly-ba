import {read} from './archive.mjs'
import {pairStats} from './pair-stats.mjs'
const ids=process.argv.slice(2).map(Number)
for(const h of read('performance/history.json').filter(h=>h.series==='shadow-pairs'&&(!ids.length||ids.includes(h.id)))){
  const p=pairStats(read(h.folder+'/trace.json').shadowPairs)
  console.log(h.id,h.description,'timer',p.timer,'disjoint',p.disjoint,'unresolved',p.unresolved,'attempted',p.total,'draw mismatches',p.mismatchedDraws)
  console.table(p.rows.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,typeof v==='number'?Number(v.toFixed(3)):v]))))
  console.table(p.images)
}
