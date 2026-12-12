import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import * as T from 'three'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {atlasPoint} from '../src/navigation.ts'
import {grounds} from '../src/sites.ts'
import {districtAt,directory,lookouts,decode,key} from '../src/atlas.ts'
import {edge,use,elevations,exposure,floors,finish} from '../src/elevations.ts'
import {roofSeat} from '../src/upper-floors.ts'
import {skyline,extrusion} from '../src/skyline.ts'

const folder=process.env.FLY_OUTPUT?pathToFileURL(process.env.FLY_OUTPUT+'/'):new URL('../public/metro/',import.meta.url)
const unpack=k=>JSON.parse(gunzipSync(readFileSync(new URL(k+'.bin',folder))))
const atlas=unpack('index')

test('Miradores opens each preview camera within the city and leaves ordinary address search intact',()=>{
  const db=directory(atlas)
  assert.equal(db.search('Miradores').length,36)
  assert.deepEqual(db.search('Miradores Abasto').map(t=>t.lookout),['V33','V34','V35','V36'])
  assert.deepEqual(db.search('Puerto y río').map(t=>t.lookout),['V25','V26','V27','V28','V29','V30','V31','V32'])
  assert.equal(db.search('corbeta uruguay')[0].lookout,'V27')
  assert.equal(db.search('fragata sarmiento')[0].lookout,'V29')
  assert.equal(db.search('vistas villa devoto')[0].lookout,'V23')
  for(const {id,item} of lookouts){
    assert.equal(db.search(id)[0],item)
    const {state,scout}=atlasPoint(item,1.75,atlas)
    assert.ok(scout)
    assert.deepEqual([state.x,state.z,state.yaw,state.pitch],item.view)
    assert.equal(state.y,item.eye)
    assert.ok(districtAt(atlas,state.x,state.z),id)
    assert.equal(atlasPoint(item,135,atlas).scout,false)
    if(Number(id.slice(1))<=12){
      const address=db.search(item.label).find(p=>p.road!==undefined)
      assert.ok(address&&Math.hypot(address.x-item.x,address.z-item.z)<7,id)
    }
    if(id==='V18'||id==='V19'){
      const target=grounds[id==='V18'?1:0]
      const direction=Math.atan2(target.x-state.x,state.z-target.z)
      assert.ok(Math.abs(direction-state.yaw)<.02)
    }
  }
})

test('the sidecar stays aligned through every surveyed wall and retains the compatible floor counts',()=>{
  const walls=unpack('walls'),totals=[0,0,0,0],uses=new Set(),districts=new Set()
  let sections=0,levels=0
  assert.equal(Object.keys(walls).length,atlas.tiles.length)
  for(const [i,j] of atlas.tiles){
    const cell=key(i,j),reader=elevations(walls[cell])
    const [rows]=unpack(cell)
    let checked=false
    for(const p of rows){
      const plan=reader.read(p),h=p[0]/4
      if(!plan)assert.fail('Missing '+cell)
      sections++
      const count=floors(h,plan)
      if(!(count>0&&Number.isInteger(count)))assert.fail('Invalid floors in '+cell)
      if(plan.levels){
        levels++
        if(h/count<2.59||h/count>4.65)assert.fail('Incompatible floor height in '+cell)
      }
      for(let k=0;k<(p.length-3)/2;k++){
        const side=exposure(plan,k)
        totals[side]++
        if(side<edge.street)continue
        uses.add(plan.kind)
        if(!checked){
          const district=districtAt(atlas,p[3]/4,p[4]/4)
          if(district)districts.add(district[0])
          checked=true
        }
      }
    }
    reader.check()
  }
  assert.equal(sections,1226404)
  assert.equal(levels,570945)
  assert.equal(uses.size,8)
  assert.equal(districts.size,48)
  assert.deepEqual(totals.slice(1),[698089,441204,585601])
})

test('parcel boundaries have blind finishes even on listed properties and glass towers',()=>{
  for(let style=0;style<16;style++)for(const kind of Object.values(use)){
    assert.ok([16,17].includes(finish(style,edge.boundary,kind,55)))
    if(kind===use.listed)assert.ok([18,19].includes(finish(style,edge.street,kind,24)))
  }
  const plan=elevations(Buffer.from([101,0b11100100,2]).toString('base64'))
  const p=plan.read([60,0,4,0,0,0,8,4,8,8,6,8,0])
  assert.deepEqual([0,1,2,3,4].map(n=>exposure(p,n)),[0,1,2,3,2])
  assert.equal(p.levels,5)
  assert.equal(p.kind,use.industry)
  plan.check()
  assert.throws(()=>plan.read([16,0,0,0,0,4,8,8,8])&&plan.check(),/disagree/)
})

test('fit mechanical equipment inside a concave roof even if the centre falls into a court',()=>{
  const polygon=[22,2,0,0,0,48,16,48,16,12,32,12,32,48,48,48,48,0]
  const seat=roofSeat(polygon,12,12)
  assert.ok(seat.r>=2)
  assert.ok(seat.x+seat.r<=8||seat.x-seat.r>=16||seat.z+seat.r<=6)
  assert.ok(seat.x>=seat.r&&seat.z>=seat.r&&seat.x+seat.r<=24&&seat.z+seat.r<=24)
  const narrow=roofSeat([7,3,0,0,0,40,4,40,4,0],1,10)
  assert.ok(narrow.r<1.52)
})

