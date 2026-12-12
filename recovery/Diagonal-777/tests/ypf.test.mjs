import test from 'node:test'
import assert from 'node:assert/strict'
import {ypfElevation,ypfWidth,ypfHeight,ypfPlate} from '../src/ypf-777.ts'
import {referenceScene,referenceMark,integrate} from '../scripts/integrate.mjs'
import {buildElevation} from '../src/geometry.mjs'
import {readFileSync} from 'node:fs'
import {Box3,Vector3,Raycaster,Mesh,MeshBasicMaterial} from 'three'

function draw(digits=false){
  const rows=[]
  ypfElevation({box(...values){rows.push(values)}},digits)
  return rows
}
test('bounded facade geometry and repeatable window treatment',()=>{
  const rows=draw()
  assert.deepEqual(rows,draw())
  assert.equal(rows.filter(row=>row[1]>8&&row[2]===.274).length,119)
  for(const [x,y,z,w,h,d,c,rx,rz] of rows){
    assert.ok(Number.isFinite(x+y+z+w+h+d+rx+rz))
    assert.ok(w>0&&h>0&&d>0)
    assert.ok(Math.abs(x)+w/2<=ypfWidth/2+.001)
    assert.ok(y+h/2<=ypfHeight+.001)
    assert.ok(z-d/2>=-.001&&z+d/2<1.42)
    assert.match(c,/^#[\da-f]{6}$/i)
  }
})
test('three separate portals have 53 shutter slats each and maintain the existing sign',()=>{
  const normal=draw(),exported=draw(true)
  const slats=normal.filter(r=>r[2]===.393)
  for(const gate of [-3.474,0,3.474]){
    assert.equal(slats.filter(r=>r[0]===gate).length,53)
  }
  assert.equal(exported.length-normal.length,6)
  const z=30.27-(ypfPlate.v-ypfPlate.depth)
  const x=31.02-ypfPlate.u
  const depth=z*Math.cos(.0027)+x*Math.sin(.0027)
  const sideX=x*Math.cos(.0027)-z*Math.sin(.0027)
  assert.ok(Math.abs(sideX-6.604)<.003)
  assert.ok(depth>.837&&depth<.843)
  for(const [a,b,c,w,h,d] of normal){
    if(Math.abs(sideX-a)<(ypfPlate.width+w)/2&&Math.abs(ypfPlate.height-b)<(ypfPlate.h+h)/2){
      assert.ok(c+d/2<depth,'plate obstruction')
    }
  }
})
test('the street approach sees all three portals without hitting a pier',()=>{
  const g=buildElevation()
  const wall=new Mesh(g,new MeshBasicMaterial())
  const origin=new Vector3(10.02,1.75,19.57)
  for(const x of [-3.474,0,3.474]){
    const d=new Vector3(x,2.4,.393).sub(origin).normalize()
    const hit=new Raycaster(origin,d).intersectObject(wall)[0]
    assert.ok(hit&&hit.point.z<.474&&hit.point.z>.303)
  }
  assert.ok(new Box3().setFromObject(wall).max.y<=37.5)
  assert.ok(g.index.array instanceof Uint16Array)
})
test('only the old facade and P37361 are superseded, no changes to the three other cameras',()=>{
  const before=readFileSync(new URL('../reference/diagonal.ts',import.meta.url),'utf8')
  const result=integrate(referenceScene+"\n"+referenceMark,before)
  const scene=result['diagonal-scene.ts'],after=result['diagonal.ts']
  assert.ok(scene.includes('ypfPlate.height,ypfPlate.depth'))
  assert.ok(!scene.includes('offices(ypf'))
  assert.ok(scene.includes('ypfElevation(ypf)'))
  assert.equal(after.replace('29.9,29.83,.192','24,30.28,.346'),before.replaceAll('\r\n','\n'))
  assert.deepEqual(integrate(scene,after),result)
  assert.throws(()=>integrate(referenceScene.replace('59.62','59.6'),before))
})
