import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {cityDistance,directory,siteLink} from '../src/atlas.ts'
import {hit} from '../src/flight.ts'
import {atlasPoint,trunkInView} from '../src/navigation.ts'
import {pilot} from '../src/runway.ts'
import {FlightView,entranceChase} from '../src/flight-view.ts'
import {closeViews,detailLink,detailRoute,detailView,providenciaCorner} from '../src/close-views.ts'
import {providenciaTrees} from '../src/providencia.ts'
import {cornerName,nameplate,schoolLevels} from '../src/providencia-signs.ts'
import {boulevard,boulevardTree,corridor,featureParcel,upperCorridor} from '../src/corridors.ts'
import {economics,providencia,uade} from '../src/campus-landmarks.ts'
import {claretianos,interchange,plazaConstitucion} from '../src/constitucion.ts'
import {macro,manso} from '../src/corporate.ts'
import {saavedra,lakeScenes,parkScenes} from '../src/park-scenes.ts'
import {casa,colon,eastPortico,lawSteps,murals} from '../src/civic-detail.ts'
import {sites} from '../src/sites.ts'
import {shellPoint} from '../src/petals.ts'

const load=id=>JSON.parse(gunzipSync(readFileSync(new URL('../public/metro/'+id+'.bin',import.meta.url))))
const atlas=load('index')
const {search}=directory(atlas,load('doors'))

test('the Buenos Aires detail route opens each saved camera, including the elevated viewpoints',()=>{
  assert.equal(closeViews.length,40)
  for(const hash of ['','#D41','D01','#D03?x=1','#overview'])assert.equal(detailLink(hash),undefined)
  assert.deepEqual(search(detailRoute),closeViews.map(v=>v.item))
  for(const [n,{id,item}] of closeViews.entries()){
    assert.equal(id,'D'+String(n+1).padStart(2,'0'))
    assert.equal(search(id.toLowerCase())[0],item)
    assert.equal(item.lookout,id)
    assert.equal(detailLink('#'+id.toLowerCase()),item)
    const {scout,state}=atlasPoint(item,1.75,atlas)
    assert.ok(scout&&cityDistance(atlas,state.x,state.z)<1,id)
    assert.deepEqual([state.x,state.z,state.yaw,state.pitch],item.view,id)
    assert.equal(state.y,item.eye)
    assert.ok(n<32||state.y>=10)
    for(const height of [135,700,3000]){
      const flight=atlasPoint(item,height,atlas)
      assert.equal(flight.scout,false,id)
      assert.equal(flight.state.y,height,id)
      assert.equal(flight.destination,item)
      const {x,z,yaw}=flight.state
      assert.ok((item.x-x)*Math.sin(yaw)-(item.z-z)*Math.cos(yaw)>0,id)
    }
  }
  const [front,rear]=['D02','D03'].map(id=>detailView(id).view)
  assert.ok(front[0]>1665&&Math.sin(front[2])<-.8&&rear[0]<1610&&Math.sin(rear[2])>.6)
  assert.equal(search('Juana Manso 999')[0].view,front)
  for(const [q,id] of [['Salesforce atrás','D03'],['Juana Manso 999 rear','D03'],['Salta 668','D12'],
    ['Av. García del Río 2666','D06'],['Cochabamba 1414','D10'],['UADE','D11'],['Ciencias Económicas','D15'],
    ['MOP','D16'],['Flor de Tays','D24'],['Iglesia Constitución','D30']])assert.equal(search(q)[0].lookout,id,q)
  assert.deepEqual(search('Monumentos por Figueroa Alcorta').slice(0,3).map(p=>p.lookout),['D27','D28','D29'])
})

