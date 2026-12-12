import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {Batch} from '../src/shapes.ts'
import {onDiagonal,diagonalView,diagonalAngle} from '../src/diagonal.ts'
import {diagonalShell,diagonalShops} from '../src/diagonal-scene.ts'
import {ypfElevation,ypfPlate,ypfWidth,ypfHeight} from '../src/ypf-777.ts'

test('the straight YPF wall fits the existing parcel and uses three separate entrances',()=>{
  const rows=[]
  ypfElevation({box(...box){rows.push(box)}})
  for(const [x,y,z,w,h,d] of rows){
    assert.ok(w>0&&h>0&&d>0)
    assert.ok(Math.abs(x)+w/2<=ypfWidth/2+.001)
    assert.ok(y+h/2<=ypfHeight+.001)
    assert.ok(z-d/2>=-.001&&z+d/2<1.42)
  }
  const shutters=rows.filter(r=>r[3]===2.207&&r[4]===.085)
  const openings=rows.filter(r=>r[1]>8&&r[2]===.274)
  assert.equal(openings.length,119)
  assert.equal(new Set(openings.map(r=>r[0])).size,17)
  assert.equal(new Set(openings.map(r=>r[1])).size,7)
  for(const x of [-3.474,0,3.474])assert.equal(shutters.filter(r=>r[0]===x).length,53)
})

test('P37361 aims at the actual three shutters and the single 777 plate sits clear of the metalwork',()=>{
  const batch=new Batch(),map={elevation:{height:()=>9}},signs=[],group=new Group()
  diagonalShell(batch,[],map)
  diagonalShops(batch,signs,{add(){}},map)
  batch.mount(group)
  const records=signs.filter(s=>s.site===37361)
  assert.equal(records.length,1)
  const [plate]=records
  assert.equal(plate.name,'777')
  assert.equal(plate.foundation,9)
  const [x,z,yaw,pitch]=diagonalView(37361,plate.x,plate.z)
  const origin=new Vector3(x,10.75,z)
  const at=onDiagonal(31.02,30.27),angle=diagonalAngle-Math.PI+.0027
  const c=Math.cos(angle),s=Math.sin(angle)
  const point=(a,y,d)=>new Vector3(at.x+c*a+s*d,y+9,at.z-s*a+c*d)
  for(const a of [-3.474,0,3.474]){
    const target=point(a,2.4,.393)
    const direction=target.clone().sub(origin).normalize()
    const hit=new Raycaster(origin,direction).intersectObjects(group.children)[0]
    assert.ok(hit&&hit.point.distanceTo(target)<.1,'doorway occluded')
    assert.ok(Math.abs(Math.atan2(direction.x,-direction.z)-yaw)<.28)
    assert.ok(Math.abs(Math.asin(direction.y)-pitch)<.26)
  }
  for(const side of [-1,0,1])for(const level of [-1,0,1]){
    const u=side*ypfPlate.width*.47
    const target=new Vector3(plate.x+u*Math.cos(plate.a),plate.y+9+level*plate.h*.47,plate.z-u*Math.sin(plate.a))
    const ray=new Raycaster(origin,target.clone().sub(origin).normalize())
    const hit=ray.intersectObjects(group.children)[0]
    const gap=hit.distance-target.distanceTo(origin)
    assert.ok(gap>0&&gap<.013,'plate gap '+gap)
  }
})
