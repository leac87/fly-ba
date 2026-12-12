import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {ElevationGrid,foundationDepth} from '../src/terrain.ts'
import {topography} from '../src/topography.ts'
import {refineGrade} from '../src/grade.ts'
import {Batch} from '../src/shapes.ts'
import {fly,hit,initial,HEIGHT_LIMIT} from '../src/flight.ts'
import {directory,gradeViews} from '../src/atlas.ts'
import {atlasPoint,explore} from '../src/navigation.ts'
import {pilot,takeoffPoint} from '../src/runway.ts'
import {airportX,airportZ} from '../src/aep-frame.ts'

const unpack=f=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+f+'.bin')))
const ground=new ElevationGrid(unpack('terrain'))
const data=unpack('index')
data.elevation=ground
const idle={turn:0,lift:0,gas:0}
const close=(a,b,t=.00001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b)

test('the survey retains both signs of delta, samples texel centres and clamps beyond the map',()=>{
  // Row heights (2,3), (4,2). No carry between rows.
  const bytes=Buffer.alloc(8)
  ;[128,64,256,-128].forEach((q,i)=>bytes.writeInt16LE(q,i*2))
  const g=new ElevationGrid([-8,-16,16,2,2,bytes.toString('base64')])
  close(g.height(-8,-16),2)
  close(g.height(8,-16),3)
  close(g.height(0,-8),2.75)
  close(g.height(-3000,4000),4)
  close(g.height(200,300),2)
  assert.throws(()=>new ElevationGrid([0,0,16,3,2,bytes.toString('base64')]))
})

test('all 48 barrios have relief, and 9 de Julio is above Puerto Madero',()=>{
  assert.equal(data.districts.length,48)
  for(const [name,x,z,...loop] of data.districts){
    const samples=[ground.height(x,z)]
    for(let i=0;i<loop.length;i+=2)samples.push(ground.height(loop[i]/2,loop[i+1]/2))
    assert.ok(samples.every(v=>v>=2&&v<=26),name)
    assert.ok(Math.max(...samples)>Math.min(...samples),name)
  }
  close(ground.height(0,0),17,.5)
  close(ground.height(1641,644),5,.5)
  for(const loop of data.port.rings)for(let i=0;i<loop.length;i+=2)close(ground.height(loop[i]*.1,loop[i+1]*.1),5)
})

test('the eight grade launches and signs agree with the flight grid in both directions',()=>{
  const book=directory(data)
  const stops=gradeViews(data)
  assert.equal(stops.length,8)
  assert.deepEqual(book.search('Barrancas y pendientes'),stops.map(p=>p.item))
  for(const {id,item} of stops){
    assert.deepEqual(book.search(id),[item])
    const {state:s,scout}=atlasPoint(item,1.75,data)
    assert.ok(scout)
    const before=ground.height(s.x,s.z)
    for(let i=0;i<250;i++)explore(s,.1,0,1,0,0,0,false)
    close(s.y,1.75)
    const rise=ground.height(s.x,s.z)-before
    assert.ok(Math.abs(rise)>2.25,id)
    assert.ok(item.note.includes(rise>0?'Sube':'Baja'))
    const plane={...initial(),x:item.x,z:item.z,bank:0,yaw:item.yaw,speed:25}
    for(let i=0;i<360;i++)pilot(plane,idle,1/90,false,ground)
    close(plane.y+ground.height(plane.x,plane.z),before+39)
    const delta=39-plane.y
    assert.ok(item.note.includes(Math.abs(delta).toFixed(1)+' m'))
  }
})
test('free flight can meet a rising street, hold a roof clearance and respect the ceiling',()=>{
  const s={...initial(),bank:0,x:200,z:300,yaw:Math.PI/2,speed:25,y:4}
  const slope={height:x=>.04*x}
  for(let i=0;i<270;i++)fly(s,idle,1/90,false,slope)
  close(s.y,1)
  assert.equal(hit(s,[]),null)
  const b={x:s.x,z:s.z,w:20,d:20,h:12,rotation:0,foundation:9}
  s.y=12
  assert.equal(hit(s,[b],slope),null)
  s.y=10
  assert.equal(hit(s,[b],slope),'Building')
  s.y=HEIGHT_LIMIT;s.yaw=-Math.PI/2
  fly(s,idle,1/90,false,slope)
  assert.equal(s.y,HEIGHT_LIMIT)
})

test('the runway and railway decks retain a level surface',()=>{
  for(let i=0;i<2650;i+=23)for(const v of [-22,0,22])close(ground.height(airportX(i,v),airportZ(i,v)),5)
  const {state}=takeoffPoint({label:'Aeroparque'})
  const events=[]
  for(let i=0;i<12*90;i++){
    const event=pilot(state,idle,1/90,false,ground)
    if(event)events.push(event)
  }
  assert.deepEqual(events,['takeoff','free'])
  let n=0
  for(const r of data.rail)for(const decks of Object.values(r.decks))for(const {path} of decks){
    const h=[]
    for(let i=0;i<path.length;i+=3)h.push(ground.height(path[i]*.1,path[i+1]*.1))
    assert.ok(Math.max(...h)-Math.min(...h)<.01)
    n++
  }
  assert.equal(n,102)
})

