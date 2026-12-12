// Find one street view for each mapped direction. Keep a clear ray to the
// doors, prefer poles with matching numbers and distribute views by barrio.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {network,poseAt} from '../src/bus-service.ts'
import {contains,districtAt,sector} from '../src/atlas.ts'
import {trunkInView} from '../src/navigation.ts'
const base=process.env.FLY_OUTPUT||'public/metro'
const load=id=>JSON.parse(gunzipSync(readFileSync(base+'/'+id+'.bin')))
const data=load('index'),routes=load('colectivos')
const tiles=new Set(data.tiles.map(([i,j])=>i+'_'+j))
const candidates=new Map(),visible=new Map()
for(const tr of network(routes)){
  const [id,line,to]=tr.route
  for(const [stop,{d}] of tr.times.slice(1,-1).entries()){
    const {x,z,angle}=poseAt(tr,d)
    const key=sector(x,z)
    const barrio=districtAt(data,x,z)?.[0]
    if(!barrio||!tiles.has(key))continue
    if(!candidates.has(key))candidates.set(key,[])
    candidates.get(key).push({x,z,angle,id,line,to,part:tr.part,stop,barrio})
  }
}
const cache=new Map()
function environment(i,j){
  const key=i+'_'+j
  if(!tiles.has(key))return
  if(cache.has(key))return cache.get(key)
  if(cache.size>60)cache.delete(cache.keys().next().value)
  const [shells,,trees,,extra]=load(key)
  const walls=shells.filter(p=>p[0]>5).map(p=>{
    const xs=[],zs=[]
    for(let i=3;i<p.length;i+=2){xs.push(p[i]/4);zs.push(p[i+1]/4)}
    return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),p]
  })
  const result={walls,trees:trees.concat(extra||[]),objects:data.civic[key]||[]}
  cache.set(key,result)
  return result
}
for(const [key,stops] of [...candidates].sort()){
  const [i,j]=key.split('_').map(Number)
  const walls=[],trees=[],objects=[]
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
    const cell=environment(a,b)
    if(!cell)continue
    walls.push(...cell.walls.filter(([u,v,w,h])=>v>384*i-22&&u<384*i+406&&h>384*j-22&&w<384*j+406))
    trees.push(...cell.trees)
    objects.push(...cell.objects)
  }
  for(const {x,z,angle,id,line,to,part,stop,barrio} of stops){
    const blocks=walls.filter(([a,b,c,d])=>a<x+20&&b>x-20&&c<z+20&&d>z-20)
    const blocked=(u,v)=>blocks.some(([a,b,c,d,p])=>u>=a&&u<=b&&v>=c&&v<=d&&contains(p,3,2*u,2*v))
    const closeTrees=trees.filter(([u,v])=>Math.abs(u/2-x)<21&&Math.abs(v/2-z)<21)
    const near=objects.filter(([,u,v])=>Math.abs(u/4-x)<24&&Math.abs(v/4-z)<24)
    const sin=Math.sin(angle),cos=Math.cos(angle)
    const matching=near.some(([k,u,v,,name])=>(k===5||k===6)&&name.split(/\D+/).includes(''+line)&&Math.hypot(u/4-x,v/4-z)<12.5)
    const prefer=id===3807303&&Math.abs(x)<6&&Math.abs(z+190)<8
    const median=Math.abs(x)<7&&Math.abs(z)>147&&Math.abs(z)<1130
    const fits=[]
    for(const [along,across] of median?[[11.9,3.02],[11.5,-4]]:[[11.6,5.3],[10.9,4.1],[12,3.34],[12.5,6.1],[12.6,-5.3]]){
      const u=x+along*sin-across*cos,v=z+along*cos+across*sin
      const yaw=Math.atan2(x+2.5*sin-u,v-z-2.5*cos)
      if(trunkInView({x:u,z:v,yaw},closeTrees))continue
      const clutter=near.some(([kind,a,b])=>{
        const dx=a/4-u,dz=b/4-v
        const side=Math.abs(dx*Math.cos(yaw)+dz*Math.sin(yaw)),ahead=dx*Math.sin(yaw)-dz*Math.cos(yaw)
        if(kind===2&&median)return false
        const width=kind===6||kind===7?.35:kind===5?2.7:2
        return ahead>=-width&&ahead<6.4&&side<width+.28*ahead
      })
      if(clutter)continue
      let ok=true
      for(let h=0;h<=10&&ok;h++)if(blocked(u+(x-u)*h/10,v+(z-v)*h/10))ok=false
      if(!ok)continue
      const score=12+(matching?9:0)+(prefer?80:0)-Math.abs(across-5.3)*.8+Math.cos(.871*(part+1)*(stop+1))
      fits.push({score,barrio,line,id,entry:[id,line,to,barrio,part,stop,+x.toFixed(2),+z.toFixed(2),+u.toFixed(2),+v.toFixed(2),+yaw.toFixed(4)]})
    }
    if(!fits.length)continue
    if(!visible.has(id))visible.set(id,[])
    visible.get(id).push(fits.sort((a,b)=>b.score-a.score)[0])
  }
}
const assigned=new Map(),assignedTo=new Map()
function assign(item){
  assigned.set(item.id,item)
  const ar=assignedTo.get(item.barrio)||[]
  ar.push(item)
  assignedTo.set(item.barrio,ar)
}
const offers=[...visible.values()].flat()
const ordered=data.districts.map(([n])=>offers.filter(i=>i.barrio===n).sort((a,b)=>b.score-a.score))
for(const options of ordered.sort((a,b)=>a.length-b.length)){
  const item=options.find(q=>!assigned.has(q.id)&&q.id!==3807303)
  if(item)assign(item)
}
for(const [id,list] of visible){
  if(assigned.has(id))continue
  const rate=o=>o.score-1.7*(assignedTo.get(o.barrio)?.length||0)-
    ([...assigned.values()].some(p=>Math.hypot(o.entry[6]-p.entry[6],o.entry[7]-p.entry[7])<112)?14:0)
  assign(list.sort((a,b)=>rate(b)-rate(a))[0])
}
console.log('Bus launch views',assigned.size,'barrios',assignedTo.size,'missing',routes.filter(r=>!assigned.has(r[0])).map(r=>r[0]),data.districts.filter(([n])=>!assignedTo.has(n)).map(([n])=>n))
const views=[...assigned.values()].sort((a,b)=>a.line-b.line||a.id-b.id).map(i=>i.entry)
// At a few stops the generated streetlights, market stalls or trees
// line up with a door. Step along that same kerb and look back at the bus.
const adjusted=new Set([382210,3162227,375005,3882603,54234,3781501,381699,392577,7380887,3464362,14017279,8329023,3886543,13824279,3162060])
const all=network(routes)
for(const p of views){
  const [id,,,,part,stop,x,z]=p
  if(!adjusted.has(id))continue
  const tr=all.find(t=>t.route[0]===id&&t.part===part)
  const {angle}=poseAt(tr,tr.times[stop+1].d)
  const sin=Math.sin(angle),cos=Math.cos(angle)
  const [s,a]=id===3781501?[10.62,-4.85]:id===375005?[10,2.65]:id===382210?[10.27,2.6]:[11,3.19]
  p[8]=+(x+s*sin-a*cos).toFixed(2)
  p[9]=+(z+s*cos+a*sin).toFixed(2)
  p[10]=+Math.atan2(x+3.05*sin-p[8],p[9]-z-3.05*cos).toFixed(4)
}
writeFileSync('src/colectivo-views.json',JSON.stringify(views))

