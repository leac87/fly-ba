import test,{before,after} from 'node:test'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {Group} from 'three'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {platforms,metroClearance,metroCell,expressway,busways} from '../src/metrobus.ts'
import {Batch,random} from '../src/shapes.ts'
import {julioFixture,julioPavement,crossings,crossSection,serviceWidth,islandPaving} from '../src/nueve.ts'
import {boulevard} from '../src/boulevard.ts'
import {metroPrint} from '../src/metrobus-art.ts'
import {metroLanes,expressLane} from '../src/metrobus-lanes.ts'

let server,model
before(async()=>{
  server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  model=await server.ssrLoadModule('/src/metrobus-scene.ts')
})
after(async()=>server?.close())

function inspect(batch){
  const group=new Group()
  batch.mount(group,true,true,288,1500)
  let count=0,glass=0,paint=0
  for(const mesh of group.children){
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    assert.ok(mesh.instanceColor.array.every(Number.isFinite))
    count+=mesh.count
    if(mesh.material.transparent)glass+=mesh.count
    if(mesh.geometry.type==='PlaneGeometry')paint+=mesh.count
  }
  return {count,glass,paint}
}

test('the flight layer retains glazing, street markings and both busway approaches',()=>{
  const b=new Batch()
  boulevard(b,()=>{},random(767))
  model.julioFlight(b)
  const flight=inspect(b)
  assert.ok(flight.glass>500)
  assert.ok(flight.paint>8000)
  const au=new Batch()
  expressLane(au)
  assert.ok(inspect(au).count>expressway.flat().length)
  const lanes=new Batch(),cells=new Set()
  for(const [,,...pts] of busways)for(let i=0;i<pts.length;i+=2)
    cells.add(Math.floor(pts[i]/3840)+'_'+Math.floor(pts[i+1]/3840))
  for(const cell of cells)metroLanes(lanes,cell)
  assert.ok(inspect(lanes).paint>busways.length*3)
})

test('the production streaming batches build each station once and print both boarding faces',()=>{
  const canvas=createCanvas(400,64),ctx=canvas.getContext('2d')
  const printed=new Set()
  for(const cell of new Set(platforms.map(p=>p.cell))){
    const shell=new Batch(),details=new Batch(),signs=[]
    model.metroPlatforms(shell,cell)
    model.metroPlatforms(details,cell,signs)
    const stations=metroCell(cell)
    assert.equal(inspect(shell).glass>0,stations.some(p=>!p.shared))
    assert.ok(inspect(details).count>0)
    for(const p of stations){
      const labels=signs.filter(s=>s.name===p.name&&s.subtitle.startsWith('name|'))
      assert.ok(labels.length,p.line+' · '+p.name)
      if(p.shared)assert.deepEqual(new Set(labels.map(s=>s.subtitle.split('|')[1])),new Set(['Norte','Sur']))
    }
    for(const s of signs){
      assert.ok([s.x,s.y,s.z,s.a,s.width,s.h].every(Number.isFinite))
      const style=s.subtitle.split('|')[0]
      if(printed.has(style))continue
      ctx.clearRect(0,0,400,64)
      metroPrint(ctx,s,400)
      const pixels=ctx.getImageData(0,0,400,64).data
      assert.ok(new Set(pixels).size>8,style)
      printed.add(style)
    }
  }
  assert.deepEqual(printed,new Set(['name','back','map','brand','blade']))
})

test('del Bajo keeps through cars off bus lanes and permits perpendicular crossings',async()=>{
  const {StreetCar}=await server.ssrLoadModule('/src/street-traffic.ts')
  // The platforms begin at z=-12. Keep both ends inside the intersection.
  const road={x:1039,z:-35,dx:0,dz:1,length:18,type:2,id:7,dir:0,width:24,lanes:6,center:0}
  const streets=new Map()
  for(const side of [-1,1]){
    const car=new StreetCar()
    assert.equal(car.enter(streets,road,side,0,3),true)
    assert.ok((road.x-car.x)*side>8)
    assert.ok(!metroClearance(car.x,car.z,1.16))
    assert.equal(new StreetCar().enter(streets,{...road,width:9,lanes:2},side,0,3),false)
  }
  const across={...road,x:1018,z:-20,width:7,lanes:2,dx:1,dz:0,length:45}
  assert.equal(new StreetCar().enter(streets,across,1,0,20),true)
})

const path=(process.env.FLY_OUTPUT||'public/metro')+'/index.bin'
const cityReady=existsSync(path)&&existsSync('src/store-index.json')
test('Ecobici, kiosks and transit entrances clear the 9 de Julio roadways',{skip:!cityReady},async()=>{
  const atlas=JSON.parse(gunzipSync(readFileSync(path)))
  const {stopPlacement}=await server.ssrLoadModule('/src/atlas.ts')
  let fitted=0
  for(const [kind,u,v,a,name] of Object.values(atlas.civic).flat()){
    if(kind===2)continue
    const adjusted=julioFixture(kind,u,v)
    const place=adjusted??stopPlacement(kind,u,v,a)
    if(!place||!julioPavement(place.x,place.z))continue
    const {x,z}=place
    if((kind===5||kind===6)&&metroClearance(x,z,0,true))continue
    const side=Math.sign(x),{outside,service}=crossSection(side,z)
    const edge=Math.abs(x),margin=kind<2?1.5:1
    const label=name+' at '+x+', '+z
    assert.ok(edge>outside+margin&&edge<service-margin||edge>service+serviceWidth+margin,label)
    if(adjusted){
      assert.ok(islandPaving(side,z),label)
      assert.ok(crossings.every(([at,w])=>Math.abs(at-z)>w+9),label)
      fitted++
    }
  }
  assert.equal(fitted,13)
})

test('Explore and direct links open the Metrobús views without changing Subte search',{skip:!cityReady},async()=>{
  const atlas=JSON.parse(gunzipSync(readFileSync(path)))
  const {directory,siteLink,metroViews}=await server.ssrLoadModule('/src/atlas.ts')
  const listing=directory(atlas)
  assert.deepEqual(listing.search('Metrobús').map(p=>p.lookout),metroViews.map(p=>p.id))
  assert.equal(listing.search('Av. 9 de Julio').length,8)
  assert.equal(listing.search('9 de Julio')[0].label,'Subte 9 de Julio')
  assert.ok(listing.search('Metrobus Yrigoyen').some(p=>p.note.includes('67')))
  for(const {id,item} of metroViews){
    assert.equal(siteLink(atlas,'#'+id),item)
    assert.equal(listing.search(id.toLowerCase())[0],item)
    assert.ok(item.view.every(Number.isFinite))
  }
})

test('repeated Metrobus signs share a texture while retaining every physical face',{skip:!cityReady},async t=>{
  const doc=globalThis.document,path=globalThis.Path2D
  t.after(()=>{globalThis.document=doc;globalThis.Path2D=path})
  globalThis.document={createElement:()=>createCanvas(1,1)}
  globalThis.Path2D=Path2D
  const {signPages}=await server.ssrLoadModule('/src/fronts.ts')
  const signs=[],g=new Group()
  model.metroPlatforms(new Batch(),platforms.find(p=>p.name==='Yrigoyen').cell,signs)
  const pages=[...signPages(g,signs)]
  assert.ok(pages.length>0)
  const quads=g.children.reduce((n,m)=>n+m.geometry.index.count/6,0)
  assert.equal(quads,signs.length)
  const pixels=pages.reduce((n,t)=>n+t.image.width*t.image.height,0)
  assert.ok(pixels<signs.length*256*64*.6)
  for(const tex of pages)tex.dispose()
})
