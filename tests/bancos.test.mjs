import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {createServer} from 'vite'
import {directory,districtAt,siteLink} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {bancos,banks,bankSides,officeVisit,officeNext,agenciaDoor} from '../src/bancos.ts'
import {bankLettering,branchGlass} from '../src/banco-art.ts'
import {officePlan,bankStreet,flightBranch,flightOffices} from '../src/banco-front.ts'
import {bankVolumes} from '../src/banco-volumes.ts'
import {flightStores} from '../src/flight-shops.ts'

const load=k=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+k+'.bin')))
const data=load('index')
data.corners=load('corners')
const {search}=directory(data)
const near=(a,b,epsilon=.00051)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b)

test('Bank and storefront tours pair 646 street and upper views across all 48 barrios',()=>{
  const city=search('Bancos y comercios'),air=search('Bancos y comercios desde arriba')
  assert.equal(city.length,48)
  assert.equal(new Set(city.map(p=>districtAt(data,p.x,p.z)[0])).size,48)
  assert.deepEqual(air.map(p=>p.lookout),city.map(p=>p.lookout+'A'))
  const bankTour=search('Bancos')
  assert.equal(bankTour.length,640)
  assert.equal(new Set(bankTour.map(p=>districtAt(data,p.x,p.z)[0])).size,45)
  assert.equal(search('Bancos de Devoto').length,18)
  assert.equal(search('Bancos y comercios de Devoto').length,21)
  assert.equal(search('Bancos y comercios desde arriba Villa Devoto').length,21)
  assert.equal(banks.size,646)
  assert.equal(new Set(bancos.map(p=>p.id)).size,646)
  assert.equal(bancos.filter(p=>p.seen).length,24)
  assert.equal(bancos.filter(p=>p.archive).length,280)
  assert.equal(bancos.filter(p=>p.branch||p.atm||p.node).length,572)
  for(const [i,p] of bancos.entries()){
    assert.equal(districtAt(data,p.x,p.z)[0],p.barrio)
    const stop=officeVisit(p),upper=officeVisit(p,true)
    assert.deepEqual(siteLink(data,'#'+p.id.toLowerCase()),stop)
    assert.deepEqual(siteLink(data,'#'+p.id+'A'),upper)
    if(p.site>0)assert.deepEqual(siteLink(data,'#P'+p.site),stop)
    assert.deepEqual(officeNext(upper.lookout),stop)
    assert.equal(officeNext(p.id).lookout,bancos[(i+1)%bancos.length].id)
    for(const item of [stop,upper]){
      const {state}=atlasPoint(item,1.75,data)
      near(state.y,item.eye)
      assert.ok(item===stop?state.y===1.75:state.y>=6&&state.pitch<0,p.id)
      const dx=p.x-state.x,dz=p.z-state.z
      assert.ok(Math.hypot(dx,dz)>=3)
      near(dx*Math.cos(state.yaw)+dz*Math.sin(state.yaw),0)
    }
  }
})

test('Updated tenants, adjoining shops and archived bank aliases keep their own addresses',()=>{
  for(const [q,id] of Object.entries({'Banco Nación 5258':'BC001','New Concept':'BC002',
    'El Griego Devoto':'BC005','Beiró 4410':'BC007','Automotores Rimedio':'BC007',
    'Credicoop Devoto':'BC008','Carrousel Devoto':'BC010','Arregui 6217':'BC663',
    'Secon Hnos':'BC664','Superí 3123':'BC665'}))assert.equal(search(q)[0].lookout,id,q)
  assert.equal(search('Banco Nación 4410').length,0)
  assert.equal(data.places[3598][3],'Banco Nación')
  assert.equal(bankSides.size,37)
  for(const [site,p] of bankSides){
    const old=siteLink(data,'#P'+site)
    if(banks.has(p.main))assert.deepEqual(old,officeVisit(banks.get(p.main)))
    else assert.match(old.label,/Archivo/)
  }
})

