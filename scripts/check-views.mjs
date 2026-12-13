// Audit entrance sightlines against the actual building meshes, including
// sections whose centroids are in a neighbouring sector.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {atSite,contains,colegioGate} from '../src/atlas.ts'
import {branchSite} from '../src/restaurant-branches.ts'
import {restaurantApproach} from '../src/restaurant-approaches.ts'
import {mansoStop} from '../src/manso-shops.ts'
import {culturalSite} from '../src/carteleras.ts'
import {heritageSite,heritageSection} from '../src/patrimonio.ts'
import {dockIce,sharedParlor} from '../src/heladerias.ts'
import {streetView} from '../src/navigation.ts'
import {marketPoint} from '../src/abasto.ts'
import {marketTenant} from '../src/upper-units.ts'
const base=process.env.FLY_OUTPUT||'public/metro'
const unpack=id=>JSON.parse(gunzipSync(readFileSync(base+'/'+id+'.bin')))
const data=unpack('index'),byCell=new Map(),seen=new Set()
// Interior tenants launch at the public door on Corrientes. Test the
// sightline to that door, not through the market to a former wall pin.
const [gateX,gateZ]=marketPoint(0,0)
// The raw tile coordinates are retained for rebuilding. Check visibility
// to the actual door when branch records share a different fitted wall.
const target=(id,dest)=>marketTenant(data.places[id])?{x:gateX,z:gateZ}:
  restaurantApproach(data,branchSite(data,id))??mansoStop(data,id)??culturalSite(data,id)??heritageSite(data,id)??colegioGate(data,id)??dockIce(data,id)??sharedParlor(data,id)??dest