test('the distant roof overlay leaves all 20 dedicated stadium and court centres clear',async()=>{
  const surface=createCanvas(7,7).getContext('2d')
  for(const {x,z,id} of grounds){
    const i=Math.floor(x/3072),j=Math.floor(z/3072)
    const file=new URL('overview/'+key(i,j)+'.webp',folder)
    const image=await loadImage(readFileSync(file))
    const u=Math.floor((x-i*3072)/3),v=Math.floor((z-j*3072)/3)
    surface.clearRect(0,0,7,7)
    surface.drawImage(image,u-3,v-3,7,7,0,0,7,7)
    const pixels=surface.getImageData(0,0,7,7).data
    for(let k=3;k<pixels.length;k+=4)assert.ok(pixels[k]<128,id+' centre covered')
  }
})

test('every skyline tier has outward-facing walls, an upward cap and valid range cuts',()=>{
  const horizon=unpack('horizon')
  let low=0,upper=0,corners=0,capCount=0
  const a=new T.Vector3(),b=a.clone(),c=a.clone(),normal=a.clone()
  for(const [,data] of Object.values(horizon)){
    if(!data)continue
    const {g,peaks,high,all}=extrusion(data)
    const {position,normal:ns}=g.attributes,I=g.index.array
    const rows=new Int16Array(decode(data).buffer)
    let previous=Infinity,highCut=0,peakCut=0,offset=0
    for(let n=0;n<rows.length;){
      const peak=rows[n],top=rows[n+1],base=rows[n+2],count=rows[n+5]
      if(!(peak<=previous&&peak>=top&&top>base&&base>=0))assert.fail('Invalid tier height')
      previous=peak
      if(base)upper++
      else low++
      corners+=count
      offset+=(count-2)*3+count*6
      if(peak>=144)highCut=offset
      if(peak>=200)peakCut=offset
      n+=6+count*2
    }
    assert.deepEqual([peakCut,highCut,offset],[peaks,high,all])
    assert.ok(Number.isFinite(g.boundingSphere.radius))
    for(let i=0;i<I.length;i+=3){
      a.fromBufferAttribute(position,I[i]);b.fromBufferAttribute(position,I[i+1]);c.fromBufferAttribute(position,I[i+2])
      normal.fromBufferAttribute(ns,I[i])
      if(normal.y===1)capCount++
      if(!(b.sub(a).cross(c.sub(a)).dot(normal)>0))assert.fail('Degenerate or inverted triangle')
    }
    g.dispose()
  }
  assert.deepEqual([low,upper,corners],[32545,20562,396309])
  assert.equal(capCount,corners-(low+upper)*2)
})

test('the simplified skyline leaves the five vaulted Abasto sections to the landmark model',()=>{
  const horizon=unpack('horizon'),sky=unpack('sky')
  const rays=[[-2727,-156],[-2680,-166],[-2633,-170]]
  const low=new Set(['-2739/-146','-2639/-134'])
  for(const i of [-7,-8]){
    const cell=key(i,-1),[aligned,outline]=horizon[cell]
    const {g}=extrusion(outline)
    const m=new T.Mesh(g,new T.MeshBasicMaterial())
    m.position.set(i*384,0,-384);m.scale.setScalar(.25);m.updateMatrixWorld()
    for(const [x,z] of rays){
      const ray=new T.Raycaster(new T.Vector3(x,100,z),new T.Vector3(0,-1,0))
      assert.equal(ray.intersectObject(m).length,0)
    }
    const row=sky.find(([x,z])=>x===i&&z===-1)[2],fit=decode(aligned)
    for(let k=0,p=0;k<row.length;k+=7){
      if(row[k]>=100)continue
      const x=row[k+1],z=row[k+2]
      if(low.delete(x+'/'+z))assert.equal(fit[p+1]*fit[p+2],0)
      p+=3
    }
    g.dispose();m.material.dispose()
  }
  assert.equal(low.size,0)
})

test('loaded sectors suppress both distant meshes and restore them on departure',()=>{
  const far=unpack('sky'),horizon=unpack('horizon'),g=new T.Group()
  assert.equal(Object.keys(horizon).length,far.length)
  const row=far.find(([i,j])=>i===0&&j===0)
  const cell=key(row[0],row[1])
  const view=skyline(g,{horizon},[row])
  const low=g.children.find(m=>m.isInstancedMesh),tower=g.children.find(m=>!m.isInstancedMesh)
  const active=new Set()
  assert.ok(low&&tower)
  view.refresh(50,3000,()=>0,active)
  assert.ok(low.visible&&tower.visible)
  assert.equal(tower.geometry.drawRange.count,tower.geometry.index.count)
  view.hide(cell)
  assert.ok(!low.visible&&!tower.visible)
  active.add(cell)
  view.refresh(535,3000,()=>384,active)
  assert.ok(!low.visible&&!tower.visible)
  active.clear()
  view.refresh(1650,10400,()=>7000,active)
  assert.equal(tower.geometry.drawRange.count,tower.userData.high)
  assert.ok(tower.visible&&!low.visible)
  view.refresh(2900,12600,()=>9600,active)
  assert.equal(tower.geometry.drawRange.count,tower.userData.peaks)
  view.refresh(25,2700,()=>2701,active)
  assert.ok(!low.visible&&!tower.visible)
  view.refresh(25,2700,()=>0,active)
  assert.equal(low.count,low.userData.all)
  assert.ok(low.visible&&tower.visible)
})
