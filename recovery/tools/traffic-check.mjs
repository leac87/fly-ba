import {createServer} from 'vite'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {Group} from 'three'
globalThis.Path2D=Path2D
globalThis.document={createElement:()=>createCanvas(8,8)}
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null,ws:false},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const load=id=>server.ssrLoadModule('/src/'+id+'.ts')
const {roadProfile}=await load('roadProfile')
const {sector}=await load('atlas')
const {StreetCar,streetFlow}=await load('street-traffic')
const {traffic}=await load('streets')
await server.close()
const unpack=id=>JSON.parse(gunzipSync(readFileSync('public/metro/'+id+'.bin')))
const data=unpack('index')
const skip=new Set(unpack('motor').skip),roads=new Map()
for(const [ri,[id,type,low,high,dir,cycle,...p]] of data.roads.entries()){
  if(skip.has(ri))continue
  for(let j=2;j<p.length;j+=2){
    const x=p[j-2]/2,z=p[j-1]/2,u=p[j]/2,v=p[j+1]/2
    const length=Math.hypot(u-x,v-z)
    if(length<.5||Math.abs((x+u)/2)<64&&Math.abs((z+v)/2)<1150||data.names[id].includes('MUJER')&&x>1260)continue
    const dx=(u-x)/length,dz=(v-z)/length
    const profile=roadProfile(type,data.profiles?.[ri],(j-2)*2)
    const seg={...profile,x,z,dx,dz,length,id,type,dir}
    const cells=new Set()
    for(let k=0;k<=Math.ceil(length/100);k++){
      const d=Math.min(length,k*100)
      cells.add(sector(x+dx*d,z+dz*d))
    }
    for(const k of cells){
      if(!roads.has(k))roads.set(k,[])
      roads.get(k).push(seg)
    }
  }
}
for(const speed of [35,222,0,35,222]){
const pool=Array.from({length:440},()=>new StreetCar()),step=streetFlow(roads,pool)
let max=0,count=0,near=0,stopped=0,miss=0,overlaps=0
const times=[]
for(let i=0;i<(speed==0?6200:speed===35?4800:1590);i++){
  const t=i/30,x=-500-(speed*t)%11200,z=11
  const start=performance.now()
  step(t,x,z,1/30)
  times.push(performance.now()-start)
  if(i%300===0){
  let n=0,s=0,b=0,p=[]
  for(const c of pool)if(c.current){
    if((c.x-x)**2+(c.z-z)**2>180**2)continue
    n++
    if(!c.next&&c.along>=c.current.road.length-4)s++
    if(p.some(o=>(o.x-c.x)**2+(o.z-c.z)**2<2.6**2))b++
    p.push(c)
  }
  count++;near+=n;stopped+=s;overlaps+=b
  if(!n)miss++
  if(process.env.VERBOSE)console.log(i,x,pool.filter(c=>c.current).length,n,s,b)
  }
}
times.sort((a,b)=>a-b)
console.log({speed,near:near/count,stopped:stopped/count,overlaps:overlaps/count,miss,mean:times.reduce((a,b)=>a+b)/times.length,p99:times[Math.floor(times.length*.99)],max:times.at(-1)})
}
