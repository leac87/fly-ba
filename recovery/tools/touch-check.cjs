const {chromium,webkit}=require(process.env.USERPROFILE+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
const run=process.argv[2]||'base', isWebkit=run.includes('webkit'), desk=run.includes('desk')
;(async()=>{
  const browser=await (isWebkit?webkit:chromium).launch(isWebkit?{}:{channel:'chrome'})
  try {
    const page=await browser.newPage({viewport:desk?{width:1366,height:768}:{width:390,height:844},deviceScaleFactor:desk?1:3,hasTouch:!desk,isMobile:!desk})
    page.on('pageerror',e=>console.error('error',String(e).slice(0,400)))
    page.on('console',msg=>{if(['error','warning'].includes(msg.type()))console.log(msg.text().slice(0,400))})
    await page.addInitScript(()=>{
      window.framesLog=[];let prev=0
      function tick(t){if(document.body?.dataset.state==='playing')window.framesLog.push(t-prev);prev=t;requestAnimationFrame(tick)}
      requestAnimationFrame(tick)
    })
    const start=Date.now()
    await page.goto('http://127.0.0.1:4186/')
    const info=await page.evaluate(()=>[innerWidth,innerHeight,matchMedia('(pointer: coarse)').matches,!!document.createElement('canvas').getContext('webgl2')])
    console.log(info)
    const shot=async name=>page.screenshot({path:'.geo/'+run+'-'+name+'.png',scale:'css',timeout:15000})
    if(!info[3])return
    await page.waitForFunction(()=>!document.querySelector('#load')||document.querySelector('#load')?.innerText.includes('could'),undefined,{timeout:110000})
    console.log('loaded',Date.now()-start,await page.evaluate(()=>[game.width,game.height,document.querySelector('#load')?.innerText]))
    await page.waitForTimeout(700)
    await shot('ready')
    if(desk)await page.keyboard.press('Space')
    else await page.locator('#start').tap()
    await page.waitForTimeout(4100)
    await shot('flight')
    console.log('flight',await page.evaluate(()=>[document.body.dataset.state,window.framesLog.length,Math.round(window.framesLog.reduce((a,b)=>a+b)/window.framesLog.length),game.style.transform]))
    if(!desk){
      await page.setViewportSize({width:844,height:390})
      await page.waitForTimeout(600)
      await shot('wide')
      await page.locator('#pause').tap()
      await shot('pause')
      await page.locator('#pauseMap').tap()
      await shot('map')
      await page.setViewportSize({width:375,height:610})
      await page.waitForTimeout(400)
      await shot('map-sm')
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
