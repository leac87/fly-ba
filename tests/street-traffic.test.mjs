import {test,before,after} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Color,Matrix4} from 'three'
import {createServer} from 'vite'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {initial} from '../src/flight.ts'
import {sector} from '../src/atlas.ts'

let server,traffic,StreetCar
const doc=globalThis.document,path=globalThis.Path2D
before(async()=>{
  globalThis.document={createElement:()=>createCanvas(1,1)}
  globalThis.Path2D=Path2D
  server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  ;({traffic}=await server.ssrLoadModule('/src/streets.ts'))
  ;({StreetCar}=await server.ssrLoadModule('/src/street-traffic.ts'))
})
after(async()=>{
  await server.close()
  globalThis.document=doc
  globalThis.Path2D=path
})

function segment(x,z,length,id=5,dir=1){
  return {x,z,dx:1,dz:0,length,id,dir,type:1,width:8,center:0,lanes:2}
}
function index(roads){
  const map=new Map()
  for(const r of roads){
    for(const k of new Set([sector(r.x,r.z),sector(r.x+r.dx*r.length,r.z+r.dz*r.length)])){
      if(!map.has(k))map.set(k,[])
      map.get(k).push(r)
    }
  }
  return map
}

// Read the actual submitted colours and transforms, independent of buffer
// order, including when an instance changes detail level.
function poses(city){
  const result=[],matrix=new Matrix4(),color=new Color()
  for(const mesh of city.children){
    if(!mesh.instanceColor||!mesh.visible)continue
    const trim=city.children.find(o=>o!==mesh&&o.instanceMatrix===mesh.instanceMatrix)
    assert.equal(trim.count,mesh.count)
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      mesh.getColorAt(i,color)
      result.push({x:matrix.elements[12],z:matrix.elements[14],color:color.getHex()})
    }
  }
  return result.sort((a,b)=>a.z-b.z||a.x-b.x)
}

test('crossing a 384 m sector boundary does not repaint or remove nearby traffic',()=>{
  const roads=Array.from({length:8},(_,i)=>segment(2250+i*12,36+i*7,90,100+i))
  const city=new Group(),update=traffic(city,index(roads))
  const s={...initial(),x:2200,z:55,y:3}
  const draw=()=>update(0,s,[],()=>true)
  draw()
  const before=poses(city)
  assert.equal(before.length,roads.length)
  s.x=2305
  draw()
  assert.deepEqual(poses(city),before)
  Object.assign(s,{x:before[0].x,z:before[0].z})
  draw()
  assert.deepEqual(poses(city),before)
  update(0,s,[],()=>true,true)
  assert.equal(poses(city).length,before.length-1)
  update(0,s,[],()=>false)
  assert.equal(poses(city).length,0)
  draw()
  assert.deepEqual(poses(city),before)
  assert.ok(city.children.length<=8)
})

test('drivers cross short survey links in both directions without wrapping or going against traffic',()=>{
  for(const dir of [1,-1]){
    const a=segment(2224,40,80,5,dir),b=segment(2304,40,1,5,dir),c=segment(2305,40,80,5,dir)
    const wrong=segment(dir===1?2304:2225,40,79,5,-dir)
    const roads=index([wrong,a,b,c]),car=new StreetCar()
    car.enter(roads,dir===1?a:c,dir,0,79.8)
    const x=car.x
    for(let i=0;i<4;i++)car.advance(roads,.1)
    assert.equal(car.current.road,dir===1?c:a)
    assert.ok(Math.abs(car.x-x-dir*car.speed*.4)<1e-6)
    car.advance(roads,20)
    assert.ok(dir>0?car.x>2370:car.x<2240)
  }
})

