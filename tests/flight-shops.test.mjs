import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {createCanvas} from '@napi-rs/canvas'
import {flightStores,storefrontCells} from '../src/flight-shops.ts'
import {pharmacyFronts} from '../src/boticas.ts'
import {districtAt} from '../src/atlas.ts'

const read=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=read('index')
data.corners=read('corners')

test('Low flight retains each shop window once, including returns and parcel-only shops',()=>{
  const ids=new Set(),districts=new Set()
  let total=0,local=0,sides=0,devoto=0,restaurants=0,cafes=0,boxes=0
  for(const [cell,rows] of Object.entries(storefrontCells)){
    assert.equal(rows.length%9,0,cell)
    const faces=[]
    const batch={oval(){},box(x,y,z,w,h,d,color,a){
      assert.ok(Number.isFinite(x+y+z+w+h+d+a)&&w>0&&h>0&&d>0,cell)
      boxes++
    }}
    for(const _ of flightStores(batch,data,cell,faces)){}
    assert.equal(faces.length,rows.length/9)
    for(const s of faces){
      const barrio=districtAt(data,s.x,s.z)?.[0]
      assert.ok(barrio,cell)
      districts.add(barrio)
      if(barrio==='Villa Devoto')devoto++
      assert.ok(s.name&&s.h>0&&s.width>0&&Number.isFinite(s.y+s.a),cell)
      if(s.site>=0){
        assert.ok(!ids.has(s.site)&&!pharmacyFronts.has(s.site),'P'+s.site)
        ids.add(s.site)
      }else if(s.localCode)local++
      else if(s.returnOf)sides++
      else assert.fail('Unidentified shop in '+cell)
      if(s.brand==='mcd'&&s.detail==='letters')restaurants++
      if(s.cafeHeight!==undefined)cafes++
      total++
    }
  }
  assert.equal(districts.size,48)
  assert.equal(cafes,72)
  assert.deepEqual([total,ids.size,devoto,local,sides,restaurants],[38472,38091,801,378,3,25])
  assert.ok(boxes>250000)
})

test('The street and flight painters agree on the fitted signs, and cancelled pages release textures',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  const old=globalThis.document
  try{
    const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const {Displays}=await server.ssrLoadModule('/src/displays.ts')
    const {flightDetails}=await server.ssrLoadModule('/src/sectors.ts')
    const batch=new Proxy({},{get:()=>()=>{}})
    const goals=[26573,36608,33541,3553,32684,10726,1992,5042,4518,2575,28363,40989,30245,12215,26578]
    let windows=0,verified=0
    for(const cell of Object.keys(storefrontCells)){
      const plates=[],panes=new Displays()
      for(const _ of flightStores(batch,data,cell,plates,panes)){}
      assert.ok(panes.uv.every(v=>v>0&&v<1),cell)
      assert.ok(!panes.posters,cell)
      windows+=panes.uv.length/8
      if(!plates.some(p=>goals.includes(p.site)||goals.includes(p.returnOf)))continue
      const {signs}=layoutFrontages(batch,read(cell)[1],data,[],cell)
      for(const s of plates){
        const match=signs.find(q=>s.site>=0?q.site===s.site&&q.shopBay:
          s.localCode?q.localCode===s.localCode:q.returnOf===s.returnOf)
        const key=cell+' '+s.site+' '+s.name
        assert.ok(match,key)
        assert.equal(s.name,match.name,key)
        assert.equal(s.brand,match.brand,key)
        assert.equal(s.theme,match.theme,key)
        for(const k of ['x','y','z','width','h','a'])assert.ok(Math.abs(s[k]-match[k])<.00051,key+' '+k)
        if(match.shopBay)for(let j=0;j<2;j++)assert.ok(Math.abs(match.shopBay[j]-s.shopBay[j])<.00051,key)
        verified++
      }
    }
    assert.ok(windows>60000)
    assert.ok(verified>500)
    globalThis.document={createElement:()=>createCanvas(4,4)}
    let uploaded=0,disposed=0
    const busy=Object.keys(storefrontCells).sort((a,b)=>storefrontCells[b].length-storefrontCells[a].length)[0]
    const job=flightDetails([],1,undefined,busy,data,map=>{
      uploaded++
      map.addEventListener('dispose',()=>disposed++)
    })
    while(uploaded<2)assert.equal(job.next().done,false)
    job.return()
    assert.equal(disposed,2)
  }finally{
    if(old===undefined)delete globalThis.document
    else globalThis.document=old
    await server.close()
  }
})
