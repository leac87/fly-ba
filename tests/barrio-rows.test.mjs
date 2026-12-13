import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {contains,directory,districtAt,siteLink} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {parcelPicker} from '../src/parcel-view.ts'
import {rowStudies,aboveRows,frontageStudies,blockStudies,frontageStudy,nextOnBlock} from '../src/barrio.ts'
import {houseElevation} from '../src/barrio-homes.ts'
import {flightRow} from '../src/barrio-air.ts'
import {riverTowers,riverVolume} from '../src/barrio-river.ts'
import {devotoHouses} from '../src/villa-trim.ts'
import {housingRows,upperHouses} from '../src/house-edges.ts'
import {use} from '../src/elevations.ts'

const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const atlas=load('index')
atlas.corners=load('corners')
const {search}=directory(atlas)
const map=new Map()
function tile(cell){
  if(!map.has(cell))map.set(cell,load(cell))
  return map.get(cell)
}
const parts=new Set(atlas.tiles.map(([i,j])=>i+'_'+j))
function clear(view,eye,id,parcel){
  const [x,z,yaw]=view
  const pick=parcel&&parcelPicker({x,z,yaw},undefined,atlas)
  for(let i=Math.floor(x/384)-1;i<=Math.floor(x/384)+1;i++)
    for(let j=Math.floor(z/384)-1;j<=Math.floor(z/384)+1;j++){
      const key=i+'_'+j
      if(!parts.has(key))continue
      pick?.consider(tile(key)[1])
      for(const p of tile(key)[0]){
        if(p[0]/4+.9<eye)continue
        assert.equal(contains(p,3,x*2,z*2),false,id+' in '+key)
      }
    }
  if(pick)assert.equal(pick.selected()?.[10],parcel,id+' archive')
}

test('Casas places a separate surveyed elevation at each of 500 additional addresses',()=>{
  const previous=new Set([...frontageStudies,...blockStudies].map(p=>p.parcel).concat(Object.keys(devotoHouses)))
  assert.equal(rowStudies.length,500)
  assert.equal(new Set(rowStudies.map(p=>p.parcel)).size,500)
  assert.equal(new Set(rowStudies.map(p=>p.barrio)).size,48)
  assert.equal(search('Casas').length,500)
  assert.equal(search('Casas Villa Devoto').length,88)
  const cells=new Map()
  for(const [i,p] of rowStudies.entries()){
    assert.equal(p.id,'PH'+String(i+1).padStart(3,'0'))
    assert.ok(!previous.has(p.parcel),p.id)
    assert.equal(p.barrio,districtAt(atlas,p.x,p.z)?.[0],p.id)
    assert.equal(frontageStudy(-1,p.parcel,p.road,p.x,p.z),p)
    assert.equal(frontageStudy(-1,p.parcel,p.road,p.x+.25,p.z),undefined)
    if(!cells.has(p.cell))cells.set(p.cell,housingRows(tile(p.cell)[1],atlas,p.cell))
    const found=cells.get(p.cell).filter(r=>r[10]===p.parcel&&r[7]===p.road&&r[2]===p.angle&&Math.abs(r[0]/4-p.x)<.025&&Math.abs(r[1]/4-p.z)<.025)
    assert.equal(found.length,1,p.id)
    const row=found[0]
    assert.equal(row[4],1,p.id)
    assert.equal(row[6],-1,p.id)
    assert.equal(row[8]/4,p.height,p.id)
    assert.equal(row[5],+p.address.split(' ').at(-1),p.id)
    assert.ok(Math.abs(row[3]/4-.23-p.width)<.01,p.id)
    assert.deepEqual(search(p.id),[siteLink(atlas,'#'+p.id.toLowerCase())])
    assert.ok(search(p.address).some(item=>item.lookout===p.id),p.id)
    clear(p.view,1.75,p.id,p.parcel)
  }
})

