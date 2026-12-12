// Compare the actual placement plan against the directory. This deliberately
// excludes custom hand-lettering, transit furniture, street and house numbers.
import {createServer} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const load=name=>server.ssrLoadModule('/src/'+name+'.ts')
const {layoutFrontages,customZone}=await load('fronts')
const {simplify,districtAt}=await load('atlas')
const {shopTag,merchandise}=await load('shops')
await server.close()
const data=process.env.FLY_OUTPUT||'public/metro'
const unpack=name=>JSON.parse(gunzipSync(readFileSync(data+'/'+name+'.bin')))
const atlas=unpack('index'),out=[],metrics={},skips={},totals={}
const batch=new Proxy({},{get:()=>()=>{}})
const add=(counter,name,n=1)=>counter[name]=(counter[name]||0)+n
const seen=new Set(),generic={}
for(const [i,j] of atlas.tiles){
  const key=i+'_'+j,rows=unpack(key)[1]
  const {signs}=layoutFrontages(batch,rows,atlas,[],key)
  const actual=new Map()
  for(const s of signs){
    if(!(s.site>=0)||s.h<.3)continue
    if(!s.name?.trim()||!Number.isFinite(s.width+s.h+s.x+s.y+s.z+s.a)||s.width<.1)throw Error('Invalid sign '+s.site)
    const prev=actual.get(s.site)
    if(!prev||s.width*s.h>prev.width*prev.h)actual.set(s.site,s)
    if(prev)add(metrics,'additional plates')
  }
  for(const [x,z,a,w,kind,,id,,h] of rows){
    if(id<0||atlas.redirects[id]!==undefined)continue
    if(seen.has(id))throw Error('duplicate '+id)
    seen.add(id)
    const [,,category,name,address,source]=atlas.places[id]
    const s=actual.get(id)
    const district=districtAt(atlas,x/4,z/4)?.[0]||'Outside simplified boundary'
    const t=totals[district]??=[0,0,0,0]
    t[0]++
    if(!s){
      add(skips,customZone(x/4,z/4)?'custom zones':category)
      if(process.env.LIST_SKIPS)console.log('skip',id,name,category,h,w)
      continue
    }
    add(metrics,'signed');t[1]++
    if(s.brand){add(metrics,'brand-specific');t[2]++}
    if(source===1){add(metrics,'school');t[3]++}
    const finish=merchandise(simplify(shopTag(name,category,atlas.kinds[kind])),category)
    if(!s.school&&s.h===.91)add(generic,finish)
    out.push([id,s.x,s.z,s.a,s.width,s.y,s.h,category,s.name,address,h,s.brand,finish,district])
  }
}
const expected=atlas.places.reduce((n,p,i)=>n+Number(p.length>=10&&atlas.redirects[i]===undefined),0)
if(seen.size!==expected)throw Error('directory and tile record counts differ')
console.log('Directory placements',seen.size,'Generated signs',metrics,'Omissions',skips,'Retail window styles',{...generic})
if(process.env.SIGN_REPORT)writeFileSync(process.env.SIGN_REPORT,JSON.stringify({totals,skips,out}))