function geometry(){
  let count=0
  const shape=(...args)=>{
    const end=args.findIndex(a=>typeof a==='string')
    assert.ok((end===5||end===6)&&args.slice(3,end).every(v=>v>0),JSON.stringify(args))
    assert.ok(args.every(a=>a===undefined||typeof a==='string'||Number.isFinite(a)),JSON.stringify(args))
    count++
  }
  return {solids:[],box:shape,oval:shape,column:shape,spire:shape,foliage:shape,crown:shape,cap(){},
    add(geometry,...args){assert.ok(geometry.attributes.position.count>0);shape(...args)},
    logo(label,x,y,z,w,h,a){assert.ok(label&&w>0&&h>0&&Number.isFinite(x+y+z+a))},get count(){return count}}
}

test('La Providencia searches and both directory records lead to the signed Cochabamba gate',()=>{
  const gate=detailView('D10')
  for(const q of ['La Providencia','Colegio La Providencia','Colegio de La Providencia','Instituto La Providencia','Cochabamba 1414','D10','P867','P25363'])
    assert.deepEqual(search(q)[0],gate,q)
  for(const hash of ['#P867','#P25363'])assert.deepEqual(siteLink(atlas,hash),gate)
  const row=load('-2_5')[1].find(f=>f[6]===gate.site)
  assert.deepEqual([row[0]/4,row[1]/4,row[5]],[gate.x,gate.z,1414])
  assert.deepEqual(atlas.schoolViews[gate.site],gate.view)
})

test('Fly here keeps the plane below the school sign and Open view stays on foot',()=>{
  const k=geometry(),boards=new Map(),trees=providenciaTrees(),gate=detailView('D10')
  k.logo=(name,x,y,z,w,h,a,ink,art)=>{if(art)boards.set(art,{name,x,z,w,a})}
  providencia(k,false)
  providencia(k,true)
  assert.equal(boards.get(schoolLevels).name,'JARDIN • PRIMARIO • SECUNDARIO')
  function inFrame(s,board,aspect,fov=aspect<1?63:54){
    const {x,z,w,a,name}=boards.get(board)
    assert.equal(name,'COLEGIO LA PROVIDENCIA')
    const half=Math.tan(fov*Math.PI/360)*aspect
    for(const u of [-w/2,w/2]){
      const dx=x+Math.cos(a)*u-s.x,dz=z-Math.sin(a)*u-s.z
      const reach=dx*Math.sin(s.yaw)-dz*Math.cos(s.yaw)
      assert.ok(Math.abs(dx*Math.cos(s.yaw)+dz*Math.sin(s.yaw))<reach*half)
    }
  }
  inFrame(atlasPoint(providenciaCorner,1.75,atlas).state,cornerName,16/9)
  const idle={turn:0,lift:0,gas:0}
  for(const [aspect,fps] of [[16/9,30],[16/9,97],[390/844,60]]){
    const view=atlasPoint(gate,1.75,atlas,aspect)
    assert.ok(view.scout)
    assert.equal(view.state.y,3.1)
    assert.equal(view.state.speed,0)
    inFrame(view.state,nameplate,aspect)
    const {scout,state:s}=atlasPoint(gate,'entrance',atlas,aspect)
    assert.equal(scout,false)
    assert.equal(s.speed*3.6,5)
    assert.ok(s.y>0&&s.y<1)
    const camera=new FlightView()
    for(let i=0;i<fps*4;i++){
      camera.update(s,1/fps,!i,false)
      assert.equal(camera.close,1)
      const eye={...s,x:s.x-Math.sin(s.yaw)*entranceChase.distance,z:s.z+Math.cos(s.yaw)*entranceChase.distance}
      assert.ok(eye.z>2211.7,'the camera stays on the street side of the opposite frontage')
      assert.equal(hit(s,k.solids),null)
      assert.ok(!trunkInView(s,trees))
      inFrame(eye,nameplate,aspect,camera.fov(aspect<1,0,false))
      pilot(s,idle,1/fps,false)
    }
    const distance=Math.hypot(s.x-gate.x,s.z-gate.z)
    assert.ok(distance>6&&distance<7)
    assert.equal(s.speed,0)
    const stop={...s}
    pilot(s,idle,.1,false)
    assert.deepEqual([s.x,s.y,s.z],[stop.x,stop.y,stop.z])
    pilot(s,{...idle,gas:1},.1,false)
    assert.ok(s.speed>0&&s.z>stop.z)
  }
})

