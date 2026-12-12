// Sample openings against the actual tessellated road layers and sidewalks.
import {createServer} from 'vite'
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas,Path2D} from '@napi-rs/canvas'
globalThis.Path2D=Path2D
globalThis.document={createElement:()=>createCanvas(8,8)}
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const moduleFor=name=>server.ssrLoadModule('/src/'+name+'.ts')
const {terrain,raisedSidewalks,roadDetails}=await moduleFor('ground')
const {motorNetwork}=await moduleFor('viaducts')
const {ElevationGrid}=await moduleFor('terrain')
const {entrances}=await moduleFor('atlas')
const {stairCuts}=await moduleFor('subte')
const {Batch}=await moduleFor('shapes')
const {corrientes}=await moduleFor('corrientes')
const {belgrano}=await moduleFor('belgrano')
const {streets}=await moduleFor('streets')
const {structures}=await moduleFor('structures')
await server.close()
const unpack=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=unpack('index')
for(const name of ['motor','fringe','busways','plazas'])data[name]=unpack(name)
data.elevation=new ElevationGrid(unpack('terrain'))
data.buses=unpack('colectivos')
const gates=entrances(data).filter(p=>!p.p.lift)
const points=[],cells=new Set()
for(const {p} of gates){
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  for(const u of [-2.98,-2.4,-1.6,-.8,0,.8,1.6,2.4,2.98])for(const v of [-.79,-.42,0,.42,.79]){
    const x=p.x+u*c+v*s,z=p.z-u*s+v*c
    points.push({x,z,id:p.id})
    for(let i=Math.floor((x-145)/384);i<=Math.floor((x+145)/384);i++)
      for(let j=Math.floor((z-145)/384);j<=Math.floor((z+145)/384);j++)cells.add(i+'_'+j)
  }
}
const index=new Map()
for(const point of points){
  const key=Math.floor(point.x/48)*4096+Math.floor(point.z/48)
  if(!index.has(key))index.set(key,[])
  index.get(key).push(point)
}
const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...zs),bottom=Math.max(...zs)
const occluded=new Set()
let surfaces=0
function check(mesh){
  const g=mesh.geometry
  if(!g?.attributes.finish&&mesh.name!=='Pavement · Subte'&&mesh.name!=='Structure · Polygons')return
  surfaces++
  const pos=g.attributes.position.array,ids=g.index.array
  for(let k=0;k<ids.length;k+=3){
    const a=3*ids[k],b=3*ids[k+1],c=3*ids[k+2]
    if(pos[a+1]>.56)continue
    const x=pos[a],z=pos[a+2],u=pos[b],v=pos[b+2],l=pos[c],w=pos[c+2]
    const det=(u-x)*(w-z)-(l-x)*(v-z)
    if(Math.abs(det)<1e-7)continue
    const minX=Math.min(x,u,l),maxX=Math.max(x,u,l),minZ=Math.min(z,v,w),maxZ=Math.max(z,v,w)
    if(maxX<left||minX>right||maxZ<top||minZ>bottom)continue
    for(let i=Math.floor(minX/48);i<=Math.floor(maxX/48);i++)for(let j=Math.floor(minZ/48);j<=Math.floor(maxZ/48);j++){
      const bucket=index.get(i*4096+j)
      if(!bucket)continue
      for(const q of bucket){
        if(q.x<minX||q.x>maxX||q.z<minZ||q.z>maxZ)continue
        const s=((q.x-x)*(w-z)-(l-x)*(q.z-z))/det,t=((u-x)*(q.z-z)-(q.x-x)*(v-z))/det
        if(s>=-1e-6&&t>=-1e-6&&s+t<=1.000001)occluded.add(q.id+' at '+pos[a+1].toFixed(3))
      }
    }
  }
}
const floor=new T.Group()
const roads=terrain(floor,data)
floor.children.forEach(check)
const cuts=motorNetwork(data).excavate
for(const [i,j] of data.tiles){
  const id=i+'_'+j
  if(!cells.has(id))continue
  const g=new T.Group()
  raisedSidewalks(g,unpack(id)[3]||[],cuts,data.elevation)
  const markings=new Batch()
  markings.cuts=stairCuts(data)
  roadDetails(markings,roads.get(id)||[],id,data.buses,()=>true)
  markings.mount(g)
  g.children.forEach(check)
}
const custom=new T.Group(),b=new Batch(),solids=[]
b.cuts=stairCuts(data)
corrientes(custom,b,solids)
belgrano(custom,solids,b)
streets(custom,b)
b.mount(custom)
const update=structures(custom,solids,b.cuts)
for(const {p} of gates.filter(({p})=>[27,153,2].includes(p.key))){
  for(let i=0;i<80;i++)update({...p,y:1.75},i===0)
  custom.traverse(check)
}
console.log({openings:gates.length,points:points.length,surfaces,obstructions:[...occluded]})
assert.equal(gates.length,333)
assert.equal(occluded.size,0)

