import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Batch} from '../src/shapes.ts'
test('spatial partitions retain every transform, color, shadow and seam instance',()=>{
  function make(size){
    const g=new T.Group(),b=new Batch()
    for(let i=0;i<2500;i++){
      b.box(i%384-192,10,(i*7)%384-192,1+i%13,2,5,i%2?'#eadfdb':'#243951',i*.1)
    }
    b.mount(g,true,true,size,1200)
    const items=[]
    for(const mesh of g.children){
      assert.ok(mesh.castShadow&&mesh.receiveShadow)
      mesh.computeBoundingSphere()
      for(let j=0;j<mesh.count;j++){
        const m=new T.Matrix4(),color=new T.Color()
        mesh.getMatrixAt(j,m);mesh.getColorAt(j,color)
        const sphere=mesh.geometry.boundingSphere.clone().applyMatrix4(m)
        assert.ok(mesh.boundingSphere.center.distanceTo(sphere.center)+sphere.radius<=mesh.boundingSphere.radius+.00001)
        items.push([...m.elements,...color.toArray()].join(','))
      }
    }
    return {items:items.sort(),calls:g.children.length}
  }
  const full=make(0),partition=make(128)
  assert.ok(partition.calls>full.calls)
  assert.deepEqual(partition.items,full.items)
})
