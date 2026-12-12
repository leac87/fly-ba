// Compile sparse intervals of walking paths outside mapped surface roads.
// Leave the routing geometry intact. Only the pavement strip is trimmed.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import {roadProfile} from '../src/roadProfile.ts'

function cells(x,z,u,v,r,visit){
  for(let i=Math.floor((Math.min(x,u)-r)/64);i<=Math.floor((Math.max(x,u)+r)/64);i++)
    for(let j=Math.floor((Math.min(z,v)-r)/64);j<=Math.floor((Math.max(z,v)+r)/64);j++)visit(i*4096+j)
}

export function crossing(x,z,u,v,road){
  const {ax,az,dx,dz,width,length}=road
  const a=u-x,b=v-z,len=Math.hypot(a,b)
  const across=b*dx-a*dz,along=a*dx+b*dz
  // Leave parallel sidewalks, towpaths and diagonal promenades alone.
  if(!len||Math.abs(across)<.68*len)return
  const middle=(z-az)*dx-(x-ax)*dz,station=(x-ax)*dx+(z-az)*dz
  // Stop the oblique edges of a 1.9 m path at the curb too.
  const r=width/2+.09+.95*Math.abs(along)/len
  const t0=(-r-middle)/across,t1=(r-middle)/across
  let lo=Math.max(0,Math.min(t0,t1)),hi=Math.min(1,Math.max(t0,t1))
  if(lo>=hi)return
  if(Math.abs(along)<1e-7){
    if(station<-.85||station>length+.85)return
  }else{
    const p=(-.85-station)/along,q=(length+.85-station)/along
    lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q))
  }
  if((hi-lo)*len>.08)return [lo,hi]
}
export function pavementIntervals(len,cuts){
  let start=0
  const keep=[]
  for(const [lo,hi] of cuts.sort((a,b)=>a[0]-b[0])){
    if((lo-start)*len>.17)keep.push(Math.ceil(start*10000),Math.floor(lo*10000))
    start=Math.max(start,hi)
  }
  if((1-start)*len>.17)keep.push(Math.ceil(start*10000),10000)
  return keep
}
// A road profile occasionally measures only the moving lanes. Use nearby
// block edges on the correct side of that road to span the parking lane.
export function blockStops(polygons){
  const blocks=new Map()
  for(const ring of polygons){
    let area=0
    for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2)area+=ring[j]*ring[i+1]-ring[i]*ring[j+1]
    for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
      const ax=ring[j]/2,az=ring[j+1]/2,bx=ring[i]/2,bz=ring[i+1]/2
      const ex=bx-ax,ez=bz-az,length=Math.hypot(ex,ez)
      if(length<1.7)continue
      const edge={ax,az,ex,ez,length,side:Math.sign(area)}
      cells(ax,az,bx,bz,0,key=>{
        if(!blocks.has(key))blocks.set(key,[])
        blocks.get(key).push(edge)
      })
    }
  }
  return (x,z,u,v,cut)=>{
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
    let begin=cut[0],end=cut[1]
    cells(x,z,u,v,0,key=>{
      for(const {ax,az,ex,ez,length,side} of blocks.get(key)||[]){
        const det=dx*ez-dz*ex
        if(!det||Math.abs(det)<len*length*.67)continue
        const a=((ax-x)*ez-(az-z)*ex)/det,b=((ax-x)*dz-(az-z)*dx)/det
        if(a<0||a>1||b<0||b>1)continue
        const inset=.95*Math.abs((dx*ex+dz*ez)/det)/len
        if(det*side>0&&a<=cut[0]&&(cut[0]-a)*len<5)begin=Math.min(begin,Math.max(0,a-inset))
        if(det*side<0&&a>=cut[1]&&(a-cut[1])*len<5)end=Math.max(end,Math.min(1,a+inset))
      }
    })
    return [begin,end]
  }
}
export function compilePaths(data,motor){
  const extend=blockStops(data.blocks)
  const roads=new Map(),skip=new Set(motor.skip),minor=new Set(motor.minor)
  const sections={},report={segments:0,trimmed:0,hidden:0,metres:0,extensions:0}
  for(const [ri,[id,type,,,,,...p]] of data.roads.entries()){
    if((type!==1&&type!==2)||skip.has(ri))continue
    for(let j=2;j<p.length;j+=2){
      const x=p[j-2]/2,z=p[j-1]/2,u=p[j]/2,v=p[j+1]/2
      const length=Math.hypot(u-x,v-z)
      if(length<.5||Math.abs((x+u)/2)<64&&Math.abs((z+v)/2)<1150||data.names[id].includes('MUJER')&&x>1260)continue
      const {width,center}=roadProfile(type,data.profiles?.[ri],(j-2)*2)
      const dx=(u-x)/length,dz=(v-z)/length
      const seg={ax:x-dz*center,az:z+dx*center,dx,dz,width,length}
      cells(x,z,u,v,width/2+Math.abs(center)+2,key=>{
        if(!roads.has(key))roads.set(key,[])
        roads.get(key).push(seg)
      })
    }
  }
  for(const [id,[kind,...p]] of data.ways.entries()){
    if(kind!=='path'||minor.has(id))continue
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2]/2,z=p[i-1]/2,u=p[i]/2,v=p[i+1]/2
      if(Math.abs(x)<64&&Math.abs(z)<1150)continue
      const len=Math.hypot(u-x,v-z)
      if(len<.1)continue
      report.segments++
      const cuts=[]
      cells(x,z,u,v,0,key=>{
        for(const road of roads.get(key)||[]){
          const cut=crossing(x,z,u,v,road)
          if(cut)cuts.push(cut)
        }
      })
      if(!cuts.length)continue
      const intervals=pavementIntervals(len,cuts.map(cut=>extend(x,z,u,v,cut)))
      if(String(intervals)!==String(pavementIntervals(len,cuts)))report.extensions++
      sections[id]??={}
      sections[id][i]=intervals
      report.trimmed++
      if(!intervals.length)report.hidden++
      report.metres+=len
      for(let k=0;k<intervals.length;k+=2)report.metres-=len*(intervals[k+1]-intervals[k])/10000
    }
  }
  return {sections,report}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const unpack=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
  const {sections,report}=compilePaths(unpack('index'),unpack('motor'))
  console.log(report,'Corrientes 3247',sections[10788])
  if(process.argv.includes('--write'))writeFileSync('src/path-curbs.json',JSON.stringify(sections))
}
