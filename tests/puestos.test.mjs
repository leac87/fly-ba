import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {stallPanel,stallPanels} from '../src/press-rack.ts'
import {puesto} from '../src/puestos.ts'
import {directory,stallViews,districtAt} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'

const data=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
test('Puestos opens the selected kiosks with a camera facing the correct stand',()=>{
  const db=directory(data)
  const records=Object.values(data.civic).flat()
  assert.equal(db.search('Puestos').length,20)
  assert.equal(db.search('Puestos de flores').length,10)
  assert.equal(db.search('Puestos de diarios').length,10)
  assert.equal(db.search('Puestos de diarios San Telmo')[0].lookout,'PD06')
  assert.equal(db.search('Canillitas').length,10)
  for(const {item,id} of stallViews){
    assert.equal(db.search(id)[0].lookout,id)
    assert.ok(item.label.endsWith(districtAt(data,item.x,item.z)?.[0]))
    assert.ok(records.some(([k,u,v])=>k===(id.startsWith('FL')?3:4)&&u===4*item.x&&v===4*item.z))
    const {state:s}=atlasPoint(item,1.75,data)
    const d=Math.hypot(s.x-item.x,s.z-item.z)
    assert.equal(s.y,1.75)
    assert.ok(Math.hypot(s.x+d*Math.sin(s.yaw)-item.x,s.z-d*Math.cos(s.yaw)-item.z)<.001)
  }
})
test('the vendor models retain every stall in the furniture layer within 17 m of its original game position',()=>{
  const old=JSON.parse(readFileSync('scripts/stand-pins.json'))
  const rows=Object.values(data.civic).flat().filter(([k])=>k===3||k===4)
  assert.equal(rows.length,516)
  assert.equal(new Set(rows.map(r=>r.join('/'))).size,rows.length)
  for(const [k,x,z] of old)assert.ok(rows.some(([type,u,v])=>type===k&&Math.hypot(x-u,z-v)<=68))
  assert.equal(rows.filter(r=>r[0]===3).length,294)
  assert.equal(rows.filter(r=>r[0]===4).length,222)
})
test('flower and print kiosks have finite geometry and a clear curb footprint below awning height',()=>{
  for(const flowers of [true,false]){
    let parts=0
    function count(x,y,z,w,h,d){
      assert.ok([x,y,z,w,h,d].every(Number.isFinite))
      assert.ok(w>0&&h>0&&d>0)
      if(y<2.1){
        assert.ok(Math.abs(x)+w/2<=(flowers?1.735:1.92))
        assert.ok(Math.abs(z)+d/2<=.86)
      }
      parts++
    }
    const styles=new Set()
    const batch={box:count,column:(x,y,z,r,h)=>count(x,y,z,2*r,h,2*r),crown:(x,y,z,w,h,d)=>count(x,y,z,2*w,2*h,2*d)}
    const images={add:(x,y,z,a,w,h,name)=>{assert.ok(w>0&&h>0);styles.add(name)}}
    puesto(batch,images,0,0,0,flowers,()=>.3) // Outside the custom 9 de Julio pavement.
    assert.ok(parts>(flowers?200:70)&&parts<280)
    assert.deepEqual([...styles].sort(),flowers?['bouquets']:['front-pages','magazines'])
  }
})
test('the two illustrated news racks and florist panels have six complete original variations',()=>{
  const c=createCanvas(320,320).getContext('2d'),renders=new Set()
  for(const kind of stallPanels)for(const alt of [true,false]){
    c.clearRect(0,0,320,320)
    stallPanel(c,kind,()=>alt?.321:.673,alt)
    const pixels=c.getImageData(0,0,320,320).data
    assert.ok(pixels.every((v,i)=>i%4!==3||v===255))
    renders.add(pixels.reduce((h,v)=>Math.imul(h,31)+v|0,0))
  }
  assert.equal(renders.size,6)
})
