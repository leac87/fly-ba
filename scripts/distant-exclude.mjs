// Apply the actual in-game landmark exclusions before simplifying the skyline.
import {createServer} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'

const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const {replacedSection}=await server.ssrLoadModule('/src/sectors.ts')
const {prepareVenues}=await server.ssrLoadModule('/src/venues.ts')
await server.close()
const base=process.env.FLY_OUTPUT||'public/metro'
const read=cell=>JSON.parse(gunzipSync(readFileSync(base+'/'+cell+'.bin')))
const atlas=read('index')
atlas.motor=read('motor')
prepareVenues(atlas)
const skipped={}
let count=0
for(const [i,j] of atlas.tiles){
  const key=i+'_'+j,rows=read(key)[0]
  for(let n=0;n<rows.length;n++){
    const r=rows[n]
    if(r[0]<19)continue
    let x=Infinity,z=Infinity,u=-Infinity,v=-Infinity
    for(let k=3;k<r.length;k+=2){
      x=Math.min(x,r[k]);z=Math.min(z,r[k+1]);u=Math.max(u,r[k]);v=Math.max(v,r[k+1])
    }
    if(replacedSection(r,(x+u)/8,(z+v)/8,r[0]/4,atlas)){
      ;(skipped[key]??=[]).push(n)
      count++
    }
  }
}
writeFileSync('.geo/distant-exclude.json',JSON.stringify(skipped))
console.log('High and mid-rise building sections with dedicated replacements',count)
