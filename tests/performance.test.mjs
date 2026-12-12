import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {boostLimit,hit,initial,localHit} from '../src/flight.ts'
import {Batch,random} from '../src/shapes.ts'
import {topography} from '../src/topography.ts'

test('cached collision candidates match exact hits across turns, jumps and new obstacles',()=>{
  const rng=random(123),solids=[]
  const grid={height:(x,z)=>.016*x+.011*z+13}
  const check=localHit(solids,grid)
  const s={...initial(),x:31,y:20,z:32}
  assert.equal(check(s),null)
  solids.push({x:s.x,z:s.z,w:3,d:4,h:21,rotation:.23})
  assert.equal(check(s),'Building')
  for(let i=0;i<220;i++){
    const x=rng()*800-400,z=rng()*800-400,w=3+rng()*56,d=2+rng()*37
    const outline=i%3?undefined:[0,0,x*2-w,z*2-d,x*2+w,z*2-d,x*2,z*2+d]
    solids.push({x,z,w,d,outline,rotation:rng()*6,h:rng()*75,minY:i%4?0:24,foundation:grid.height(x,z)})
  }
  for(let i=0;i<4000;i++){
    if(i%50===0){s.x=rng()*800-400;s.z=rng()*800-400}
    s.x+=rng()*5-2;s.z+=rng()*7-4;s.y=rng()*88
    assert.equal(check(s),hit(s,solids,grid))
  }
  Object.assign(s,{x:0,y:8,z:0})
  assert.equal(check(s),'Obelisco')
})

test('terrain follows new descendants exactly once, including detached groups and reattachment',()=>{
  const city=new T.Group(),tile=new T.Group(),details=new T.Group()
  topography({nx:2,nz:2,step:1,x0:0,z0:0,units:new Uint16Array(4)})(city)
  tile.add(details)
  city.add(tile)
  const g=new T.BoxGeometry()
  g.computeBoundingSphere()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial())
  mesh.castShadow=true
  details.add(mesh)
  const depth=mesh.customDepthMaterial
  assert.ok(depth)
  assert.equal(mesh.boundingSphere.radius,g.boundingSphere.radius+27)
  city.remove(tile)
  city.add(tile)
  assert.equal(mesh.customDepthMaterial,depth)
  assert.equal(mesh.boundingSphere.radius,g.boundingSphere.radius+27)
})

test('splitting dense blocks preserves each transform, foundation, tint and shadow flag',()=>{
  const city=new T.Group(),b=new Batch()
  b.foundation=7
  for(let i=0;i<10000;i++)b.box(i%100-50,2,Math.floor(i/100)-50,1,2,3,i%2?'#ff0000':'#0000ff')
  b.mount(city,true,true,25)
  assert.equal(city.children.length,16)
  const ids=new Set(),m=new T.Matrix4(),c=new T.Color()
  for(const mesh of city.children){
    assert.ok(mesh.userData.founded&&mesh.castShadow&&mesh.receiveShadow)
    for(let j=0;j<mesh.count;j++){
      mesh.getMatrixAt(j,m)
      const [x,y,z]=m.elements.slice(12,15),i=x+50+100*(z+50)
      assert.ok(i>=0&&i<10000)
      assert.equal(y,9)
      mesh.getColorAt(j,c)
      assert.equal(c.getHex(),i%2?0xff0000:0x0000ff)
      ids.add(i)
    }
  }
  assert.equal(ids.size,10000)
})

async function withScenery(testScene){
  const {createServer}=await import('vite')
  const {createCanvas}=await import('@napi-rs/canvas')
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  const previous=globalThis.document
  try{
    globalThis.document={createElement:()=>createCanvas(1,1)}
    await testScene(server)
  }finally{
    if(previous===undefined)delete globalThis.document
    else globalThis.document=previous
    await server.close()
  }
}

test('full bays stay inside all 32 atlas finishes, including blind wall edges',()=>withScenery(async server=>{
  const {Walls}=await server.ssrLoadModule('/src/facades.ts')
  for(let slot=0;slot<32;slot++){
    const walls=new Walls()
    walls.wall(0,0,200,0,180,slot,1)
    const {t}=walls.pack()
    assert.equal(t.length,8)
    for(let j=0;j<t.length;j+=2){
      const index=Math.floor(t[j]*4)+4*Math.floor((1-t[j+1])*8)
      assert.equal(index,slot)
    }
    assert.ok(t[4]-t[0]>.248&&t[1]-t[3]>.123)
  }
}))

