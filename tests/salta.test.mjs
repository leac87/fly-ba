import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import * as T from 'three'
import {detailLink} from '../src/close-views.ts'
import {upperCorridor} from '../src/corridors.ts'
import {saltaFacade} from '../src/salta.ts'
import {axis,lip,half,shoulder,saltaIron} from '../src/salta-iron.ts'
import {Batch} from '../src/shapes.ts'

// Frontage from sector -1_3. Keep this check independent of the city archives.
const row=[-798,5454,-1596,39,1,668,-1,939,90,0,'12-051-017',259]
const foundation=7.125
const facade=new T.Matrix4().makeRotationY(row[2]/1000).setPosition(-199.375,foundation,1363.375)
function build(air=false){
  const b=new Batch(),group=new T.Group()
  b.foundation=foundation
  const before=globalThis.document,path=globalThis.Path2D
  globalThis.document={createElement:()=>createCanvas(1,1)}
  globalThis.Path2D=Path2D
  try{
    if(air)saltaFacade(b,row,undefined,true)
    else upperCorridor(b,row,group)
    b.mount(group)
    group.updateMatrixWorld()
  }finally{
    if(before===undefined)delete globalThis.document
    else globalThis.document=before
    if(path===undefined)delete globalThis.Path2D
    else globalThis.Path2D=path
  }
  return group.children
}
test('Salta 668 retains the six curved slabs above the separate masonry terrace in flight',()=>{
  const {slab,rail}=saltaIron()
  const close=build(),far=build(true)
  const find=(list,g)=>list.find(mesh=>mesh.geometry===g)
  const heights=list=>{
    const mesh=find(list,slab)
    assert.equal(mesh.count,6)
    return Array.from({length:6},(_,j)=>mesh.instanceMatrix.array[j*16+13]-foundation)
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

test('Both Salta models fit the parcel and leave the pavement clear below the first terrace',()=>{
  const local=facade.clone().invert(),matrix=new T.Matrix4(),point=new T.Vector3()
  for(const mesh of [...build(),...build(true)]){
    const vertices=mesh.geometry.attributes.position
    for(let i=0;i<(mesh.count??1);i++){
      if(mesh.isInstancedMesh)mesh.getMatrixAt(i,matrix)
      else matrix.identity()
      matrix.premultiply(mesh.matrixWorld).premultiply(local)
      for(let j=0;j<vertices.count;j++){
        point.fromBufferAttribute(vertices,j).applyMatrix4(matrix)
        assert.ok(Math.abs(point.x)<=row[3]/8+.001)
        assert.ok(point.z<(point.y<3?.8:1.8))
      }
    }
  }
})

test('In flight the green screen steps up to the right and the fifth floor stays open below its awning',()=>{
  const meshes=build(true)
  const triangles=meshes.reduce((sum,m)=>sum+m.count*m.geometry.index.count/3,0)
  assert.ok(meshes.length<=2&&triangles<10000)
  const direction=new T.Vector3(0,0,-1).transformDirection(facade)
  function visible(offset,level,height){
    const y=3.94+(level-1)*(22.5-3.94)/7+height
    const eye=new T.Vector3(axis+offset,y,2).applyMatrix4(facade)
    // Stop before the doors. Only the projected balcony is in range.
    const [hit]=new T.Raycaster(eye,direction,0,1.3).intersectObjects(meshes)
    if(!hit)return null
    const color=new T.Color()
    hit.object.getColorAt(hit.instanceId,color)
    return color.getHexString()
  }
  assert.equal(visible(-1.2,2,1.4),'47684a')
  assert.equal(visible(-1.2,2,2),null)
  assert.equal(visible(2.6,2,2),'47684a')
  assert.equal(visible(1,5,1.4),null)
  assert.equal(visible(1,5,2.31),'913c4e')
  assert.equal(visible(1,6,1.01),'b5be88')
  assert.equal(visible(1,7,1.01),'302d30')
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

test('D12 frames the second-floor railing and looks through the mesh to the foliage',()=>{
  const {view:[x,z,yaw,pitch],eye}=detailLink('#D12')
  const camera=new T.PerspectiveCamera(54,1160/705,.09,2000)
  camera.position.set(x,foundation+eye,z)
  camera.rotation.set(pitch,-yaw,0,'YXZ')
  camera.updateMatrixWorld()
  const meshes=build()
  const panels=meshes.find(m=>m.material.map)
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(),camera)
  const [wire,leaves]=ray.intersectObject(panels)
  const hit=panels.worldToLocal(wire.point.clone())
  assert.ok(Math.abs(hit.x-axis)<.25&&hit.y>7.6&&hit.y<9)
  assert.ok(wire.uv.x>.5&&leaves.uv.x<.5&&wire.distance<leaves.distance)
  const railing=meshes.find(m=>m.geometry===saltaIron().rail)
  const transform=new T.Matrix4()
  railing.getMatrixAt(0,transform)
  const vertices=railing.geometry.attributes.position
  const point=new T.Vector3()
  for(let i=0;i<vertices.count;i++){
    point.fromBufferAttribute(vertices,i).applyMatrix4(transform).project(camera)
    assert.ok(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<1)
  }
})
