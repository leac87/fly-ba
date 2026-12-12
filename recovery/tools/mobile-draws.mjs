import {createServer} from 'vite'
import {createRequire} from 'node:module'
import fs from 'node:fs'
const require=createRequire(import.meta.url)
const dir=process.env.LOCALAPPDATA+'/ms-playwright/.links/'
const {chromium}=require(fs.readFileSync(dir+fs.readdirSync(dir)[0],'utf8'))
const server=await createServer({server:{host:'127.0.0.1',port:5197,strictPort:true,hmr:false,watch:null},plugins:[{name:'draw-probe',enforce:'pre',transform(code,id){
  if(id.endsWith('/src/world.ts'))return code.replace('renderer.shadowMap.enabled=true', `
    const renderMesh=renderer.renderBufferDirect
    window.draws=[]
    renderer.renderBufferDirect=function(camera,s,g,m,o,group){
      const count=Math.min(g.index?.count??g.attributes.position.count,g.drawRange.count)
      const d=(o.boundingSphere??g.boundingSphere)
      const center=d?.center.clone().applyMatrix4(o.matrixWorld)
      const distance=center?.distanceTo(camera.position)??0
      const r=d?.radius*o.matrixWorld.getMaxScaleOnAxis()
      if(window.record)window.draws.push([
        Math.round(count/3*(o.count??1)),o.id, o.name||o.parent?.name||o.parent?.id, g.type, m.type,
        m.map?.image?.width, Math.round(r),Math.round(distance),o.count??1, Object.keys(o.userData).join('|'),
        Object.keys(g.attributes).join('|')
      ])
      return renderMesh.apply(this,arguments)
    }
    renderer.shadowMap.enabled=true`).replace('renderer.render(scene,camera)','if(window.record)window.draws=[];renderer.render(scene,camera);window.record=false')
}}]})
await server.listen()
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true})
 page.on('pageerror',e=>console.log(String(e)))
 await page.goto('http://127.0.0.1:5197/')
 await page.waitForSelector('#load',{state:'detached',timeout:90000})
 for(const [i,[w,h]] of [[390,844],[844,390],[844,390],[390,844]].entries()){
   await page.setViewportSize({width:w,height:h})
   if(i==2){await page.locator('#start').tap();await page.waitForTimeout(3100)}
   await page.waitForTimeout(330)
   await page.evaluate(()=>window.record=true)
   await page.waitForFunction(()=>!window.record)
   const stats=await page.evaluate(()=>window.draws)
   const byKind={}
   for(const entry of stats){
     const group=entry[3]+':'+entry[4]+':'+entry[9]+':'+entry[10]
     byKind[group]=(byKind[group]||0)+entry[0]
   }
   console.log(i,stats.length,stats.reduce((a,b)=>a+b[0],0),Object.entries(byKind).sort((a,b)=>b[1]-a[1]).slice(0,14))
   stats.sort((a,b)=>b[0]-a[0]);fs.writeFileSync('.geo/draws'+i+'.json',JSON.stringify(stats));console.log(stats.slice(0,8).map(a=>a.slice(0,10).join(' ')).join('\n'))
 }
}finally{await browser.close();await server.close()}
