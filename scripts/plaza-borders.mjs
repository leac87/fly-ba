// Fit spring borders to the grass along public walks. Run after the final
// park, road, station and tree surveys. No dependency on the GIS cache.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {contains,districtAt,parkViews,sector} from '../src/atlas.ts'
import {julioPavement} from '../src/nueve.ts'
import {metroClearance} from '../src/metrobus.ts'
import {joinedProfiles} from '../src/road-joins.ts'
import {roadProfile} from '../src/roadProfile.ts'
import {rides} from '../src/roundabouts.ts'
import {fittedTrunks,treeProfiles,trunkRadius} from '../src/tree-forms.ts'
import sites from '../src/catalog.json' with {type:'json'}
import cuts from '../src/path-curbs.json' with {type:'json'}

const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const atlas=load('index'),tiles=new Set(atlas.tiles.map(([i,j])=>i+'_'+j))
const fixtures=Object.values(load('plazas')).flat()
const hash=(x,z)=>Math.floor(x/24)*4096+Math.floor(z/24)
function grid(){
  const map=new Map()
  function visit(x,z,r,callback){
    for(let i=hash(x-r,0);i<=hash(x+r,0);i+=4096)
      for(let j=hash(0,z-r);j<=hash(0,z+r);j++)callback(i+j)
  }
  return {at:(x,z)=>map.get(hash(x,z))||[],
    put(x,z,r,entry){
      visit(x,z,r,id=>{
        if(!map.has(id))map.set(id,[])
        map.get(id).push(entry)
      })
    },
    each(x,z,r,callback){
      visit(x,z,r,id=>map.get(id)?.forEach(callback))
    }}
}
function bounds(p){
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
  for(let i=0;i<p.length;i+=2){
    l=Math.min(l,p[i]);r=Math.max(r,p[i]);b=Math.min(b,p[i+1]);t=Math.max(t,p[i+1])
  }
  return [(l+r)/4,(b+t)/4,Math.max(r-l,t-b)/4]
}
function along(p,loop,visit){
  for(let i=loop?0:2;i<p.length;i+=2){
    const j=i?i-2:p.length-2
    visit(p[j]/2,p[j+1]/2,p[i]/2,p[i+1]/2,i)
  }
}
function distance(x,z,u,v,a,b){
  const dx=a-u,dz=b-v,t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
  return (x-u-dx*t)**2+(z-v-dz*t)**2
}
function touches(p,x,z,r){
  return contains(p,0,x,z)||nearEdge(p,x,z,r)
}
function nearEdge(p,x,z,r){
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)
    if(distance(x,z,p[j]/2,p[j+1]/2,p[i]/2,p[i+1]/2)<r*r)return true
  return false
}
const greens=grid(),obstacles=grid(),publicSpace=grid()
function protect(p,margin){
  const [x,z,r]=bounds(p)
  obstacles.put(x,z,r+margin+1,(a,b)=>touches(p,a,b,margin+.87))
}
function point(x,z,r){
  obstacles.put(x,z,r+1,(a,b)=>(x-a)**2+(z-b)**2<(r+.87)**2)
}
function line(x,z,u,v,r){
  obstacles.put((x+u)/2,(z+v)/2,Math.max(Math.abs(u-x),Math.abs(v-z))/2+r+1,
    (a,b)=>distance(a,b,x,z,u,v)<(r+.87)**2)
}
for(const [key,u,v,,...args] of fixtures){
  const x=u/4,z=v/4
  publicSpace.put(x,z,86,[x,z,key])
  if(key==='rubber'||key==='canil')protect(args.map(v=>v/2),.8)
  else if(['basket','futbol','tenis','padel','voley'].includes(key))point(x,z,Math.hypot(...args.slice(0,2))/20+1.6)
  else point(x,z,key==='fountain'?args[0]/10+1:key==='bench'?1.6:2.7)
}
for(const {ring,x,z} of sites)ring?protect(ring.map(v=>v/2),4):point(x,z,23)
for(const {x,z,r} of rides)point(x,z,r+4)
for(const {options} of parkViews)for(const {item} of options)line(...item.view.slice(0,2),item.x,item.z,.6)
for(const [,,,p] of atlas.fields.tracks)protect(p.map(v=>v/2),1)
for(const rows of Object.values(atlas.treeBanks))for(const [,,u,v] of rows)if(u!==undefined)point(u/2,v/2,1.2)
for(const [kind,,,...ring] of atlas.areas)if(kind!=='wood')protect(ring,1.5)
for(const rows of Object.values(atlas.civic))for(const [,u,v] of rows)point(u/4,v/4,5)
const profiles=joinedProfiles(atlas.roads,atlas.profiles)
for(const [k,[,type,,,,,...p]] of atlas.roads.entries())along(p,false,(x,z,u,v,i)=>{
  const {width,center}=roadProfile(type,profiles[k],(i-2)*2)
  line(x,z,u,v,width/2+Math.abs(center)+1.6)
})
for(const [kind,...p] of atlas.ways)along(p,false,(x,z,u,v)=>
  line(x,z,u,v,kind==='path'?.95:kind==='pedestrian'?2.5:kind==='cycleway'?1.2:kind==='rail'?5:10))
