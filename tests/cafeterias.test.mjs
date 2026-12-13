import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {createServer} from 'vite'
import {directory,districtAt,siteLink} from '../src/atlas.ts'
import {coffeeHouses,coffeeTour,coffeeWalk,coffeeAt,coffeeWalls} from '../src/cafeterias.ts'
import {coffeeRoom,coffeeTiles} from '../src/coffee-rooms.ts'
import {coffeeSign} from '../src/coffee-signs.ts'
import {flightStores,storefrontCells} from '../src/flight-shops.ts'
import {uncoveredWall} from '../src/barrio.ts'
import tables from '../src/terraces.json' with {type:'json'}

const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=load('index')
data.corners=load('corners')
const {search}=directory(data)
const stop=id=>siteLink(data,'#P'+id)
test('café routes keep door IDs and all 48 barrios, alongside the independent heritage walk',()=>{
  const city=search('Cafeterías'),devoto=search('Cafeterías de Devoto')
  assert.equal(city.length,48)
  assert.equal(new Set(city.map(d=>districtAt(data,d.x,d.z)?.[0])).size,48)
  assert.deepEqual(search('Cafés de barrio').map(p=>p.site),city.map(p=>p.site))
  assert.equal(devoto.length,25)
  assert.equal(new Set(devoto.map(p=>p.site)).size,25)
  assert.equal(devoto[0].site,6271)
  assert.equal(search('Bares notables').length,74)
  assert.equal(coffeeTour(data,'bar','bar',x=>x,stop),undefined)
  assert.equal(coffeeWalk.length,72)
  for(const p of coffeeWalk){
    const d=stop(p.site)
    assert.equal(d.site,p.site)
    assert.equal(districtAt(data,d.x,d.z)?.[0],p.area)
    assert.ok(search('Cafeterías '+p.area).some(v=>v.site===p.site))
    assert.ok(p.source==='street'||p.source==='parcel'||p.source==='register')
    assert.equal(coffeeAt(p.site,'another parcel'),undefined)
  }
  assert.equal(search('The Coffee Store Beiró')[0].site,8906)
  assert.equal(stop(37255).label,'Café Balzac')
  assert.equal(stop(8906).label,'The Coffee Store')
  assert.equal(stop(16906).site,44921)
  assert.equal(search('Toyota Usados')[0].site,26666)
})

test('café illustrations fill eight independent windows',()=>{
  const hashes=new Set()
  for(const tile of coffeeTiles){
    const c=createCanvas(256,256),ctx=c.getContext('2d')
    coffeeRoom(ctx,tile)
    assert.equal(ctx.getImageData(25,22,1,1).data[3],255)
    hashes.add(c.toBuffer('image/png').toString('base64'))
  }
  assert.equal(hashes.size,8)
})

test('the three upper façade studies displace only the intended balcony intervals',()=>{
  for(const p of coffeeWalls){
    const a=p.angle*.001,dx=p.width*Math.cos(a),dz=-p.width*Math.sin(a)
    for(const air of [true,false]){
      assert.deepEqual(uncoveredWall(p.cell,p.x,p.z,dx,dz,p.width,air),[])
      assert.notDeepEqual(uncoveredWall(p.cell,p.x+3*Math.sin(a),p.z+3*Math.cos(a),dx,dz,p.width,air),[])
    }
  }
})

test('street and flight café windows share the same fitted face and leave pedestrian access at the mall',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
  const {mallPassage}=await server.ssrLoadModule('/src/devoto-passage.ts')
  await server.close()
  const tested=new Set(),seen=new Map(),areas=new Set()
  const special=new Set([16906,26666,37391,44921])
  let windows=0
  const noop=()=>{}
  const size=(x,y,z,w,h,d)=>{
    assert.ok(Number.isFinite(x+y+z+w+h+d)&&w>0&&h>0&&d>0)
  }
  const batch=new Proxy({box:size,oval:size},{get:(o,k)=>o[k]??noop,set:()=>true})
  const panes={add(x,y,z,a,w,h,k){size(x,y,z,w,h,1);assert.ok(!k.startsWith('taza-'));windows++}}
  const art=createCanvas(768,64).getContext('2d')
  const tiles=new Set()
  for(const [key,values] of Object.entries(storefrontCells)){
    for(let j=0;j<values.length;j+=9)if(special.has(values[j])||coffeeHouses.has(values[j]))tiles.add(key)
  }
  for(const key of tiles){
    const airborne=[]
    for(const _ of flightStores(batch,data,key,airborne,panes)){}
    const raw=load(key)[1]
    const track=airborne.filter(p=>special.has(p.site)||coffeeHouses.has(p.site))
    if(!track.some(s=>special.has(s.site)||coffeeHouses.get(s.site)?.order)){
      for(const s of track){
        const p=coffeeHouses.get(s.site)
        assert.ok(raw.some(r=>r[6]===s.site&&r[10]===p.lot))
        tested.add(s.site)
      }
      continue
    }
    const {signs}=layoutFrontages(batch,raw,data,[],key)
    for(const s of track){
      const p=coffeeHouses.get(s.site)
      if(p){
        assert.ok(raw.some(r=>r[6]===s.site&&r[10]===p.lot))
        tested.add(s.site)
        if(p.order){
          areas.add(p.area)
          assert.equal(coffeeSign(art,480,s),p.type!=='chain')
          assert.ok(!s.name.includes('_'))
        }
      }
      const matches=signs.filter(o=>o.site===s.site&&o.shopBay)
      assert.equal(matches.length,1,s.name)
      const [t]=matches
      assert.equal(s.name,t.name)
      assert.equal(s.brand,t.brand)
      for(const k of ['x','z','y','a','width','h'])assert.ok(Math.abs(s[k]-t[k])<.00051,s.name+' '+k)
      seen.set(s.site,s)
    }
  }
  assert.equal(coffeeHouses.size,1878)
  assert.equal(tested.size,coffeeHouses.size)
  assert.equal(areas.size,48)
  assert.ok(windows>1000)
  assert.ok(seen.get(8906).x<seen.get(44921).x)
  assert.equal(seen.get(16906).name,'TOYOTA')
  assert.equal(seen.get(26666).name,'PRANA')
  assert.ok(!tables[37391]&&tables[6271].length===7)
  const unit=seen.get(37391)
  assert.equal(unit.name,'Havanna')
  assert.ok(unit.width<3.3&&unit.h<.5&&Math.hypot(unit.x+12541,unit.z-277)<13)
  assert.match(stop(37391).note,/Interior/)
  const plates=[]
  mallPassage(batch,panes,plates,data)
  assert.deepEqual(plates.map(t=>t.name),['· PEATONAL ·','ENTRADA','devoto shopping','Carrefour'])
})