test('walking under the Boedo canopy retains aircraft collision at the same height',()=>withScenery(async server=>{
  const {boedoShell}=await server.ssrLoadModule('/src/boedo-scene.ts')
  const {boedoOrigin,boedoRow}=await server.ssrLoadModule('/src/boedo.ts')
  const solids=[]
  boedoShell(new Batch(),solids,{})
  const check=localHit(solids)
  for(const u of [-3,0,3]){
    const at={...initial(),...boedoOrigin(boedoRow[2],u,3.38),y:1.75}
    assert.equal(check(at,true),null)
    assert.equal(check(at),'Building')
    assert.equal(check({...at,y:2.7},true),'Building')
    // At the south end the aircraft's wing still overlaps the projecting
    // balcony next door. Moving out beyond that roof clears both.
    assert.equal(check({...at,y:4.2}),u===-3?'Building':null)
    assert.equal(check({...at,...boedoOrigin(boedoRow[2],u,4.36),y:4.2}),null)
  }
}))

test('compact pavement keeps unit normals, discrete finishes and the original coordinates',()=>withScenery(async server=>{
  const {raisedSidewalks}=await server.ssrLoadModule('/src/ground.ts')
  const city=new T.Group()
  raisedSidewalks(city,[[5000,5000,5050,5000,5050,5050,5000,5050]])
  const {position,normal,color,finish}=city.children[0].geometry.attributes
  assert.equal(position.getX(0),500)
  assert.equal(position.getZ(0),500)
  assert.ok(Math.abs(position.getY(0)-.239)<1e-6)
  assert.ok(normal.normalized&&color.normalized&&!finish.normalized)
  assert.equal(normal.array.BYTES_PER_ELEMENT,1)
  assert.equal(color.array.BYTES_PER_ELEMENT,1)
  assert.equal(finish.array.BYTES_PER_ELEMENT,1)
  assert.equal(finish.getX(0),5)
  for(let i=0;i<position.count;i++){
    const n=new T.Vector3().fromBufferAttribute(normal,i)
    assert.ok(Math.abs(n.length()-1)<.01)
  }
}))

test('different terrain shaders can use the same window artwork',()=>withScenery(async server=>{
  const {Displays}=await server.ssrLoadModule('/src/displays.ts')
  const group=new T.Group()
  for(const ground of [undefined,{height:()=>10}]){
    const windows=new Displays()
    windows.ground=ground
    windows.add(10,2,4,0,2,2,'coffee')
    windows.mount(group)
  }
  const [flat,raised]=group.children
  assert.notEqual(flat.material,raised.material)
  assert.ok(flat.material.map)
  assert.equal(flat.material.map,raised.material.map)
  assert.equal(raised.geometry.attributes.position.getY(0)-flat.geometry.attributes.position.getY(0),10)
}))

test('distant signs keep their placement and hidden buses still participate in traffic',()=>withScenery(async server=>{
  const {colectivos}=await server.ssrLoadModule('/src/colectivos.ts')
  const {signPages}=await server.ssrLoadModule('/src/fronts.ts')
  const signs=Array.from({length:35},(_,i)=>({name:'Test',theme:'#222',ink:'#eee',x:i*10,y:3,z:4,a:.5,width:6,h:1}))
  function signsAt(scale){
    const g=new T.Group()
    const textures=[...signPages(g,signs,undefined,scale)]
    return {
      area:textures.reduce((s,map)=>s+map.image.width*map.image.height,0),
      points:g.children.flatMap(m=>[...m.geometry.attributes.position.array])
    }
  }
  const near=signsAt(1),far=signsAt(.25)
  assert.equal(near.points.length,35*12)
  assert.deepEqual(far.points,near.points)
  assert.ok(far.area<=near.area/16)
  const city=new T.Group()
  const bus=colectivos(city,[[123,59,'Centro','green',0,[[[-4000,0,4000,0],[]]]]])
  const eye={...initial(),x:0,z:0}
  const hidden=bus.update(8,eye,()=>false)
  assert.ok(hidden.length)
  assert.ok(city.children.every(o=>!o.visible))
  assert.deepEqual(bus.update(8,eye,()=>true),hidden)
  assert.ok(city.children.some(o=>o.visible&&o.count))
}))

