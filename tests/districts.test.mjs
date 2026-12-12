import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {loadImage,createCanvas} from '@napi-rs/canvas'
import pages from '../src/province-pages.json' with {type:'json'}
import {districtMesh,districtMaterial,districtRange,districts} from '../src/districts.ts'
import {airBlock} from '../src/air-block.ts'
import {complete} from '../src/stream-work.ts'
import {initial} from '../src/flight.ts'
import {roofPaint} from '../src/roof-profile.ts'

const folder=process.env.FLY_OUTPUT||'public/metro'
const read=id=>JSON.parse(gunzipSync(readFileSync(folder+'/'+id+'.bin')))
const square=[24,2,4,0,0,0,80,80,80,80,0]
const tile=[[square],[],[]]
const simple=()=>complete(airBlock(tile,{},'0_0',()=>false))

test('from the air a surveyed terrace stays level, keeps its paint and opens into the court',()=>{
  const atlas={elevation:{height:()=>12.5},rooftops:{'0_0':[btoa(String.fromCharCode(2)),{}]},
    lightwells:{'0_0':{0:[[20,20,60,20,60,60,20,60]]}}}
  const block=complete(airBlock(tile,atlas,'0_0',()=>false))
  const mesh=districtMesh('0_0',block,districtMaterial().mat)
  const v=n=>new T.Vector3().fromBufferAttribute(mesh.geometry.getAttribute('position'),n).applyMatrix4(mesh.matrix)
  const tint=new T.Color(roofPaint[2])
  assert.deepEqual([...block.colors.slice(0,3)],tint.toArray().map(c=>Math.round(255*c*.9)))
  let area=0
  for(let k=0;k<block.index.length;k+=3){
    const [a,b,c]=Array.from(block.index.subarray(k,k+3),v)
    if(Math.min(a.y,b.y,c.y)!==18.5)continue
    area+=b.sub(a).cross(c.sub(a)).y*.5
  }
  assert.equal(area,20*20-10*10)
  assert.ok(mesh.userData.founded)
  assert.equal(block.span.length,24)
  assert.equal(complete(airBlock(tile,atlas,'0_0',()=>true)).index.length,0)
})

test('a terracotta roof in a negative sector preserves the measured ridge and boundaries',()=>{
  const id='-1_-1',row=[24,0,3,-80,-80,-80,-40,-40,-40,-40,-80]
  const shape=[[5000,5000,2470],[[0,1,4],[1,2,4],[2,3,4],[3,0,4]]]
  const atlas={rooftops:{[id]:[btoa(String.fromCharCode(35)),{0:shape}]}}
  const block=complete(airBlock([[row],[],[]],atlas,id,()=>false))
  const m=districtMesh(id,block,districtMaterial().mat)
  const peak=new T.Vector3().fromBufferAttribute(m.geometry.getAttribute('position'),4).applyMatrix4(m.matrix)
  assert.ok(peak.distanceTo(new T.Vector3(-15,8.47,-15))<.032)
  assert.equal(block.index.length,36)
  assert.equal(block.span.length,13)
})

test('census crowns respect relocated and removed trees including clear sports fields',()=>{
  const atlas={treeBanks:{'0_0':[[20,10,44,66],[50,30]]},
    fields:{exclude:{'0_0':[[80,20]]},crowns:{'0_0':[[2,6,9,1]]}}}
  const trees=[[20,10,8,2],[50,30,10,0],[80,20,11,1]]
  const b=complete(airBlock([[],[],trees],atlas,'0_0',()=>false))
  assert.deepEqual([...b.positions.slice(0,3)],[88,128,132])
  assert.equal(b.span.length,14)
  assert.ok(b.span.every(n=>n>=128))
  assert.equal(b.index.length,60)
})

test('late worker replies cannot replace a new neighborhood and hidden meshes return on departure',async()=>{
  const group=new T.Group(),pending=[],hidden=[],near=new Set(),s={...initial(),x:50,z:30,y:700}
  const layer=districts(group,{},new Set(['0_0','33_0']),id=>hidden.push(id),()=>false,false,
    id=>new Promise(done=>pending.push({id,done})))
  const refresh=()=>layer.refresh(s,()=>0,near,()=>0)
  const tick=()=>layer.step(Infinity,()=>false)
  refresh();tick()
  assert.equal(pending[0].id,'0_0')
  s.x=33*384+50;refresh();tick()
  assert.equal(pending[1].id,'33_0')
  pending[0].done(simple());pending[1].done(simple())
  await Promise.resolve()
  tick()
  assert.deepEqual(hidden,['33_0'])
  assert.equal(group.children.length,1)
  const item=group.children[0]
  assert.ok(item.visible&&item.receiveShadow&&item.castShadow&&item.customDepthMaterial)
  assert.ok(layer.shadows(s))
  assert.ok(!layer.shadows(s))
  near.add('33_0')
  layer.hideNear('33_0')
  assert.ok(!item.visible)
  near.clear();refresh()
  assert.ok(item.visible)
  let disposed=false
  item.geometry.addEventListener('dispose',()=>disposed=true)
  s.y=3;refresh()
  assert.ok(disposed&&!layer.has('33_0'))
  assert.equal(group.children.length,0)
  assert.equal(districtRange(42),0)
  assert.equal(districtRange(3000),0)
  assert.ok(districtRange(700)>1650&&districtRange(700,true)<1200)
})

test('distant pages cover the three land borders while leaving CABA and open water clear',async()=>{
  const files=readdirSync(folder+'/overview').filter(n=>n.startsWith('p'))
  assert.deepEqual(files.sort(),pages.map(([i,j])=>'p'+i+'_'+j+'.webp').sort())
  const atlas=read('index'),cache=new Map()
  async function alpha(x,z){
    const i=Math.floor(x/6144),j=Math.floor(z/6144),path='p'+i+'_'+j+'.webp'
    if(!files.includes(path))return 0
    if(!cache.has(path)){
      const img=await loadImage(readFileSync(folder+'/overview/'+path))
      assert.equal(img.width,1024);assert.equal(img.height,1024)
      const ctx=createCanvas(1024,1024).getContext('2d')
      ctx.drawImage(img,0,0);cache.set(path,ctx)
    }
    return cache.get(path).getImageData(Math.floor(x/6)-i*1024,Math.floor(z/6)-j*1024,1,1).data[3]
  }
  for(const [i,j] of atlas.tiles)assert.equal(await alpha((i+.5)*384,(j+.5)*384),0)
  for(const [x,z] of [[-19200,-3000],[-13900,-12200],[-800,14800]])assert.equal(await alpha(x,z),255)
  for(const [x,z] of [[8800,1100],[5000,-11500],[-2600,-12300]])assert.equal(await alpha(x,z),0)
})
