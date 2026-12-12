import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {groveViews,directory,districtAt,siteLink} from '../src/atlas.ts'
import {atlasPoint,trunkInView} from '../src/navigation.ts'
import {treeProfiles,diameter,treeFamily,bedLevel,inPark,fittedTrunks,trunkRadius,forms,crownSize} from '../src/tree-forms.ts'
import {airBlock} from '../src/air-block.ts'
import {censusTree} from '../src/botany.ts'
import {trunks,twigs,pinnatePalm,fanPalm} from '../src/tree-art.ts'
import {fitTreeBeds} from '../src/tree-beds.ts'

const base=process.env.FLY_OUTPUT||'public/metro'
const atlas=JSON.parse(gunzipSync(readFileSync(base+'/index.bin')))

test('all measured layers follow census counts and park diameters never become pavement levels',()=>{
  const counts=new Array(forms.length).fill(0),grade=[0,0,0,0]
  let park=0,street=0,diameters=0,extended=0,fitCount=0
  const barrios=new Set()
  for(const [i,j,,,length] of atlas.tiles){
    const cell=i+'_'+j
    const packed=treeProfiles(atlas.groves[cell],length)
    assert.equal(packed?.length??0,length)
    if(!length)continue
    for(const p of packed){
      counts[treeFamily(0,p)]++
      if(diameter(p))diameters++
      if(diameter(p)>255)extended++
      if(inPark(p)){
        assert.equal(bedLevel(p),0)
        park++
      }else{
        street++;grade[bedLevel(p)]++
      }
    }
    const curb=fittedTrunks(atlas.treeCurbs[cell])
    const cluster=fittedTrunks(atlas.treeRows[cell])
    for(const [n,[x,z]] of curb){
      assert.ok(n>=0&&n<length&&!inPark(packed[n])&&!cluster.has(n))
      barrios.add(districtAt(atlas,x,z)[0])
      fitCount++
    }
  }
  assert.equal(Object.keys(atlas.groves).length,1299)
  assert.deepEqual([street,park,diameters,extended],[350660,51502,398328,71])
  assert.deepEqual(grade,[975,239436,75226,35023])
  assert.deepEqual([counts[1],counts[2],counts[3],counts[5],counts[12],counts[4]+counts[20]],[16190,12455,31932,150004,5124,7400])
  assert.equal(counts.length,32)
  assert.equal(counts.filter(Boolean).length,32)
  assert.deepEqual([fitCount,barrios.size],[15021,48])
  assert.throws(()=>treeProfiles('AA==',2),/measurements/)
  assert.equal(treeProfiles(undefined,10),undefined)
})

test('the wide park tree preserves its radius and a projected road tree retains its raised bed',()=>{
  const trunk=32768|(1<<13)|(18<<8)|94
  const tree=[208,3,22,0,0,trunk]
  assert.equal(diameter(trunk),350)
  assert.equal(trunkRadius(22,0,trunk),1.75)
  assert.ok(trunkInView({x:102.42,z:1.5,yaw:-Math.PI/2},[tree]))
  const beds=[]
  fitTreeBeds([[1000,0,1084,0,1084,31,1000,31]],[tree,[203,3,6,0,0,(2<<13)|(5<<8)|25]],bed=>beds.push(bed))
  assert.deepEqual(beds.map(b=>b.level),[2])
  assert.ok(crownSize(20,2,.5).width>crownSize(20,21,.5).width*2)
})

test('distant trees use the same fitted curb, cluster and park species as the street',()=>{
  const tile=[[],[],[[9,4,16,0],[9,4,16,0],[15,2,6,0]],[]]
  const data={treeCurbs:{'0_0':[0,100,210]},treeRows:{'0_0':[1,130,220]},
    groves:{'0_0':btoa(String.fromCharCode(31,5,35,3,32,129))}}
  const build=airBlock(tile,data,'0_0',()=>false)
  let reply=build.next()
  while(!reply.done)reply=build.next()
  const {positions:p,colors:c}=reply.value
  assert.deepEqual([p[0],p[2],p[21],p[23],p[42],p[44]],[40,84,52,88,30,4])
  assert.ok(c[1]>c[2]&&c[44]>c[43])
})

test('all 32 visual families have stable stems, cut-out leaves, finite transforms and bounded batches',()=>{
  const before=globalThis.document
  globalThis.document={createElement:()=>createCanvas(4,4)}
  try{
    for(let family=0;family<32;family++){
      const calls=[],batch={add(...args){calls.push(args)}}
      for(const near of [false,true])censusTree(batch,-2200,336,15,0,near,true,family*256+60)
      const fan=family===4,feather=family===20
      const slot=fan||feather?3:family===3?1:family===12?2:0
      assert.equal(calls[0][0],trunks[slot])
      assert.equal(calls[0][4],.3)
      assert.ok(calls.length<=34)
      const leaf=fan?fanPalm:feather?pinnatePalm:twigs
      const spray=calls.find(c=>c[0]===leaf)
      assert.ok(spray[11].map&&spray[11].alphaTest>0)
      for(const c of calls)assert.ok([...c.slice(1,7),...c.slice(8,11)].every(Number.isFinite))
    }
  }finally{globalThis.document=before}
})

test('grove links, filtered search and plane approaches agree on all locations',()=>{
  const find=directory(atlas)
  assert.equal(find.search('Arboledas').length,16)
  assert.equal(find.search('Árboles Jacaranda').length,2)
  assert.equal(find.search('Arbolado Palermo').length,4)
  for(const {item,id} of groveViews){
    assert.deepEqual(find.search(id),[item])
    assert.deepEqual(siteLink(atlas,'#'+id.toLowerCase()),item)
    assert.ok(item.note.includes(districtAt(atlas,item.x,item.z)[0]),id)
    const {state}=atlasPoint(item,1.75,atlas)
    assert.deepEqual([state.x,state.z,state.yaw,state.pitch],item.view)
    assert.equal(state.y,item.eye)
    for(const y of [135,700,3000])assert.equal(atlasPoint(item,y,atlas).state.y,y)
  }
})
