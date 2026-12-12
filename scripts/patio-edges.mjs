// Run after the final door fit. Keep the illustrative dividing walls
// clear of real entrance approaches and the named camera sightlines.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {atSite,roofViews} from '../src/atlas.ts'
import {streetView} from '../src/navigation.ts'
import {walkCourts} from '../src/patio-data.ts'

const root=process.env.FLY_OUTPUT||'public/metro'
const get=name=>JSON.parse(gunzipSync(readFileSync(root+'/'+name+'.bin')))
const atlas=get('index'),yards=get('patios'),grid=new Map()
const index=(x,z)=>Math.floor(x/8)*8192+Math.floor(z/8)
let fronts=0,cameras=0,walls=0,cuts=0
function add(x,z,r){
  const k=index(x,z)
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push([x,z,r])
}
for(const [i,j] of atlas.tiles){
  for(const [x,z,theta,w,kind,door,site] of get(i+'_'+j)[1]){
    const a=theta*.001,dx=Math.sin(a),dz=Math.cos(a)
    fronts++
    for(const d of [0,1.375,2.75])add(x/4+dx*d,z/4+dz*d,1.18)
    if(site<0||atlas.redirects[site]!==undefined)continue
    const item=atSite(atlas,site)
    const start=streetView(item,atlas)
    cameras++
    add(start.x,start.z,2.68)
    const n=Math.ceil(Math.hypot(item.x-start.x,item.z-start.z))
    if(n>75)continue
    for(let i=1;i<n;i++)add(start.x+(item.x-start.x)*i/n,start.z+(item.z-start.z)*i/n,.86)
  }
}
for(const p of roofViews)if(p.street)add(p.item.x,p.item.z,2.68)
function blocks(x,z,u,v){
  const dx=u-x,dz=v-z,d=dx*dx+dz*dz
  for(let i=Math.floor((Math.min(x,u)-3)/8);i<=Math.floor((Math.max(x,u)+3)/8);i++){
    for(let j=Math.floor((Math.min(z,v)-3)/8);j<=Math.floor((Math.max(z,v)+3)/8);j++){
      const pts=grid.get(i*8192+j)
      if(!pts)continue
      for(const [a,b,r] of pts){
        const t=Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/d))
        if((x+t*dx-a)**2+(z+t*dz-b)**2<r*r)return true
      }
    }
  }
  return false
}
for(const [cell,encoded] of Object.entries(yards)){
  const raw=Buffer.from(encoded,'base64'),parts=[]
  let start=0
  walkCourts(cell,encoded,(k,points)=>{
    const end=start+2+2*points.length
    if(!k)walls++
    if(!k&&blocks(...points))cuts++
    else parts.push(raw.subarray(start,end))
    start=end
  })
  if(start!==raw.length)throw Error('Incomplete records in '+cell)
  yards[cell]=Buffer.concat(parts).toString('base64')
}
console.log({fronts,cameras,walls,cuts})
if(cuts){
  if(!process.argv.includes('--apply'))throw Error('Boundary wall crosses an approach')
  writeFileSync(root+'/patios.bin',gzipSync(JSON.stringify(yards),{level:8}))
}
