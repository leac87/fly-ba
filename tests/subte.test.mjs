import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {Group,Matrix4} from 'three'
import {directory,entrances,stationStops} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {mouth,subteWidth,subteLength,subteClearance} from '../src/subte.ts'

const data=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
const list=directory(data),views=entrances(data)
test('each Subte access has its own source record, fitted opening and street view',()=>{
  assert.equal(views.length,374)
  assert.equal(new Set(views.map(t=>t.id)).size,374)
  assert.equal(new Set(views.map(({p})=>[p.x,p.z].join('/'))).size,374)
  assert.deepEqual(['lift','mechanical','mixed','way','exit'].map(key=>views.filter(({p})=>p[key]).length),[41,71,18,94,50])
  assert.equal(new Set(views.map(t=>t.p.way).filter(Boolean)).size,94)
  const occupied=subteClearance(data)
  for(const {p,item,id,steps} of views){
    assert.ok(p.station&&p.address&&p.to,id)
    const {state:s}=atlasPoint(item,1.75,data)
    assert.ok([s.x,s.z,s.yaw].every(Number.isFinite))
    const d=Math.hypot(s.x-p.x,s.z-p.z)
    assert.ok(d>3&&d<21,id)
    assert.ok(occupied((p.x+s.x)/2,(p.z+s.z)/2,.24),id)
    assert.ok(occupied(p.x,p.z,.25),id)
    if(p.lift)continue
    const poly=mouth(p)
    const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
    assert.ok(Math.abs(length(poly[0],poly[1])-subteLength)<1e-8)
    assert.ok(Math.abs(length(poly[1],poly[2])-subteWidth)<1e-8)
    const eye=atlasPoint(steps,1.75,data).state
    assert.ok(eye.pitch<-.5&&Math.hypot(eye.x-p.x,eye.z-p.z)>subteLength/2)
    assert.ok(Math.abs(Math.sin(eye.yaw)*(p.x-eye.x)-Math.cos(eye.yaw)*(p.z-eye.z)-4.174)<1e-7)
  }
})

test('the Subte directory distinguishes stations, stair approaches, elevators and Boca',()=>{
  const search=s=>list.search(s)
  assert.equal(stationStops(data).filter(s=>s.lookout?.startsWith('U')).length,90)
  assert.equal(search('Subte').length,90)
  assert.deepEqual([...'ABCDEH'].map(s=>search('Subte línea '+s).length),[18,17,9,16,18,12])
  assert.equal(search('Bocas de Subte').length,374)
  assert.equal(search('Bocas Acoyte').length,6)
  assert.equal(search('Escaleras Acoyte').length,4)
  assert.equal(search('Ascensores').length,41)
  assert.equal(search('Boca')[0].label,'Boca')
  assert.equal(search('U068')[0].label,'A · Acoyte · Boca 2')
  assert.match(search('U068')[0].note,/San Pedrito/)
  assert.ok(search('U68 escalera')[0].view[3]<-.5)
  assert.deepEqual(search('U068S'),search('U68 escalera'))
  assert.deepEqual(search('U070S'),[])
  assert.ok(search('U070')[0].note.includes('Ascensor'))
  assert.ok(search('Ascensores').every(t=>t.view[3]>-.1))
})

test('all portal meshes agree with the register and their moving treads stay paired with their edges',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {entrance,escalators}=await server.ssrLoadModule('/src/subte-scene.ts')
    for(const {p} of views){
      const boxes=[],signs=[]
      entrance({box:(...args)=>boxes.push(args)},signs,p)
      assert.ok(boxes.every(b=>b.slice(0,6).every(Number.isFinite)&&b.slice(3,6).every(v=>v>0)))
      assert.ok(signs.some(s=>s.icon==='station'&&s.name===p.station&&s.subtitle===p.lines))
      if(p.lift){
        assert.ok(signs.some(s=>s.icon==='lift'&&s.name==='PB'))
        assert.ok(!boxes.some(b=>b[1]<0))
      }else{
        assert.equal(signs.filter(s=>s.icon==='subte').length,2)
        assert.ok(signs.some(s=>s.icon==='direction'&&s.name===p.to))
        assert.ok(signs.some(s=>s.icon==='station'&&s.y<0))
        assert.ok(boxes.some(b=>b[1]<-3))
      }
    }
    const g=new Group(),tick=escalators(g,data)
    const steps=g.getObjectByName('Subte · Escalones'),edges=g.getObjectByName('Subte · Bordes')
    const m=new Matrix4(),next=new Matrix4()
    for(const {p} of views.filter(r=>r.p.mechanical)){
      const spot={x:p.x,y:1.75,z:p.z}
      tick(.1,spot)
      assert.equal(steps.count,19*views.filter(({p:q})=>q.mechanical&&Math.hypot(q.x-p.x,q.z-p.z)<=535).length)
      assert.equal(edges.count,steps.count)
      steps.getMatrixAt(1,m)
      tick(.27,spot)
      steps.getMatrixAt(1,next)
      assert.ok(next.elements.every(Number.isFinite)&&Math.abs(next.elements[13]-m.elements[13])>.01)
      tick(1,{...spot,y:700})
      assert.equal(steps.count+edges.count,0)
    }
  }finally{await server.close()}
})

