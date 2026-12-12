// Test the same 3D model through the headless WebGL path used by Fly BA's benchmark.
import {build} from 'esbuild'
import {createServer} from 'node:http'
import {existsSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawn} from 'node:child_process'
const chrome=['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(existsSync)
const profileDir=mkdtempSync(join(tmpdir(),'salta-render-'))
const source=readFileSync('study.ts','utf8')+ `
async function renderProof(){
  renderer.setSize(1160,705)
  camera.aspect=1160/705;camera.updateProjectionMatrix()
  async function send(id){
    draw()
    await fetch('/'+id,{method:'POST',body:renderer.domElement.toDataURL()})
  }
  for(const i of [2,0,1,3,4,5,6,7,8]){
    frame(i,false)
    await send('level'+i)
  }
  camera.fov=54;camera.updateProjectionMatrix()
  const yaw=1.783-1.596,dist=6.4
  const pos=new T.Vector3(-.02520058*(-6.375)+.99968*(-1.975),7.52,-.99968*(-6.375)-.02520058*(-1.975))
  camera.position.copy(pos)
  controls.target.set(pos.x+dist*Math.sin(yaw),pos.y+dist*Math.tan(.085),pos.z-dist*Math.cos(yaw))
  controls.update();await send('D12')
  camera.position.set(3.3,7.71,4.64)
  controls.target.set(-.99,7.75,1.3)
  controls.update();await send('side')
  camera.position.set(-.16,2.9,7.1)
  controls.target.set(-.99,7.41,1.31)
  controls.update();await send('street')
  await fetch('/done',{method:'POST',body:JSON.stringify(renderer.info.render)})
}
renderProof().catch(e=>fetch('/error',{method:'POST',body:String(e)}))`
const result=await build({stdin:{contents:source,loader:'ts',resolveDir:process.cwd()},bundle:true,write:false})
const output=readFileSync('study.html','utf8').replace('/*bundle*/',()=>"addEventListener('error',e=>fetch('/error',{method:'POST',body:e.message}));"+result.outputFiles[0].text.replaceAll('</script','<\\/script'))
const {promise,resolve,reject}=Promise.withResolvers()
const server=createServer(async(req,res)=>{
  if(req.method==='POST'){
    let data=''
    for await(const str of req)data+=str
    res.end()
    if(req.url==='/done')resolve(data)
    else if(req.url==='/error')reject(new Error(data))
    else if(/^\/(level[0-8]|side|street|D12)$/.test(req.url))writeFileSync(req.url.slice(1)+'.png',Buffer.from(data.split(',')[1],'base64'))
  }else{res.setHeader('Content-Type','text/html');res.end(output)}
})
await new Promise(cb=>server.listen(0,'127.0.0.1',cb))
const proc=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check','--user-data-dir='+profileDir,'--window-size=1160,780','--disable-background-networking','--force-device-scale-factor=1','http://127.0.0.1:'+server.address().port+'/'],{windowsHide:true,stdio:'ignore'})
const timer=setTimeout(()=>reject(new Error('Timeout')),50000)
try{console.log(await promise)}finally{clearTimeout(timer);proc.kill();server.closeAllConnections();server.close();console.log(profileDir)}
