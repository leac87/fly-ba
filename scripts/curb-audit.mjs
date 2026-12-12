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
const {roadDetails,terrain}=await load('ground')
const {layoutFrontages,clearFronts}=await load('fronts')
const {curbViews}=await load('curb-views')
const {prepareVenues}=await load('venues')
await server.close()
const base=process.env.FLY_OUTPUT||'public/metro'
const unpack=id=>JSON.parse(gunzipSync(readFileSync(base+'/'+id+'.bin')))
const data=unpack('index')
for(const name of ['motor','busways','fringe'])data[name]=unpack(name)
data.buses=unpack('colectivos')
prepareVenues(data)
const map=terrain(new Group(),data)
const inView=curbViews(data)
const nothing=()=>{}
const dummy=new Proxy({},{get:()=>nothing})
const count=[
  {cars:0,lamps:0,carConflicts:0,lampConflicts:0},
  {cars:0,lamps:0,carConflicts:0,lampConflicts:0}
]
for(const [i,j] of data.tiles){
  const cell=i+'_'+j,segments=map.get(cell)
  if(!segments?.length)continue
  const {signs}=layoutFrontages(dummy,unpack(cell)[1],data,[],cell)
  const occupied=clearFronts(signs,data)
  for(const [pass,c] of count.entries()){
    const audit={
      ground:nothing,box:nothing,oval:nothing,
      column(x,y,z){
        if(y!==3.75)return
        c.lamps++
        if(inView(x,z,false))c.lampConflicts++
      },
      add(g,x,y,z,w,h,d,color){
        if(g.hasAttribute('color'))return
        c.cars++
        if(inView(x,z,true))c.carConflicts++
      }
    }
    roadDetails(audit,segments,cell,data.buses,pass?occupied:undefined)
  }
}
console.log('Original kerb candidates',count[0])
console.log('Rendered after clearance',count[1])
if(count[1].carConflicts||count[1].lampConflicts||count[1].cars<count[0].cars*.8||
  count[1].lamps<count[0].lamps*.9||count[1].cars<1000||count[1].lamps<1000)
  throw Error('Check street camera clearance and remaining kerbside density')