test('steering takes over the entrance flight immediately and the camera draws back on departure',()=>{
  const gate=detailView('D10')
  const {state:s}=atlasPoint(gate,'entrance',atlas)
  const yaw=s.yaw
  pilot(s,{turn:1,lift:0,gas:0},.1,false)
  assert.ok(s.bank>0&&s.yaw>yaw)
  const camera=new FlightView()
  camera.update(s,.1,false,false)
  assert.equal(camera.close,1)
  s.y=9
  camera.update(s,.1,false,false)
  assert.ok(camera.close>0&&camera.close<1)
  s.y=17
  pilot(s,{turn:0,lift:0,gas:0},.1,false)
  camera.update(s,.1,false,false)
  assert.equal(camera.close,0)
  assert.equal(s.entrance,undefined)
  assert.equal(atlasPoint(gate,135,atlas).state.entrance,undefined)
})

test('both sides of Salta and the eight García del Río blocks use mapped frontage positions',()=>{
  const blocks=new Set(),features=[]
  for(const key of ['-1_3','-21_-17','-22_-17','-23_-17','-21_-18','-22_-18','-23_-18']){
    for(const row of load(key)[1]){
      const [x4,z4,t,,,number,,,,,id]=row,x=x4/4,z=z4/4,a=t/1000
      const lane=corridor(x,z,a)
      if(!lane)continue
      const k=geometry()
      upperCorridor(k,row)
      if(!k.count)continue
      blocks.add(lane==='salta'?'Salta/'+Math.sign(t):Math.floor((-x-7680)/98)+'/'+Math.sign(Math.cos(a)))
      if(featureParcel(id)){
        const view=detailView(number===668?'D12':'D06')
        assert.deepEqual([x,z],[view.x,view.z])
        assert.ok(k.count>500)
        features.push(number)
      }
    }
  }
  assert.deepEqual(features.sort((a,b)=>a-b),[668,2666])
  assert.equal(boulevard.length,8)
  const [x,z]=boulevardTree(-7720,-6518)
  assert.ok(Math.abs(z+6522+(x+7695)*.185)>3)
  assert.equal(boulevardTree(-7720,-6529),undefined)
  for(const side of [-1,1])for(const block of ['Salta',0,1,2,3,4,5,6,7])
    assert.ok(blocks.has(block+'/'+side),block+'/'+side)
})

test('close architectural details have positive dimensions and do not duplicate collision walls',()=>{
  const lakes=lakeScenes(atlas.areas)
  assert.ok(lakes.length>4)
  const crown=(k,near)=>macro(k,near,sites.find(s=>s.id==='B06').ring)
  const portraits=(k,near)=>murals(k,-44,937,.02,near)
  for(const draw of [crown,manso,providencia,uade,economics,claretianos,interchange,plazaConstitucion,
    saavedra,casa,colon,eastPortico,lawSteps,portraits,...[...parkScenes,...boulevard].map(p=>p.draw)]){
    const k=geometry()
    draw(k,false)
    const solids=k.solids.length,before=k.count
    draw(k,true)
    assert.ok(k.count>before,draw.name)
    assert.equal(k.solids.length,solids,draw.name)
  }
  for(const lake of lakes)lake.draw(geometry())
})

test('both reflective skins meet along the full perimeter of each Floralis petal',()=>{
  for(let j=0;j<=48;j++)for(const u of [-1,1]){
    const t=Math.PI*(j/48-.5)
    assert.deepEqual(shellPoint(t,u,true),shellPoint(t,u,false))
  }
  assert.ok(shellPoint(0,0,true)[2]>shellPoint(0,0,false)[2]+.8)
})
