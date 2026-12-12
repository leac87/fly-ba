// Reconcile imports which divide a single street-level branch into two
// (occasionally three) adjoining entrances. Retain the old survey span.
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import {simplify} from '../src/atlas.ts'
import {shopStyle} from '../src/shops.ts'
import {charcasFront} from '../src/charcas.ts'
import {boedoFronts,boedoCell} from '../src/boedo.ts'
const root=process.env.FLY_OUTPUT||'public/metro'
const load=name=>JSON.parse(gunzipSync(readFileSync(root+'/'+name+'.bin')))
const data=load('index'),groups=new Map()
const {places,posted,redirects}=data
const original=data.branchWalls||{},tiles=new Set()
for(const id of Object.keys(data.branchWalls||{})){
  const wall=data.branchWalls[id]
  places[id].splice(6,4,...wall.slice(0,4))
  for(const other of wall.slice(4)){
    if(redirects[other]!==+id)throw Error('Alias changed '+other)
    delete redirects[other]
  }
}
data.branchWalls={}
for(const [i,j] of data.tiles){
  const key=i+'_'+j
  for(const row of load(key)[1]){
    const before=original[row[6]]
    if(before){
      row.splice(0,4,...before.slice(0,4))
      tiles.add(key)
    }
    const [,,angle,,,n,id,road,,corner,smp]=row
    if(id<0||!n||corner||!smp||redirects[id]!==undefined)continue
    const [,,kind,name,,source]=places[id]
    if(source!==2&&source!==3)continue
    const chain=shopStyle(simplify(name),kind)?.id
    const named=(chain==='daniel'||chain==='rex')&&places[id][4].endsWith(' '+n)
    if(!named&&(chain==='dia'?!['supermarket','convenience','grocery_store'].includes(kind):
       kind!=='bank'||!['bbva','santander','credicoop'].includes(chain)))continue
    const k=[key,chain,smp,road,n,angle].join('/')
    if(!groups.has(k))groups.set(k,[])
    groups.get(k).push(row)
  }
}
let total=0
for(const [k,rows] of groups){
  if(rows.length<2)continue
  if(/\/(daniel|rex)\//.test(k)&&new Set(rows.map(r=>simplify(places[r[6]][4]))).size!==1)continue
  const angle=rows[0][2]*.001,dx=Math.cos(angle),dz=-Math.sin(angle)
  const spans=rows.map(([x,z,,w,,,id])=>{
    const u=x*dx+z*dz
    return {id,lo:u-w/2,hi:u+w/2,depth:z*dx-x*dz}
  }).sort((a,b)=>a.lo-b.lo)
  const lo=spans[0].lo,hi=Math.max(...spans.map(s=>s.hi))
  const face=Math.max(...spans.map(s=>s.depth))
  if(hi-lo>57||spans.some((s,i)=>face-s.depth>1.25||i&&s.lo-spans[i-1].hi>1.5))continue
  // Prefer a corroborated house number over a brand-only listing.
  const quality=({id})=>posted[id]===0?-1:posted[id]?3:/\d/.test(places[id][4])?2:0
  const [id,...others]=spans.sort((a,b)=>quality(b)-quality(a)||a.id-b.id).map(s=>s.id)
  const p=places[id],u=(lo+hi)/2
  tiles.add(k.split('/')[0])
  data.branchWalls[id]=[...p.slice(6,10),...others]
  p.splice(6,4,Math.round(u*dx-face*dz),Math.round(u*dz+face*dx),rows[0][2],Math.round(hi-lo))
  for(const other of others)redirects[other]=id
  total+=others.length
  console.log(k,id,'<-',others.join(','),p[4],p[9]/4)
}
console.log('Consolidated',total,'duplicate listings into',Object.keys(data.branchWalls).length,'frontages')
for(const id of Object.values(redirects))if(redirects[id]!==undefined)throw Error('Chained alias '+id)
if(process.argv.includes('--apply')){
  const save=(key,tile)=>writeFileSync(root+'/'+key+'.bin',gzipSync(JSON.stringify(tile),{level:9}))
  // Keep the raw row order (residential hints are positional) and assign
  // precisely the same centre to the camera, archive and visible wall.
  tiles.add('-6_-3')
  tiles.add(boedoCell)
  for(const key of tiles){
    const tile=load(key)
    if(key===boedoCell)boedoFronts(data,tile[1])
    if(key==='-6_-3'){
      tile[1]=tile[1].map(charcasFront)
      for(const r of tile[1]){
        if(r[10]!=='15-128-034A'||![21537,19472,13886].includes(r[6]))continue
        places[r[6]].splice(6,4,...r.slice(0,4))
        if(r[6]===21537)data.hints[21537]=[r[7],0,660] // corner of Ecuador
      }
    }
    for(const r of tile[1])if(data.branchWalls[r[6]]||original[r[6]])
      r.splice(0,4,...places[r[6]].slice(6,10))
    save(key,tile)
  }
  save('index',data)
}
