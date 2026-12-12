import {writeFileSync} from 'node:fs'

// Ordered by barrio for a short route. All fitted, named windows remain
// searchable within each of the three categories.
export function counterIndex(selected,atlas){
  const areas=new Map(),special=[1898,2133,2142,8799,1887,2746,28001,15808,3509,39870]
  for(const [id,kind,area,width] of selected){
    if(!area)throw Error('Unassigned shop '+id)
    const p=atlas.places[id],index=special.indexOf(id)
    const score=index>=0?100-index:(/\d/.test(p[4])?10:0)+Math.min(width,8)-(p[11]?4:0)
    if(!areas.has(area))areas.set(area,{farmacia:[],kiosco:[],autoservicio:[]})
    areas.get(area)[kind].push({id,score})
  }
  const ordered=[...areas].sort(([a],[b])=>a.localeCompare(b,'es'))
  const records=ordered.map(([area,shops],i)=>{
    const kinds=Object.keys(shops)
    const pick=kinds[i%3]
    const lead=Object.values(shops).flat().sort((a,b)=>b.score-a.score).find(r=>r.score>=90)
    const lists=Object.fromEntries(kinds.map(k=>[k,shops[k].sort((a,b)=>b.score-a.score||a.id-b.id).map(r=>r.id)]))
    return [area,{stop:lead?.id??lists[pick][0]??lists.farmacia[0],...lists}]
  })
  writeFileSync('src/store-index.json',JSON.stringify(Object.fromEntries(records))+'\n')
}
