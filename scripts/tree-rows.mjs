// Recover multiple trees recorded with one address coordinate. A repeated
// entry needs its own length of measured pavement, a clear trunk and an
// comparison with the aerial vegetation layer. The original city register
// remains untouched. Image evidence affects ranking, not the census count.
import {createServer} from 'vite'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
const base=process.env.FLY_OUTPUT||'public/metro'
const read=name=>JSON.parse(gunzipSync(readFileSync(base+'/'+name+'.bin')))
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const load=name=>server.ssrLoadModule('/src/'+name+'.ts')
const {separateTrees}=await load('sectors')
const {districtAt,contains,stopPlacement}=await load('atlas')
const {streetCorners}=await load('corners')
const {subteClearance}=await load('subte')
await server.close()
const data=read('index'),previous=data.treeRows
delete data.treeRows
data.corners=read('corners')
const {nearPost}=streetCorners(data),transit=subteClearance(data)

// Use the same survey and TMS projection as scripts/canopy.py. Inspect a
// patch around each possible tree pit. Never transfer aerial pixels.
const angle=-2.86*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
const images=new Map(),canvas=createCanvas(256,256),ctx=canvas.getContext('2d')
async function vegetation(x,z){
  const lon=-58.38157+(c*x-s*z)/91720,lat=-34.603734-(s*x+c*z)/110940
  const u=(lon+180)*65536/360,v=(1+Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*32768
  const i=Math.floor(u),j=Math.floor(v),key=i+'_'+j
  if(!images.has(key)){
    const path='.geo/aerial/'+key+'.png'
    if(!existsSync(path))return 0
    const img=await loadImage(path)
    ctx.clearRect(0,0,256,256)
    ctx.drawImage(img,0,0)
    const a=ctx.getImageData(0,0,256,256).data,out=new Uint8Array(65536)
    for(let k=0;k<out.length;k++){
      const r=a[k*4],g=a[k*4+1],b=a[k*4+2]
      if(g>r*.963&&g>b*1.15+3&&g<129&&g>23&&r>b+1)out[k]=1
    }
    images.set(key,out)
    if(images.size>96)images.delete(images.keys().next().value)
  }
  const grid=images.get(key)
  const px=Math.floor((u-i)*256),py=255-Math.floor((v-j)*256)
  let n=0
  for(let k=-2;k<=2;k++)for(let l=-2;l<=2;l++){
    if(px+k<0||px+k>255||py+l<0||py+l>255)continue
    n+=grid[(py+l)*256+px+k]*(Math.abs(k)<2&&Math.abs(l)<2?2:1)
  }
  return n
}
const cells=new Set(data.tiles.map(([i,j])=>i+'_'+j))
const cache=new Map()
function sector(i,j){
  const key=i+'_'+j
  if(!cells.has(key))return
  if(cache.has(key))return cache.get(key)
  const tile=read(key),[footprints,fronts,raw,paving,extra=[]]=tile
  separateTrees(tile,data,key)
  const groups=new Map()
  for(let n=0;n<raw.length;n++){
    const [x,z]=raw[n],id=x*100000+z
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push(n)
  }
  const edges=[]
  for(const p of paving){
    for(let a=0,b=p.length-2;a<p.length;b=a,a+=2){
      const x=p[b]*.1,z=p[b+1]*.1,dx=p[a]*.1-x,dz=p[a+1]*.1-z,len=Math.hypot(dx,dz)
      if(len<7.36)continue
      edges.push({x,z,dx:dx/len,dz:dz/len,len,p})
    }
  }
  const trees=tile[2].concat(extra).map(([u,v])=>[u/2,v/2])
  const civic=[]
  for(const [kind,u,v,t] of data.civic[key]||[]){
    const pos=stopPlacement(kind,u,v,t)
    if(pos)civic.push([pos.x,pos.z,[5.9,2.3,8.6,3.35,3.68,3.72,1.43,1.23,5.8][kind]])
  }
  const walls=footprints.map(p=>{
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
    for(let k=3;k<p.length;k+=2){
      left=Math.min(left,p[k]/4);right=Math.max(right,p[k]/4)
      top=Math.min(top,p[k+1]/4);bottom=Math.max(bottom,p[k+1]/4)
    }
    return {left,right,top,bottom,p}
  })
  const doors=fronts.map(f=>[f[0]/4,f[1]/4,Math.cos(f[2]*.001),-Math.sin(f[2]*.001),f[6],f[3]/8])
  const cell={raw,groups,edges,trees,civic,walls,doors}
  cache.set(key,cell)
  if(cache.size>38)cache.delete(cache.keys().next().value)
  return cell
}
// Reserve the actual camera-to-entrance segment, including the reviewed
// angled shots of the registry signs. The normal is insufficient there.
const views=Object.entries(data.schoolViews).map(([id,[x,z]])=>{
  const p=data.places[id],dx=p[6]/4-x,dz=p[7]/4-z,d=Math.hypot(dx,dz)
  return [x,z,dx/d,dz/d,d]
})
const layer={},districts=new Set()
let stored=0,groups=0,matched=0,leafy=0
const probe=[]
for(const [i,j] of data.tiles){
  const cell=sector(i,j)
  const {raw,edges,doors,walls,civic,trees}=cell
  const reserve=views.filter(([x,z])=>Math.abs(x-(i+.5)*384)<221&&Math.abs(z-(j+.5)*384)<221)
  const rows=[]
  for(const cluster of cell.groups.values()){
    if(cluster.length<2)continue
    groups++
    const [X,Z]=raw[cluster[0]],x=X*.5,z=Z*.5
    if(Math.abs(x)<105&&Math.abs(z)<1250)continue
    const members=cluster.slice(1).filter(k=>raw[k][2]>=4)
    if(!members.length)continue
    // Find a long outer edge of the same surveyed sidewalk. The opposite
    // edge must be on the building side of the pavement, never in the lane.
    let best=Infinity,fit
    for(const e of edges){
      const u=x-e.x,v=z-e.z,t=u*e.dx+v*e.dz,n=v*e.dx-u*e.dz
      if(t<-.8||t>e.len+.8||Math.abs(n)>4.9)continue
      for(const [a,b,dx,dz,,span] of doors){
        if(Math.abs(a-x)>28||Math.abs(b-z)>28||Math.abs(dx*e.dx+dz*e.dz)<.994)continue
        const w=(x-a)*dx+(z-b)*dz
        if(Math.abs(w)>span+1.7)continue
        const depth=(z-b)*dx-(x-a)*dz
        if(depth<-.65||depth>7.1)continue
        const side=Math.sign(dx*e.dx+dz*e.dz),width=depth-n*side
        if(width<2.93||width>7.3)continue
        const cost=Math.abs(n)+.22*Math.abs(w)+.21*Math.abs(width-4.3)
        if(cost>=best)continue
        const U=e.x+t*e.dx+e.dz*side*1.43,V=e.z+t*e.dz-e.dx*side*1.43
        if(!contains(e.p,0,U*5,V*5))continue
        fit={e,t,side};best=cost
      }
    }
    if(!fit)continue
    matched++
    const {e,t,side}=fit
    const here=[]
    const extent=Math.min(32,5.6*members.length+3.8)
    const radius=extent+12
    const space=trees.filter(([a,b])=>Math.abs(x-a)<radius&&Math.abs(z-b)<radius)
    const entries=doors.filter(([a,b])=>Math.abs(x-a)<radius&&Math.abs(z-b)<radius)
    const block=walls.filter(o=>x>o.left-radius&&x<o.right+radius&&z>o.top-radius&&z<o.bottom+radius)
    const path=(a,b)=>contains(e.p,0,a*5,b*5)
    const placements=[]
    for(let q=Math.max(1.08,t-extent);q<=Math.min(e.len-1.08,t+extent);q+=.86){
      const px=Math.round((e.x+e.dx*q+e.dz*side*.958)*10)/10
      const pz=Math.round((e.z+e.dz*q-e.dx*side*.958)*10)/10
      if(Math.abs(px-(i+.5)*384)>185||Math.abs(pz-(j+.5)*384)>185)continue
      if(!path(px,pz)||!path(px+e.dz*side,pz-e.dx*side))continue
      if(space.some(([u,v])=>(px-u)**2+(pz-v)**2<4.48**2))continue
      if(civic.some(([u,v,r])=>(px-u)**2+(pz-v)**2<r*r))continue
      if(nearPost(px,pz,1.82)||transit(px,pz,1.62))continue
      if(reserve.some(([a,b,dx,dz,d])=>{
        const u=(px-a)*dx+(pz-b)*dz
        return u> -1.48&&u<d+1&&Math.abs((pz-b)*dx-(px-a)*dz)<2.44
      }))continue
      if(entries.some(([a,b,dx,dz,id,w])=>{
        const u=(px-a)*dx+(pz-b)*dz,v=(pz-b)*dx-(px-a)*dz
        return v>-.6&&v<10&&(Math.abs(u)<(id>=0?Math.min(4.4,w+.82):1.07)||v<2.01&&Math.abs(u)<w+.81)
      }))continue
      if(block.some(o=>px>o.left-1.21&&px<o.right+1.21&&pz>o.top-1.21&&pz<o.bottom+1.21&&
        [[0,0],[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]].some(([u,v])=>contains(o.p,3,(px+u)*2,(pz+v)*2))))continue
      const score=await vegetation(px,pz)
      // A row may be deciduous or in deep shadow. In that case only rely
      // on a short displacement along this same documented curb.
      if(score<6&&(Math.abs(q-t)>Math.min(19,5.94*members.length+1.72)||best>4.3))continue
      placements.push([px,pz,score-Math.abs(q-t)*.48,score])
    }
    placements.sort((a,b)=>b[2]-a[2])
    members.sort((a,b)=>raw[b][2]-raw[a][2])
    for(const [px,pz,,score] of placements){
      if(here.length===members.length)break
      if(here.some(([u,v])=>(px-u)**2+(pz-v)**2<5.48**2))continue
      const district=districtAt(data,px,pz)
      if(!district)continue
      const index=members[here.length]
      const [,,h,k]=raw[index]
      rows.push(index,Math.round(px*10),Math.round(pz*10))
      if(Math.abs(x+10431)<1&&Math.abs(z+1756)<1||Math.abs(x+6414.5)<1&&Math.abs(z+5005)<1)probe.push([px,pz,h,k,score])
      here.push([px,pz])
      trees.push([px,pz])
      districts.add(district[0])
      if(score>=6)leafy++
      stored++
    }
  }
  if(rows.length)layer[i+'_'+j]=rows
}
console.log({groups,matched,stored,leafy,districts:districts.size,cells:Object.keys(layer).length,probe})
delete data.corners
data.treeRows=layer
if(process.argv.includes('--apply'))writeFileSync(base+'/index.bin',gzipSync(JSON.stringify(data),{level:6,mtime:0}))
else if(JSON.stringify(layer)!==JSON.stringify(previous))throw Error('Rebuild tree placements with --apply')
