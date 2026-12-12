import assert from 'node:assert/strict'
import {test} from 'node:test'
import {createCanvas} from '@napi-rs/canvas'
import {upperHouses,housingRows} from '../src/house-edges.ts'
import {use} from '../src/elevations.ts'
import {homePlan,house} from '../src/houses.ts'
import {homePlate,homePlates} from '../src/home-art.ts'
import {curbAccess} from '../src/curb-access.ts'

test('house plans separate the catalogue, older review records, apartments and aerial accents',()=>{
  // Two floors on the same 8.66 m lot. The street cladding stays below
  // the next floor and an unprotected property can have a modern entry.
  const choose=(hint,flags=67)=>homePlan(flags,hint,5.5,8.66,0,.63)
  assert.equal(choose(2).style,'portico')
  assert.equal(choose(1).style,'patio')
  assert.equal(choose(4,69).style,'chalet')
  assert.equal(choose(1,323).style,'hall')
  assert.equal(choose(0,69).style,'mosaico')
  assert.ok(choose(2).h<=2.75)
  assert.equal(homePlan(39,1,0,8,0,.2).style,'jardin')
  assert.equal(homePlan(39,0,3,6,1,.2).gate,0)
  assert.equal(homePlan(39,0,3,8,0,.2).gate,2.96)
  assert.equal(homePlan(43,0,3,8,0,.2).gate,5.12)
  assert.equal(homePlan(39,0,3,3.3,0,.2).gate,0)
})

test('mirrored garages respond to projected tree trunks and leave kerb space',()=>{
  const access=curbAccess([[6,6]])
  assert.equal(access.along(0,0,1,0,-3,3,3,1),-1)
  assert.equal(access.along(0,0,1,0,-3,3,3,-1),-1)
  assert.equal(curbAccess().along(0,0,1,0,-3,3,3,1),1)
  access.reserve(-3,0,1,0,3)
  assert.equal(access.blocks(-3,3,false),true)
  assert.equal(access.blocks(-.5,3,false),false)
  assert.equal(access.blocks(-.5,3,true),true)
  assert.equal(access.blocks(-3,-3,true),false)
  assert.equal(access.blocks(3,3,true),false)
  access.reserve(-20,-20,0,1,3)
  assert.equal(access.blocks(-24,-21,true),true)
  assert.equal(access.blocks(-16,-20,true),false)
})

test('narrow and corner entries retain valid geometry and print only surveyed numbers',()=>{
  for(const w of [1.1,1.9,2.1,3.2,4.12,5.5,8.66,26])for(const home of [0,1,2,4,5,6]){
    for(const wall of [0,2.25,3.5,6.25,18.25])for(const flags of [0,33,39,69,75,199]){
      const recorded=[],corner=home%2,door=wall?151:0
      const check=(u,y,v,b,h)=>{
        assert.ok(Number.isFinite(u+y+v+b+h)&&b>0&&h>0)
        assert.ok(Math.abs(u)+b*.5<=w*.5+.1,'off the property')
      }
      const access=curbAccess()
      house(w,door,flags,'#adbccd',corner,()=>.43,check,check,
        (u,y,v,b,h,t)=>{check(u,y,v,b,h);recorded.push(t)},
        {home,access,x:0,z:0,dx:1,dz:0,wall})
      assert.deepEqual(recorded,!corner&&door&&w>2?['151']:[])
    }
  }
})

test('return walls do not repeat one property entrance or double-count GP_Q',()=>{
  for(const wall of [0,3.2])for(const [role,entry,drive] of [[0,true,true],[8,false,false],[16,false,true],[24,true,false]]){
    const access=curbAccess()
    const doors=[],panels=[]
    house(8.66,1291,39,'#caa',0,()=>.3,()=>{},(u,y,v,w,h,t)=>panels.push(t),
      (u,y,v,w,h,n)=>doors.push(n),{access,x:0,z:0,dx:1,dz:0,home:role|1,wall})
    assert.equal(doors.length,entry?1:0)
    assert.equal(panels.some(t=>['pasillo','zaguan','tablero','vidrio','porter'].includes(t)),entry)
    const gates=panels.filter(t=>['cochera','porton','listones','metal','shutter'].includes(t))
    assert.equal(gates.length,drive?1:0)
    assert.equal(access.blocks(2.64,3,true)||access.blocks(-2.64,3,true),drive)
  }
})

test('match a parallel upper wall while leaving a neighbouring storefront clear',()=>{
  const rows=[[0,0,0,35,1,129,-1,6,22,0,'1-002-001',67]]
  const atlas={homeHints:{test:'2'},homeLifts:{test:[0,100]}}
  const placed=housingRows(rows,atlas,'test')
  assert.equal(placed[0][1],4)
  assert.equal(placed[0][13],2)
  assert.equal(rows[0][1],0)
  assert.equal(rows[0].length,12)
  const match=upperHouses(rows,atlas,'test')
  assert.equal(match(0,1,1,0,8.66,use.apartments),19)
  assert.equal(match(0,1,0,1,8.66,use.apartments),0)
  assert.equal(match(10,1,1,0,8.66,use.apartments),0)
  assert.equal(match(0,1,1,0,8.66,use.office),0)
  rows.push([8,4,0,14,4,125,77,6,22,0,'1-002-001'])
  atlas.homeHints.test='20'
  assert.equal(upperHouses(rows,atlas,'test')(0,1,1,0,8.66,use.apartments),0)
})

test('all housing panels and their alternates draw distinct opaque artwork',()=>{
  const c=createCanvas(320,320).getContext('2d')
  const hashes=new Set()
  for(const plate of homePlates)for(const alt of [true,false]){
    c.clearRect(0,0,320,320)
    let s=91
    homePlate(c,plate,()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296),alt)
    const pixels=c.getImageData(0,0,320,320).data
    let hash=0
    for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+3]!==255)assert.fail('transparent '+plate)
      hash=(Math.imul(hash,31)+pixels[i]+pixels[i+1]+pixels[i+2])|0
    }
    assert.ok(!hashes.has(hash),'duplicate '+plate)
    hashes.add(hash)
  }
})

