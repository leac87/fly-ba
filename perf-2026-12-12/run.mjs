import {build} from 'vite'
import {createServer} from 'node:http'
import {readFileSync,existsSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const bundle=await build({configFile:false,publicDir:false,logLevel:'error',build:{write:false},plugins:[{name:'baseline',enforce:'pre',transform(c,id){
if(id.endsWith('/src/main.ts'))return c.replace('requestAnimationFrame(frame)',`if(!window.B.begin(s,()=>{autopilot(false);launch();snap=true},phase))return;requestAnimationFrame(frame)`)
.replace('const sounds=render','window.B.mark();const sounds=render').replace('if(blocked(s)){','s.y=window.B.alt;if(blocked(s)){')
if(id.endsWith('/src/world.ts'))return c.replace('if(stream.update(s))refresh=true','window.B.mark();if(stream.update(s))refresh=true;window.B.mark()').replace('renderer.render(scene,camera)','window.B.mark();renderer.render(scene,camera);window.B.end(renderer,s,scale)')
}}]})
const files=new Map(bundle.output.map(o=>['/'+o.fileName,o.code??o.source]))
function probe(){
const order=[0,4,8,2,3,7,1,5,6], queue=order.concat([...order].reverse())
const info={ua:navigator.userAgent,cores:navigator.hardwareConcurrency,dpr:devicePixelRatio,size:[innerWidth,innerHeight],events:[],runs:[]}
let i=-1,start,last,row,stamp,run,record
for(const k of ['resize','visibilitychange','blur','error'])addEventListener(k,e=>info.events.push([performance.now(),k,e.message,document.hidden,innerWidth,innerHeight]))
const save=()=>fetch('/save',{method:'POST',body:JSON.stringify(info)})
window.B={
begin(s,launch,phase){
const t=performance.now()
if(i<0){info.init=t;i=0;start=t;return true}
if(record&&row){row.unshift(t-last);run.frames.push(row)}
if(!run||t-start>=8000||phase==='crashed'){
if(run){run.crash=phase==='crashed';save();i++}
if(i===queue.length){document.title='Complete';document.body.innerHTML='<h1>18 flights complete</h1>';return false}
const n=queue[i],alt=[39,150,1000][Math.floor(n/3)],speed=[36,198,800][n%3]
run={alt,speed,start:t,frames:[]};info.runs.push(run);start=t;this.alt=alt
Object.assign(s,{x:17,y:alt,z:-176,yaw:Math.PI,pitch:0,bank:0,speed:speed/3.6,time:0})
launch();document.title='Fly BA '+(i+1)+'/18'
}
record=t-start>=1500;last=stamp=t;row=[];return true
},
mark(){if(row){const t=performance.now();row.push(t-stamp);stamp=t}},
end(r,s,scale){
if(!info.gpu){const g=r.getContext(),ext=g.getExtension('WEBGL_debug_renderer_info');info.gpu=g.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:g.RENDERER);info.buffer=[g.drawingBufferWidth,g.drawingBufferHeight];info.first=performance.now()}
if(row){this.mark();const a=r.info.render;row.push(a.calls,a.triangles,scale,s.z,s.y,s.speed,document.hidden)}
}}
}
files.set('/index.html',files.get('/index.html').replace('<head>','<head><script>('+probe+')()</script>'))
const hash=createHash('sha256');for(const v of files.values())hash.update(v)
const digest=hash.digest('hex'),out='perf-2026-12-12/'
const capture=out+'trace-'+Date.now()+'.json'
console.log(capture)
createServer(async(req,res)=>{
const p=req.url==='/'?'/index.html':req.url
if(p==='/save'&&req.method==='POST'&&req.headers.origin==='http://127.0.0.1:5168'){
let b='';for await(const chunk of req)b+=chunk
const d=JSON.parse(b);d.bundle=digest;writeFileSync(capture,JSON.stringify(d));res.end();return}
let f=files.get(p)
if(/^\/(metro\/(overview\/)?[\w-]+\.(bin|webp)|wing\.svg)$/.test(p)&&existsSync('public'+p))f=readFileSync('public'+p)
if(p==='/report')f=readFileSync(out+'index.html')
if(!f)return res.writeHead(404).end()
res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',report:'text/html',css:'text/css',svg:'image/svg+xml',webp:'image/webp'})[p==='/report'?'report':p.split('.').pop()]||'application/octet-stream')
res.end(f)
}).listen(5168,'127.0.0.1',()=>console.log('ready',process.pid))

