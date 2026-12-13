// Inspect the real worker output, including landmark exclusions and holes.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import {districtAt,sector,contains} from '../src/atlas.ts'
import {complete} from '../src/stream-work.ts'
import {basins} from '../src/basins.ts'
import {housingRows} from '../src/house-edges.ts'
import {use} from '../src/elevations.ts'
import {clearTerrace,terraceKey} from '../src/azoteas.ts'
import plots from '../src/plaza-borders.json' with {type:'json'}
const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const atlas=load('index')
for(const key of ['motor','walls','rooftops'])atlas[key]=load(key)
const app=await createServer({configFile:false,server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true}})
const {buildingSteps,sectorSeed}=await app.ssrLoadModule('/src/sectors.ts')
await app.close()
const counts=new Map(atlas.districts.map(([name])=>[name,{homes:0,upper:0,terraces:0,borders:0}]))
const cameras=process.argv.includes('--candidates')?[]:null
const gardens=[],grid=new Map()
const bin=(x,z)=>Math.floor(x/24)*4096+Math.floor(z/24)
for(const [cell,rows] of Object.entries(plots)){
  for(let j=0;j<rows.length;j+=4){
    const x=rows[j]/100,z=rows[j+1]/100
    assert.equal(cell,sector(x,z))
    counts.get(districtAt(atlas,x,z)[0]).borders++
  }
}
for(const [i,j] of atlas.tiles){
  const id=i+'_'+j,tile=load(id)
  const {solids}=complete(buildingSteps(tile,atlas,sectorSeed(id),id))
  const fronts=housingRows(tile[1],atlas,id).filter(r=>r[4]===1&&r[6]<0&&r[8]&&r[3]>=7)
  const pools=basins(atlas,id)
  for(const [x,z] of fronts){
    const area=counts.get(districtAt(atlas,x/4,z/4)?.[0])
    if(area)area.homes++
  }
  for(const o of solids){
    const g=o.azotea,upper=o.elevation?.homes?.some(Boolean)
    if(!g&&!upper)continue
    const name=districtAt(atlas,o.x,o.z)?.[0],area=counts.get(name)
    if(!area)continue
    if(upper)area.upper++
    if(!g||pools?.some(([h,u,v])=>h===o.h*4&&u===o.x*8&&v===o.z*8))continue
    assert.ok(!o.roof&&o.elevation?.school===undefined)
    assert.ok([use.house,use.apartments,use.office].includes(o.elevation.kind))
    for(const u of [-2.15,2.15])for(const v of [-1.73,1.73]){
      const x=g.x+u*Math.cos(g.a)+v*Math.sin(g.a),z=g.z-u*Math.sin(g.a)+v*Math.cos(g.a)
      assert.ok(contains(o.outline,2,x,z)&&!o.courts?.some(p=>contains(p,2,x,z)))
    }
    const site={name,id,g,h:o.h,p:o.outline.slice(2),area}
    gardens.push(site)
    const key=bin(g.x,g.z)
    if(!grid.has(key))grid.set(key,[])
    grid.get(key).push(site)
    if(cameras){
      const dist=r=>Math.hypot(g.x-r[0]/4,g.z-r[1]/4)
      const f=fronts.filter(r=>r[5]&&r[3]>27&&r[8]>=20&&!(r[13]>>3)&&!r[9]&&
        Math.abs(r[8]/4-o.h)<.5&&dist(r)<17).sort((a,b)=>dist(a)-dist(b))[0]
      site.f=f
    }
  }
}
// A smaller stair head or penthouse may be superimposed on a surveyed
// slab. These sections can be owned by the next sector across a seam.
function overlaps(p,x,z){
  if(contains(p,3,x*2,z*2))return true
  for(let i=3,j=p.length-2;i<p.length;j=i,i+=2){
    const a=p[j]/4,b=p[j+1]/4,dx=p[i]/4-a,dz=p[i+1]/4-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
    if((a+t*dx-x)**2+(b+t*dz-z)**2<3**2)return true
  }
  return false
}
for(const [i,j] of atlas.tiles)for(const p of load(i+'_'+j)[0]){
  let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
  for(let k=3;k<p.length;k+=2){
    l=Math.min(l,p[k]/4);r=Math.max(r,p[k]/4);b=Math.min(b,p[k+1]/4);t=Math.max(t,p[k+1]/4)
  }
  for(let u=bin(l-3,0);u<=bin(r+3,0);u+=4096)for(let v=bin(0,b-3);v<=bin(0,t+3);v++){
    for(const site of grid.get(u+v)||[]){
      const {g,h}=site
      if(p[0]/4<h||g.x<l-3||g.x>r+3||g.z<b-3||g.z>t+3)continue
      if(h===p[0]/4&&site.p.length===p.length-3&&site.p.every((c,j)=>c===p[j+3]/2))continue
      if(overlaps(p,g.x,g.z))site.blocked=true
    }
  }
}
const skip={}
for(const {name,id,g,h,area,blocked,f} of gardens){
  if(blocked){
    const rows=skip[id]??=[]
    rows.push(terraceKey(g,h))
  }else{
    area.terraces++
    cameras?.push({name,id,g,h,f})
  }
}
const file='src/roof-clearance.json'
if(process.argv.includes('--write'))writeFileSync(file,JSON.stringify(skip)+'\n')
else{
  assert.deepEqual(skip,JSON.parse(readFileSync(file)),'Regenerate the rooftop clearance list')
  for(const {g,h,id,blocked} of gardens)assert.equal(clearTerrace(id,g,h),!blocked)
}
console.table(Object.fromEntries(counts))
for(const field of ['homes','upper','terraces','borders']){
  const values=Array.from(counts.values(),c=>c[field])
  console.log(field,values.reduce((a,b)=>a+b),values.filter(Boolean).length,'barrios')
  if(field==='borders'||field==='terraces')assert.ok(values.every(Boolean))
}
if(cameras){
  mkdirSync('.geo',{recursive:true})
  writeFileSync('.geo/barrio-candidates.json',JSON.stringify(cameras))
}
