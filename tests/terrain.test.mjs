import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {ElevationGrid} from '../src/terrain.ts'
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
  assert.equal(hit(s,[]),'Street')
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

