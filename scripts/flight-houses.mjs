// Select the actual ground-floor dwellings reached after corner fitting,
// school/retail ownership, joined bays and individually modelled houses.
// A bit addresses the fitted row within its own streaming sector.
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'

const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const {layoutFrontages,layoutRows}=await server.ssrLoadModule('/src/fronts.ts')
const {districtAt}=await server.ssrLoadModule('/src/atlas.ts')
await server.close()
const read=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=read('index')
data.corners=read('corners')
const batch=new Proxy({},{get:()=>()=>{}})
const records=[],gardens=[],areas=new Map(),lots=new Set(),devoto=[]
const file='src/flight-houses.json'
let n=0,drives=0,empty=0
for(const [i,j] of data.tiles){
  const cell=i+'_'+j,original=read(cell)[1],rows=layoutRows(original,data,cell)
  const mask=new Uint8Array(Math.ceil(rows.length/4))
  function include(k,x,z,w){
    const row=rows[k]
    const [u,v,t,w4,kind,num,site,rd,h4,corner,lot,res=0,,home=0,yard=0]=row
    assert.ok(kind===1&&site<0,cell+' '+k)
    assert.ok(Math.hypot(x-u*.25,z-v*.25)<.00001&&Math.abs(w-Math.min(w4*.25-.23,26))<.00001,'Unexpected trim '+cell+' '+k+' '+lot)
    mask[k>>2]|=1<<(k&3)
    n++
    if(lot)lots.add(lot)
    const b=districtAt(data,x,z)?.[0]
    if(b){
      const area=areas.get(b)??[0,0,0]
      area[0]++
      if(yard)area[1]++
      if(res&28)area[2]++
      areas.set(b,area)
    }
    if(res&28)drives++
    if(!h4)empty++
    if(yard||b==='Villa Devoto'){
      const entry={cell,k,x,z,t,w,num,rd,h:h4/4,b,street:data.names[rd],lot,res,home,depth:yard/10,corner}
      if(yard)gardens.push(entry)
      if(b==='Villa Devoto')devoto.push(entry)
    }
  }
  layoutFrontages(batch,original,data,[],cell,[],undefined,undefined,include)
  if(mask.some(v=>v))records.push('  '+JSON.stringify(cell)+':'+JSON.stringify([rows.length,Array.from(mask,v=>v.toString(16)).join('')]))
}
const text='{\n'+records.join(',\n')+'\n}\n'
console.log({cells:records.length,fronts:n,lots:lots.size,garageFlags:drives,boundaries:empty,barrios:areas.size,gardens:gardens.length,devoto:areas.get('Villa Devoto')})
assert.equal(areas.size,48)
if(process.argv.includes('--write'))writeFileSync(file,text)
else assert.equal(readFileSync(file,'utf8').replaceAll('\r','')===text,true,'Outdated flight houses. Run node scripts/flight-houses.mjs --write')
if(process.argv.includes('--survey')){
  mkdirSync('.geo/jardines',{recursive:true})
  for(const [key,rows] of [['homes',devoto],['gardens',gardens],['areas',Object.fromEntries(areas)]])
    writeFileSync('.geo/jardines/'+key+'.json',JSON.stringify(rows))
}