test('streamed walls, roofs and collisions survive transfer from the offline worker unchanged',()=>withScenery(async server=>{
  const {gunzipSync}=await import('node:zlib')
  const {readFileSync}=await import('node:fs')
  const archive=id=>readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')
  const load=id=>JSON.parse(gunzipSync(archive(id)))
  const {ElevationGrid}=await server.ssrLoadModule('/src/terrain.ts')
  const {buildingSteps,sectorSeed}=await server.ssrLoadModule('/src/sectors.ts')
  const {complete}=await server.ssrLoadModule('/src/stream-work.ts')
  const atlas=load('index')
  const walls=load('walls'),rooftops=load('rooftops')
  const init={grounds:atlas.grounds,elevation:new ElevationGrid(load('terrain')),trackside:{skip:atlas.trackside.skip},motor:true,
    schools:atlas.schools,schoolFacades:atlas.schoolFacades}
  const previous=globalThis.self
  let result
  try{
    globalThis.self={postMessage(value,options){result=structuredClone(value,options)}}
    await server.ssrLoadModule('/src/block-worker.ts')
    await self.onmessage({data:{init:structuredClone(init)}})
    for(const id of ['0_-1','-3_0','-28_-5','-17_-14','4_3','4_2']){
      const layer={walls:{[id]:walls[id]},rooftops:{[id]:rooftops[id]},homeLifts:{[id]:atlas.homeLifts?.[id]},homeHints:{[id]:atlas.homeHints?.[id]}}
      layer.schoolWings={[id]:atlas.schoolWings[id]}
      layer.lightwells={[id]:atlas.lightwells[id]}
      await self.onmessage({data:{id,inline:archive(id).toString('base64'),layer:structuredClone(layer)}})
      assert.equal(result.error,undefined)
      assert.equal(result.id,id)
      const tile=load(id)
      assert.deepEqual(result.tile,tile)
      const expected=complete(buildingSteps(tile,{...init,...layer},sectorSeed(id),id))
      assert.ok(expected.solids.length&&expected.roofs.some(Boolean)&&expected.walls.p.length)
      assert.deepEqual(result.shell,expected)
      if(id==='4_3'||id==='4_2'){
        const {hit,localHit}=await server.ssrLoadModule('/src/flight.ts')
        const p=id==='4_3'?{x:1771,z:1504,y:2}:{x:1654,z:900,y:2}
        const shell=result.shell.solids
        assert.ok(shell.some(o=>o.courts))
        assert.equal(hit(p,shell,init.elevation),null)
        assert.equal(localHit(shell,init.elevation)(p),null)
        assert.equal(hit({...p,x:p.x+21},shell,init.elevation),'Building')
      }
      const school=id==='-28_-5'?562:id==='-17_-14'?356:0
      if(school){
        assert.equal(expected.solids.filter(o=>o.elevation?.school===school).length,school===562?5:12)
        assert.ok(expected.walls.t.some((v,i)=>i%2&&v>0&&v<.125))
      }
    }
  }finally{
    if(previous===undefined)delete globalThis.self
    else globalThis.self=previous
  }
}))

test('propeller phase is continuous on throttle changes and blades fade before aliasing',()=>withScenery(async server=>{
  const {airplane}=await server.ssrLoadModule('/src/plane.ts')
  const p=airplane(),s=initial()
  const prop=p.pivot.children.find(g=>g.position.z===-3.23)
  const blade=prop.children[1].material
  p.display(200,s,false)
  const phase=prop.rotation.z
  s.speed=55
  p.display(200+1/60,s,false)
  const delta=(prop.rotation.z-phase+2*Math.PI)%(2*Math.PI)
  assert.ok(Math.abs(delta-(31+.53*55)/60)<.00001)
  s.speed=boostLimit
  p.display(200+2/60,s,true)
  assert.ok(!blade.visible)
  const stopped=prop.rotation.z
  p.display(200+2/60,s,true)
  assert.equal(prop.rotation.z,stopped)
  assert.equal(blade.visible,false)
  s.speed=27
  for(let i=3;i<25;i++)p.display(200+i/60,s,false)
  assert.ok(blade.visible&&blade.opacity>.15)
}))
