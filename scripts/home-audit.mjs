// Count the entrance panels submitted by the same layout as the live game.
// This measures coverage after bay fitting and exclusions, not line of sight.
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},
  appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const load=name=>server.ssrLoadModule('/src/'+name+'.ts')
const {layoutFrontages}=await load('fronts')
const {districtAt}=await load('atlas')
const {upperHouses}=await load('house-edges')
const {elevations,exposure,edge}=await load('elevations')
const {Displays}=await load('displays')
const {homePlates}=await load('home-art')
const {separateTrees}=await load('sectors')
await server.close()
const base=process.env.FLY_OUTPUT||'public/metro'
const unpack=id=>JSON.parse(gunzipSync(readFileSync(base+'/'+id+'.bin')))
const data=unpack('index'),batch=new Proxy({},{get:()=>()=>{}})
data.corners=unpack('corners')
const walls=unpack('walls'),upper={}
const coat={},paints=new Set()
let painted=0
const models=new Set(homePlates)
const entrances=new Set(['zaguan','pasillo','tablero','vidrio','porter'])
const districts=new Map(),kinds=new Map(),counts={rows:0,review:0,catalogue:0,warm:0,returns:0,garageOnly:0,shared:0,shifted:0,entrances:0}
const original=Displays.prototype.add
let planted=0
Displays.prototype.add=function(x,y,z,a,w,h,kind,alt){
  if(models.has(kind)){
    assert.ok(Number.isFinite(x+y+z+a+w+h)&&w>.08&&h>.08,'invalid '+kind)
    kinds.set(kind,(kinds.get(kind)||0)+1)
    if(entrances.has(kind)){
      counts.entrances++
      const barrio=districtAt(data,x,z)?.[0]
      if(barrio)districts.set(barrio,(districts.get(barrio)||0)+1)
    }
  }
  original.call(this,x,y,z,a,w,h,kind,alt)
}
for(const [i,j,,total] of data.tiles){
  const cell=i+'_'+j,tile=unpack(cell),r=tile[1],hints=data.homeHints[cell],lifts=data.homeLifts[cell]||[]
  assert.equal(total,r.length)
  if(hints)assert.equal(hints.length,r.length)
  for(const [k,row] of r.entries()){
    const home=parseInt(hints?.[k]||'0',36)
    assert.ok(home>=0&&home<32&&(home&3)!==3)
    if((home>>3)===1)counts.returns++
    if((home>>3)===2)counts.garageOnly++
    if((home>>3)===3)counts.shared++
    const housing=row[4]===1&&row[6]<0
    if(housing)counts.rows++
    if(!home)continue
    assert.ok(housing&&row[10])
    if(home&1)counts.review++
    if(home&2)counts.catalogue++
    if(home&4)counts.warm++
  }
  for(let k=0;k<lifts.length;k+=2){
    const f=r[lifts[k]]
    assert.ok(f&&f[4]===1&&f[6]<0&&f[8]&&!f[9]&&(k===0||lifts[k-2]<lifts[k]))
    assert.ok(lifts[k+1]>=17&&lifts[k+1]<=264)
    counts.shifted++
  }
  const plans=elevations(walls[cell]),intercept=upperHouses(r,data,cell)
  for(const f of tile[0]){
    const p=plans.read(f)
    if(!p||f[0]<20.64||f[1]===16)continue
    for(let k=3;k<f.length;k+=2){
      if(exposure(p,(k-3)/2)<edge.street)continue
      const j=k+2<f.length?k+2:3
      const dx=f[j]-f[k],dz=f[j+1]-f[k+1],len=Math.hypot(dx,dz)
      if(len<8.4)continue
      const match=intercept((f[k]+f[j])/8,(f[k+1]+f[j+1])/8,dx/len,dz/len,len/4,p.kind,coat)
      if(coat.paint){
        assert.ok(match>=24&&match<=27)
        painted++
        paints.add(coat.paint)
      }
      if(match)upper[match]=(upper[match]||0)+1
    }
  }
  plans.check()
  separateTrees(tile,data,cell)
  planted+=layoutFrontages(batch,r,data,[],cell,tile[2]).access.gardens
  assert.ok(r.every(f=>f.length<=13),'layout changed original records')
}
Displays.prototype.add=original
assert.equal(districts.size,48)
assert.equal(kinds.size,models.size)
assert.ok(counts.entrances>215000)
assert.ok(planted>20000)
console.log('Front gardens submitted',planted)
console.log('Upper plaster matches',painted,'shared colour corrections',paints.size)
console.log('Residential fronts',counts)
console.log('Upper wall matches',Object.values(upper).reduce((s,n)=>s+n,0),upper)
console.log('Barrios',districts.size,'panel counts',Object.fromEntries([...kinds].sort()))

