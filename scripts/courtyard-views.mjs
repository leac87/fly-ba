// Find public corners beside real open courts. The point used by the
// overhead camera is an average across the block. Keep every street
// camera at the corresponding sign, never inside a residential parcel.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {contains,districtAt} from '../src/atlas.ts'
import {streetCorners,atCorner} from '../src/corners.ts'
import {walkGardens} from '../src/courtyard-survey.ts'

const unpack=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=unpack('index')
data.corners=unpack('corners')
const courts=unpack('patios')
const addresses=streetCorners(data).all
const index=new Map()
const key=(x,z)=>Math.floor(x/128)*65536+Math.floor(z/128)
function blocks(x,z){
  const k=key(x,z)
  if(!index.has(k))index.set(k,[])
  return index.get(k)
}

const info=data.blocks.map((path,id)=>{
  const xs=path.filter((_,i)=>i%2===0).map(n=>n/2),zs=path.filter((_,i)=>i%2===1).map(n=>n/2)
  const minX=Math.min(...xs),minZ=Math.min(...zs),maxX=Math.max(...xs),maxZ=Math.max(...zs)
  const width=maxX-minX,depth=maxZ-minZ
  const row={id,path,minX,minZ,maxX,maxZ,width,depth,pts:[],trees:0,pools:0,beds:0,area:0}
  if(width<335&&depth<335)for(let x=minX;x<maxX+128;x+=128)
    for(let z=minZ;z<maxZ+128;z+=128)blocks(x,z).push(row)
  return row
})
const rnd=value=>+value.toFixed(4)
const totals={}
for(const [cell,raw] of Object.entries(courts)){
  walkGardens(cell,raw,(k,p,plan)=>{
    if(!k||k>=8)return
    let x=0,z=0,area=0
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      x+=p[i];z+=p[i+1];area+=p[i]*p[j+1]-p[i+1]*p[j]
    }
    x=2*x/p.length;z=2*z/p.length
    const barrio=districtAt(data,p[0],p[1])?.[0]
    const sum=totals[barrio]??={yards:0,fit:0,pools:0,trees:0,shrubs:0,beds:0}
    sum.yards++
    if(!plan)return
    sum.fit++
    const block=blocks(x,z).find(b=>contains(b.path,0,x,z))
    if(block){block.pts.push([x,z]);block.area+=Math.abs(area)*.5}
    for(const part of plan.parts){
      const t=part.kind<4?'pools':part.kind<14?'beds':part.kind<18?'shrubs':'trees'
      sum[t]++
      if(block&&t!=='shrubs')block[t]++
    }
  },false)
}

const cache=new Map(),ready=new Set(data.tiles.map(([i,j])=>i+'_'+j))
function heights(x,z){
  const list=[]
  for(let i=Math.floor((x-128)/384);i<=Math.floor((x+128)/384);i++)
    for(let j=Math.floor((z-128)/384);j<=Math.floor((z+128)/384);j++){
      const cell=i+'_'+j
      if(!ready.has(cell))continue
      if(!cache.has(cell))cache.set(cell,unpack(cell)[0].map(p=>{
        const path=p.slice(3).map(n=>n*.5)
        const U=path.filter((_,k)=>k%2===0),V=path.filter((_,k)=>k%2)
        return {path,x0:Math.min(...U)*.5,x1:Math.max(...U)*.5,z0:Math.min(...V)*.5,z1:Math.max(...V)*.5,h:p[0]*.25}
      }))
      for(const box of cache.get(cell))if(box.x0<x+102&&box.x1>x-102&&box.z0<z+102&&box.z1>z-102)list.push(box)
    }
  return list
}
const byBarrio=new Map(data.districts.map(([name])=>[name,[]]))
for(const b of info){
  if(!b.pts.length)continue
  const x=b.pts.reduce((s,q)=>s+q[0],0)/b.pts.length,z=b.pts.reduce((s,q)=>s+q[1],0)/b.pts.length
  const barrio=districtAt(data,x,z)?.[0]
  if(!barrio||!contains(b.path,0,x,z))continue
  const score=3*Math.min(b.trees,23)+b.pools*9+2*b.beds+b.area*.009+Math.min(b.pts.length,24)-.176*Math.abs(b.width+b.depth-235)
  byBarrio.get(barrio).push({x,z,barrio,score,b})
}