test('Both distances use finite, positive frames, panes and doors within each fitted bay',()=>{
  let boxes=0,windows=0
  const batch={box(x,y,z,w,h,d,col,a){
    assert.ok(Number.isFinite(x+y+z+w+h+d+a)&&w>0&&h>0&&d>0)
    boxes++
  }}
  const panes={add(x,y,z,a,w,h){
    assert.ok(Number.isFinite(x+y+z+w+h+a)&&w>0&&h>0)
    windows++
  }}
  const painted=new Set()
  for(const p of bancos){
    const {door,span,head,shift}=officePlan(p)
    assert.ok(Math.abs(door)+span/2<=p.w/2,p.id)
    assert.ok(head>0&&Math.abs(shift)+head/2<=p.w/2,p.id)
    if(p.site<0)continue
    const labels=[],before=boxes
    assert.ok(bankStreet(batch,data,panes,labels,p.lot,p.site,0,0,0))
    assert.ok(boxes>before)
    const signs=labels.filter(s=>s.shopBay)
    assert.equal(signs.length,1,p.id)
    const s=signs[0]
    assert.equal(s.site,p.site)
    const key=p.brand+'/'+p.skin
    if(!painted.has(key)){
      painted.add(key)
      const ctx=createCanvas(512,64).getContext('2d')
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      assert.ok(bankLettering(ctx,512,s),p.id)
      assert.ok(ctx.getImageData(0,0,512,64).data.some(x=>x),p.id)
    }
    const start=boxes
    assert.ok(flightBranch(p.site,batch,data,panes))
    assert.ok(boxes>start)
  }
  assert.ok(windows>1200)
  const lobby=atm=>{
    const ctx=createCanvas(320,320).getContext('2d')
    branchGlass(ctx,atm)
    return ctx.getImageData(0,0,320,320).data
  }
  assert.notDeepEqual(lobby(true),lobby(false))
})

test('The 642 principal signs in the flight data match the actual street painter',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const batch=new Proxy({},{get:()=>()=>{}})
    const marks=new Set()
    const done=new Set(),extra=['New Concept School of English','Rapipago','SECON','SEGUROS','El Griego']
    const cells=new Set([...bancos,...bankSides.values()].map(p=>p.cell))
    for(const cell of cells){
      const air=[]
      for(const _ of flightStores(batch,data,cell,air)){}
      flightOffices(cell,batch,data,{add(){}},air)
      const {signs}=layoutFrontages(batch,load(cell)[1],data,[],cell)
      for(const s of signs)assert.ok(!bankSides.has(s.site)||!s.shopBay)
      for(const s of air){
        assert.ok(!bankSides.has(s.site))
        const branch=s.site>0&&banks.has(s.site)
        if(!branch&&!(s.site===-1&&extra.includes(s.name)))continue
        const key=branch?s.site:s.name
        if(key==='SECON'){
          // Two distinct decals on either side of the door.
          assert.ok(!marks.has(s.x))
          marks.add(s.x)
        }else assert.ok(!done.has(key),String(key))
        done.add(key)
        const m=signs.find(q=>q.site===s.site&&q.name===s.name&&(!branch||q.shopBay)&&Math.abs(q.x-s.x)<.00051)
        assert.ok(m,cell+' '+key)
        assert.equal(m.theme,s.theme)
        assert.equal(m.brand,s.brand)
        for(const k of ['x','y','z','width','h','a'])near(m[k],s[k])
      }
    }
    for(const p of bancos)if(p.site>0)assert.ok(done.has(p.site),p.id)
    assert.equal(marks.size,2)
    for(const name of extra)assert.ok(done.has(name),name)
  }finally{await server.close()}
})

test('Street projections leave room for the bank chamfer and the neighbouring veterinary window',()=>{
  const rows=load('-34_5')[1].filter(f=>f[10]==='93-093-024B')
  const fitted=rows.map(agenciaDoor).sort((a,b)=>a[5]-b[5])
  assert.deepEqual(fitted.map(f=>[f[4],f[5],f[0]]),[[57,6215,-52001],[374,6217,-52017]])
  const old=load('-32_-6')[1].find(f=>f[6]===43415)
  const row=agenciaDoor(old),p=banks.get(29450)
  assert.equal(old[3],83)
  assert.equal(agenciaDoor(row),row)
  const x=row[0]/4-Math.cos(row[2]/1000)*row[3]/8
  const z=row[1]/4+Math.sin(row[2]/1000)*row[3]/8
  assert.ok(Math.hypot(p.x-x,p.z-z)>p.w/2)
})

test('Low roofs at the individual storefronts have matching collision volumes',()=>{
  const boxes=[],solids=[]
  const batch={box(...args){boxes.push(args)}}
  for(const cell of new Set(bancos.map(p=>p.cell)))bankVolumes(batch,data,cell,solids)
  assert.equal(solids.length,19)
  assert.equal(boxes.length,4*solids.length)
  for(const [i,p] of solids.entries()){
    const [x,y,z,w,h,d,,a]=boxes[i*4]
    assert.ok(Number.isFinite(x+y+z+w+h+d+a)&&w>0&&h>0&&d>0)
    assert.deepEqual([p.x,p.z,p.w,p.h,p.d,p.rotation],[x,z,w,h,d,a])
    near(y,h/2)
  }
})