test('terrain rendering keeps previous facade hooks and raises the visible and shadow positions once',()=>{
  const city=new T.Group(),shape=new T.BoxGeometry()
  const mat=new T.MeshLambertMaterial()
  mat.customProgramCacheKey=()=>'patterned'
  mat.onBeforeCompile=shader=>{shader.uniforms.facing={value:1}}
  const block=new T.InstancedMesh(shape,mat,1)
  block.castShadow=true
  city.add(block)
  const apply=topography(ground)
  apply(city)
  const radius=block.boundingSphere.radius
  apply(city)
  assert.equal(block.boundingSphere.radius,radius)
  assert.equal(mat.customProgramCacheKey(),'patterned-caba-terrain')
  for(const [material,id] of [[mat,'lambert'],[block.customDepthMaterial,'depth']]){
    const shader={...T.ShaderLib[id],uniforms:{}}
    material.onBeforeCompile(shader,{})
    const source=shader.vertexShader
    assert.equal(source.split('float baElevation =').length,2)
    assert.ok(source.includes('mvPosition += viewMatrix[1] * baElevation;'))
    assert.ok(source.indexOf('instanceMatrix * mvPosition')<source.indexOf('float baElevation'))
    if(id==='lambert'){
      assert.equal(shader.uniforms.facing.value,1)
      assert.ok(source.includes('worldPosition.y += baElevation'))
    }
    const tex=shader.uniforms.baField.value
    assert.equal(tex.magFilter,T.LinearFilter)
    assert.equal(tex.image.width,ground.nx)
    const {x,y,z,w}=shader.uniforms.baGrid.value
    close((ground.x0-x)*z*ground.nx,.5)
    close((ground.z0-y)*w*ground.nz,.5)
    for(let i=0;i<ground.units.length;i+=533)close(T.DataUtils.fromHalfFloat(tex.image.data[i]),ground.units[i]/64)
  }
  const batch=new Batch()
  batch.foundation=17
  batch.box(0,1.5,0,12,3,4,'#fff')
  batch.mount(city)
  const anchored=city.children.at(-1)
  apply(city)
  assert.equal(anchored.instanceMatrix.array[13],18.5)
  assert.equal(anchored.userData.founded,true)
  assert.equal(anchored.customDepthMaterial,undefined)
})

test('graded paving follows the Corrientes descent without losing its UVs or winding',()=>{
  const sheet={points:[820,.129,-28,820,.129,-18,1020,.129,-18,1020,.129,-28],
    faces:[0,1,2,0,2,3],colors:Array(12).fill(.5),finish:[3,3,3,3],uv:[0,0,0,1,1,1,1,0]}
  refineGrade(sheet,ground)
  assert.ok(sheet.faces.length>6&&sheet.faces.length<5000)
  let area=0
  const p=sheet.points
  for(let i=0;i<sheet.finish.length;i++){
    assert.equal(sheet.finish[i],3)
    close(sheet.uv[i*2],(p[i*3]-820)/200)
    close(sheet.uv[i*2+1],(p[i*3+2]+28)/10)
  }
  for(let i=0;i<sheet.faces.length;i+=3){
    const [a,b,c]=sheet.faces.slice(i,i+3).map(v=>3*v)
    const signed=((p[b+2]-p[a+2])*(p[c]-p[a])-(p[b]-p[a])*(p[c+2]-p[a+2]))/2
    assert.ok(signed>0)
    area+=signed
    const mid=ground.height((p[a]+p[b]+p[c])/3,(p[a+2]+p[b+2]+p[c+2])/3)
    close(mid,[a,b,c].reduce((t,j)=>t+ground.height(p[j],p[j+2])/3,0),.035)
  }
  close(area,2000)
})

test('the foundations span the drop to the lowest corners of every survey footprint',()=>{
  let count=0
  for(const [i,j] of data.tiles){
    for(const p of unpack(i+'_'+j)[0]){
      let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity,low=Infinity,high=-Infinity
      for(let k=3;k<p.length;k+=2){
        const x=p[k]*.25,z=p[k+1]*.25,h=ground.height(x,z)
        left=Math.min(left,x);right=Math.max(right,x)
        top=Math.min(top,z);bottom=Math.max(bottom,z)
        low=Math.min(low,h);high=Math.max(high,h)
      }
      const base=ground.height((left+right)*.5,(top+bottom)*.5)
      assert.ok(base-foundationDepth(right-left,bottom-top)<low)
      assert.ok(base+p[0]*.25>high+.24)
      count++
    }
  }
  assert.ok(count>1200000)
})

