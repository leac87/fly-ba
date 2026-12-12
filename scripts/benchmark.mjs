import {build} from 'vite'
import {createServer} from 'node:http'
import {existsSync,mkdirSync,mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join,resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {boostLimit,minSpeed} from '../src/flight.ts'

const root=process.argv[2]||'.'
const speed=process.env.SPEED==='max'?boostLimit:Number(process.env.SPEED||0)
if(!Number.isFinite(speed)||speed!==0&&(speed<minSpeed||speed>boostLimit))throw Error(`SPEED must be max, 0 or ${minSpeed}..${boostLimit} metres per second`)
const frames=Number(process.env.FRAMES||940),step=Number(process.env.STEP||(speed?1000/30:100))
const profile=process.env.PROFILE==='1',uncapped=process.env.UNCAPPED==='1'
const windowSize=process.env.WINDOW_SIZE||'1280,720'
if(!/^\d+,\d+$/.test(windowSize)||windowSize.split(',').some(v=>+v<100||+v>8192))throw Error('Expected WINDOW_SIZE like 1280,720')
const warm=Number(process.env.WARM||45)
const shots=(process.env.SHOTS||'').split(',').filter(Boolean).map(Number)
if(!Number.isInteger(frames)||frames<1||!Number.isInteger(warm)||warm<1||!(step>=0&&step<=100))throw Error('Expected FRAMES and WARM >= 1, STEP in 0..100')
if(shots.length)mkdirSync('.geo',{recursive:true})
const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&existsSync(p))
if(!chrome)throw Error('Set CHROME_PATH to a Chromium executable')

// Build only the benchmark with timing probes. The game and portable file have no hooks.
const bundle=await build({root,configFile:false,logLevel:'error',publicDir:false,build:{write:false},
  plugins:[{name:'measure-flight',enforce:'pre',transform(code,id){
    // Older builds cap free flight at 55 or 165 m/s. Raise the replay ceiling
    // so identical control pulses and speeds can be replayed on either build.
    if(speed&&id.endsWith('/src/flight.ts'))return code
      .replace('Math.sin(s.pitch)*dt*2.6, 15, 55)',`Math.sin(s.pitch)*dt*2.6, 15, ${Math.max(55,speed)})`)
      .replace('boostLimit=cruiseLimit*3',`boostLimit=${Math.max(165,speed)}`)
    if(speed&&id.endsWith('/src/sectors.ts'))return code.replace('const needsShadow=changed;',`
      window.bench.coverage(s,(x,z)=>{
        const id=sector(x,z)
        return !survey.has(id)||loaded.has(id)
      })
      const needsShadow=changed;`)
    if(id.endsWith('/src/main.ts')){
      for(const probe of ['requestAnimationFrame(frame)','now-last<30','const dt=clamp((now-last)/1000,0,0.1)','render(s,time,dt,mode,']){
        if(!code.includes(probe))throw Error('Cannot instrument main.ts at '+probe)
      }
      // Apply the same <=0.65 m collision steps to the older replay.
      if(speed)code=code.replace('left-=1/90','left-=Math.min(1/90,.65/Math.max(s.speed,1))')
        .replaceAll('Math.min(left,1/90)','Math.min(left,1/90,.65/Math.max(s.speed,1))')
      return code
        .replace('requestAnimationFrame(frame)', 'if(!window.bench.start(launch,s))return;requestAnimationFrame(frame)')
      .replace('now-last<30','false')
      .replace('time>2&&!document.hasFocus()', 'false')
      .replace('const dt=clamp((now-last)/1000,0,0.1)', 'const dt=phase==="ready"?0:window.bench.dt||clamp((now-last)/1000,0,0.1)')
      .replace('render(s,time,dt,mode,','window.bench.tick("flight");render(s,time,dt,mode,')
    }
    if(id.endsWith('/src/world.ts'))return code
      .replace(/const resolution=quality\.sample\(.+\)/,line=>process.env.LOCK_RES==='1'?'const resolution=1':line)
      .replace('const h=height(s.x,s.z)', 'window.bench.prepare(renderer);const h=height(s.x,s.z)')
      .replace('if(sport(s))','window.bench.tick("stream");if(sport(s))')
      .replace('survey(camera,height(camera.position.x,camera.position.z))','$&;window.bench.tick("scene")')
      .replace('renderer.render(scene,camera)','window.bench.tick("terrain");window.bench.shadow=renderer.shadowMap.needsUpdate;renderer.render(scene,camera);window.bench.end(renderer,s)')
  }}]})
