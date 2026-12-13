import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {contains,directory,districtAt,siteLink} from '../src/atlas.ts'
import {devotoHomes} from '../src/devoto-gardens.ts'
import {casaPlans,houseProfile,streetCap,upperRooms} from '../src/devoto-tejados.ts'
import {individualHouse} from '../src/devoto-fachadas.ts'
import {facadeBays} from '../src/devoto-vanos.ts'
import {villaRoofs,villaDoors,nextVillaDoor} from '../src/devoto-paseos.ts'
import {curbAccess} from '../src/curb-access.ts'
import {gardenSample} from '../src/garden-planting.ts'
import {heightOnRoof} from '../src/roof-profile.ts'
import {atlasPoint} from '../src/navigation.ts'
import {hit,initial} from '../src/flight.ts'

const load=k=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+k+'.bin')))
const data=load('index')
data.corners=load('corners')
const cells=new Map()
function tile(cell){
  if(!cells.has(cell))cells.set(cell,load(cell))
  return cells.get(cell)
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' vs '+b)
const homes=devotoHomes
const area=new Set(homes.map(p=>p.cell))
const fitted=homes.flatMap(p=>{
  const r=houseProfile(p.id)?.roof
  return r?[{...r,id:p.id}]:[]
})

test('Tejados de Devoto descends to each exact street address and preserves the block and original city tours',()=>{
  const {search}=directory(data)
  assert.equal(search('Tejados').length,16)
  assert.ok(search('Tejados Villa Devoto').some(p=>p.lookout==='J02'))
  assert.equal(search('Devoto desde arriba').length,26)
  assert.deepEqual(search('Tejados de Devoto'),villaRoofs)
  assert.deepEqual(search('Techos de Villa Devoto Vallejos'),villaRoofs.filter(p=>p.label.startsWith('Vallejos ')))
  assert.equal(villaRoofs.length,236)
  for(const [i,p] of villaRoofs.entries()){
    const q=homes[i]
    assert.equal(p.lookout,q.id+'R')
    assert.equal(p.label,q.address)
    assert.equal(districtAt(data,p.x,p.z)[0],'Villa Devoto')
    assert.equal(nextVillaDoor(p.lookout),villaDoors[i])
    assert.equal(siteLink(data,'#'+p.lookout.toLowerCase()),p)
    assert.equal(search(p.lookout)[0],p)
    const {state:s}=atlasPoint(p,1.75,data)
    assert.ok(s.y>=6&&s.y<24&&s.pitch<0)
    near((q.x-s.x)*Math.cos(s.yaw)+(q.z-s.z)*Math.sin(s.yaw),0)
    assert.ok(Math.hypot(q.x-s.x,q.z-s.z)>q.depth+4)
  }
})

test('Every street study retains its observed bay order, its house number and the same openings in low flight',()=>{
  assert.equal(casaPlans.size,236)
  let gardens=0,recessed=0
  for(const p of homes){
    const m=casaPlans.get(p.id)
    const ground=facadeBays(m.ground,p.w)
    assert.deepEqual(ground.map(b=>b.kind),m.ground)
    assert.ok(ground.every(b=>b.span>.5&&Math.abs(b.x)+b.span*.5<=p.w/2))
    const check=(x,y,z,w,h,d,col,rx=0,rz=0)=>{
      assert.ok(Number.isFinite(x+y+z+w+h+d+rx+rz)&&w>0&&h>0&&d>0&&col,p.id)
      assert.ok(Math.abs(x)+Math.abs(w*Math.cos(rz))*.5<=p.w*.5+.089,p.id)
    }
    const up=houseProfile(p.id)?.up
    if(up)recessed++
    if(p.depth)gardens++
    const street=new Set()
    for(const low of [false,true]){
      const access=curbAccess(),numbers=[]
      const source=tile(p.cell)[1].find(f=>f[10]===p.lot&&f[4]===1&&f[2]===p.t)
      assert.ok(source,p.id)
      const ctx={...p,access,low,plant:check,dx:Math.cos(p.t*.001),dz:-Math.sin(p.t*.001),
        wall:p.h,yard:p.depth,surface:gardenSample(p.cell,p.k)}
      let openings=0,setback=false
      const panel=(x,y,v,w,h,k,alt=false)=>{
        check(x,y,v,w,h,.019,k)
        if(up&&y>p.h&&v<0)setback=true
        const id=[x,y,v,w,h,k,alt].join('/')
        if(low)assert.ok(street.has(id),p.id+' '+id)
        else street.add(id)
        openings++
      }
      assert.ok(individualHouse(p,p.w,source[5],ctx,check,panel,(u,y,v,w,h,n)=>numbers.push(n)))
      assert.ok(openings>0,p.id)
      if(up)assert.ok(setback,p.id)
      assert.deepEqual(numbers,low?[]:[String(source[5])],p.id)
      assert.equal(access.gardens,p.depth?1:0)
      for(const [j,bay] of ground.entries())if(bay.garage||m.drive?.includes(j)){
        assert.ok(access.blocks(ctx.x+bay.x*ctx.dx-ctx.dz*(p.depth+2),ctx.z+bay.x*ctx.dz+ctx.dx*(p.depth+2),true),p.id)
      }
    }
  }
  assert.equal(gardens,101)
  assert.equal(recessed,11)
  assert.ok(casaPlans.get('DV008').details.includes('greenAwning'))
  assert.ok(casaPlans.get('DV013').details.includes('twinDormer'))
  assert.equal(casaPlans.get('DV057').ground.filter(q=>q==='archedDoor').length,3)
})

