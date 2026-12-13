import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {installBoxTest} from '../src/batch-visibility.ts'
import {indexShadowPositions,shadowIndices} from '../src/shadow-index.ts'
import {Batch} from '../src/shapes.ts'

test('depth indexing preserves every position and winding in the mobile and desktop primitives',()=>{
  for(const g of [new T.BoxGeometry(),new T.IcosahedronGeometry(1,0),new T.DodecahedronGeometry(1,0),
    ...[8,12].flatMap(n=>[new T.CylinderGeometry(1,1,1,n),new T.CylinderGeometry(.04,1,1,n)])]){
    const p=g.attributes.position
    indexShadowPositions(g)
    const ix=shadowIndices.get(g)
    assert.equal(ix.count,g.index?.count??p.count)
    assert.ok(new Set(ix.array).size<p.count)
    if(g.isBufferGeometry&&g.type==='BoxGeometry')assert.equal(new Set(ix.array).size,8)
    for(let i=0;i<ix.count;i++){
      const j=g.index?g.index.getX(i):i,k=ix.getX(i)
      for(const axis of ['getX','getY','getZ'])assert.ok(p[axis](j)===p[axis](k))
    }
  }
})
test('opaque shadow calls use the compact index and immediately restore shared state, including on throw',()=>{
  const sun=new T.DirectionalLight(),main=new T.PerspectiveCamera(),batch=new Batch(),group=new T.Group()
  batch.box(0,0,-5,1,1,1,0xffffff)
  batch.mount(group)
  const mesh=group.children[0],g=mesh.geometry,original=g.index
  const depth=new T.MeshDepthMaterial()
  let seen,fail=false
  const r={renderBufferDirect(camera,scene,geometry){seen=geometry.index;if(fail)throw Error('draw')}}
  installBoxTest(r,main,new T.Frustum(),sun)
  const draw=(cam,mat)=>r.renderBufferDirect(cam,null,g,mat,mesh,null)
  draw(sun.shadow.camera,depth)
  assert.notEqual(seen,original)
  assert.equal(seen,shadowIndices.get(g))
  assert.equal(g.index,original)
  for(const [cam,mat] of [[main,depth],[sun.shadow.camera,mesh.material],
    ...['map','displacementMap','alphaMap'].map(k=>[sun.shadow.camera,new T.MeshDepthMaterial({[k]:new T.Texture()})])]){
    draw(cam,mat)
    assert.equal(seen,original)
  }
  fail=true
  assert.throws(()=>draw(sun.shadow.camera,depth),/draw/)
  assert.equal(g.index,original)
})