const lawns=atlas.parks.filter(p=>p.length>=6&&bounds(p)[2]>3)
for(const p of lawns)greens.put(...bounds(p),p)

// Five overlapping clearance discs cover the whole 4.6 × 1.3 m border.
// The same probes are checked against trees and buildings across tile seams.
const proposals=[],probes=grid()
function offer(x,z,u,v,offset,path){
  const dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
  if(len<6.6)return
  const count=1+Math.floor((len-6.6)/13)
  for(let k=0;k<count;k++)for(const sign of [-1,1]){
    const t=(k+.5)/count
    const X=Math.round((x+dx*t+sign*dz*offset/len)*100),Z=Math.round((z+dz*t-sign*dx*offset/len)*100)
    const a=X/100,b=Z/100
    const places=publicSpace.at(a,b).filter(([x,z])=>(x-a)**2+(z-b)**2<86**2)
    if(!places.length||!tiles.has(sector(a,b))||julioPavement(a,b,8)||metroClearance(a,b,6))continue
    // JSON stores both signs of zero as 0. Canonicalize at quantization.
    const angle=Math.round(Math.atan2(-sign*dz,sign*dx)*1000)||0
    const pts=[-2,-1,0,1,2].map(n=>[a+n*.93*Math.cos(angle/1000),b-n*.93*Math.sin(angle/1000)])
    if(!greens.at(a,b).some(p=>pts.every(([x,z])=>contains(p,0,x,z)&&!nearEdge(p,x,z,.87))))continue
    if(pts.some(([x,z])=>obstacles.at(x,z).some(hit=>hit(x,z))))continue
    const plan={X,Z,angle,path,places}
    proposals.push(plan)
    for(const [x,z] of pts)probes.put(x,z,0,[x,z,plan])
  }
}
for(const [k,[kind,...p]] of atlas.ways.entries())if(kind==='path'||kind==='pedestrian')
  along(p,false,(x,z,u,v,i)=>{
    if(!cuts[k]?.[i])offer(x,z,u,v,kind==='path'?2.05:3.6,true)
  })
// GCBA often records the lawns on either side of a path separately.
for(const p of lawns)along(p,true,(x,z,u,v)=>offer(x,z,u,v,1.24,false))

function remove(x,z,r,hit){
  probes.each(x,z,r,([a,b,plan])=>{if(!plan.skip&&hit(a,b))plan.skip=true})
}
for(const id of tiles){
  const [walls,,trees,,extra]=load(id)
  for(const row of walls){
    const ring=row.slice(3).map(v=>v/2)
    const [x,z,r]=bounds(ring)
    remove(x,z,r+2,(a,b)=>touches(ring,a,b,2))
  }
  const fits=fittedTrunks(atlas.treeRows?.[id],atlas.treeCurbs?.[id])
  const profiles=treeProfiles(atlas.groves?.[id],trees.length)
  for(const rows of [trees,extra,atlas.islandTrees?.[id],atlas.fields?.crowns[id]])if(rows)
    for(const [i,[u,v,h,type]] of rows.entries()){
      const [x,z]=rows===trees&&fits.get(i)||[u/2,v/2]
      const r=1.34+trunkRadius(h,type,rows===trees?profiles?.[i]:0)
      remove(x,z,r,(a,b)=>(x-a)**2+(z-b)**2<r*r)
    }
}
const occupied=grid(),cells={},coverage=new Map(),totals=[0,0,0]
for(const {X,Z,angle,skip,path,places} of proposals){
  const x=X/100,z=Z/100
  if(skip||occupied.at(x,z).some(([a,b])=>(x-a)**2+(z-b)**2<(path?10:15)**2))continue
  const district=districtAt(atlas,x,z)?.[0]
  if(!district)continue
  const seed=Math.abs(X*31+Z*71)
  const near=(kind,r)=>places.some(([a,b,k])=>k===kind&&(x-a)**2+(z-b)**2<r*r)
  const variant=!path?0:seed%5===0&&!near('street_lamp',22)?2:seed%3===0&&!near('bench',14)?1:0
  occupied.put(x,z,15,[x,z])
  const row=cells[sector(x,z)]??=[]
  row.push(X||0,Z||0,angle,variant)
  coverage.set(district,1+(coverage.get(district)||0))
  totals[variant]++
}
console.log('Borders / seats / lamps',totals,coverage)
const file='src/plaza-borders.json'
if(process.argv.includes('--write'))writeFileSync(file,JSON.stringify(cells)+'\n')
else assert.deepEqual(cells,JSON.parse(readFileSync(file)),'Run plaza-borders.mjs --write after a survey change')
