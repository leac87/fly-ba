import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {sector,districtAt} from '../src/atlas.ts'
const file=(process.env.FLY_OUTPUT||'public/metro')+'/index.bin'
const data=JSON.parse(gunzipSync(readFileSync(file)))
const from=JSON.parse(readFileSync('scripts/stand-pins.json'))
const to=JSON.parse(readFileSync('.geo/stall-positions.json'))
const kiosks=([k])=>k===3||k===4
const current=Object.values(data.civic).flat().filter(kiosks)
const equal=(a,b)=>JSON.stringify(a.slice().sort())===JSON.stringify(b.slice().sort())
if(from.length!==516||to.length!==516||!equal(current,from)&&!equal(current,to))throw Error('Recheck vendor pins for this street survey')
const moved=[],active=new Set(data.tiles.map(([i,j])=>i+'_'+j))
for(const k in data.civic)data.civic[k]=data.civic[k].filter(r=>!kiosks(r))
for(const [idx,r] of to.entries()){
  const [kind,x,z,t]=r,[k,u,v]=from[idx],key=sector(x/4,z/4)
  const d=Math.hypot(u-x,v-z)/4
  if(!active.has(key)||k!==kind||d>17||!Number.isFinite(t))throw Error('Unexpected stand '+idx)
  if(d>0)moved.push(d)
  ;(data.civic[key]??=[]).push(r)
}
console.log('Repositioned stands',moved.length,'median',moved.sort((a,b)=>a-b)[Math.floor(moved.length*.5)],'maximum',moved.at(-1))
for(const type of [3,4]){
  const rows=to.filter(r=>r[0]===type)
  console.log(type,rows.length,'barrios',new Set(rows.map(([,x,z])=>districtAt(data,x/4,z/4)?.[0])).size)
}
if(process.argv.includes('--apply'))writeFileSync(file,gzipSync(JSON.stringify(data)))
