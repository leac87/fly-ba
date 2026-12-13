// Test the clear strip in front of each apartment elevation against other
// survey solids, including the adjoining eight sectors. Coordinates in the
// source rings are quarter metres. The output contains no names or photos.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {elevations,exposure,edge,floors,use} from '../src/elevations.ts'
import {districtAt} from '../src/atlas.ts'

const dir=process.env.FLY_OUTPUT||'public/metro'
const read=id=>JSON.parse(gunzipSync(readFileSync(dir+'/'+id+'.bin')))
const atlas=read('index'),walls=read('walls')
const cells=new Set(atlas.tiles.map(([i,j])=>i+'_'+j))
const loaded=new Map()
function tile(key){
  if(!cells.has(key))return []
  if(loaded.has(key))return loaded.get(key)
  const objects=read(key)[0].map(p=>{
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
    for(let i=3;i<p.length;i+=2){
      left=Math.min(left,p[i]/4);right=Math.max(right,p[i]/4)
      top=Math.min(top,p[i+1]/4);bottom=Math.max(bottom,p[i+1]/4)
    }
    return {p,left,right,top,bottom}
  })
  if(loaded.size>40)loaded.delete(loaded.keys().next().value)
  loaded.set(key,objects)
  return objects
}
let mark=0
function neighbours(i,j){
  const bins=new Map()
  const slot=x=>Math.floor(x/24)
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
    for(const o of tile(a+'_'+b)){
      if(o.right<i*384-72||o.left>(i+1)*384+72||o.bottom<j*384-72||o.top>(j+1)*384+72)continue
      for(let u=slot(o.left);u<=slot(o.right);u++)for(let v=slot(o.top);v<=slot(o.bottom);v++){
        const id=u*4096+v
        if(!bins.has(id))bins.set(id,[])
        bins.get(id).push(o)
      }
    }
  }
  return (x,z,dx,dz,pad)=>{
    mark++
    const result=[],l=Math.min(x,x+dx)-pad,r=Math.max(x,x+dx)+pad,t=Math.min(z,z+dz)-pad,b=Math.max(z,z+dz)+pad
    for(let a=slot(l);a<=slot(r);a++)for(let c=slot(t);c<=slot(b);c++){
      const group=bins.get(a*4096+c)
      if(!group)continue
      for(const o of group){
        if(o.mark===mark||o.right<l||o.left>r||o.top>b||o.bottom<t)continue
        o.mark=mark;result.push(o)
      }
    }
    return result
  }
}
// Project the edges of an obstacle into wall coordinates. Sweep across all
// vertex heights and both depth limits. This also catches a solid that
// straddles the complete strip with no vertex inside it.
function cover(p,x,z,c,s,len,pad){
  let start=Infinity,end=-Infinity
  const near=.147,far=pad
  let u=(p.at(-2)/4-x)*c+(p.at(-1)/4-z)*s
  let v=(p.at(-1)/4-z)*c-(p.at(-2)/4-x)*s
  for(let i=3;i<p.length;i+=2){
    const a=p[i]/4-x,b=p[i+1]/4-z,r=a*c+b*s,d=b*c-a*s
    if(v>=near&&v<=far){start=Math.min(start,u);end=Math.max(end,u)}
    if((v<near)!==(d<near)){
      const q=u+(r-u)*(near-v)/(d-v)
      start=Math.min(start,q);end=Math.max(end,q)
    }
    if((v<far)!==(d<far)){
      const q=u+(r-u)*(far-v)/(d-v)
      start=Math.min(start,q);end=Math.max(end,q)
    }
    u=r;v=d
  }
  start=Math.max(start,0);end=Math.min(end,len)
  if(end-start>.208)return [Math.floor(start*10),Math.ceil(end*10),p[0]]
}

const report={sections:0,edges:0,cut:0,hidden:0,intervals:0},out={},areas=new Set()
for(const key of [...cells].sort()){
  if(!walls[key])continue
  const plan=elevations(walls[key]),[i,j]=key.split('_').map(Number)
  const near=neighbours(i,j),cuts=[]
  for(const obj of tile(key)){
    const {p,left,right,top,bottom}=obj
    const wall=plan.read(p),h=p[0]/4,levels=floors(h,wall)
    if(wall.kind!==use.apartments||levels<3||h/levels<2.52||p[1]===16||(right-left)*(bottom-top)<34)continue
    report.sections++
    for(let k=3;k<p.length;k+=2){
      const idx=(k-3)/2,role=exposure(wall,idx)
      if(role<edge.street)continue
      const next=k+2<p.length?k+2:3
      const x=p[k]/4,z=p[k+1]/4,dx=p[next]/4-x,dz=p[next+1]/4-z,len=Math.hypot(dx,dz)
      if(len<3.45)continue
      report.edges++
      const area=districtAt(atlas,x+dx/2,z+dz/2)
      if(area)areas.add(area[0])
      const depth=role===edge.street?1.458:3.39,blocks=[]
      for(const other of near(x,z,dx,dz,depth)){
        if(other===obj||other.p[0]<4*(h/levels-.24))continue
        const range=cover(other.p,x,z,dx/len,dz/len,len,depth)
        if(range)blocks.push(range)
      }
      if(!blocks.length)continue
      // Union equal-height abutters and discard shorter enclosed obstacles.
      blocks.sort((a,b)=>b[2]-a[2]||a[0]-b[0])
      const spans=[]
      for(const [l,r,y] of blocks){
        if(spans.some(([a,b])=>l>=a&&r<=b))continue
        const last=spans.at(-1)
        if(last&&last[2]===y&&last[1]>=l)last[1]=r
        else spans.push([l,r,y])
      }
      if(spans.some(([a,b,y])=>a<=2&&b>=len*10-2&&y/4>=h-h/levels-.2))report.hidden++
      // Two exposure bits per edge in walls.bin, so this address is
      // unique even when a section has more than 255 wall segments.
      cuts.push(4*wall.offset+idx,spans.length,...spans.flat())
      report.cut++;report.intervals+=spans.length
    }
  }
  plan.check()
  if(cuts.length)out[key]=cuts
}
console.log({...report,barrios:areas.size,sectors:Object.keys(out).length})
const file=new URL('../src/balcony-clearance.json',import.meta.url)
const encoded='{\n'+Object.entries(out).map(([key,r])=>'  "' +key+'": '+JSON.stringify(r)).join(',\n')+'\n}\n'
if(process.argv.includes('--write'))writeFileSync(file,encoded)
else if(!existsSync(file)||readFileSync(file,'utf8').replaceAll('\r','')!==encoded)throw Error('Run balcony-survey.mjs --write after checking the changed footprint data.')
