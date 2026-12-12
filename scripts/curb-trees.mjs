// Recover a measured sidewalk for street trees falling in a traffic lane.
// Do this after the ordinary frontage and address-cluster pass. Only the
// inferred placements are saved. Census records are never overwritten.
import {createServer} from 'vite'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {Group} from 'three'
globalThis.Path2D=Path2D
globalThis.document={createElement:()=>createCanvas(8,8)}
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const load=id=>server.ssrLoadModule('/src/'+id+'.ts')
const {terrain,sidewalkEnabled}=await load('ground')
const {curbViews}=await load('curb-views')
const {separateTrees}=await load('sectors')
const {trunkRadius,inPark,fittedTrunks}=await load('tree-forms')
const {contains,stopPlacement,districtAt}=await load('atlas')
const {streetCorners}=await load('corners')
const {subteClearance}=await load('subte')
const {metroClearance}=await load('metrobus')
await server.close()

const base=process.env.FLY_OUTPUT||'public/metro'
const unpack=id=>JSON.parse(gunzipSync(readFileSync(base+'/'+id+'.bin')))
const data=unpack('index')
if(!data.groves)throw Error('Build the census tree profiles first')
delete data.treeCurbs
for(const name of ['motor','busways','fringe','corners'])data[name]=unpack(name)
data.buses=unpack('colectivos')
const roads=terrain(new Group(),data),camera=curbViews(data),{nearPost}=streetCorners(data),gate=subteClearance(data)
const curb=new Map(),key=(x,z)=>Math.floor(x/384)*4096+Math.floor(z/384)
for(const [k,u,v,t] of Object.values(data.civic).flat()){
  const stop=stopPlacement(k,u,v,t)
  if(!stop)continue
  const q=key(stop.x,stop.z)
  if(!curb.has(q))curb.set(q,[])
  curb.get(q).push([stop.x,stop.z,[5.9,2.3,8.6,3.35,3.68,3.72,1.43,1.23,5.8][k]??2.2])
}
const layer={},districts=new Set()
let total=0,shifted=0,travel=0,longest=0,unverified=0,centerline=0
for(const [i,j,,,num] of data.tiles){
  if(!num)continue
  const id=i+'_'+j,tile=unpack(id),raw=tile[2],source=[]
  const rows=fittedTrunks(data.treeRows?.[id])
  const structures=[],streets=new Set()
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
    structures.push(...curb.get(4096*a+b)??[])
    for(const r of roads.get(a+'_'+b)??[]){
      if(r.type>2||!r.measured)continue
      const u=r.x+r.dx*r.length,v=r.z+r.dz*r.length
      if(Math.min(r.x,u)<(i+1)*384+25&&Math.max(r.x,u)>i*384-25&&
        Math.min(r.z,v)<(j+1)*384+25&&Math.max(r.z,v)>j*384-25)streets.add(r)
    }
  }
  if(!streets.size)continue
  separateTrees(tile,data,id,source)
  const walks=(tile[3]||[]).filter(sidewalkEnabled)
  const walls=tile[0].map(p=>{
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
    for(let k=3;k<p.length;k+=2){
      l=Math.min(l,p[k]/4);r=Math.max(r,p[k]/4)
      t=Math.min(t,p[k+1]/4);b=Math.max(b,p[k+1]/4)
    }
    return {l,r,t,b,p}
  })
  const fits=[]
  for(const [k,n] of source.entries()){
    const [u,v,h,kind,,meta]=tile[2][k]
    const x=u/2,z=v/2
    if(inPark(meta)||rows.has(n)||Math.abs(x)<108&&Math.abs(z)<1250)continue
    // Address marker on the junction axis opposite the café. The Oct
    // 2025 view shows a row on the YPF side, clear of the crossing.
    if(id==='0_0'&&raw[n][0]===716&&raw[n][1]===512){
      if(!walks.some(p=>contains(p,0,1851,1256.5)))throw Error('Review Diagonal Norte sidewalk')
      fits.push(n,3702,2513)
      const d=Math.hypot(x-370.2,z-251.3)
      tile[2][k][0]=740.4;tile[2][k][1]=502.6
      longest=Math.max(longest,d);total++;shifted++;centerline++;travel+=d
      continue
    }
    if(Math.abs(x+3298)<35&&Math.abs(z-1953)<53)continue
    if(data.treeBanks?.[id]?.some(p=>p[0]===raw[n][0]&&p[1]===raw[n][1]))continue
    const radius=Math.max(.23,trunkRadius(h,kind,meta))
    let hit
    for(const r of streets){
      const a=x-r.x,b=z-r.z,t=a*r.dx+b*r.dz,c=b*r.dx-a*r.dz-r.center
      if(t<1||t>r.length-1||Math.abs(c)>r.width*.5+radius-.17)continue
      if(!hit||Math.abs(c)>Math.abs(hit.c))hit={r,c,t}
    }
    if(!hit)continue
    // A wide avenue can have a planted median. Distinguish address markers
    // almost exactly on a street axis from planted islands. Diagonal Norte
    // has no planted strip through the 700 and 800 blocks (Oct 2025).
    const {r,c,t}=hit
    const diagonal=r.id===843&&r.number>=700&&r.number<1000
    const onAxis=Math.abs(c+r.center)<.5&&(r.width<16||diagonal||r.dir&&r.width<22)
    if(!onAxis&&r.width>16&&Math.abs(c)<2.5||walks.some(p=>contains(p,0,x*5,z*5)))continue
    if(!onAxis&&(t<r.crossStart+1.6||t>r.length-r.crossEnd-1.6))continue
    total++
    const offset=r.width*.5-Math.abs(c),side=Math.sign(c)||1
    if(!onAxis&&offset>5.25)continue
    const possible=walks.filter(p=>{
      for(let m=0;m<p.length;m+=2)if(Math.abs(p[m]*.1-x)<94&&Math.abs(p[m+1]*.1-z)<94)return true
      return false
    })
    const reach=onAxis?17:7
    const obstacles=tile[2].concat(tile[4]||[]).filter((q,index)=>index!==k&&Math.abs(q[0]/2-x)<reach+5&&Math.abs(q[1]/2-z)<reach+5)
    const doors=tile[1].filter(f=>Math.abs(f[0]/4-x)<reach+13&&Math.abs(f[1]/4-z)<reach+13)
    const nearby=walls.filter(b=>b.l<x+reach+3&&b.r>x-reach-3&&b.t<z+reach+3&&b.b>z-reach-3)
    const fixtures=structures.filter(([a,b])=>Math.abs(a-x)<reach+11&&Math.abs(b-z)<reach+11)
    let best=Infinity,place
    const steps=[0,1.25,-1.25,2.5,-2.5,3.75,-3.75]
    if(onAxis)steps.push(5,-5,6.5,-6.5,8,-8,9.5,-9.5)
    for(const sign of onAxis?[side,-side]:[side])for(const gap of [1.12,1.48,.89,1.96,2.34])for(const along of steps){
      if(onAxis&&(t+along<r.crossStart+2||t+along>r.length-r.crossEnd-2))continue
      const step=sign*(r.width*.5+gap)-c
      const cost=Math.hypot(step,along)+Math.abs(gap-1.16)*.98+Math.abs(along)*.18
      if(cost>=best||Math.hypot(step,along)>(onAxis?16.8:6.55))continue
      const a=Math.round((x+along*r.dx-step*r.dz)*10),b=Math.round((z+along*r.dz+step*r.dx)*10)
      const px=a*.1,pz=b*.1,pad=radius+.29
      if(Math.abs(px-384*i-192)>189||Math.abs(pz-384*j-192)>189)continue
      if(!possible.some(p=>contains(p,0,a/2,b/2)&&[-1,1].every(f=>[-1,1].every(g=>
        contains(p,0,(px+pad*(r.dx*f-r.dz*g))*5,(pz+pad*(r.dz*f+r.dx*g))*5)))))continue
      if(obstacles.some(([a,b])=>(px-a/2)**2+(pz-b/2)**2<2.78**2))continue
      if(fixtures.some(([a,b,reach])=>(px-a)**2+(pz-b)**2<reach**2))continue
      // Keep the same platform clearance as separateTrees so the renderer
      // can retain the trunk at the surveyed curb position.
      if(camera(px,pz,true)||nearPost(px,pz,1.9)||gate(px,pz,1.76)||metroClearance(px,pz,.8))continue
      if(doors.some(([a,b,rot,w,,,site])=>{
        const dx=Math.cos(rot*.001),dz=-Math.sin(rot*.001)
        const u=(px-a/4)*dx+(pz-b/4)*dz,v=(pz-b/4)*dx-(px-a/4)*dz
        return v>-.4&&v<10&&(Math.abs(u)<(site>=0?Math.min(w/8+.82,4.6):1.18)||v<1.55&&Math.abs(u)<w/8+.6)
      }))continue
      if(nearby.some(o=>px>o.l-1.1&&px<o.r+1.1&&pz>o.t-1.1&&pz<o.b+1.1&&
        [[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>contains(o.p,3,(px+u)*2,(pz+v)*2))))continue
      place=[n,a,b];best=cost
    }
    if(place){
      const [,a,b]=place,dist=Math.hypot(a/10-x,b/10-z)
      const district=districtAt(data,a/10,b/10)
      if(!district)continue
      if(onAxis)centerline++
      districts.add(district[0])
      tile[2][k][0]=a/5;tile[2][k][1]=b/5
      shifted++;travel+=dist;longest=Math.max(longest,dist);fits.push(...place)
    }
  }
  if(fits.length){
    layer[id]=fits
    const replay=unpack(id),final=[]
    data.treeCurbs={[id]:fits}
    separateTrees(replay,data,id,final)
    delete data.treeCurbs
    const placed=fittedTrunks(fits)
    for(const [n,[x,z]] of placed){
      const row=replay[2][final.indexOf(n)]
      if(!row||row[0]!==2*x||row[1]!==2*z)unverified++
    }
  }
}
console.log({total,shifted,centerline,districts:districts.size,cells:Object.keys(layer).length,mean:travel/shifted,longest,unverified})
if(unverified||!shifted)throw Error('Check fitted street trees')
if(process.argv.includes('--apply')){
  const index=unpack('index')
  index.treeCurbs=layer
  const file=base+'/index.bin'
  writeFileSync(file+'.curbs',gzipSync(JSON.stringify(index),{level:5}))
  renameSync(file+'.curbs',file)
}
