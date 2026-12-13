// Cold, production-build smoke test. A fresh Chromium profile per flight
// avoids sharing the HTTP cache or shader cache between repetitions.
import {spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {existsSync,readFileSync,writeFileSync,mkdtempSync,rmSync,mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {resolve,join,extname} from 'node:path'
import {gzipSync} from 'node:zlib'
import {setTimeout as delay} from 'node:timers/promises'

const chrome=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p=>p&&existsSync(p))
if(!chrome)throw Error('Set CHROME_PATH to a Chromium executable')
const profiles={
  desktop:{width:1280,height:720,deviceScaleFactor:1,mobile:false,rate:1,mbps:50,latency:25},
  mobile:{width:390,height:844,deviceScaleFactor:3,mobile:true,rate:4,mbps:10,latency:80}
}
const root=resolve('dist')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp'}
const server=createServer((req,res)=>{
  const name=req.url==='/'?'index.html':req.url.slice(1)
  if(!/^(index\.html|preflight\.js|wing\.svg|(?:assets|metro|metro\/overview)\/[\w.-]+)$/.test(name)||!existsSync(join(root,name))){
    res.writeHead(404).end()
    return
  }
  const ext=extname(name),bytes=readFileSync(join(root,name))
  res.setHeader('Content-Type',types[ext]||'application/octet-stream')
  const compress=['.html','.js','.css','.svg'].includes(ext)
  if(compress)res.setHeader('Content-Encoding','gzip')
  res.end(compress?gzipSync(bytes):bytes)
})
await new Promise(ok=>server.listen(0,'127.0.0.1',ok))
const url=process.env.PORTABLE?pathToFileURL(join(root,'Fly-BA.html')).href:'http://127.0.0.1:'+server.address().port+'/'

async function flight(profile){
  const {rate,mbps,latency,...size}=profiles[profile]
  const dir=mkdtempSync(join(tmpdir(),'fly-ba-startup-'))
  const browser=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking',
    '--remote-debugging-pipe','--user-data-dir='+dir,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']})
  const ended=new Promise(ok=>browser.on('exit',ok))
  let next=0,buffer='',sessionId
  const messages=new Map(),errors=[]
  browser.stdio[4].setEncoding('utf8').on('data',chunk=>{
    buffer+=chunk
    for(let end;(end=buffer.indexOf('\0'))>=0;){
      const msg=JSON.parse(buffer.slice(0,end))
      buffer=buffer.slice(end+1)
      if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.exception?.description)
      if(msg.method==='Runtime.consoleAPICalled'&&msg.params.type==='error')errors.push(msg.params.args.map(a=>a.description||a.value))
      if(msg.id){messages.get(msg.id)?.(msg);messages.delete(msg.id)}
    }
  })
  function send(method,params={}){
    return new Promise((ok,fail)=>{
      const id=++next
      messages.set(id,msg=>msg.error?fail(Error(msg.error.message)):ok(msg.result))
      browser.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')
    })
  }
  async function evaluate(expression){
    const response=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,timeout:90000})
    if(response.exceptionDetails)throw Error(response.exceptionDetails.exception?.description)
    return response.result.value
  }
  async function shot(name){
    mkdirSync('.geo',{recursive:true})
    const {data}=await send('Page.captureScreenshot',{format:'png'})
    writeFileSync('.geo/'+profile+'-'+name+'.png',Buffer.from(data,'base64'))
  }
  try{
    const {targetInfos}=await send('Target.getTargets')
    ;({sessionId}=await send('Target.attachToTarget',{targetId:targetInfos.find(t=>t.type==='page').targetId,flatten:true}))
    await send('Runtime.enable')
    await send('Page.enable')
    await send('Network.enable')
    await send('Emulation.setDeviceMetricsOverride',size)
    await send('Emulation.setTouchEmulationEnabled',{enabled:size.mobile})
    await send('Emulation.setCPUThrottlingRate',{rate})
    await send('Network.emulateNetworkConditions',{offline:false,latency,downloadThroughput:mbps*125000,uploadThroughput:mbps*62500})
    await send('Page.addScriptToEvaluateOnNewDocument',{source:`(${observe.toString()})()`})
    await send('Page.navigate',{url:url+(process.env.HASH||'')})
    const deadline=Date.now()+90000
    async function waitFor(expression){
      while(Date.now()<deadline){
        if(errors.length)throw Error(JSON.stringify(errors))
        const result=await evaluate(expression)
        if(result)return result
        await delay(25)
      }
      throw Error('Timed out waiting for '+expression)
    }
    if(process.env.HASH){
      await waitFor('window.readyAt')
      console.log(await evaluate('[window.readyAt,document.body.dataset.state,document.querySelector("#place").textContent]'))
      if(process.env.SHOTS)await shot('detail')
      return
    }
    const {x,y}=await waitFor('window.startPoint')
    if(size.mobile){
      await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
      await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
      for(const type of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1})
    }
    await waitFor('window.playAt')
    const result=await evaluate('window.report()')
    console.log(JSON.stringify({profile,...result}))
    if(result.coarse!==size.mobile)throw Error('Wrong pointer mode')
    if(!result.marks['flight-moving']||result.marks['flight-moving']>result.playAt)
      throw Error('The simulation did not advance after the start button was pressed')
    if(result.earlyCity.length)throw Error('City requests before flight '+result.earlyCity)
    if(result.bytes>900000)throw Error('Opening assets exceeded 900 kB')
    if(process.env.SHOTS)await shot('launch')
    if(process.env.FOLLOW){
      await waitFor("performance.getEntriesByName('city-ready').length")
      await delay(1200)
      if(process.env.SHOTS)await shot('city')
      const after=await evaluate('window.report()')
      console.log(JSON.stringify({profile,cityReady:after.marks['city-ready'],altitude:after.altitude,gaps:after.gaps}))
      if(after.altitude===result.altitude)throw Error('No motion during the city build')
      if(errors.length)throw Error(JSON.stringify(errors))
      if(await evaluate("document.body.dataset.state")!=='playing')throw Error('Flight interrupted')
      await send('Input.dispatchKeyEvent',{type:'keyDown',code:'KeyF',key:'f'})
      await send('Input.dispatchKeyEvent',{type:'keyUp',code:'KeyF',key:'f'})
      await waitFor("document.getElementById('explorer').open")
      if(errors.length)throw Error(JSON.stringify(errors))
    }
    if(result.playAt>3000)process.exitCode=1
  }finally{
    browser.kill()
    await ended
    rmSync(dir,{recursive:true,force:true,maxRetries:10,retryDelay:200})
  }
}
function observe(){
  const gaps=[]
  let last=0,ready=false,playing=false
  function frame(){
    const now=performance.now()
    requestAnimationFrame(frame)
    if(!document.body||document.getElementById('load')||!document.getElementById('start'))return
    if(!ready){ready=true;return}
    if(!window.readyAt){
      window.readyAt=now
      const rect=document.getElementById('start').getBoundingClientRect()
      const x=rect.x+rect.width/2,y=rect.y+rect.height/2
      if(document.elementFromPoint(x,y)?.closest('#start'))window.startPoint={x,y}
    }
    if(last&&now-last>100)gaps.push([Math.round(now),Math.round(now-last)])
    last=now
    if(document.body.dataset.state==='playing'){
      if(playing&&!window.playAt&&performance.getEntriesByName('flight-moving').length)window.playAt=now
      playing=true
    }
  }
  requestAnimationFrame(frame)
  window.report=()=>({
    readyAt:Math.round(window.readyAt),playAt:Math.round(window.playAt),coarse:matchMedia('(pointer:coarse)').matches,
    earlyCity:performance.getEntriesByType('resource')
      .filter(e=>e.startTime<performance.getEntriesByName('first-flight-frame')[0].startTime)
      .map(e=>new URL(e.name).pathname).filter(path=>path.startsWith('/metro/')&&path!=='/metro/obelisco.bin'),
    marks:Object.fromEntries(performance.getEntriesByType('mark').map(m=>[m.name,Math.round(m.startTime)])),
    bytes:performance.getEntriesByType('resource').filter(e=>e.responseEnd<window.readyAt).reduce((n,e)=>n+e.encodedBodySize,0),
    speed:document.getElementById('speed').textContent,altitude:document.getElementById('alt').textContent,gaps
  })
}
try{
  for(const profile of process.argv.length>2?process.argv.slice(2):Object.keys(profiles))await flight(profile)
}finally{server.closeAllConnections();server.close()}
