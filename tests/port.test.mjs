import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {basin,eachBank,quayDetails} from '../src/estuary.ts'
import {berths} from '../src/cargo.ts'
import {atSite,directory} from '../src/atlas.ts'
import {streetView} from '../src/navigation.ts'
import {Batch} from '../src/shapes.ts'
import {cranes} from '../src/port-cranes.ts'
import {ships} from '../src/port-ships.ts'
import {piers,bridgePoint,deckTop,landTop,stays,spans,rise,lean} from '../src/puente.ts'
import {replacedVolume} from '../src/towers.ts'
import {riversideSections,telecomSouth} from '../src/dock-offices.ts'

const data=JSON.parse(gunzipSync(readFileSync('public/metro/index.bin')))
const port=data.port
function wet(x,z){
  let inside=false
  for(const p of port.rings)for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const a=p[i+1],b=p[j+1]
    if((a>10*z)!==(b>10*z)&&10*x<p[i]+(p[j]-p[i])*(10*z-a)/(b-a))inside=!inside
  }
  return inside
}
test('Dique 3 approaches meet both quays and the mast and anchors meet the moving span',()=>{
  for(const [u,x,z] of [[spans[0][0],1397.5,550],[spans[2][1],1571,542]]){
    const p=bridgePoint(u)
    assert.ok(Math.hypot(p.x-x,p.z-z)<.01)
    assert.equal(wet(p.x,p.z),false)
  }
  for(const u of piers){
    const p=bridgePoint(u)
    assert.ok(wet(p.x,p.z))
  }
  assert.ok(spans[1][1]-spans[1][0]===102.5)
  assert.deepEqual(spans.map(p=>p.slice(2)),[[landTop,deckTop],[deckTop,deckTop],[deckTop,landTop]])
  for(const {anchor,top,height} of stays){
    assert.ok(anchor>piers[0]&&anchor<piers[1])
    assert.ok(Math.abs((height-deckTop)*lean-(top-piers[1])*rise)<1e-8)
  }
})

test('Dique 4 custom wings take the place of the seven old sections',()=>{
  const rows=JSON.parse(gunzipSync(readFileSync('public/metro/3_-2.bin')))[0]
  const keys=rows.map(([h,,, ...p])=>{
    const x=p.filter((_,i)=>i%2===0),z=p.filter((_,i)=>i%2)
    return [Math.min(...x)+Math.max(...x),Math.min(...z)+Math.max(...z),h]
  })
  for(const [x,z,h] of [...telecomSouth,...riversideSections]){
    assert.equal(keys.filter(([u,v,k])=>u===x&&v===z&&h===k).length,1)
    assert.ok(replacedVolume(x/8,z/8,h/4))
  }
  const [item]=directory(data).search('Madero Riverside')
  assert.equal(item.label,'Madero Riverside')
  assert.equal(wet(...item.view),false)
})

test('the 43,619 directory cameras start on dry ground and boat searches reach both docks',()=>{
  let n=0
  for(const [i,p] of data.places.entries()){
    if(p.length<10||data.redirects?.[i]!==undefined)continue
    const v=streetView(atSite(data,i),data)
    assert.ok(!wet(v.x,v.z),'camera over water at P'+i)
    n++
  }
  assert.equal(n,43619)
  assert.equal(atSite(data,25265).lookout,'V27')
  assert.equal(atSite(data,25266).lookout,'V29')
  const entries=directory(data).search('mcdonalds puerto madero')
  assert.deepEqual(entries.slice(0,2).map(i=>i.site).sort((a,b)=>a-b),[4699,44344])
  assert.ok(entries.slice(0,2).every(t=>t.label==='McDonald’s'))
  assert.notEqual(entries[0].note,entries[1].note)
})

test('one port surface preserves both shores and the reserve, with no reversed or missing triangles',()=>{
  const geometry=basin(port.rings)
  const p=geometry.attributes.position,idx=geometry.index.array
  let expected=0,actual=0
  for(const ring of port.rings)for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2)
    expected+=(ring[j]*ring[i+1]-ring[j+1]*ring[i])*.005
  for(let i=0;i<idx.length;i+=3){
    const [a,b,c]=idx.slice(i,i+3)
    const area=((p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-
      (p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a)))*.5
    assert.ok(area>0)
    actual+=area
  }
  assert.ok(Math.abs(expected-actual)<1)
  for(const [x,z] of [[0,0],[1378,154],[1493,241],[2325,3376],[1553,135]])assert.ok(!wet(x,z))
  for(const [x,z] of [[1488,587],[2544,3482],[1459,184],[3700,-700]])assert.ok(wet(x,z))
  for(const i of port.areas)assert.equal(data.areas[i][0],'water')
  for(const i of port.ways)assert.equal(data.ways[i][0],'river')
  geometry.dispose()
})