test('cars wait for a crossing bus and retain their identity when the lane clears',()=>{
  const city=new Group(),update=traffic(city,index([segment(2224,40,80)]))
  const s={...initial(),x:2250,z:40,y:8}
  update(0,s,[],()=>true)
  const [first]=poses(city)
  const bus={x:first.x+5,z:40,angle:0}
  update(.1,s,[bus],()=>true)
  const held=poses(city)
  assert.equal(held.length,1)
  update(.2,s,[bus],()=>true)
  assert.deepEqual(poses(city),held)
  update(.3,s,[],()=>true)
  update(.4,s,[],()=>true)
  const [moving]=poses(city)
  assert.equal(moving.color,first.color)
  assert.ok(moving.x>held[0].x)
})

test('9 de Julio cars stay in motion across the old 550 metre loop boundary',()=>{
  const city=new Group(),update=traffic(city,new Map())
  const s={...initial(),x:20,z:550,y:4}
  let crossed=0,previous=[]
  for(let frame=0;frame<80;frame++){
    update(frame*.1,s,[],()=>true)
    const current=poses(city)
    for(const p of previous){
      const q=current.find(q=>p.x===q.x&&p.color===q.color&&Math.abs(p.z-q.z)<1.6)
      assert.ok(q)
      if((p.z-550)*(q.z-550)<0)crossed++
    }
    previous=current.filter(p=>Math.abs(p.z-550)<8)
  }
  assert.ok(crossed>10)
})

test('motorway traffic merges into a narrower deck without losing instances',async()=>{
  const {motorwayTraffic}=await server.ssrLoadModule('/src/motor-traffic.ts')
  const {vehicleModel}=await server.ssrLoadModule('/src/streets.ts')
  const city=new Group(),s={...initial(),x:150,z:0,y:6}
  const motor={names:['Test'],gates:[],boards:[],piers:[],links:[
    [1,0,3,1050,0,80,0,0,500,1500,0,500],
    [2,0,1,380,0,80,1500,0,500,3000,0,500]
  ]}
  const update=motorwayTraffic(city,{motor},vehicleModel)
  let previous
  for(let j=0;j<300;j++){
    update(j/30,s,()=>true)
    const positions=city.children.map(m=>Array.from({length:m.count},(_,i)=>m.instanceMatrix.array[i*16+12]))
    assert.equal(positions.flat().length,8)
    if(previous)for(let i=0;i<positions.length;i++)for(const x of previous[i]){
      if(x>135&&x<165)assert.ok(positions[i].some(u=>u>x&&u-x<1))
    }
    previous=positions
  }
})

test('nearby sidewalks and fixtures survive both switches between low and fast flight',async()=>{
  const {sectors}=await server.ssrLoadModule('/src/sectors.ts')
  const unpack=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
  const atlas=unpack('index')
  atlas.tiles=[[5,0]]
  atlas.groves=undefined
  const city=new Group(),s={...initial(),x:2020,z:70,y:10}
  const roads=index([segment(1990,70,160)])
  const tile=[[],[],[],[[19900,745,21500,745,21500,775,19900,775]]]
  const stream=sectors(city,atlas,[],roads,()=>{},async()=>structuredClone(tile))
  await stream.warm(s)
  const getMeshes=()=>{
    const meshes=[]
    city.traverseVisible(m=>{if(m.isMesh)meshes.push(m)})
    return meshes
  }
  const before=getMeshes()
  const walk=before.find(m=>m.geometry.attributes.finish)
  const lamp=before.find(m=>m.isInstancedMesh&&m.geometry.type==='CylinderGeometry')
  const {parkedCar}=await server.ssrLoadModule('/src/parked.ts')
  const models=new Set()
  for(let i=0;i<3;i++)parkedCar({add:g=>models.add(g)},0,0,0,'#fff',i)
  const parked=before.find(m=>models.has(m.geometry))
  assert.ok(walk&&lamp&&parked)
  for(const speed of [90,35,90,35]){
    await stream.warm({...s,speed})
    const after=getMeshes()
    assert.ok(after.includes(walk)&&after.includes(lamp)&&after.includes(parked))
    assert.equal(after.filter(m=>m.geometry.attributes.finish).length,1)
  }
})