function overhead(d){
  const {x,z,barrio,b}=d
  const nearby=[]
  for(const p of addresses){
    const dx=x-p.x,dz=z-p.z,distance=Math.hypot(dx,dz)
    if(distance>128||distance<15||districtAt(data,p.x,p.z)?.[0]!==barrio)continue
    const corner=atCorner(p,barrio)
    const cosine=(Math.sin(corner.yaw)*dx-Math.cos(corner.yaw)*dz)/distance
    nearby.push({p,corner,distance,cost:distance*.48-cosine*36})
  }
  if(!nearby.length)return
  const volumes=heights(x,z)
  let best
  for(const {p,corner,distance,cost} of nearby.sort((a,b)=>a.cost-b.cost).slice(0,8)){
    const yaw=Math.atan2(x-p.x,p.z-z)
    const dir=Math.sin(yaw),forward=-Math.cos(yaw)
    const length=Math.min(distance*.75,Math.max(29,Math.min(54,(b.width+b.depth)*.154)))
    const u=x-length*dir,v=z-length*forward
    let eye=Math.round(43+length*.43)
    // Clear the whole foreground including nearby roof tanks. A steep
    // approach leaves room to recognise the garden and the next street.
    for(const box of volumes){
      if(box.h<6)continue
      for(const side of [-11,-5,0,5,11]){
        for(let t=0;t<.82;t+=.08){
          const X=u+dir*t*length-forward*side,Z=v+forward*t*length+dir*side
          if(box.x0>X||box.x1<X||box.z0>Z||box.z1<Z||!contains(box.path,0,X,Z))continue
          eye=Math.max(eye,Math.ceil((box.h+5)/(1-t)))
        }
      }
    }
    const penalty=cost+Math.max(0,eye-60)*3
    if(best&&best.penalty<penalty)continue
    const pitch=Math.atan2(3-eye,length)
    best={penalty,view:{area:barrio,label:corner.label,corner:p.key,block:b.id,
      target:[rnd(x),rnd(z)],air:[rnd(u),rnd(v),rnd(yaw),rnd(pitch),eye],street:corner.view.map(rnd)}}
  }
  return best?.view
}

const devoto='Villa Devoto'
const chosen=[]
for(const [name,items] of byBarrio){
  // The only fitted residential cadastral gap in Puerto Madero is a thin
  // service strip. Show the surveyed crescent pool and garden on Juana
  // Manso instead. Both viewpoints follow the same block.
  if(name==='Puerto Madero'){
    const sign=addresses.find(p=>p.key===13790)
    if(sign?.first.name!=='Juana Manso')throw Error('Check the Villaflor corner')
    const street=atCorner(sign,name)
    chosen.push({area:name,label:street.label,corner:sign.key,block:2801,target:[1653.2,902.82],
      air:[1656.15,942,-.07515,-1.0826,77],street:street.view.map(rnd)})
    continue
  }
  items.sort((a,b)=>b.score-a.score)
  for(const candidate of items){
    const stop=overhead(candidate)
    if(!stop)continue
    if(stop.air[4]>98&&items.length>4)continue
    chosen.push(stop)
    break
  }
}
const extra=[]
for(const item of byBarrio.get(devoto)){
  if([...chosen,...extra].some(p=>Math.hypot(p.target[0]-item.x,p.target[1]-item.z)<286))continue
  const stop=overhead(item)
  if(stop&&stop.air[4]<80)extra.push(stop)
  if(extra.length===7)break
}
console.log('Missing',Array.from(byBarrio.keys()).filter(n=>!chosen.some(r=>r.area===n)))
console.log('Primary blocks',chosen.length,'extra Devoto',extra.length)
const result=[...chosen.filter(p=>p.area===devoto),...chosen.filter(p=>p.area!==devoto),...extra]

// A step sideways gives the ochava room in the frame. Keep the original
// sign approaches in the Esquinas route for reading both address plates.
function streetCamera(stop){
  const [x,z,yaw]=stop.street,c=Math.cos(yaw),s=Math.sin(yaw)
  const {key}=addresses[stop.corner-1]
  const side=key===13790?4.25:(key%2?1:-1)*4.65
  stop.street=[x+side*c-s*.74,z+side*s+c*.74,yaw-Math.atan2(side,10.3),.196].map(rnd)
  return stop
}

// In these two blocks the unweighted average lies above a warehouse.
// Focus on the cluster of courtyards between the original street walls.
const pockets=new Map([
  ['México y Piedras',[208,1361,1.89,57,33]],
  ['Deán Funes y Brasil',[-2208,3003,3.12,57,34]]
])
for(const stop of result){
  const chosen=pockets.get(stop.label)
  if(!chosen)continue
  const [x,z,yaw,h,d]=chosen
  if(!contains(data.blocks[stop.block],0,x,z))throw Error('Unmatched block '+stop.label)
  stop.target=[x,z]
  stop.air=[x-d*Math.sin(yaw),z+d*Math.cos(yaw),yaw,Math.atan2(3-h,d),h].map(rnd)
  pockets.delete(stop.label)
}
if(pockets.size)throw Error('Missing courtyard cluster '+[...pockets.keys()])
result.forEach(streetCamera)
const output='[\n'+result.map((v,i)=>'  '+JSON.stringify({id:'PM'+String(i+1).padStart(2,'0'),...v})).join(',\n')+'\n]\n'
if(process.argv.includes('--inspect')){
  writeFileSync('.geo/pulmones/routes.json',output)
  writeFileSync('.geo/pulmones/counts.json',JSON.stringify(totals,null,2))
}
if(chosen.length!==48||extra.length!==7)throw Error('Incomplete courtyard route')
if(process.argv.includes('--write'))writeFileSync('src/courtyard-views.json',output)
else if(readFileSync('src/courtyard-views.json','utf8').replaceAll('\r','')!==output)throw Error('Stale courtyard route')