for(const [id,p] of data.places.entries()){
  if(p.length<10||data.redirects?.[id]!==undefined)continue
  const {x,z}=target(id,{x:p[6]/4,z:p[7]/4})
  const key=Math.floor(x/384)+'_'+Math.floor(z/384)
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
  const out=unpack(key)[0].map((p,idx)=>{
    const xs=[],zs=[]
    for(let i=3;i<p.length;i+=2){xs.push(p[i]/4);zs.push(p[i+1]/4)}
    return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),p,data.lightwells?.[key]?.[idx]]
  }).filter(entry=>!heritageSection(entry[4]))
  cache.set(key,out)
  return out
}
const fix=process.argv.includes('--apply')
const save=(key,payload)=>writeFileSync(base+'/'+key+'.bin',gzipSync(JSON.stringify(payload),{level:9}))
const offsets={}
const relocated=new Set(),indoor=new Set()
let n=0,inside=0,hidden=0,badSchools=0,shortened=0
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
    const {x:u,z:v}=target(id,dest)
    const shapes=polys.filter(([a,b,c,d])=>a<u+25&&b>u-25&&c<v+25&&d>v-25)
    const blocked=(x,z)=>shapes.some(([a,b,c,d,p,cuts])=>x>=a&&x<=b&&z>=c&&z<=d&&contains(p,3,x*2,z*2)&&!cuts?.some(q=>contains(q,0,x*2,z*2)))
    const site=data.places[id]
    if(!marketTenant(site)&&process.argv.includes('--trim')&&site[2]!=='fuel'){
      const a=site[8]*.001,dx=Math.sin(a),dz=Math.cos(a)
      const wall=d=>blocked(site[6]/4+d*dx,site[7]/4+d*dz)
      if(wall(.206)){
        for(let n=24;n<=65;n+=2)if(!wall(n*.01)){
          offsets[id]=n-10;break
        }
      }
    }
    // Walk from the sign outwards. Leave 50 cm in front of the far wall
    // when a narrow alley rules out the normal vantage point.
    const clear=(a,b,angle,limit)=>{
      const dx=Math.sin(angle*.001),dz=Math.cos(angle*.001)
      for(let t=.59;t<=limit+.48;t+=.15){
        if(blocked(a/4+t*dx,b/4+t*dz))return Math.max(0,Math.floor((t-.5)*10)/10)
      }
      return limit
    }
    if(fix&&!marketTenant(site)&&(!process.argv.includes('--extended')||clear(site[6],site[7],site[8],4)<2)){
      let ideal=Math.min(13,Math.max(6,site[9]/4*.85))
      let best=clear(site[6],site[7],site[8],ideal)
      if(best<3.4){
        let cost=Infinity,position
        // A gate on a cadastral boundary can be buried in a newer survey
        // outline. Seat it on the closest outward wall of the same block.
        for(const [,,,,p] of shapes)for(let k=3,j=p.length-2;k<p.length;j=k,k+=2){
          const dx=p[k]-p[j],dz=p[k+1]-p[j+1],len=Math.hypot(dx,dz)
          if(len<10||p[0]<9)continue
          const angle=Math.round(Math.atan2(-dz,dx)*1000)
          const aligned=Math.cos((angle-site[8])*.001)
          if(aligned<(process.argv.includes('--extended')?.16:.52))continue
          const width=Math.min(site[9],Math.floor(len)),gap=width/2
          const t=Math.max(gap,Math.min(len-gap,((site[6]-p[j])*dx+(site[7]-p[j+1])*dz)/len))
          const a=Math.round(p[j]+t*dx/len),b=Math.round(p[j+1]+t*dz/len)
          const offset=Math.hypot(a-site[6],b-site[7])/4
          const penalty=offset+(1-aligned)*9+(site[9]-width)*.075
          if(offset>12&&(!process.argv.includes('--extended')||offset>22)||penalty>=cost)continue
          const dist=Math.min(13,Math.max(6,width/4*.85))
          const sight=clear(a,b,angle,dist)
          if(sight<3.5||penalty+(dist-sight)*.26>=cost)continue
          cost=penalty+(dist-sight)*.26
          position=[a,b,angle,width,sight,dist]
        }
        if(position){
          site.splice(6,4,...position.slice(0,4))
          relocated.add(id)
          if(process.argv.includes('--extended'))site[11]=1
          best=position[4];ideal=position[5]
        }
      }
      if(best<ideal&&best>=2){site[10]=Math.round(best*10);shortened++}
    }
    const updated=heritageSite(data,id)??colegioGate(data,id)??atSite(data,id)
    const {x,z}=streetView(updated,data)
    const view=target(id,updated)
    n++
    if(blocked(x,z))inside++
    for(let t=1;t>=.05;t-=.037){
      const sx=view.x+t*(x-view.x),sz=view.z+t*(z-view.z)
      if(Math.hypot(sx-view.x,sz-view.z)<.63)continue
      if(blocked(sx,sz)){
        hidden++
        if(process.argv.includes('--unseat')&&site[5]!==1){
          // Keep this business searchable as a point inside a gallery or
          // complex. Do not advertise an exterior sign without a clear face.
          site.length=6
          indoor.add(id)
        }
        if(process.argv.includes('--list'))console.log('blocked',id,site[5],site[3].slice(0,29),site[6]/4,site[7]/4)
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
if(process.argv.includes('--trim')){
  writeFileSync('src/facade-offsets.json',JSON.stringify(offsets))
  console.log('Recessed entrance trims',Object.keys(offsets).length)
}
if(fix||indoor.size){
  for(const [i,j] of data.tiles){
    const key=i+'_'+j
    const batch=unpack(key)
    let changed=false
    for(const row of batch[1]){
      if(indoor.has(row[6])){row[6]=-1;changed=true;continue}
      if(!relocated.has(row[6]))continue
      row.splice(0,4,...data.places[row[6]].slice(6,10))
      changed=true
    }
    if(changed)save(key,batch)
  }
  save('index',data)
}
console.log({n,inside,hidden,badSchools,shortened,relocated:relocated.size,unseated:indoor.size})
if(!fix&&!indoor.size&&(hidden||inside||seen.size!==data.places.filter((p,id)=>p.length>=10&&data.redirects?.[id]===undefined).length))process.exitCode=1