const files=new Map(bundle.output.map(o=>['/'+o.fileName,o.code??o.source]))
function measure({frames,step,profile,warm,shots,speed,legacyBoost}){
  const post=(data)=>fetch('/results',{method:'POST',body:JSON.stringify(data)})
  addEventListener('error',e=>post({error:e.message+' '+e.error?.stack}))
  addEventListener('unhandledrejection',e=>post({error:String(e.reason)}))
  const warn=console.warn
  console.warn=(...args)=>{
    if(args[0]==='Using incremental scenery builder')post({error:args.join(' ')})
    else warn(...args)
  }
  console.error=(...args)=>post({error:args.map(a=>a?.stack??a).join(' ')})
  const times=[],draws=[],uploads=[]
  const viewport={copy(v){this.width=v.z;this.height=v.w}}
  let n=-warm-1,last,mark,row,info
  let steering='',sent=0,priorBank=0
  function steer(i,s){
    const k=i%240
    const code=k<28||k>=184&&k<212?'ArrowLeft':k>=80&&k<136?'ArrowRight':''
    if(code===steering)return
    if(steering)window.dispatchEvent(new KeyboardEvent('keyup',{code:steering}))
    steering=code
    if(code){
      sent=performance.now();priorBank=s.bank
      window.dispatchEvent(new KeyboardEvent('keydown',{code}))
    }
  }
  window.bench={
    dt:step/1000,
    start(launch,s){
      const start=performance.now()
      if(n>=0){
        if(!Number.isFinite(row.render)||document.body.dataset.state!=='playing'){
          post({error:'Flight interrupted at frame '+n})
          return false
        }
        row.interval=start-last
        times.push(row)
      }
      if(++n===frames){
        post({info,times,draws,uploads})
        return false
      }
      last=mark=start
      row={}
      if(!n){
        launch()
        if(speed){
          Object.assign(s,{yaw:-Math.PI/2,y:145,pitch:0,bank:0,speed})
          // Older builds require Shift to hold speed. Current builds coast.
          if(speed>55&&legacyBoost)window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft'}))
          steer(0,s)
        }
      }
      return true
    },
    coverage(s,ready){
      row.missing=!ready(s.x,s.z)
      row.late=!ready(s.x+Math.sin(s.yaw)*s.speed*1.25,s.z-Math.cos(s.yaw)*s.speed*1.25)
    },
    tick(key){
      const now=performance.now()
      row[key]=now-mark
      mark=now
    },
    prepare(renderer){
      if(info)return
      const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
      info={gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,frames,step,warm,speed}
      post({ready:info})
      if(profile){
        for(const key of ['texImage2D','texSubImage2D','generateMipmap','bufferData','bufferSubData']){
          const fn=gl[key]
          gl[key]=function(...args){
            const start=performance.now()
            const result=fn.apply(this,args)
            const ms=performance.now()-start
            const src=args.at(-1)
            if(ms>3||src?.width*src?.height>800000)uploads.push({n,key,w:src?.width,h:src?.height,len:src?.byteLength,ms:+ms.toFixed(2)})
            return result
          }
        }
        const draw=renderer.renderBufferDirect
        renderer.renderBufferDirect=function(camera,scene,g,m,o,group){
          if(n===45||n===Math.floor(frames*.6)){
            const count=Math.min(g.index?.count??g.attributes.position.count,g.drawRange.count)
            const instances=o.count??1
            draws.push({frame:n,id:o.id,group:o.parent?.id,name:o.name||o.parent?.name,geometry:g.type,material:m.type,instances,triangles:Math.floor(count*instances/3),radius:Math.round((o.boundingSphere??g.boundingSphere)?.radius??0)})
          }
          const before=performance.now()
          const result=draw.apply(this,arguments)
          const ms=performance.now()-before
          if(ms>4)uploads.push({n,key:'draw',ms:+ms.toFixed(2),id:o.id,name:o.name,geo:g.type,mat:m.type,w:m.map?.image?.width,h:m.map?.image?.height})
          return result
        }
      }
    },
    end(renderer,s){
      this.tick('render')
      const {calls,triangles}=renderer.info.render
      renderer.getViewport(viewport)
      const ratio=renderer.getPixelRatio()
      Object.assign(row,{width:Math.round(viewport.width*ratio),height:Math.round(viewport.height*ratio),calls,triangles,shadow:this.shadow,cpu:performance.now()-last,x:s.x,y:s.y,z:s.z})
      if(speed&&n>=0){
        row.speed=s.speed
        if(sent&&s.bank!==priorBank){
          row.response=performance.now()-sent
          sent=0
        }
        steer(n+1,s)
      }
      if(n===-warm)info.startup=performance.now()
      if(shots.includes(n)){
        const shot=document.createElement('canvas')
        shot.width=row.width;shot.height=row.height
        shot.getContext('2d').drawImage(renderer.domElement,0,shot.height-renderer.domElement.height)
        post({frame:n,shot:shot.toDataURL()})
      }
    }
  }
}
const legacyBoost=readFileSync(join(root,'src/flight.ts'),'utf8').includes('boost?boostLimit:')
const script='<script>('+measure.toString()+')('+JSON.stringify({frames,step,profile,warm,shots,speed,legacyBoost})+')</script>'
files.set('/index.html',files.get('/index.html').replace('<head>','<head>'+script))
function summarize({info,times,draws,uploads}){
  if(times.length!==frames||times.some(r=>!r.calls||!['interval','cpu','stream','scene','flight','render','x','y','z'].every(k=>Number.isFinite(r[k]))))throw Error('Incomplete flight or missing timing probe')
  const excess=times.reduce((s,r)=>s+Math.max(0,r.interval-50),0)
  const stalls=times.filter(r=>r.interval>50).length
  const freezes=times.filter(r=>r.interval>100).length
  console.log({...info,uncapped})
  const rows={}
  for(const key of ['interval','cpu','flight','stream','scene','terrain','render','calls','triangles']){
    const a=times.map(r=>r[key]).sort((a,b)=>a-b)
    const nth=q=>Math.round(a[Math.ceil(q*a.length)-1]*100)/100
    rows[key]={mean:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2),median:nth(.5),p95:nth(.95),p99:nth(.99),max:nth(1)}
  }
  console.table(rows)
  const fps=1000*frames/times.reduce((s,r)=>s+r.interval,0)
  console.log('FPS',fps.toFixed(2),'over 50 ms',stalls,'over 100 ms',freezes,'excess over 50 ms',excess.toFixed(1),'ms')
  if(speed){
    if(times.some(t=>typeof t.late!=='boolean'||Math.abs(t.speed-speed)>.001))throw Error('Speed or coverage probe mismatch')
    const inputs=times.flatMap(t=>t.response===undefined?[]:[t.response]).sort((a,b)=>a-b)
    if(!inputs.length)throw Error('Steering not applied')
    console.log('Unloaded frames beneath / 1.25s ahead',times.filter(t=>t.missing).length,times.filter(t=>t.late).length,'control to draw ms median / max',inputs[Math.floor(inputs.length/2)].toFixed(1),inputs.at(-1).toFixed(1))
  }
  console.log('Buffer sizes',Array.from(new Set(times.map(t=>t.width+'x'+t.height))))
  console.log('Shadows',times.filter(r=>r.shadow).length,'final x',times.at(-1).x)
  if(process.env.RESULT)writeFileSync(process.env.RESULT,JSON.stringify({info,uncapped,fps,stalls,freezes,excess,rows,times,draws,uploads}))
}
const profileDir=mkdtempSync(join(resolve(tmpdir()),'fly-ba-test-'))
let finish,fail
const result=new Promise((resolve,reject)=>{finish=resolve;fail=reject})
const server=createServer(async(req,res)=>{
  const path=req.url==='/'?'/index.html':req.url
  if(path==='/results'&&req.method==='POST'){
    let body=''
    for await(const chunk of req)body+=chunk
    const data=JSON.parse(body)
    res.end()
    if(data.error)fail(Error(data.error))
    else if(data.shot&&Number.isInteger(data.frame)&&shots.includes(data.frame))writeFileSync('.geo/frame-'+data.frame+'.png',Buffer.from(data.shot.split(',')[1],'base64'))
    else if(data.ready)console.log('Rendering',data.ready)
    else finish(data)
    return
  }
  let file=files.get(path)
  if(!file&&/^\/(metro\/(overview\/)?[\w-]+\.(bin|webp)|wing\.svg)$/.test(path)&&existsSync('public'+path))file=readFileSync('public'+path)
  if(!file){res.writeHead(404).end();return}
  res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',css:'text/css',svg:'image/svg+xml',webp:'image/webp'})[path.split('.').pop()]||'application/octet-stream')
  res.end(file)
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url='http://127.0.0.1:'+server.address().port+'/'
const browser=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check','--user-data-dir='+profileDir,'--window-size='+windowSize,'--force-device-scale-factor=1','--disable-background-networking',...(uncapped?['--disable-frame-rate-limit','--disable-gpu-vsync']:[]),url],{windowsHide:true,stdio:['ignore','ignore','pipe']})
let log=''
browser.stderr.on('data',chunk=>log=(log+chunk).slice(-3000))
const ended=new Promise(resolve=>{
  browser.on('error',e=>{resolve();fail(e)})
  browser.on('exit',code=>{resolve();fail(Error('Chrome exited '+code))})
})
const timeout=setTimeout(()=>fail(Error('Flight timed out')),240000)
try{summarize(await result)}catch(e){console.error(log);throw e}
finally{
  clearTimeout(timeout)
  browser.kill()
  await ended
  server.closeAllConnections()
  server.close()
  if(dirname(profileDir)!==resolve(tmpdir()))throw Error('Unexpected temporary profile directory')
  rmSync(profileDir,{recursive:true,force:true,maxRetries:10,retryDelay:200})
}

