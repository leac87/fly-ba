import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {contains,directory,districtAt,siteLink} from '../src/atlas.ts'
import {streetView} from '../src/navigation.ts'
import {parcelPicker} from '../src/parcel-view.ts'
import {devotoHomes,devotoHouse} from '../src/devoto-gardens.ts'
import {villaDoors,villaBlocks,villaLink,nextVillaDoor} from '../src/devoto-paseos.ts'
import {residentialCells,flightHouses} from '../src/flight-houses.ts'
import {gardenSamples,gardenSample,beds} from '../src/garden-planting.ts'

const read=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=read('index')
data.corners=read('corners')
const {search}=directory(data)

test('Devoto links, parcel archive and block views stay attached to their own addresses',()=>{
  assert.equal(new Set(devotoHomes.map(p=>p.lot)).size,236)
  assert.equal(devotoHomes.filter(p=>p.depth>0).length,101)
  assert.equal(villaBlocks.length,26)
  assert.deepEqual(search('Jardines de Devoto'),villaDoors)
  assert.deepEqual(search('Devoto desde arriba'),villaBlocks)
  assert.equal(search('Jardines de Devoto Vallejos').length,9)
  assert.equal(search('Nazarre 4551').length,2)
  const seen=new Set(),cache=new Map(),valid=new Set(data.tiles.map(([i,j])=>i+'_'+j))
  let v=villaBlocks[0]
  for(let k=0;k<262;k++){
    const id=v.lookout
    assert.ok(!seen.has(id))
    seen.add(id)
    assert.equal(search(id)[0],v)
    assert.equal(siteLink(data,'#'+id),v)
    const camera=streetView(v,data)
    const {x,z,yaw}=camera
    assert.equal(districtAt(data,v.x,v.z)[0],'Villa Devoto',id)
    assert.deepEqual([x,z,yaw,camera.pitch],v.view)
    const air=id.endsWith('A'),p=devotoHomes.find(p=>p.id===id)
    const picker=!air&&parcelPicker({x,z,yaw},undefined,data)
    if(!air){
      assert.ok(search(p.address).includes(v),p.address)
      assert.equal(devotoHouse(p.lot,p.x,p.z),p)
      assert.equal(devotoHouse(p.lot,p.x+2,p.z),undefined)
      assert.ok(Math.hypot(v.x-x,v.z-z)>p.depth+3,id)
    }else assert.ok(v.eye>=21&&v.eye<=31)
    for(let i=Math.floor(x/384)-1;i<=Math.floor(x/384)+1;i++)
      for(let j=Math.floor(z/384)-1;j<=Math.floor(z/384)+1;j++){
        const key=i+'_'+j
        if(!valid.has(key))continue
        if(!cache.has(key))cache.set(key,read(key))
        const tile=cache.get(key)
        if(picker)picker.consider(tile[1])
        for(const wall of tile[0])if(wall[0]*.25+.9>v.eye)assert.ok(!contains(wall,3,x*2,z*2),id)
      }
    if(picker)assert.equal(picker.selected()?.[10],p.lot,id)
    v=nextVillaDoor(id)
  }
  assert.equal(v,villaLink('DV001A'))
})

test('Mirroring the garage cannot mirror the planting or block the path',()=>{
  for(const side of [-1,1]){
    const spans=[],plants=[]
    beds(1<<18|1<<6,9,4,side,-4.45,4.45,(u,y,v,w,h,d)=>spans.push([u*side,y,v,w,h,d]),
      (u,y,v,w,h,d)=>plants.push([u*side,y,v,w,h,d]),.6,false)
    assert.ok(spans.length===1&&plants.length>0)
    for(const [u,y,v,w,h,d] of [...spans,...plants]){
      assert.ok(u< -3&&v>1.25&&v<2.7)
      assert.ok(y>0&&w>0&&h>0&&d>0)
    }
    const clipped=[]
    beds(0x7ffff,9,4,side,-2.4,.7,(u,y,v,w)=>clipped.push([u,w/2]),(u,y,v,r)=>clipped.push([u,r]),.75,false)
    for(const [u,r] of clipped)assert.ok(u-r>=-2.401&&u+r<=.701)
  }
})

