import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {createServer} from 'vite'
import {directory,districtAt,siteLink,atSite} from '../src/atlas.ts'
import {apartments,apartmentAt,balconyVisit,nextBalcony,chivilcoyBay} from '../src/balcones.ts'
import {balconyCuts,openIntervals,apartmentPlan,deckSpans} from '../src/balcony-plans.ts'
import {apartmentWall} from '../src/apartment-wall.ts'
import {balconyArt,guards,finishes} from '../src/balcony-art.ts'
import {BalconyMesh} from '../src/balcony-mesh.ts'
import {elevations,exposure,edge,finish,floors,use} from '../src/elevations.ts'
import {flightStores} from '../src/flight-shops.ts'
import {beiroTitle,chivilcoy} from '../src/beiro-balcones.ts'
import {archiveNumber,parcelPicker} from '../src/parcel-view.ts'
import {atlasPoint} from '../src/navigation.ts'

const load=k=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+k+'.bin')))
const data=load('index')
data.corners=load('corners')
const {search}=directory(data)
const near=(a,b,epsilon=.0001)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b)

test('Balcones pairs 368 street and upper views, with local routes through all 48 barrios',()=>{
  const city=search('Balcones de barrio'),air=search('Balcones desde arriba')
  assert.equal(city.length,48)
  assert.equal(new Set(city.map(p=>districtAt(data,p.x,p.z)[0])).size,48)
  assert.deepEqual(air.map(p=>p.lookout),city.map(p=>p.lookout+'A'))
  const villa=search('Balcones de Devoto')
  assert.equal(villa.length,110)
  assert.deepEqual(villa,search('Balcones en Villa Devoto'))
  assert.deepEqual(villa.slice(0,5).map(p=>p.lookout),['BL042','BL074','BL039','BL031','BL001'])
  assert.equal(search('Balcones desde arriba Devoto').length,110)
  assert.equal(search('Balcones').length,368)
  assert.equal(new Set(apartments.map(p=>p.lot)).size,368)
  for(const [i,p] of apartments.entries()){
    const stop=balconyVisit(p),upper=balconyVisit(p,true)
    assert.equal(districtAt(data,stop.x,stop.z)[0],p.barrio)
    assert.deepEqual(siteLink(data,'#'+p.id.toLowerCase()),stop)
    assert.deepEqual(siteLink(data,'#'+p.id+'A'),upper)
    assert.deepEqual(nextBalcony(upper.lookout),stop)
    assert.equal(nextBalcony(p.id).lookout,apartments[(i+1)%apartments.length].id)
    for(const item of [stop,upper]){
      const {state}=atlasPoint(item,1.75,data)
      near(state.y,item.eye)
      assert.ok(item===stop?state.y===1.75:state.y>=6&&state.pitch<0)
      const dx=item.x-state.x,dz=item.z-state.z
      assert.ok(Math.hypot(dx,dz)>=3)
      near(dx*Math.cos(state.yaw)+dz*Math.sin(state.yaw),0)
    }
  }
})

test('Each individual elevation follows a real street edge and emits panels at both distances',()=>{
  const walls=load('walls'),ids=new Set()
  let sections=0
  for(const cell of new Set(apartments.map(p=>p.cell))){
    const reader=elevations(walls[cell]),cuts=balconyCuts(cell)
    for(const row of load(cell)[0]){
      const wall=reader.read(row)
      if(wall?.kind!==use.apartments)continue
      for(let i=3;i<row.length;i+=2){
        const j=i+2<row.length?i+2:3,k=(i-3)/2,id=wall.offset*4+k
        const x=(row[i]+row[j])/8,z=(row[i+1]+row[j+1])/8,h=row[0]/4
        const dx=(row[j]-row[i])/4,dz=(row[j+1]-row[i+1])/4
        const p=apartmentAt(cell,id,x,z,dx,dz,h)
        if(!p)continue
        assert.equal(apartmentAt(cell,id,x+.25,z,dx,dz,h),undefined)
        assert.equal(apartmentAt(cell,id,x,z,dx,dz,h+.25),undefined)
        assert.ok(finishes.includes(p.wall)&&[...guards,'sill'].includes(p.rail))
        const role=exposure(wall,k)
        assert.ok(role>=edge.street)
        const plan=apartmentPlan(cell,cuts,wall,k,role,x,z,dx,dz,h,floors(h,wall),finish(row[1],role,wall.kind,h))
        assert.equal(plan.study,p)
        if(p.id==='BL042'&&id===8133)assert.equal(deckSpans(plan,2).length,2)
        if(p.id==='BL470')assert.equal(deckSpans(plan,3).length,6)
        const check=(u,y,v,w,h,d)=>{
          assert.ok(Number.isFinite(u+y+v+w+h+d)&&w>0&&h>0&&d>0,p.id)
        }
        const counts=[]
        for(const low of [true,false]){
          const skin=new BalconyMesh()
          apartmentWall({box:check,crown:check},skin,plan,x,z,Math.atan2(-dz,dx),low)
          assert.ok(skin.count>0,p.id)
          counts.push(skin.count)
        }
        assert.ok(counts[1]>=counts[0])
        ids.add(p.id)
        sections++
      }
    }
    reader.check()
  }
  assert.equal(ids.size,368)
  assert.equal(sections,372)
})

