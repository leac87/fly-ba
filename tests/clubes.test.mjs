import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {createServer} from 'vite'
import {atSite,directory,districtAt,siteLink} from '../src/atlas.ts'
import {clubAt,clubCells,clubCode,clubReturn,clubs,clubVisit,clubWall,clubWalls,nextClub} from '../src/clubes.ts'
import {clubFront,flightClubs} from '../src/club-front.ts'
import {clubHalls} from '../src/club-halls.ts'
import {clubSign} from '../src/club-lettering.ts'
import {flightStores} from '../src/flight-shops.ts'
import {atlasPoint} from '../src/navigation.ts'
import {hit} from '../src/flight.ts'
import {metroClearance} from '../src/metrobus.ts'
import {uncoveredWall} from '../src/barrio.ts'

const load=k=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+k+'.bin')))
const data=load('index')
data.corners=load('corners')
const {search}=directory(data)
const positive=(...ns)=>ns.every(n=>Number.isFinite(n)&&n>0)

test('Clubes routes use the parcel entrances and visit all barrios',()=>{
  const city=search('Clubes de barrio'),villa=search('Clubes de Devoto')
  assert.equal(city.length,48)
  assert.equal(new Set(city.map(p=>districtAt(data,p.x,p.z)[0])).size,48)
  assert.equal(villa.length,12)
  assert.deepEqual(villa,search('Clubes de barrio en Villa Devoto'))
  assert.deepEqual(villa.slice(0,3).map(p=>p.lookout),['CB010','CB013','CB012'])
  assert.equal(clubs.length,228)
  assert.equal(new Set(clubs.map(p=>p.lot)).size,clubs.length)
  assert.equal(search('Clubes').length,clubs.length)
  assert.equal(clubs.filter(p=>p.reg).length,155)
  assert.equal(clubs.filter(p=>p.site===-1&&p.reg).length,90)
  assert.equal(clubs.filter(p=>p.number>0).length,161)
  assert.equal(clubs.filter(p=>p.plan.length>2).length,15)
  for(const [area,id] of [['Colegiales','CB069'],['San Telmo','CB174'],['Villa General Mitre','CB199']]){
    assert.ok(search(area).some(p=>p.note==='Barrio'))
    assert.equal(search('Club '+area)[0]?.lookout,id)
  }
  assert.equal(search('GEVD')[0].lookout,'CB006')
  assert.equal(search('Fútbol Comu')[0].lookout,'CB018')
  assert.equal(search('Laureles Argentinos')[0].lookout,'CB005')
  assert.equal(siteLink(data,'#P29265').lookout,'CB004')
  const raw=atSite(data,16605)
  assert.equal(raw.x,data.places[16605][6]/4)
  assert.equal(raw.z,data.places[16605][7]/4)
  for(const [i,p] of clubs.entries()){
    const visit=clubVisit(p)
    if(p.number)assert.ok(p.address.endsWith(' '+p.number),p.id)
    assert.equal(nextClub(p.id).lookout,clubs[(i+1)%clubs.length].id)
    assert.deepEqual(siteLink(data,'#'+p.id),visit)
    if(p.site>=0)assert.deepEqual(siteLink(data,'#P'+p.site),visit)
    else assert.equal(visit.site,undefined)
    assert.equal(districtAt(data,visit.x,visit.z)[0],p.barrio,p.id)
    assert.ok(search('Clubes '+p.barrio).some(s=>s.lookout===p.id),p.id)
    assert.equal(clubAt(p.lot,p.road,p.site,p.k,p.x,p.z),p)
    assert.equal(clubAt(p.lot,p.road,p.site,p.k,p.x+.5,p.z),undefined)
    const [x,z,yaw]=p.view
    // For the sports grounds the camera looks along the banner towards the gate.
    const {x:u,z:v,a}=clubWall(p),focus=p.plan==='Comu'?2:p.shift
    const dx=u+Math.cos(a)*focus-x,dz=v-Math.sin(a)*focus-z
    assert.ok(Math.abs(dx*Math.cos(yaw)+dz*Math.sin(yaw))<.001,p.id)
    assert.ok(dx*Math.sin(yaw)-dz*Math.cos(yaw)>2,p.id)
  }
})

test('Clubes desde arriba pairs each low view with its street visit',()=>{
  const views=search('Clubes desde arriba')
  assert.equal(views.length,17)
  assert.equal(search('Clubes de Devoto desde arriba').length,12)
  for(const p of views){
    assert.deepEqual(siteLink(data,'#'+p.lookout.toLowerCase()),p)
    assert.deepEqual(search(p.lookout),[p])
    const base=siteLink(data,'#'+p.lookout.slice(0,-1))
    assert.equal(p.label,base.label)
    assert.equal(p.x,base.x)
    assert.equal(p.z,base.z)
    const {state}=atlasPoint(p,1.75,data)
    assert.ok(state.pitch<0&&state.y>=9&&state.y<=21)
    assert.deepEqual([state.x,state.z,state.yaw,state.pitch],p.view)
  }
})

