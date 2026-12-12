const {chromium}=require('C:/Users/leanc/OneDrive/Documents/ChatGPT/kingkiller-game/node_modules/playwright-core')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const mobile of [false,true]){
 const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:768},hasTouch:mobile,isMobile:mobile})
 page.on('pageerror',e=>console.error(e.message))
 await page.goto(pathToFileURL('dist/Fly-BA.html').href,{timeout:90000})
 await page.waitForSelector('#load',{state:'detached',timeout:100000})
 const speed=page.locator('#speed')
 console.log(mobile?'touch +':'W','start',await speed.textContent())
 let cdp
 const t=Date.now()
 if(mobile){
   await page.locator('#start').tap()
   const box=await page.locator('#faster').boundingBox()
   cdp=await page.context().newCDPSession(page)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
 }else await page.keyboard.down('w')
 await page.waitForFunction(()=>document.getElementById('speed').textContent==='800'||document.body.dataset.state==='crashed',null,{timeout:25000})
 console.log('peak',await speed.textContent(),'elapsed',Date.now()-t,await page.locator('body').getAttribute('data-state'))
 assert.equal(await speed.textContent(),'800')
 if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 else await page.keyboard.up('w')
 await page.waitForTimeout(1000)
 assert.equal(await speed.textContent(),'800')
 console.log('coast',await speed.textContent())
 await page.screenshot({path:'.geo/800-'+(mobile?'touch':'keyboard')+'.png'})
 if(!mobile){
   await page.keyboard.down('s')
   await page.waitForFunction(()=>Number(document.getElementById('speed').textContent)<730,null,{timeout:4000})
   await page.keyboard.up('s')
   console.log('braking',await speed.textContent())
 }
 await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
