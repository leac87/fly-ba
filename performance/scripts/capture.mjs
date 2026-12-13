import {build} from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {createServer} from 'node:http'
import {createHash} from 'node:crypto'
import {root,reserve,save,seal,sha,git,stamp,importOriginal} from './archive.mjs'
import {matrix,columns} from './metrics.mjs'
import {probe} from './probe.mjs'
import {manifestDigest,checkFontOrder} from './bundle.mjs'

importOriginal()
const [slug,series='matrix',mode='fixed',source='.',port='5176',...words]=process.argv.slice(2)
if(!slug||!['matrix','profile','views','supplement','visibility','passes','shadow-pairs'].includes(series)||!['fixed','auto'].includes(mode))throw Error('slug series fixed|auto [source] [port] [description]')
const work=path.resolve(source),fixed=mode==='fixed'
const route=k=>({alt:[39,150,1000][Math.floor(k/3)],speed:[36,198,800][k%3],ms:8000})
const queue=series==='matrix'?matrix.map(route):(await import('./scenarios.mjs')).scenarios(series)
const guided=/function\s+autopilot\s*\(/.test(fs.readFileSync(work+'/src/main.ts','utf8'))
if(!guided&&series==='supplement'){
  // Keep the original guide on snapshots that have it. Never label a manual
  // leg as guided or reintroduce a removed gameplay mode into a later build.
  queue[0]={...route(4),label:'Manual launch · native controls',startInput:true}
}
const cfg={series,queue,fixed,columns:series==='passes'?[...columns,'shadowGpu','shadowCpu','shadowCalls','shadowTriangles','mainGpu','otherRenderCpu']:series==='supplement'?[...columns,'beneath','ahead']:columns}
function hashTree(dir,paths){
  const hash=createHash('sha256')
  for(const file of paths.sort()){
    const p=path.join(dir,file)
    if(fs.statSync(p).isDirectory())continue
    hash.update(file.replaceAll('\\','/')).update('\0').update(sha(fs.readFileSync(p)))
  }
  return hash.digest('hex')
}
const tree=hashTree(work,['index.html','package.json','pnpm-lock.yaml',...fs.readdirSync(work+'/src',{recursive:true}).map(f=>'src/'+f)])
const city=hashTree(root+'/public',fs.readdirSync(root+'/public',{recursive:true}))
function inject(code,match,replacement){
  if(code.split(match).length!==2)throw Error('Expected a single probe anchor '+match)
  return code.replace(match,replacement)
}
const bundle=await build({root:work,configFile:false,publicDir:false,logLevel:'error',build:{write:false},plugins:[{
  name:'flight-history',enforce:'pre',transform(code,id){
    if(series==='supplement'&&id.endsWith('/src/sectors.ts')){
      return inject(code,'const needsShadow=district.shadows(s)',`
        window.B.coverage(s,(x,z)=>{
          const id=sector(x,z)
          return !survey.has(id)?null:loaded.has(id)
        })
        const needsShadow=district.shadows(s)`)
    }
    if(series==='shadow-pairs'&&id.endsWith('/src/batch-visibility.ts')){
      return inject(code,'if(index&&depth.isMeshDepthMaterial','if(!window.B.skipCompact&&index&&depth.isMeshDepthMaterial')
    }
    if(series==='passes'){
      if(id.endsWith('/src/main.ts')){
        for(const [needle,phase] of [['async function run(){','Module ready'],['data.corners=corners','Archives decoded'],
          ['prepareMap(data)','Map start'],['const {solids,render,busFocus','Scene start'],['far.length=0','Scene built'],
          ['if(!entry)await warm(initial())','Warm start']]){
          const tick='window.B.tick('+JSON.stringify(phase)+');'
          code=inject(code,needle,needle.endsWith('{')?needle+tick:tick+needle)
        }
        code=inject(code,'let scout=false,','window.B.tick("Warm complete");let scout=false,')
      }
      if(id.endsWith('/src/world.ts')){
        code=inject(code,'if(firstDraw){firstDraw=false;primeViews(s)}','if(firstDraw){firstDraw=false;window.B.tick("Prime start");primeViews(s);window.B.tick("Prime complete")}')
      }
    }
    if(id.endsWith('/src/main.ts')){
      const toggle=guided?'autopilot(guide);':''
      const start=series==='supplement'?'if(press)window.B.startGuide();else launch();':'launch();'
      code=inject(code,'requestAnimationFrame(frame)',
        'if(!window.B.begin(s,(walk,guide,press)=>{scout=walk;'+toggle+start+'snap=true},phase,now))return;requestAnimationFrame(frame)')
      code=inject(code,'const sounds=render','window.B.mark();const sounds=render')
      return inject(code,'if(blocked(s)){','if(window.B.alt!=null)s.y=window.B.alt;if(blocked(s)){')
    }
    if(id.endsWith('/src/world.ts')){
      if(fixed){
        if(code.includes('const resolution=quality.sample('))
          code=inject(code,'const resolution=quality.sample(','const resolution=1 as number;void quality.sample(')
        else{
          code=inject(code,'const resolution=!mobileGraphics','const sampled=!mobileGraphics')
          code=inject(code,'if(resolution!==scale)','const resolution=1 as number;if(resolution!==scale)')
        }
      }
      code=inject(code,'if(stream.update(s))refresh=true','window.B.mark();if(stream.update(s))refresh=true;window.B.mark()')
      const extra=series==='visibility'?',camera,height,view,fogLimit':''
      return inject(code,'renderer.render(scene,camera)','window.B.before(renderer'+extra+');renderer.render(scene,camera);window.B.end(renderer,s,scale)')
    }
  }
}]})
const files=new Map(bundle.output.map(o=>['/'+o.fileName,o.code??o.source]))
const diagnostic=series==='profile'?(await import('./diagnostics.mjs')).diagnostics.toString():
  series==='visibility'?(await import('./visibility.mjs')).visibility.toString():''
const monitor=series==='shadow-pairs'?probe.toString().replace('if(profile)diag=diagnostics(r,info)','diag=shadowPairs(r,info)'):series==='passes'?probe.toString()
  .replace('window.B={','window.B={phases:[],tick(name){this.phases.push([name,performance.now()])},')
  .replace('if(profile)diag=diagnostics(r,info)','diag=passes(r,info)'):probe
let helpers=series==='shadow-pairs'?(await import('./shadow-pairs.mjs')).shadowPairs.toString():series==='passes'?(await import('./passes.mjs')).passes.toString():diagnostic
// Preserve the original profile byte-for-byte and invert only the first
// slot in a second diagnostic session. BA1 never enters this branch.
if(series==='shadow-pairs'&&words[0]==='--reverse'){
  words.shift()
  cfg.reverse=true
  helpers=inject(helpers,'const order=step%2?', 'const order=step%2===0?')
}
files.set('/index.html',inject(files.get('/index.html'),'<head>','<head><script>'+helpers+';('+monitor+')('+JSON.stringify(cfg)+')</script>'))
const hash=createHash('sha256')
for(const [k,v] of files)hash.update(k).update(v)
const digest=hash.digest('hex'),manifest=manifestDigest(files)
if(slug==='--check'){
  console.log('Verified instrumented build',series,mode,guided?'guided available':'manual only',tree,digest)
  console.log('Sorted manifest',manifest)
  if(words.length){
    const records=JSON.parse(fs.readFileSync('performance/history.json','utf8'))
    const requested=words.map(id=>{
      const m=records.find(r=>r.id===Number(id))
      if(!m||m.tree!==tree||m.city!==city||m.series!==series||m.mode.toLowerCase()!==mode)throw Error('Different source, city or method for '+id)
      return m.bundle
    })
    const check=checkFontOrder(files,requested)
    console.log(JSON.stringify({manifest,...check},null,2))
    if(check.unmatched.length)process.exit(1)
  }
  process.exit(0)
}
const origin='http://127.0.0.1:'+port
let meta,closed=false,count=0
const system=[]
setInterval(()=>{if(meta&&!closed)system.push([Date.now(),os.freemem()])},1000).unref()
const server=createServer(async(req,res)=>{
  try{
    const p=req.url==='/'?'/index.html':req.url
    if(req.method==='POST'){
      if(!meta||closed||req.headers.origin!==origin||!/^\/(save|step|shot\/\d+)$/.test(p))return res.writeHead(403).end()
      let b=''
      for await(const chunk of req){b+=chunk;if(b.length>40000000)throw Error('size')}
      const d=JSON.parse(b)
      if(p==='/step'){
        fs.appendFileSync(meta.folder+'/partial.ndjson',b+'\n')
        console.log(++count,d.label||d.alt+'/'+d.speed,d.frames.length,d.frames[0]?.slice(12,16))
      }else if(p==='/save'){
        closed=true
        d.bundle=digest
        d.host={freeBytes:system,totalBytes:os.totalmem(),cpu:os.cpus()[0].model}
        fs.writeFileSync(meta.folder+'/trace.json',JSON.stringify(d),{flag:'wx'})
        seal({...meta,date:stamp(new Date(d.epoch)),ended:stamp()},d)
        fs.rmSync(meta.folder+'/partial.ndjson',{force:true})
        server.close()
        if(fs.existsSync('performance/scripts/dashboard.mjs'))await import('./dashboard.mjs')
      }else{
        const n=Number(p.split('/').pop())
        if(series!=='views'||!queue[n]||!d.image.startsWith('data:image/webp;base64,'))throw Error('invalid view')
        fs.writeFileSync(meta.folder+'/view-'+n+'.webp',Buffer.from(d.image.split(',')[1],'base64'),{flag:'wx'})
      }
      return res.end('ok')
    }
    let content=files.get(p)
    if(/^\/(metro\/(overview\/)?[\w-]+\.(bin|webp)|wing\.svg)$/.test(p)&&fs.existsSync('public'+p))content=fs.readFileSync('public'+p)
    if(!content)return res.writeHead(404).end()
    if(p==='/index.html'){
      if(meta)return res.writeHead(409).end('Already recording')
      const commit=fs.existsSync(work+'/head.txt')?fs.readFileSync(work+'/head.txt','utf8').trim():git('rev-parse','HEAD')
      meta={...reserve(slug),series,mode:fixed?'Fixed':'Auto',method:series==='matrix'?'BA1':series==='supplement'&&!guided?'supplement-manual-1':series+'-1',
        description:words.join(' ')||slug,commit,tree,city,manifest,node:process.version,status:'experimental',tests:null,visual:null}
      save(meta.folder+'/plan.json',{...meta,bundle:digest,...cfg})
      if(fs.existsSync(work+'/source.patch'))fs.copyFileSync(work+'/source.patch',meta.folder+'/source.patch',fs.constants.COPYFILE_EXCL)
      console.log('Recording',meta.folder)
    }
    res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',webp:'image/webp'})[p.split('.').pop()]||'application/octet-stream')
    res.end(content)
  }catch(e){console.error(e);res.writeHead(500).end()}
})
server.listen(Number(port),'127.0.0.1',()=>console.log('Open in Codex internal browser',origin,process.pid,tree))