test('Club gates and doors retain their lettering and platform clearance at both detail levels',()=>{
  const c=createCanvas(768,64).getContext('2d')
  const atlas={elevation:{height:()=>3}}
  const batch={foundation:12},glass={foundation:13,add(x,y,z,a,w,h){
    assert.ok(Number.isFinite(x+y+z+a)&&positive(w,h))
  }}
  for(const p of clubs)for(const low of [false,true]){
    let count=0
    batch.box=(x,y,z,w,h,d,a)=>{
      assert.equal(batch.foundation,3)
      assert.ok(Number.isFinite(x+y+z)&&positive(w,h,d),p.id)
      // Subdivide the long fence parallel to the platform. A single
      // bounding circle would extend nine metres across the road.
      if(p.plan==='Comu'){
        const n=Math.ceil(w/.25)
        for(let i=0;i<n;i++){
          const u=w*((i+.5)/n-.5)
          assert.ok(!metroClearance(x+u*Math.cos(a),z-u*Math.sin(a),Math.hypot(w/n,d)*.5+.08),p.id)
        }
      }
      count++
    }
    const signs=[]
    clubFront(p,batch,glass,signs,atlas,low)
    assert.ok(count>4,p.id)
    assert.equal(batch.foundation,12)
    assert.equal(glass.foundation,13)
    const names=signs.filter(s=>s.club===p.id)
    assert.equal(names.length,1)
    const [s]=names
    assert.ok(positive(s.width,s.h))
    assert.equal(s.name,p.label)
    assert.equal(s.foundation,3)
    assert.equal(!!s.shopBay,p.air)
    c.save();c.textAlign='center';c.textBaseline='middle'
    assert.equal(clubSign(c,Math.min(768,s.width*64/s.h),s),true)
    c.restore()
  }
  for(const p of clubWalls){
    const a=p.angle*.001
    for(const air of [true,false]){
      const runs=d=>uncoveredWall(p.cell,p.x+d*Math.sin(a),p.z+d*Math.cos(a),
        p.width*Math.cos(a),-p.width*Math.sin(a),p.width,air)
      assert.deepEqual(runs(0),[])
      assert.equal(runs(3),undefined)
    }
  }
  assert.ok(clubReturn('81-023-014',87,-11571.25,-29))
  assert.ok(!clubReturn('81-023-014',87,-11557,-40.5))
})

test('Devoto hall collisions follow the pitched roofs and leave the pedestrian approaches open',()=>{
  const batch={foundation:9,box(x,y,z,w,h,d){
    assert.ok(Number.isFinite(x+y+z)&&positive(w,h,d))
    assert.equal(batch.foundation,2)
  }}
  const solids=[],atlas={elevation:{height:()=>2}}
  for(const cell of clubCells.keys())clubHalls(batch,solids,atlas,cell)
  assert.equal(batch.foundation,9)
  assert.equal(solids.length,7*7+4+1)
  for(const s of solids){
    assert.ok(s.h>s.minY&&positive(s.w,s.d))
    assert.equal(s.foundation,2)
    assert.equal(hit({x:s.x,z:s.z,y:s.h},solids,atlas.elevation),'Building')
    assert.equal(hit({x:s.x,z:s.z,y:28},solids,atlas.elevation),null)
  }
  for(const p of clubs){
    if(p.barrio!=='Villa Devoto')continue
    const [x,z]=p.view
    assert.equal(hit({x,z,y:1.75},solids,atlas.elevation,true),null,p.id)
  }
})

test('All 228 clubs and the neighboring supermarket agree at street level and in flight',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
  await server.close()
  const batch=new Proxy({},{get:()=>()=>{}}),panes={add(){}}
  const checked=new Set()
  let bays=0
  for(const [cell,group] of clubCells){
    const {signs}=layoutFrontages(batch,load(cell)[1],data,[],cell)
    const air=[]
    for(const _ of flightStores(batch,data,cell,air,panes)){}
    flightClubs(cell,batch,panes,air,data)
    for(const p of group){
      const near=signs.filter(s=>s.club===p.id)
      const far=air.filter(s=>s.club===p.id||s.site>=0&&s.site===p.site&&s.shopBay)
      assert.equal(near.length,1,p.id)
      assert.equal(far.length,1,p.id)
      const [a]=near,[b]=far
      for(const key of ['name','ink','theme','site'])assert.equal(a[key],b[key],p.id+' '+key)
      for(const key of ['x','z','a','width','y','h'])assert.ok(Math.abs(a[key]-b[key])<.00051,p.id+' '+key)
      if(p.air){
        assert.ok(a.shopBay.every((n,i)=>Math.abs(n-b.shopBay[i])<.00051),p.id)
        bays++
      }
      if(p.plan==='Estudiantes'){
        const panels=list=>list.filter(s=>s.club==='suerte')
        assert.equal(panels(air).length,1)
        assert.deepEqual(panels(air),panels(signs))
      }
      checked.add(p.id)
    }
  }
  assert.equal(bays,103)
  assert.equal(checked.size,clubCode.size)
})
