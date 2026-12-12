// Audit entrance sightlines against the actual building meshes, including
// sections whose centroids are in a neighbouring sector.
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {atSite,contains} from '../src/atlas.ts'
import {streetView} from '../src/navigation.ts'
const unpack=id=>JSON.parse(gunzipSync(readFileSync('public/metro/'+id+'.bin')))
const data=unpack('index'),byCell=new Map(),seen=new Set()
for(const [id,p] of data.places.entries()){
  if(p.length<10)continue
  const key=Math.floor(p[6]/1536)+'_'+Math.floor(p[7]/1536)
  if(!byCell.has(key))byCell.set(key,[])
  byCell.get(key).push(id)
}
const cache=new Map()
const all=new Set(data.tiles.map(([i,j])=>i+'_'+j))
function nearby(i,j){
  const key=i+'_'+j
  if(!all.has(key))return []
  if(cache.has(key))return cache.get(key)
  if(cache.size>100)cache.delete(cache.keys().next().value)
  const out=unpack(key)[0].map(p=>{
    const xs=[],zs=[]
    for(let i=3;i<p.length;i+=2){xs.push(p[i]/4);zs.push(p[i+1]/4)}
    return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),p]
  })
  cache.set(key,out)
  return out
}
let n=0,inside=0,hidden=0,badSchools=0
for(const [i,j] of data.tiles){
  const ids=byCell.get(i+'_'+j)
  if(!ids)continue
  const polys=[]
  for(let k=i-1;k<=i+1;k++)for(let l=j-1;l<=j+1;l++){
    for(const obj of nearby(k,l)){
      if(obj[0]>384*i+410||obj[1]<384*i-26||obj[2]>384*j+410||obj[3]<384*j-26)continue
      polys.push(obj)
    }
  }
  for(const id of ids){
    const dest=atSite(data,id)
    const {x:u,z:v}=dest
    const shapes=polys.filter(([a,b,c,d])=>a<u+25&&b>u-25&&c<v+25&&d>v-25)
    const blocked=(x,z)=>shapes.some(([a,b,c,d,p])=>x>=a&&x<=b&&z>=c&&z<=d&&contains(p,3,x*2,z*2))
    const {x,z}=streetView(dest,data)
    n++
    if(blocked(x,z))inside++
    for(let t=1;t>=.05;t-=.037){
      const sx=u+t*(x-u),sz=v+t*(z-v)
      if(Math.hypot(sx-u,sz-v)<.63)continue
      if(blocked(sx,sz)){
        hidden++
        if(data.places[id][5]===1){
          badSchools++
          if(badSchools<6)console.log(id,dest.label.slice(0,58),Math.hypot(sx-u,sz-v).toFixed(2))
        }
        break
      }
    }
    seen.add(id)
  }
}
console.log({n,inside,hidden,badSchools})