test('Pitched sections stay within the surveyed wall and follow the same height along all four faces',()=>{
  assert.equal(fitted.length,46)
  for(const r of fitted){
    const row=tile(r.cell)[0][r.n]
    const {shape}=streetCap(r.cell,r.n,row)
    assert.equal(shape.rise,r.rise)
    assert.equal(streetCap(r.cell,r.n,[...row.slice(0,3),row[3]+1,...row.slice(4)]),undefined)
    for(const f of shape.faces){
      const q=f.map(k=>shape.points[k])
      const [x,y,z]=[0,1,2].map(i=>q.reduce((s,p)=>s+p[i],0)/q.length)
      near(heightOnRoof(shape,x,z),y)
      for(const [j,[x,,z]] of q.entries()){
        const [u,,v]=q[(j+1)%q.length]
        for(let k=0;k<16;k++)assert.ok(contains(row,3,2*(x+(u-x)*k/16),2*(z+(v-z)*k/16)),r.id)
      }
    }
  }
})

test('Restored upper rooms follow recorded floor counts and have low roof sections beneath them',()=>{
  const rooms=[...area].flatMap(c=>upperRooms(c)??[])
  assert.equal(rooms.length,15)
  assert.equal(rooms.filter(p=>p.roof).length,7)
  for(const room of rooms){
    const p=homes.find(p=>p.id===room.id)
    const [walls,rows]=tile(p.cell)
    const count=rows.find(f=>f[10]===p.lot&&f[4]===1&&f[2]===p.t)[11]>>5
    assert.equal(Math.round(room.h/2.75),count)
    assert.ok(room.h>p.h)
    for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){
      const [a,b,,d]=room.corners
      const coord=k=>2*(a[k]+(b[k]-a[k])*i/10+(d[k]-a[k])*j/10)
      assert.ok(walls.some(r=>r[0]===11&&contains(r,3,coord(0),coord(2))),room.id)
    }
  }
})

function finish(job){let r=job.next();while(!r.done)r=job.next();return r.value}
test('The streaming shell, flight collisions and distant aircraft mesh share every new ridge',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {buildingSteps,sectorSeed}=await server.ssrLoadModule('/src/sectors.ts')
    const {airBlock}=await server.ssrLoadModule('/src/air-block.ts')
    const atlas={...data,walls:load('walls'),rooftops:load('rooftops')}
    let raised=0,upper=0
    for(const cell of area){
      const cap=fitted.filter(q=>q.cell===cell),rooms=upperRooms(cell)??[]
      if(!cap.length&&!rooms.length)continue
      const {solids}=finish(buildingSteps(tile(cell),atlas,sectorSeed(cell),cell))
      const {positions}=finish(airBlock(tile(cell),atlas,cell,()=>false))
      const [ox,oz]=cell.split('_').map(k=>+k*384*4)
      for(const q of [...cap,...rooms]){
        const shape=q.shape??q.roof??(q.n!==undefined?streetCap(cell,q.n,tile(cell)[0][q.n]).shape:undefined)
        const h=q.height??q.h
        const s=solids.find(s=>s.h===h&&(q.n===undefined?s.x===q.x&&s.z===q.z:s.outline?.[2]===q.key[0]/2&&s.outline[3]===q.key[1]/2))
        assert.ok(s,q.id)
        if(q.n===undefined)upper++
        if(!shape)continue
        assert.deepEqual(s.roof,shape,q.id)
        const [x,y,z]=shape.points[4]
        const v={...initial(),x,z,y:h+y+.88}
        assert.equal(hit(v,[s]),'Building',q.id)
        assert.equal(hit({...v,y:h+y+.93},[s]),null,q.id)
        let present=false
        for(let j=0;j<positions.length;j+=3)if(positions[j]+ox===Math.round(x*4)&&
          positions[j+1]===Math.round((h+y)*16)&&positions[j+2]+oz===Math.round(z*4)){present=true;break}
        assert.ok(present,q.id)
        raised++
      }
    }
    assert.equal(raised,53)
    assert.equal(upper,15)
  }finally{await server.close()}
})
