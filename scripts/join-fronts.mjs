// Rows can live in a neighbouring sector when their surveyed wall is
// closer to the tile edge than the original listing. Resolve the rare
// cross-sector groups using their entire wall before local rendering.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {fitBays} from '../src/bays.ts'
const root=process.env.FLY_OUTPUT||'public/metro'
const unpack=id=>JSON.parse(gunzipSync(readFileSync(root+'/'+id+'.bin')))
const atlas=unpack('index'),all=[],local=new Map()
for(const [i,j] of atlas.tiles){
  const named=unpack(i+'_'+j)[1].filter(r=>r[6]>=0)
  all.push(...named)
  for(const r of fitBays(named,atlas))local.set(r[6],r)
}
const shared={}
for(const [x,z,,w,,,site] of fitBays(all,atlas)){
  const q=local.get(site)
  if(Math.abs(x-q[0])+Math.abs(z-q[1])+Math.abs(w-q[3])>.008)
    shared[site]=[x,z,w].map(n=>Math.round(n*1000)/1000)
}
console.log(Object.keys(shared).length,'frontages sharing walls across sector boundaries')
writeFileSync('src/shared-fronts.json',JSON.stringify(shared))