test('Residential flight rows include all 48 barrios, use valid geometry and preserve the measured yards',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {layoutRows}=await server.ssrLoadModule('/src/fronts.ts')
    const {separateTrees}=await server.ssrLoadModule('/src/sectors.ts')
    const {Displays}=await server.ssrLoadModule('/src/displays.ts')
    let homes=0,yards=0,samples=0,green=0,dev=0,devYards=0,devSamples=0,devGreen=0
    const areas=new Set(),studied=new Set(),lots=new Set(),coverage=new Set()
    const check=(x,y,z,w,h,d)=>{if(!(w>0&&h>0&&d>0&&Number.isFinite(x+y+z+w+h+d)))throw Error('Invalid air geometry')}
    const b={box:check,crown:check}
    for(const [key,[size,mask]] of Object.entries(residentialCells)){
      const tile=read(key)
      const rows=layoutRows(tile[1],data,key)
      assert.equal(rows.length,size)
      assert.equal(mask.length,Math.ceil(size/4))
      for(let i=0;i<size;i++){
        const surface=gardenSample(key,i)
        if(!(parseInt(mask[i>>2],16)&(1<<(i%4)))){
          assert.equal(surface,0)
          continue
        }
        const [u,v,,,,,site,,,,lot,,,,depth]=rows[i]
        assert.equal(rows[i][4],1)
        assert.ok(site<0)
        if(lot)lots.add(lot)
        const area=districtAt(data,u/4,v/4)?.[0]
        if(area)areas.add(area)
        homes++
        if(area==='Villa Devoto')dev++
        if(devotoHouse(lot,u/4,v/4))studied.add(lot)
        if(depth){yards++;if(area==='Villa Devoto')devYards++}
        if(surface){
          assert.ok(depth&&surface>=262144&&surface<=1048575)
          samples++
          if(area==='Villa Devoto')devSamples++
          if(surface&0x3ffff){green++;if(area==='Villa Devoto')devGreen++}
          coverage.add(area)
        }
      }
      separateTrees(tile,data,key)
      const windows=new Displays()
      for(const _ of flightHouses(b,data,key,rows,tile[2],windows)){}
      assert.ok(windows.uv.every(f=>f>0&&f<1),key)
      assert.ok(windows.pos.every(Number.isFinite),key)
      assert.ok(!windows.posters,key)
    }
    assert.equal(Object.values(gardenSamples).reduce((a,r)=>a+r.length/2,0),samples)
    assert.deepEqual([areas.size,homes,lots.size,studied.size,dev],[48,253056,215121,236,14010])
    assert.deepEqual([coverage.size,yards,samples,green],[47,21227,21056,6230])
    assert.deepEqual([devYards,devSamples,devGreen],[2257,2253,711])
  }finally{await server.close()}
})

test('Door, gate and window positions agree after the airborne and street passes choose a side',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {layoutRows,layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const {separateTrees}=await server.ssrLoadModule('/src/sectors.ts')
    const {Displays}=await server.ssrLoadModule('/src/displays.ts')
    const batch=new Proxy({},{get:()=>()=>{}})
    const seen=new Set(),cells=new Set(devotoHomes.map(p=>p.cell))
    const areas=new Set()
    for(const [i,j] of data.tiles){
      const key=i+'_'+j
      if(!residentialCells[key])continue
      const a=districtAt(data,(i+.5)*384,(j+.5)*384)?.[0]
      if(a&&!areas.has(a)){areas.add(a);cells.add(key)}
    }
    const add=Displays.prototype.add
    const openings=new Set(['zaguan','pasillo','tablero','vidrio','porter','cochera','porton','listones','postigos','persiana','cortina','hall-glass'])
    function keyOf(x,y,z,a,w,h,k){
      return k+' '+[x,y,z,a,w,h].map(v=>Math.round(v*1000)).join('/')
    }
    let checked=0
    try{
      Displays.prototype.add=function(...args){
        if(openings.has(args[6]))seen.add(keyOf(...args))
        return add.apply(this,args)
      }
      for(const cell of cells){
        seen.clear()
        const tile=read(cell)
        separateTrees(tile,data,cell)
        layoutFrontages(batch,tile[1],data,[],cell,tile[2])
        const panes={add(...args){
          if(!openings.has(args[6]))return
          const key=keyOf(...args)
          assert.ok(seen.has(key),cell+' '+key)
          checked++
        }}
        for(const _ of flightHouses(batch,data,cell,layoutRows(tile[1],data,cell),tile[2],panes)){}
      }
      assert.ok(checked>10000)
    }finally{Displays.prototype.add=add}
  }finally{await server.close()}
})
