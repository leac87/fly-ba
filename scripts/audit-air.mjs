// Exercise the actual exclusion rules and mesh builder for every city sector.
// Also check that switching to storefront detail never paints a crossing twice.
import {createServer} from 'vite'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {Group} from 'three'
import assert from 'node:assert/strict'
globalThis.Path2D=Path2D
globalThis.document={createElement:()=>createCanvas(8,8)}
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const load=id=>server.ssrLoadModule('/src/'+id+'.ts')
const {roadDetails,terrain}=await load('ground')
const {replacedSection}=await load('sectors')
const {airBlock}=await load('air-block')
const {complete}=await load('stream-work')
const {ElevationGrid}=await load('terrain')
const {prepareVenues}=await load('venues')
await server.close()
const base=process.env.FLY_OUTPUT||'public/metro'
const unpack=id=>JSON.parse(gunzipSync(readFileSync(base+'/'+id+'.bin')))
const data=unpack('index')
for(const name of ['motor','busways','fringe','corners','rooftops','plazas','patios'])data[name]=unpack(name)
data.buses=unpack('colectivos')
data.elevation=new ElevationGrid(unpack('terrain'))
prepareVenues(data)
const roads=terrain(new Group(),data)
let lines=0,stripes=0,stops=0,vertices=0,faces=0,bytes=0,trees=0,omitted=0,sections=0,peak=0
function skip(...args){
  if(replacedSection(...args)){omitted++;return true}
  sections++;return false
}
for(const [i,j] of data.tiles){
  const id=i+'_'+j
  const block=complete(airBlock(unpack(id),data,id,skip))
  for(const v of Object.values(block))bytes+=v.byteLength
  assert.equal(block.span.length*3,block.positions.length,id)
  assert.equal(block.colors.length,block.positions.length,id)
  assert.equal(block.index.length%3,0,id)
  for(const n of block.index)if(n>=block.span.length)throw Error('Index outside mesh at '+id)
  for(const v of block.positions)if(Math.abs(v)>9450)throw Error('Outside local survey grid at '+id)
  for(const s of block.span)if(s>=128)trees++
  vertices+=block.span.length
  peak=Math.max(peak,block.span.length)
  faces+=block.index.length/3
  const segments=roads.get(id)??[]
  const paint=[],both=[],detail=[]
  const gather=store=>new Proxy({ground:(...args)=>store.push(args)},{get:(o,k)=>o[k]??(()=>{})})
  roadDetails(gather(paint),segments,id,undefined,undefined,'paint')
  roadDetails(gather(detail),segments,id,data.buses,()=>true,'fixtures')
  roadDetails(gather(both),segments,id,data.buses,()=>true)
  assert.deepEqual(detail,[],id)
  assert.deepEqual(paint,both,id)
  for(const [x,z,w,length] of paint){
    if(!Number.isFinite(x+z+w+length)||w<=0||length<=0)throw Error('Invalid road stripe at '+id)
    if(length===3.13)stripes++
    else if(length===.38)stops++
    else lines++
  }
}
assert.equal(trees%7,0)
console.log({sectors:data.tiles.length,sections,omitted,crowns:trees/7,vertices,faces,peak,bytes,
  laneDashes:lines,crosswalkStripes:stripes,stopLines:stops})
