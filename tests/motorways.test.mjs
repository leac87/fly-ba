import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {Group} from 'three'
import {bakeLinks,driveAt,laneAt,TUNNEL,BAJO,RAMP} from '../src/motor.ts'
import {Excavation} from '../src/excavation.ts'
import {directory,roadViews,cityDistance} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'

const unpack=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
const atlas=unpack('index')
const data=atlas.motor=unpack('motor')
atlas.fringe=unpack('fringe')
const roads=bakeLinks(data)
test('carriageways share elevations and mitres across contiguous ways',()=>{
  assert.equal(roads.length,1475)
  assert.equal(roads.filter(r=>r.flags&RAMP).length,735)
  assert.equal(new Set(roads.map(r=>r.osm)).size,roads.length)
  const elevations=new Map()
  let joined=0
  for(const r of roads){
    assert.ok(r.p.length>=2&&r.lanes>=1&&r.lanes<=7&&r.width/r.lanes>3)
    assert.ok(r.speed>0)
    let prev
    for(const p of r.p){
      assert.ok(Number.isFinite(p.nx+p.nz+p.y+p.d))
      const k=p.x+'/'+p.z
      if(elevations.has(k))assert.equal(p.y,elevations.get(k))
      elevations.set(k,p.y)
      if(prev){
        const d=p.d-prev.d
        assert.ok(d>0)
        // Roundoff of two coordinates to decimetres and height to centimetres.
        assert.ok(Math.abs(p.y-prev.y)<=(r.flags&RAMP?.095:.083)*(d+.15)+.012)
      }
      prev=p
    }
    const next=roads[r.after]
    if(next?.before===r.id){
      joined++
      const p=r.p.at(-1),q=next.p[0]
      assert.equal(p.x,q.x);assert.equal(p.z,q.z)
      assert.equal(p.nx,q.nx);assert.equal(p.nz,q.nz)
    }
    for(let n=0;n<r.lanes;n++){
      const offset=laneAt(r,n)
      assert.ok(Math.abs(offset)<r.width*.5-1.19)
      const v=driveAt(r,r.length*.481,offset)
      assert.ok(Number.isFinite(v.x+v.z+v.y+v.yaw+v.slope))
    }
  }
  assert.ok(joined>1100)
})
test('separated road crossings preserve vertical ordering after packing',()=>{
  assert.equal(data.crossings.length,245)
  for(const [i,j,d,e] of data.crossings){
    const upper=driveAt(roads[i],d*.1),lower=driveAt(roads[j],e*.1)
    assert.ok(Math.hypot(upper.x-lower.x,upper.z-lower.z)<.25)
    assert.ok(upper.y-lower.y>=7.17)
  }
  assert.equal(data.local.length,584)
  assert.equal(data.covers.length,11)
  for(const [i,d,ri] of data.local){
    const q=driveAt(roads[i],d*.1)
    assert.ok(atlas.roads[ri]&&!data.skip.includes(ri))
    assert.ok(Math.abs(q.y)>6.21)
    if(q.y<0)assert.ok(data.covers.includes(ri))
  }
  assert.ok(roads.some(r=>r.flags&BAJO&&!(r.flags&TUNNEL)&&r.p.some(p=>p.y< -6)))
  for(const [j,d] of data.piers)assert.ok(driveAt(roads[j],d*.1).y>3.8)
  assert.equal(data.water.length,16)
  assert.ok(data.water.some(([osm,...p])=>osm===3961476&&p.length>150))
})
test('road cuts retain the pavement around them and leave covered tunnels intact',()=>{
  function patch(flag){
    const sheet={points:[0,0,0,10,0,0,10,0,10,0,0,10],faces:[0,1,2,0,2,3],finish:[1,1,1,1],
      uv:[0,0,1,0,1,1,0,1],colors:new Array(12).fill(.25)}
    const r=bakeLinks({names:[''],links:[[1,0,1,400,flag,50,50,-10,-660,50,110,-660]]})
    new Excavation(r).apply(sheet)
    let area=0
    for(let j=0;j<sheet.faces.length;j+=3){
      const [a,b,c]=sheet.faces.slice(j,j+3).map(i=>3*i),p=sheet.points
      area+=Math.abs((p[b]-p[a])*(p[c+2]-p[a+2])-(p[b+2]-p[a+2])*(p[c]-p[a]))*.5
    }
    for(const i of sheet.faces){
      assert.ok(Math.abs(sheet.points[3*i]-sheet.uv[i*2]*10)<1e-6)
      assert.ok(Math.abs(sheet.points[3*i+2]-sheet.uv[i*2+1]*10)<1e-6)
      assert.equal(sheet.finish[i],1)
      assert.equal(sheet.colors[3*i+2],.25)
    }
    return area
  }
  assert.equal(patch(TUNNEL),100)
  assert.ok(Math.abs(patch(BAJO)-58.28)<1e-6)
})
test('each exit makes a single named sign, and supports never make signs',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {motorNetwork,highwayDetails}=await server.ssrLoadModule('/src/viaducts.ts')
    const {motorwayTraffic}=await server.ssrLoadModule('/src/motor-traffic.ts')
    const {vehicleModel}=await server.ssrLoadModule('/src/streets.ts')
    const network=motorNetwork(atlas),signs=[]
    assert.deepEqual(network.architecture.children.map(o=>o.name),['Puente Nicolás Avellaneda','Puente Ezequiel Demonty'])
    for(const bridge of network.architecture.children){
      assert.ok(bridge.children.reduce((sum,m)=>sum+m.count,0)>350)
      assert.ok(bridge.children.every(m=>m.instanceMatrix.array.every(Number.isFinite)))
    }
    for(const key of network.local.keys())highwayDetails({box(){}},atlas,key,signs)
    assert.equal(signs.length,78)
    assert.equal(data.boards.length,signs.length)
    for(const p of signs){
      assert.ok(p.name?.trim()&&Math.abs(p.exit)===1)
      assert.ok(Number.isFinite(p.x+p.y+p.z+p.width+p.a))
    }
    assert.ok(signs.some(p=>p.name==='Centro'&&p.subtitle==='Constitución'))
    const scene=new Group(),update=motorwayTraffic(scene,atlas,vehicleModel)
    const run=time=>{
      update(time,{x:-346,z:2123,y:12})
      const points=scene.children.flatMap(m=>Array.from(m.instanceMatrix.array.slice(0,16*m.count)))
      assert.ok(points.length>320&&points.every(Number.isFinite))
      return points
    }
    assert.notDeepEqual(run(1),run(2))
    update(3,{x:0,z:0,y:3000})
    assert.ok(scene.children.every(m=>!m.count))
  }finally{await server.close()}
})
test('bridge and motorway viewpoints are reachable at street and flight altitudes',()=>{
  const places=directory(atlas)
  assert.equal(roadViews.length,12)
  for(const {id,item} of roadViews){
    assert.deepEqual(places.search(id),[item])
    const close=atlasPoint(item,1.75,atlas)
    assert.ok(close.scout&&close.state.y>=1.75)
    for(const h of [135,700,3000]){
      const {state,scout}=atlasPoint(item,h,atlas)
      assert.ok(!scout&&cityDistance(atlas,state.x,state.z)<790)
    }
  }
  assert.equal(places.search('Puente Ezequiel Demonty')[0].label,'Puente Alsina')
  assert.equal(places.search('Puente Nicolas Avellaneda')[0].label,'Puente Nicolás Avellaneda')
  assert.equal(atlas.fringe.buildings.length,26264)
  assert.ok(atlas.fringe.buildings.every(([x,z,w,d,a,h])=>w>0&&d>0&&h>0&&Number.isFinite(x+z+a)))
})

