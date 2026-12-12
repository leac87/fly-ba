// Count original candidate sites and the fixtures retained after curb checks.
// Use the same street segments, door views, bus paths and terrain as the game.
import {createServer} from 'vite'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {Group} from 'three'
globalThis.Path2D=Path2D
globalThis.document={createElement:()=>createCanvas(8,8)}
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const load=id=>server.ssrLoadModule('/src/'+id+'.ts')
const {roadDetails,terrain,sidewalkEnabled}=await load('ground')
const {fitTreeBeds}=await load('tree-beds')
const {layoutFrontages,clearFronts}=await load('fronts')
const {curbViews}=await load('curb-views')
const {separateTrees}=await load('sectors')
const {prepareVenues}=await load('venues')
await server.close()
const base=process.env.FLY_OUTPUT||'public/metro'
const unpack=id=>JSON.parse(gunzipSync(readFileSync(base+'/'+id+'.bin')))
const data=unpack('index')
for(const name of ['motor','busways','fringe','corners'])data[name]=unpack(name)
data.buses=unpack('colectivos')
prepareVenues(data)
// A census point may be projected onto the sidewalk during streaming.
// Check the projected trunks and the inferred canopy on both sides of any
// sector boundary, including sectors without drawable road segments.
const validCells=new Set(data.tiles.map(([i,j])=>i+'_'+j))
const trees=new Map()
let stands=0,intersections=0
for(const rows of Object.values(data.civic))for(const [k,x,z,t] of rows){
  if(k!==3&&k!==4)continue
  stands++
  const c=Math.cos(t*.001),s=Math.sin(t*.001)
  for(let i=Math.floor((x/4-4)/384);i<=Math.floor((x/4+4)/384);i++)
    for(let j=Math.floor((z/4-4)/384);j<=Math.floor((z/4+4)/384);j++){
      const id=i+'_'+j
      if(!validCells.has(id))continue
      if(!trees.has(id)){
        const tile=unpack(id)
        separateTrees(tile,data,id)
        trees.set(id,[...tile[2],...tile[4]||[]])
      }
      for(const [u,v] of trees.get(id)){
        const dx=u/2-x/4,dz=v/2-z/4
        if(Math.abs(dx*c-dz*s)<(k===3?1.91:2.09)&&Math.abs(dx*s+dz*c)<1.06)intersections++
      }
    }
}
trees.clear()
console.log('Vendor stalls',stands,'projected tree intersections',intersections)
if(stands!==516||intersections)throw Error('Check vendor stalls and tree clearance')
const map=terrain(new Group(),data)
const inView=curbViews(data)
const nothing=()=>{}
const dummy=new Proxy({},{get:()=>nothing})
const count=[
  {cars:0,lamps:0,carConflicts:0,lampConflicts:0,blockedGates:0},
  {cars:0,lamps:0,carConflicts:0,lampConflicts:0,blockedGates:0}
]
const pits=Array(6).fill(0)
const grades=Array(4).fill(0)
let streetTrees=0
for(const [i,j] of data.tiles){
  const cell=i+'_'+j,segments=map.get(cell)
  const tile=unpack(cell)
  separateTrees(tile,data,cell)
  streetTrees+=tile[2].length
  fitTreeBeds((tile[3]||[]).filter(sidewalkEnabled),tile[2],bed=>{
    pits[bed.variant]++
    grades[bed.level]++
  },data.corners.inlets?.[cell])
  if(!segments?.length)continue
  const {signs,access}=layoutFrontages(dummy,tile[1],data,[],cell,tile[2])
  const occupied=clearFronts(signs,data,access)
  for(const [pass,c] of count.entries()){
    const audit={
      ground:nothing,box:nothing,oval:nothing,
      column(x,y,z){
        if(y!==3.75)return
        c.lamps++
        if(inView(x,z,false))c.lampConflicts++
        if(access.blocks(x,z,false))c.blockedGates++
      },
      add(g,x,y,z,w,h,d,color){
        if(g.hasAttribute('color'))return
        c.cars++
        if(inView(x,z,true))c.carConflicts++
        if(access.blocks(x,z,true))c.blockedGates++
      }
    }
    roadDetails(audit,segments,cell,data.buses,pass?occupied:undefined)
  }
}
console.log('Tree candidates',streetTrees,'openings in pavement',pits.reduce((a,b)=>a+b),pits,'pit levels',grades)
console.log('Original kerb candidates',count[0])
console.log('Rendered after clearance',count[1])
if(count[1].blockedGates||count[1].carConflicts||count[1].lampConflicts||count[1].cars<count[0].cars*.8||
  count[1].lamps<count[0].lamps*.9||count[1].cars<1000||count[1].lamps<1000)
  throw Error('Check street camera clearance and remaining kerbside density')
