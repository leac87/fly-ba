import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {hit,initial,localHit} from '../src/flight.ts'
import {Batch,random} from '../src/shapes.ts'
import {topography} from '../src/topography.ts'

test('cached collision candidates match exact hits across turns, jumps and new obstacles',()=>{
  const rng=random(123),solids=[]
  const grid={height:(x,z)=>.016*x+.011*z+13}
  const check=localHit(solids,grid)
  const s={...initial(),x:31,y:20,z:32}
  assert.equal(check(s),null)
  solids.push({x:s.x,z:s.z,w:3,d:4,h:21,rotation:.23})
  assert.equal(check(s),'Building')
  for(let i=0;i<220;i++){
    const x=rng()*800-400,z=rng()*800-400,w=3+rng()*56,d=2+rng()*37
    const outline=i%3?undefined:[0,0,x*2-w,z*2-d,x*2+w,z*2-d,x*2,z*2+d]
    solids.push({x,z,w,d,outline,rotation:rng()*6,h:rng()*75,minY:i%4?0:24,foundation:grid.height(x,z)})
  }
  for(let i=0;i<4000;i++){
    if(i%50===0){s.x=rng()*800-400;s.z=rng()*800-400}
    s.x+=rng()*5-2;s.z+=rng()*7-4;s.y=rng()*88
    assert.equal(check(s),hit(s,solids,grid))
  }
  Object.assign(s,{x:0,y:8,z:0})
  assert.equal(check(s),'Obelisco')
})

test('terrain follows new descendants exactly once, including detached groups and reattachment',()=>{
  const city=new T.Group(),tile=new T.Group(),details=new T.Group()
  topography({nx:2,nz:2,step:1,x0:0,z0:0,units:new Uint16Array(4)})(city)
  tile.add(details)
  city.add(tile)
  const g=new T.BoxGeometry()
  g.computeBoundingSphere()
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial())
  mesh.castShadow=true
  details.add(mesh)
  const depth=mesh.customDepthMaterial
  assert.ok(depth)
  assert.equal(mesh.boundingSphere.radius,g.boundingSphere.radius+27)
  city.remove(tile)
  city.add(tile)
  assert.equal(mesh.customDepthMaterial,depth)
  assert.equal(mesh.boundingSphere.radius,g.boundingSphere.radius+27)
})

test('splitting dense blocks preserves each transform, foundation, tint and shadow flag',()=>{
  const city=new T.Group(),b=new Batch()
  b.foundation=7
  for(let i=0;i<10000;i++)b.box(i%100-50,2,Math.floor(i/100)-50,1,2,3,i%2?'#ff0000':'#0000ff')
  b.mount(city,true,true,25)
  assert.equal(city.children.length,16)
  const ids=new Set(),m=new T.Matrix4(),c=new T.Color()
  for(const mesh of city.children){
    assert.ok(mesh.userData.founded&&mesh.castShadow&&mesh.receiveShadow)
    for(let j=0;j<mesh.count;j++){
      mesh.getMatrixAt(j,m)
      const [x,y,z]=m.elements.slice(12,15),i=x+50+100*(z+50)
      assert.ok(i>=0&&i<10000)
      assert.equal(y,9)
      mesh.getColorAt(j,c)
      assert.equal(c.getHex(),i%2?0xff0000:0x0000ff)
      ids.add(i)
    }
  }
  assert.equal(ids.size,10000)
})
