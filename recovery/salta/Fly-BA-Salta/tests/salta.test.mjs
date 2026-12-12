import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import * as T from 'three'
import {saltaFacade,saltaLot} from '../src/salta.ts'
import {lip,half,shoulder,saltaIron} from '../src/salta-iron.ts'
import {Batch} from '../src/shapes.ts'

const row=[-798,5454,-1596,39,1,668,-1,939,90,0,saltaLot,259]
function build(air=false){
  const b=new Batch(),group=new T.Group()
  b.foundation=7.125
  const before=globalThis.document,path=globalThis.Path2D
  globalThis.document={createElement:()=>createCanvas(1,1)}
  globalThis.Path2D=Path2D
  try{saltaFacade(b,row,group,air);b.mount(group)}
  finally{globalThis.document=before;globalThis.Path2D=path}
  return group.children
}
test('Salta 668 retains the six curved slabs above the separate masonry terrace in flight',()=>{
  const {slab,rail}=saltaIron()
  const close=build(),far=build(true)
  const find=(list,g)=>list.find(mesh=>mesh.geometry===g)
  const heights=list=>{
    const mesh=find(list,slab)
    assert.equal(mesh.count,6)
    return Array.from({length:6},(_,j)=>mesh.instanceMatrix.array[j*16+13]-7.125)
  }
  const layers=heights(close)
  assert.deepEqual(heights(far),layers)
  assert.ok(layers[0]>6.5&&layers.at(-1)<20)
  assert.equal(find(close,rail).count,6)
  assert.ok(!find(far,rail))
  assert.ok(lip(0)>lip(shoulder)&&lip(shoulder)>lip(2.2)&&lip(shoulder)>lip(half))
  for(const u of [0,1.25,2.2,shoulder,half])assert.equal(lip(u),lip(-u))
  for(const mesh of [...close,...far]){
    assert.ok(mesh.userData.founded)
    for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
    if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
  }
})
test('Salta 668 places the cutout screens on the second and fifth floors and the leaf panels only on the second',()=>{
  const panels=build().find(m=>m.material.map)
  assert.equal(panels.material.map.image.width,1024)
  const {position:p,uv}=panels.geometry.attributes
  const wire=[],leaves=[]
  for(let i=0;i<p.count;i+=4){
    const y=Math.round((1-uv.getY(i+2))*1024)
    if(y!==301)continue
    const layer=uv.getX(i)>.5?wire:leaves
    layer.push([p.getY(i),p.getY(i+2)])
  }
  const second=wire.filter(([y])=>y<10),fifth=wire.filter(([y])=>y>15)
  assert.equal(second.length,8) // six front sections, two returns
  assert.equal(fifth.length,5)
  assert.equal(wire.length,second.length+fifth.length)
  assert.ok(leaves.length>=6&&leaves.every(([lo,hi])=>lo>7&&hi<9.03))
  assert.ok(Math.max(...leaves.map(a=>a[1]))-Math.min(...leaves.map(a=>a[1]))>.8)
})
