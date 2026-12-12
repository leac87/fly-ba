import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import {createCanvas} from '@napi-rs/canvas'
import {directory,districtAt,sector} from '../src/atlas.ts'
import {streetCorners,atCorner,cornerId,signCamera,plateText} from '../src/corners.ts'
import {cornerFurniture,drawPlate,lettering,board} from '../src/corner-scene.ts'
import {atlasPoint,clearStreet,trunkInView} from '../src/navigation.ts'
import {hit} from '../src/flight.ts'
import {inlets} from '../src/inlets.ts'

const base=process.env.FLY_OUTPUT?pathToFileURL(process.env.FLY_OUTPUT+'/'):new URL('../public/metro/',import.meta.url)
const unpack=name=>JSON.parse(gunzipSync(readFileSync(new URL(name+'.bin',base))))
const data=unpack('index')
data.corners=unpack('corners')
const {nodes,all,cells,tour,nearPost}=streetCorners(data),{search}=directory(data)
test('storm inlets have one local kerb, compact grate geometry and coverage in all barrios',()=>{
  const active=new Set(data.tiles.map(([x,z])=>x+'_'+z))
  const seen=new Set(),districts=new Set()
  const counts=[0,0,0,0]
  let boxes=0
  const batch={box(x,y,z,w,h,d,color,angle){
    assert.ok([x,y,z,w,h,d,angle].every(Number.isFinite))
    assert.ok(y+h/2<.31&&y-h/2>.09)
    assert.ok(w>0&&w<=1.75&&h>0&&d>0&&d<.61)
    boxes++
  }}
  for(const [key,rows] of Object.entries(data.corners.inlets)){
    assert.ok(active.has(key))
    for(const [x,z,a,v,g] of rows){
      assert.equal(sector(x*.01,z*.01),key)
      assert.ok(Math.abs(a)<=3142&&v>=0&&g>=0&&v+g>0)
      assert.ok(!seen.has(x+'/'+z))
      seen.add(x+'/'+z)
      const barrio=districtAt(data,x*.01,z*.01)?.[0]
      if(barrio)districts.add(barrio)
      counts[Number(v>0)+2*Number(g>0)]++
    }
    const before=boxes
    inlets(batch,rows)
    assert.ok(boxes>before&&boxes-before<=48*rows.length)
  }
  assert.equal(seen.size,23773)
  assert.equal(districts.size,48)
  assert.deepEqual(counts,[0,638,268,22867])
})

