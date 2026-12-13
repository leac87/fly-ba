import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {installBoxTest,staticBatches} from '../src/batch-visibility.ts'
import {Batch} from '../src/shapes.ts'

function setup(){
  const camera=new T.PerspectiveCamera(60,1,.1,200)
  const sun=new T.DirectionalLight()
  const light=sun.shadow.camera
  const frustum=new T.Frustum().setFromProjectionMatrix(camera.projectionMatrix)
  sun.shadow.getFrustum().copy(new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().makeOrthographic(25,75,30,-30,.1,200)))
  let calls=0
  const renderer={renderBufferDirect(){calls++}}
  installBoxTest(renderer,camera,frustum,sun)
  return {camera,light,draw(mesh,cam=camera){
    const was=calls
    mesh.updateMatrixWorld()
    renderer.renderBufferDirect(cam,null,mesh.geometry,mesh.material,mesh,null)
    return calls>was
  }}
}
function batch(){
  const group=new T.Group(),b=new Batch()
  for(let i=0;i<128;i++)b.box(50,0,-10+i*.005,1,1,1,'#ffdcee')
  b.mount(group)
  return group.children[0]
}
test('off-camera scenery still casts into the shadow frustum and stays in prime views',()=>{
  const {draw,light}=setup(),mesh=batch()
  assert.ok(staticBatches.has(mesh))
  assert.equal(draw(mesh),false)
  assert.equal(draw(mesh,light),true)
  assert.equal(draw(mesh,new T.PerspectiveCamera()),true)
  assert.equal(mesh.count,128)
  assert.equal(mesh.visible,true)
  mesh.position.x=-50
  assert.equal(draw(mesh),true)
  assert.equal(draw(mesh,light),false)
})
test('never suppress a single visible instance in a large batch',()=>{
  const {draw}=setup(),mesh=batch()
  mesh.setMatrixAt(127,new T.Matrix4().makeTranslation(0,0,-6))
  assert.equal(draw(mesh),true)
  const other=batch()
  assert.equal(draw(other),false)
  other.setMatrixAt(0,new T.Matrix4().makeTranslation(0,0,-4))
  other.instanceMatrix.needsUpdate=true
  assert.equal(draw(other),true)
})
test('terrain, moving fleets, disabled culling and district shader displacement stay conservative',()=>{
  const {draw}=setup(),mesh=batch()
  mesh.position.set(-50,-32,0)
  assert.equal(draw(mesh),true)
  mesh.userData.founded=true
  assert.equal(draw(mesh),false)
  mesh.frustumCulled=false
  assert.equal(draw(mesh),true)
  const fleet=batch()
  staticBatches.delete(fleet)
  assert.equal(draw(fleet),true)
  const district=new T.Mesh(new T.BoxGeometry())
  district.geometry.setAttribute('airSpan',new T.Uint8BufferAttribute([255],1))
  district.position.set(0,64,-5)
  assert.equal(draw(district),true)
  district.position.y=80
  assert.equal(draw(district),false)
  const road=new T.Mesh(new T.BoxGeometry())
  road.userData.pavement=true
  road.position.set(0,-32,-8)
  assert.equal(draw(road),true)
  road.position.x=50
  assert.equal(draw(road),false)
})