test('no bank at the mouth of the Riachuelo or through the centre of a lock',()=>{
  for(const [x,z,r] of [[2544,3482,73],[1468,228,9],[1502,998,9],[1530.5,1648,9],[1435,-534,10],[1691,2299,9]]){
    assert.ok(wet(x,z))
    eachBank(port,(a,b,u,v)=>{
      const dx=u-a,dz=v-b
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
      assert.ok(Math.hypot(x-a-t*dx,z-b-t*dz)>r,'unexpected internal edge at '+x+','+z)
    })
  }
})

test('cargo yards stay out of the basins and all three berths stay on water',()=>{
  const c=Math.cos(.045),s=Math.sin(.045)
  function verify(u,v,w,d,water){
    for(const i of [-.5,0,.5])for(const j of [-.5,0,.5]){
      const a=u+w*i,b=v+d*j
      assert.equal(wet(a*c+b*s,b*c-a*s),water)
    }
  }
  for(const row of berths)verify(...row,true)
  let count=0
  for(let i=0;i<port.yards.length;i+=3){
    const [u,v,packed]=port.yards.slice(i,i+3)
    assert.ok((packed&7)>=1&&(packed&7)<=4&&(packed>>3)<=7)
    verify(u*.1,v*.1,12.13,2.42,false)
    count+=packed&7
  }
  assert.equal(port.yards.length/3,1302)
  assert.equal(count,3062)
})

test('both museum boarding ramps land on dry ground with an opening in the quay rail',()=>{
  const landings=[],rails=[]
  ships({add(){},column(){},oval(){},box(x,y,z,w,h,d,color,a,pitch){
    if(w!==1.83||h!==.24)return
    const r=Math.cos(pitch)*d*.5
    const end=[x+r*Math.sin(a),z+r*Math.cos(a)]
    assert.equal(wet(...end),false)
    assert.ok(wet(x,z))
    assert.ok(Math.abs(y-Math.sin(pitch)*d*.5+.12-.413)<.02)
    landings.push(end)
  }},[],port)
  assert.equal(landings.length,2)
  for(const cell of ['3_0','3_1'])quayDetails({column(){},box(x,y,z,w,h,d,color,a){
    if(y===1.467)rails.push({x,z,w,a})
  }},port,cell)
  for(const [x,z] of landings){
    const distance=Math.min(...rails.map(p=>{
      const c=Math.cos(p.a),s=Math.sin(p.a)
      const u=Math.max(-p.w/2,Math.min(p.w/2,(x-p.x)*c-(z-p.z)*s))
      return Math.hypot(p.x+c*u-x,p.z-s*u-z)
    }))
    assert.ok(distance>1.12&&distance<3.27,'access to the quay '+distance)
  }
  const db=directory(data)
  assert.equal(db.search('ARA Presidente Sarmiento')[0].lookout,'V29')
  assert.equal(db.search('Buque Museo Corbeta ARA Uruguay')[0].lookout,'V27')
})

test('quayside cranes stand on land and floating replacements have one matching obstacle',()=>{
  const fringe=JSON.parse(gunzipSync(readFileSync('public/metro/fringe.bin')))
  const solids=[],b=new Batch()
  ships(b,solids,port)
  cranes(b,solids,port)
  assert.equal(port.cranes.length,36)
  assert.equal(port.piers.length,98)
  for(const [,,x,z] of port.cranes)assert.ok(!wet(x*.1,z*.1))
  for(const [,x,z] of port.ships){
    assert.ok(wet(x*.1,z*.1))
    const old=port.skip.filter(i=>{
      const [u,v]=fringe.buildings[i]
      return Math.hypot(u/2-x/10,v/2-z/10)<1
    })
    assert.equal(old.length,1)
    assert.equal(solids.filter(p=>Math.hypot(p.x-x/10,p.z-z/10)<.5&&p.minY===0).length,1)
  }
  for(const item of directory(data).search('Puerto y río')){
    assert.ok(!solids.some(p=>p.h>=item.eye&&Math.hypot(p.x-item.x,p.z-item.z)<Math.min(p.w,p.d)/2))
  }
})
