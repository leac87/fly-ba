import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {createServer} from 'vite'
import {directory,districtAt,siteLink,atSite} from '../src/atlas.ts'
import {frontageStudies,blockStudies,uncoveredWall} from '../src/barrio.ts'
import {mercados,marketWalk,marketAt,marketWalls,marketViews,visionCorner} from '../src/mercados.ts'
import {marketOpening,marketElevation,surveyMarketPane} from '../src/mercado-front.ts'
import {marketSign,marketRoom,marketTiles} from '../src/mercado-art.ts'
import {flightStores,storefrontCells} from '../src/flight-shops.ts'

const load=k=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+k+'.bin')))
const data=load('index')
data.corners=load('corners')
const {search}=directory(data)
const positive=(...values)=>values.every(n=>Number.isFinite(n)&&n>0)
test('Compras de barrio visits one stop per barrio and keeps the Devoto circuit separate',()=>{
  const city=search('Compras de barrio'),villa=search('Compras de barrio en Devoto')
  assert.equal(city.length,48)
  assert.equal(new Set(city.map(p=>districtAt(data,p.x,p.z)?.[0])).size,48)
  assert.equal(villa.length,27)
  assert.deepEqual(villa.slice(0,4).map(p=>p.site),[16721,16901,16611,17000])
  const raw=atSite(data,16721)
  assert.equal(raw.x,data.places[16721][6]/4)
  assert.equal(raw.z,data.places[16721][7]/4)
  for(const d of [villa[0],siteLink(data,'#P16721'),search('La Visión').find(p=>p.site===16721)]){
    assert.equal(d.x,visionCorner.x)
    assert.equal(d.z,visionCorner.z)
  }
  assert.deepEqual(villa.map(p=>p.site),search('Mercados de barrio Villa Devoto').map(p=>p.site))
  assert.equal(marketWalk.length,74)
  for(const p of marketWalk){
    const stop=siteLink(data,'#P'+p.site)
    assert.equal(stop.site,p.site)
    assert.equal(p.area,districtAt(data,stop.x,stop.z)[0])
    assert.ok(search('Compras de barrio '+p.area).some(v=>v.site===p.site))
    assert.equal(marketAt(p.site,'different-lot'),undefined)
    assert.ok(['parcel','street','hotel'].includes(p.source))
    if(marketViews[p.site]){
      assert.deepEqual(stop.view,marketViews[p.site])
      const [x,z,yaw]=stop.view
      // The directory uses raw quarter-metre positions. Camera headings
      // are fitted to the adjusted shop plane, checked again below.
      const dx=stop.x-x,dz=stop.z-z
      assert.ok(Math.hypot(dx,dz)<16&&Math.abs(dx*Math.cos(yaw)+dz*Math.sin(yaw))<.18,'P'+p.site)
    }
  }
  for(const p of [...frontageStudies,...blockStudies])assert.ok(!mercados.has(p.site),p.id)
  assert.equal(search('Cafeterías de Devoto').length,25)
})
test('The fruit racks leave the door open, including the stacks of empty crates',()=>{
  const c=createCanvas(640,64).getContext('2d')
  for(const k of marketTiles){
    const plate=createCanvas(256,256)
    marketRoom(plate.getContext('2d'),k)
    assert.ok(plate.toBuffer('image/png').length>1200,k)
  }
  assert.equal(surveyMarketPane('CARNICERIA',0),'feria-cuts')
  assert.equal(surveyMarketPane('VERDULERIA',1),'feria-orchard')
  assert.equal(surveyMarketPane('GRANJA',1),'feria-granja')
  assert.equal(surveyMarketPane('FIAMBRERIA Y QUESERIA',2),'feria-cheese')
  assert.equal(surveyMarketPane('LIBRERÍA',2),undefined)
  for(const p of mercados.values()){
    assert.equal(p.colors.length,4)
    const width=Math.min(14,data.places[p.site][9]/4-.23)
    const {top,door}=marketOpening(p,width,3.22)
    const box=(u,y,v,w,h,d)=>{
      assert.ok(Number.isFinite(u+y+v)&&positive(w,h,d),'P'+p.site)
      if(p.stock==='fruta'&&y>.317&&y<1.85&&v>.478){
        assert.ok(Math.abs(u-door)-w/2>.45,'P'+p.site+' at '+[u,y,v])
      }
    }
    const panel=(u,y,v,w,h,k)=>{
      assert.ok(positive(w,h),'P'+p.site)
      if(k.startsWith('feria-'))assert.ok(marketTiles.includes(k))
    }
    if(p.source){
      c.save();c.textAlign='center';c.textBaseline='middle'
      const [theme,ink]=p.colors
      assert.ok(marketSign(c,600,{site:p.site,name:data.places[p.site][3],shopBay:[width,door],ink,theme}))
      c.restore()
    }
    marketElevation(p,width,top,door,box,panel,box)
    marketElevation(p,width,top,door,box,panel,box,true)
  }
})
test('Only the surveyed lengths of the Beiró façades and corner returns lose the standard balconies',()=>{
  for(const p of marketWalls){
    const t=p.angle/1000
    for(const flight of [false,true]){
      const testWall=d=>uncoveredWall(p.cell,p.x+d*Math.sin(t),p.z+d*Math.cos(t),
        p.width*Math.cos(t),-p.width*Math.sin(t),p.width,flight)
      assert.deepEqual(testWall(0),[])
      assert.equal(testWall(3),undefined)
    }
  }
})
test('Street and flight agree on the 1,087 bay names and extents, with La Visión on the corner',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  const {layoutRows,layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
  await server.close()
  const checked=new Set(),areas=new Set()
  const batch=new Proxy({},{get:()=>()=>{}})
  const panes={add(x,y,z,a,w,h,k){assert.ok(!k.startsWith('feria-')&&!k.startsWith('taza-'))}}
  for(const [cell,values] of Object.entries(storefrontCells)){
    if(!values.some((id,j)=>j%9===0&&mercados.has(id)))continue
    const raw=load(cell)[1],air=[]
    for(const _ of flightStores(batch,data,cell,air,panes)){}
    const {signs}=layoutFrontages(batch,raw,data,[],cell)
    for(const s of air){
      const p=mercados.get(s.site)
      if(!p)continue
      const matches=signs.filter(v=>v.site===p.site&&v.shopBay)
      assert.equal(matches.length,1,'P'+p.site)
      const [v]=matches
      assert.equal(s.name,v.name)
      const view=marketViews[p.site]
      if(view){
        const [x,z,yaw]=view,dx=v.x-.56*Math.sin(v.a)-x,dz=v.z-.56*Math.cos(v.a)-z
        assert.ok(Math.abs(dx*Math.cos(yaw)+dz*Math.sin(yaw))<.001,'aim at P'+p.site)
      }
      assert.ok(raw.some(r=>r[6]===p.site&&r[10]===p.lot))
      for(const key of ['x','z','a','width','y','h'])assert.ok(Math.abs(s[key]-v[key])<.00051,p.site+' '+key)
      assert.ok(s.shopBay.every((n,i)=>Math.abs(n-v.shopBay[i])<.00051))
      if(p.site===16721){
        const rows=layoutRows(raw,data,cell)
        const shop=rows.find(r=>r[6]===16721),car=rows.find(r=>r[10]===p.lot&&r[4]===78)
        assert.equal(shop[0]/4,visionCorner.x)
        assert.equal(shop[1]/4,visionCorner.z)
        assert.ok(shop[0]>car[0]&&shop[1]<car[1])
        assert.ok(Math.abs(Math.hypot(shop[0]-car[0],shop[1]-car[1])-(shop[3]+car[3])/2)<.09)
      }
      assert.ok(!checked.has(p.site))
      checked.add(p.site);areas.add(districtAt(data,v.x,v.z)?.[0])
    }
  }
  assert.equal(areas.size,48)
  assert.equal(checked.size,1087)
  assert.equal(checked.size,mercados.size)
})