test('Terraces stop before neighbouring walls and resume above the roof',()=>{
  const cut=[30,60,40,80,100,24]
  const lower=openIntervals(cut,12,5),upper=openIntervals(cut,12,8)
  assert.equal(lower.length,3)
  assert.equal(upper.length,2)
  near(lower[0][1],-3.087)
  near(lower[1][0],.087)
  near(lower[1][1],1.913)
  assert.deepEqual(openIntervals(cut,12,10.3),[[-6,6]])
  assert.deepEqual(openIntervals([0,120,40],12,6),[])
  assert.deepEqual(openIntervals(cut,12,5,-3,-.1),[])
})

test('Chivilcoy archive hits use the fitted order and the lobby number',()=>{
  const rows=load('-30_-1')[1],before=structuredClone(rows)
  for(const side of [-1,0,1]){
    const {x,z}=chivilcoyBay(side)
    const target=parcelPicker({x:x+Math.sin(2.159)*4,z:z+Math.cos(2.159)*4,yaw:-2.159},undefined,data)
    target.consider(rows)
    const front=target.selected()
    assert.equal(front[10],'81-050-011B')
    assert.equal(archiveNumber(data,front),[3092,3096,3098][side+1])
    assert.equal(front[6],side===1?31142:-1)
  }
  assert.deepEqual(rows,before)
})

test('The painted rails and safety nets leave openings onto the windows',()=>{
  const c=createCanvas(2048,2048).getContext('2d')
  balconyArt(c)
  function cover(i){
    const a=c.getImageData(i%8*256,Math.floor(i/8)*256,256,256).data
    let count=0
    for(let j=3;j<a.length;j+=4)if(a[j]>=105)count++
    return count/65536
  }
  for(let i=0;i<50;i++)assert.ok(cover(i)>.98,i)
  for(const i of [50,51,52,58,59,60,62])assert.ok(cover(i)>.02&&cover(i)<.97,i)
})

test('Real Devoto tenants keep the same signs on the ground and in flight',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const stub=()=>new Proxy({},{get:()=>()=>{}})
    const c=createCanvas(480,64).getContext('2d')
    for(const [id,site] of [['BL042',23476],['BL039',8930],['BL001',8390],['BL074',31142]]){
      const {cell}=apartments.find(p=>p.id===id)
      const {signs}=layoutFrontages(stub(),load(cell)[1],data,[],cell),air=[]
      for(const _ of flightStores(stub(),data,cell,air,stub())){}
      if(id==='BL074')chivilcoy(stub(),stub(),air,data,true)
      const match=s=>s.site===site&&s.shopBay||s.returnOf===site||s.name==='Anva Natural'
      const ground=signs.filter(match),over=air.filter(match)
      assert.equal(ground.length,site===8390||site===31142?2:1,id)
      assert.equal(ground.length,over.length)
      for(const q of ground){
        const p=over.find(s=>s.name===q.name&&s.returnOf===q.returnOf)
        assert.ok(p,q.name)
        for(const key of ['x','z','y','width','a'])near(q[key],p[key],.002)
        if(q.site!==31142)assert.ok(beiroTitle(c,480,p),q.name)
      }
    }
    const pin=siteLink(data,'#P31142'),raw=atSite(data,31142),shop=search('Anva Natural')[0]
    assert.equal(shop.lookout,'BL074')
    near(shop.z,chivilcoyBay(-1).z)
    near(pin.z,chivilcoyBay(1).z)
    near(raw.z,data.places[31142][7]/4)
    assert.ok(shop.z>pin.z)
  }finally{await server.close()}
})