test('every pole occupies one streamed sector and names two actual arms of the intersection',()=>{
  assert.equal(all.length,13899)
  assert.equal(nodes.size,all.length)
  const tiles=new Set(data.tiles.map(([x,z])=>x+'_'+z))
  const seen=new Set(),barrio=new Set(),streets=new Set(),district=new Set()
  for(const [key,rows] of cells){
    assert.ok(tiles.has(key))
    for(const p of rows){
      assert.ok(!seen.has(p))
      seen.add(p)
      assert.equal(sector(p.x,p.z),key)
      const label=districtAt(data,p.x,p.z)?.[0]
      assert.ok(label)
      barrio.add(label)
      assert.ok(nearPost(p.x,p.z,.1))
      assert.notEqual(p.first.road,p.second.road)
      assert.ok(p.first.dx*p.second.dz-p.first.dz*p.second.dx>.61)
      const [x,z,yaw,pitch]=signCamera(p)
      assert.ok(Number.isFinite(x+z+yaw+pitch))
      for(const arm of [p.first,p.second]){
        const r=data.roads[Math.abs(arm.arm)-1]
        const i=arm.arm>0?6:r.length-2
        streets.add(arm.road)
        district.add(arm.comuna)
        assert.equal(r[0],arm.road)
        assert.equal(r[i],p.u*2)
        assert.equal(r[i+1],p.v*2)
        assert.ok(arm.low>=0&&arm.low<arm.high&&arm.low%2===0&&arm.high%2===0)
        assert.ok(arm.low<r[2]&&arm.high>=r[3]&&arm.high-r[3]<=1)
        assert.doesNotMatch(arm.name,/SIN NOMBRE|\(NO OF|PJE\.\s*PART\.|\(/i)
        const left=arm.dx*(p.z-p.v)-arm.dz*(p.x-p.u)
        assert.ok((arm===p.first?left:-left)>1.34)
        assert.ok(Math.abs(Math.hypot(arm.dx,arm.dz)-1)<1e-6)
        const b=board(p,arm)
        assert.ok(nearPost(b.x,b.z,.14))
        const side=(x-b.x)*arm.dz-(z-b.z)*arm.dx
        assert.ok(Math.abs(side)>.55)
      }
    }
  }
  assert.equal(seen.size,all.length)
  assert.equal(streets.size,2196)
  assert.equal(barrio.size,48)
  assert.equal(district.size,15)
})

test('both physical faces agree on block limits and the direction of travel in world coordinates',()=>{
  const ped=new Set(data.corners.ped)
  let foot=0,twoWay=0
  for(const p of all)for(const arm of [p.first,p.second]){
    const index=Math.abs(arm.arm)-1
    const a=plateText(arm,1),b=plateText(arm,-1)
    assert.equal(a.start,b.end)
    assert.equal(a.end,b.start)
    assert.equal(Math.sign(a.end-a.start),Math.sign(arm.arm))
    if(ped.has(index)){
      assert.equal(a.arrow,2)
      assert.equal(b.arrow,2)
      foot++
    }else{
      assert.ok(a.arrow===-b.arrow&&a.arrow*Math.sign(arm.arm)===data.roads[index][4])
      if(!a.arrow)twoWay++
    }
  }
  assert.equal(foot,288)
  assert.equal(twoWay,5178)
  const c=nodes.get('-984/163')
  assert.deepEqual(plateText(c.first,1),{start:300,end:400,arrow:1})
  assert.deepEqual(plateText(c.second,1),{start:1800,end:1700,arrow:-1})
  const ob=nodes.get('54.5/-4.5')
  assert.equal(cornerId(ob),'E13071')
  assert.ok(ob.x>64&&ob.z>8&&ob.z<10)
  assert.equal(ob.first.name,'Avenida Corrientes')
  assert.equal(ob.second.name,'Carlos Pellegrini')
  assert.deepEqual(plateText(ob.first,1),{start:1000,end:900,arrow:1})
})

test('two perpendicular or oblique blades share a foundation, with four legible faces',()=>{
  const p=nodes.get('-984/163'),cell=sector(p.x,p.z)
  const signs=[],batch={foundation:17,box(){},column(){}}
  cornerFurniture(batch,signs,{...data,elevation:{height:(x,z)=>x+z}},cell)
  assert.equal(batch.foundation,17)
  assert.equal(signs.length,cells.get(cell).length*4)
  const ctx=createCanvas(320,64).getContext('2d')
  for(const [i,p] of cells.get(cell).entries())for(const [j,arm] of [p.first,p.second].entries()){
    const index=4*i+2*j
    const a=signs[index],b=signs[index+1]
    assert.equal(a.foundation,p.x+p.z)
    assert.equal(a.foundation,b.foundation)
    assert.equal(a.name,arm.name)
    assert.equal(a.name,b.name)
    assert.equal(a.street.start,b.street.end)
    assert.ok(Math.abs(Math.abs(a.a-b.a)-Math.PI)<1e-6)
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.06)
    drawPlate(ctx,64*a.width/a.h,a.name,a.street)
  }
  assert.ok(ctx.getImageData(0,0,320,64).data.some(n=>n>0))
  assert.equal(lettering('Av. General Benjamín Victorica'),'Av. Gral. Benjamín Victorica')
})
test('the narrow corner at Juan Cymes and La Arboleda clears its projecting wall before arrival',()=>{
  const p=nodes.get('-10341.5/6924.5')
  const tile=unpack(sector(p.x,p.z)),item=atCorner(p)
  const walls=tile[0].map(([height,kind,,...path])=>{
    const xs=path.filter((_,i)=>i%2===0),zs=path.filter((_,i)=>i%2)
    const l=Math.min(...xs)/4,r=Math.max(...xs)/4,u=Math.min(...zs)/4,b=Math.max(...zs)/4
    return {h:height/4,w:r-l,d:b-u,x:(l+r)/2,z:(u+b)/2,rotation:0,outline:[height/2,kind,...path.map(v=>v/2)]}
  })
  const {state:s}=atlasPoint(item,1.75,data)
  const blocked=c=>!!(hit(c,walls)||trunkInView(c,tile[2]))
  clearStreet(s,item,blocked)
  assert.equal(blocked(s),false)
  assert.ok(Math.hypot(p.x-s.x,p.z-s.z)<6)
  for(const arm of [p.first,p.second]){
    const b=board(p,arm)
    for(const u of [-.41,-.2,0,.2,.41])for(const h of [-.14,0,.14]){
      for(let i=1;i<=100;i++){
        const f=i/100
        const q={x:s.x+(b.x+b.dx*b.width*u-s.x)*f,z:s.z+(b.z+b.dz*b.width*u-s.z)*f,y:s.y+(b.y+h-s.y)*f}
        assert.equal(hit(q,walls),null,arm.name)
      }
    }
  }
})

test('all 48 neighborhood selections re-open by code, name and filtered route and support each flight height',()=>{
  const results=search('Esquinas')
  assert.equal(results.length,48)
  assert.equal(new Set(tour.map(t=>t.barrio)).size,48)
  for(const [i,{p,barrio}] of tour.entries()){
    const item=results[i],id=cornerId(p)
    assert.equal(item.lookout,id)
    assert.equal(districtAt(data,p.x,p.z)[0],barrio)
    assert.equal(search('Esquinas de '+barrio)[0].lookout,id)
    assert.deepEqual(search(id)[0].view,item.view)
    const pair=search(atCorner(p).label)[0]
    assert.equal(pair.note,'Intersection')
    if(barrio==='Belgrano')assert.deepEqual(pair.view,[-6638.5,-4966.2,-2.097,.09])
    else assert.equal(pair.lookout,id)
    for(const h of [1.75,135,700,3000]){
      const {state}=atlasPoint(item,h,data)
      assert.equal(state.y,h)
      assert.ok(Number.isFinite(state.x+state.z+state.yaw))
      if(h<2)assert.deepEqual([state.x,state.z,state.yaw,state.pitch],item.view)
    }
  }
  assert.equal(search('Pellegrini esq. Corrientes')[0].lookout,'E13071')
  assert.equal(search('Callao & Sarmiento')[0].lookout,'E12523')
  assert.equal(search('Ocho Esquinas')[0].label,'Ocho Esquinas')
  assert.ok(search('Esquinas Caballito Acoyte').every(item=>item.label.includes('Acoyte')&&item.note.includes('Caballito')))
})