test('Aerial approaches clear the opposite buildings and lead back to the correct street',()=>{
  assert.equal(search('Casas desde arriba').length,62)
  assert.equal(search('Casas desde arriba Devoto').length,11)
  assert.equal(search('Torres River View')[0].lookout,'PH500A')
  assert.equal(siteLink(atlas,'#PH002A'),undefined)
  for(const item of aboveRows){
    const id=item.lookout,home=nextOnBlock(atlas,id)
    assert.deepEqual(search(id),[item])
    assert.deepEqual(siteLink(atlas,'#'+id.toLowerCase()),item)
    assert.equal(home.lookout,id.slice(0,-1))
    const {state}=atlasPoint(item,1.75,atlas)
    assert.equal(state.y,item.eye)
    assert.ok(state.y>=3.5)
    assert.deepEqual([state.x,state.z,state.yaw,state.pitch],item.view)
    clear(item.view,item.eye,id)
  }
  for(const area of new Set(rowStudies.map(p=>p.barrio))){
    const walk=rowStudies.filter(p=>p.barrio===area)
    assert.deepEqual(search('Casas '+area).map(d=>d.lookout),walk.map(p=>p.id),area)
    for(const [i,p] of walk.entries()){
      const next=nextOnBlock(atlas,p.id)
      assert.equal(next.lookout,walk.length===1?p.id+'A':walk[(i+1)%walk.length].id,p.id)
    }
  }
})

test('Detailed entrances, clear driveways and lighter geometry share one parcel plan',()=>{
  let close=0,air=0
  for(const p of rowStudies){
    const {profile:f,id,height:h,width:w}=p
    for(const bays of [f.street,f.up]){
      let right=0
      for(const [,centre,width] of bays){
        assert.ok(centre-width/2>=right&&centre+width/2<=100&&width>0,id)
        right=centre+width/2
      }
    }
    assert.equal(f.up.length>0,h>=5,id)
    const check=(x,y,z,w,h,d,ink)=>{
      assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0&&ink,id)
    }
    let plate=0,reserved=0,count=0
    houseElevation(p,w,+p.address.split(' ').at(-1),{reserve(){reserved++}},{
      box(...args){check(...args);close++},oval:check,panel(){},
      sign(x,y,z,w,h,label){assert.equal(label,p.address.split(' ').at(-1));plate++}
    })
    assert.equal(plate,1,id)
    assert.equal(reserved,f.street.filter(([k])=>['garage','slats','fold'].includes(k)).length,id)
    flightRow({box(...args){check(...args);count++}},atlas,p)
    assert.ok(count>3,id)
    air+=count
  }
  assert.ok(air<close*.18)
})

test('The upper wall swatch survives a revisit and never spills onto shops or a listed property',()=>{
  const home=[0,0,0,32,1,123,-1,9,22,0,'0-000-123',65]
  const cell={homeHints:{check:'4'}}
  const match=upperHouses([home],cell,'check')
  const coat={}
  assert.equal(match(0,0,1,0,8,use.house,coat),25)
  const first=coat.paint
  assert.ok(first?.isColor)
  assert.equal(match(0,0,1,0,8,use.listed,coat),19)
  assert.equal(coat.paint,undefined)
  assert.equal(upperHouses([home],cell,'check')(0,0,1,0,8,use.house,coat),25)
  assert.equal(coat.paint,first)
  const mixed=upperHouses([home,[8,0,0,12,4,125,73,9,22,0,'0-000-125']],{homeHints:{check:'40'}},'check')
  assert.equal(mixed(0,0,1,0,8,use.house,coat),0)
  assert.equal(coat.paint,undefined)
})

test('All 500 actual streamed fronts have a plate at their mapped door',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const mock=new Proxy({},{get:()=>()=>{}}),cache=new Map()
    for(const p of rowStudies){
      if(!cache.has(p.cell))cache.set(p.cell,layoutFrontages(mock,tile(p.cell)[1],atlas,[],p.cell).signs)
      const nearby=cache.get(p.cell).filter(s=>s.site===-1&&s.h<.3&&s.name===p.address.split(' ').at(-1)&&Math.hypot(p.x-s.x,p.z-s.z)<p.width*.5+.5)
      assert.equal(nearby.length,1,p.id)
    }
  }finally{await server.close()}
})

test('River View keeps both stepped towers and their surveyed roof levels',()=>{
  const parts=tile('4_0')[0].filter(p=>riverVolume(p[3],p[4],p[0]/4))
  assert.deepEqual(parts.map(p=>p[0]/4).sort((a,b)=>a-b),[79,79,79.5,79.5,92.75,93,98.75,99])
  const high=[0,0],windowRows=[new Set(),new Set()]
  riverTowers({box(x,y,z,w,h,d,color){
    const i=+(x>1720)
    high[i]=Math.max(high[i],y+h/2)
    if(h===1.47)windowRows[i].add(y)
    assert.ok(color&&Math.min(w,h,d)>0)
  }},atlas)
  assert.deepEqual(windowRows.map(s=>s.size),[30,30])
  assert.deepEqual(high.map(n=>+n.toFixed(1)),[99,98.8])
})
