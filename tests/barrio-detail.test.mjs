import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {Group,Matrix4} from 'three'
import {barrioViews,directory,districtAt,sector,siteLink} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {clearTerrace,terraceGarden,terracePlan,terraceVolume} from '../src/azoteas.ts'
import {edge,use} from '../src/elevations.ts'
import {hit,initial} from '../src/flight.ts'
import {house} from '../src/houses.ts'
import {Batch,random} from '../src/shapes.ts'
import {curbAccess} from '../src/curb-access.ts'
import {balconies} from '../src/upper-floors.ts'
import {metroClearance} from '../src/metrobus.ts'
import {julioPavement} from '../src/nueve.ts'
import borders from '../src/plaza-borders.json' with {type:'json'}

const root=process.env.FLY_OUTPUT||'public/metro'
const atlas=JSON.parse(gunzipSync(readFileSync(root+'/index.bin')))
test('Barrio a barrio has three playable, searchable views in each district',()=>{
  const index=directory(atlas)
  assert.equal(barrioViews.length,144)
  for(const [i,suffix] of ['',' terrazas',' plazas'].entries()){
    const items=index.search('Barrio a barrio'+suffix)
    assert.equal(items.length,48)
    const seen=new Set()
    for(const p of items){
      const area=districtAt(atlas,p.x,p.z)[0]
      assert.ok(p.note.includes(area))
      seen.add(area)
      assert.equal(siteLink(atlas,'#'+p.lookout.toLowerCase()),p)
      assert.equal(index.search(p.lookout)[0],p)
      assert.ok(index.search('Barrio a barrio'+suffix+' '+area).includes(p))
      const {state,scout}=atlasPoint(p,1.75,atlas)
      assert.ok(scout)
      assert.deepEqual([state.x,state.z,state.yaw,state.pitch],p.view)
      assert.ok(i===1?state.y>10&&state.pitch<0:state.y>=1.75)
    }
    assert.equal(seen.size,48)
  }
})

test('planted borders belong to one tile and stay clear of transit across all barrios',()=>{
  const tiles=new Set(atlas.tiles.map(([i,j])=>i+'_'+j)),all=new Set(),seen=new Set()
  for(const [cell,row] of Object.entries(borders)){
    assert.ok(tiles.has(cell)&&row.length%4===0)
    for(let i=0;i<row.length;i+=4){
      const x=row[i]/100,z=row[i+1]/100
      assert.equal(cell,sector(x,z))
      assert.ok(!metroClearance(x,z,6)&&!julioPavement(x,z,8))
      assert.ok([0,1,2].includes(row[i+3])&&Math.abs(row[i+2])<=3142)
      assert.ok(!all.has(x+'/'+z))
      all.add(x+'/'+z)
      seen.add(districtAt(atlas,x,z)[0])
    }
  }
  assert.equal(seen.size,48)
  assert.ok(all.size>9000)
})

test('terraces clear lightwells, schools, tiled roofs, pools and the Villa Luro stair head',()=>{
  const o={x:0,z:0,h:6,w:10,d:10,outline:[12,3,-10,-10,-10,10,10,10,10,-10],
    elevation:{kind:use.house},foundation:10}
  const plan=terracePlan(o)
  assert.deepEqual([plan.x,plan.z],[0,0])
  for(const patch of [{terrace:true},{roof:{}},{elevation:{kind:use.industry}},
    {elevation:{kind:use.house,school:0}},{courts:[[0,0,-4,-4,-4,4,4,4,4,-4]]}]){
    assert.equal(terracePlan({...o,...patch}),undefined)
  }
  const head={x:-11306.375,z:2758.125}
  assert.equal(clearTerrace('-30_7',head,16.75),false)
  assert.equal(clearTerrace('-30_7',head,19.5),true)
  const cover=terraceVolume(plan,o),ground={height:()=>10}
  const collision=y=>hit({...initial(),x:100,z:100,y},[{...cover,x:100,z:100}],ground)
  assert.equal(collision(3),null)
  assert.equal(collision(8),'Building')
  assert.equal(collision(11),null)
})

test('air and near passes preserve entry side, garden dimensions and garage apron',()=>{
  for(const x of [4,25,36,48]){
    const run=aerial=>{
      const rows=[],access=curbAccess([[2*x+5,6]])
      house(9,1234,69,'#a77',0,random(x),(...box)=>rows.push(box),()=>{},()=>{},
        {x,z:0,home:0,access,dx:1,dz:0,wall:5.5,plant:()=>{},yard:4.2,aerial})
      return rows
    }
    const near=run(false),air=run(true)
    assert.ok(air.length>4&&air.length<near.length/2)
    for(const y of [.117,.178])assert.deepEqual(air.find(b=>b[1]===y),near.find(b=>b[1]===y))
    assert.equal(air.find(b=>b[1]===.191)[0],near.find(b=>b[1]===.191)[0])
  }
})

test('roof plants follow the building foundation in one batch and balcony slabs persist in flight',()=>{
  const previous=globalThis.document
  try{
    globalThis.document={createElement:()=>createCanvas(1,1)}
    const b=new Batch(),group=new Group(),m=new Matrix4()
    b.foundation=18
    for(let i=0;i<5;i++)for(const near of [false,true])
      terraceGarden(b,{x:i*9,z:0,a:.6,seed:i<<8},6,near)
    b.mount(group)
    assert.equal(group.children.filter(m=>m.material.map).length,1)
    for(const mesh of group.children){
      assert.ok(mesh.userData.founded)
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,m)
        assert.ok(m.elements.every(Number.isFinite)&&m.elements[13]>=24&&m.elements[13]<27)
      }
    }
    function slabs(air){
      const rows=[],batch=new Batch()
      batch.box=(...row)=>{if(row[4]===.188)rows.push(row)}
      balconies(batch,10,8,.4,9,24,8,use.apartments,edge.street,21,'#e7dac7',true,air)
      return rows
    }
    assert.equal(slabs(true).length,7)
    assert.deepEqual(slabs(true),slabs(false))
  }finally{
    if(previous===undefined)delete globalThis.document
    else globalThis.document=previous
  }
})
