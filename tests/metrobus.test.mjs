import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {carriageway,crossings,crossSection,busCenter,alignJulio,julioDecks,mainLanes,localLanes,serviceWidth,julioPavement,julioAsphalt} from '../src/nueve.ts'
import {platforms,metroAt,metroCell,stationPoint,stationLocal,metroClearance,platformClearance,expressway,busways} from '../src/metrobus.ts'
import {metroStops} from '../src/metrobus-views.ts'
import {boulevard} from '../src/boulevard.ts'
import {network,poseAt} from '../src/bus-service.ts'

test('all 17 shared decks fit between cross streets with opposing boarding faces',()=>{
  const shared=platforms.filter(p=>p.shared)
  assert.equal(shared.length,17)
  assert.equal(shared.flatMap(p=>p.bays).length,62)
  for(const p of shared){
    assert.ok(julioDecks.some(([a,b,name])=>name===p.name&&Math.abs(p.length-(b-a))<.02))
    assert.ok(crossings.every(([at,w])=>Math.abs(p.z-at)>w+p.length/2+4),p.name)
    assert.deepEqual(new Set(p.bays.map(r=>r[2])),new Set([-1,1]))
    for(let s=-1;s<=1;s+=2)for(let u=-p.length*.5;u<=p.length*.5;u+=.5){
      const edge=stationPoint(p,u,s*p.width*.5)
      const gap=s*(busCenter(s,edge.z)-edge.x)
      assert.ok(gap>1.36&&gap<2.15,p.name+' gap '+gap)
    }
  }
})
test('the traffic cross-section stays outside the busway and bends clear of the Ministry',()=>{
  for(let z=-1212;z<=1779;z+=.5)for(const s of [-1,1]){
    const {inside,outside,service}=crossSection(s,z)
    assert.ok(outside-inside>16.2&&service-outside>6)
    assert.ok(s*carriageway(s,0,z)>s*busCenter(s,z)+3.7,z+' '+s)
    for(let lane=0;lane<mainLanes+localLanes;lane++){
      const x=carriageway(s,lane,z)
      assert.ok(julioPavement(x,z))
      assert.ok(lane<mainLanes?s*x>inside+1.4&&s*x<outside-1.4:s*x>service+1.4&&s*x<service+serviceWidth-1.4)
      if(z>=900&&z<=1150)assert.ok(x<57,'Irigoyen frontage '+z)
      if(z>=909&&z<=964)assert.ok(x> -25.6||x< -64.9,'MOP overlap '+z)
      assert.ok(Math.abs(carriageway(s,lane,z+.5)-x)<.36)
    }
  }
  for(const side of [-1,1])for(let z=1074;z<=1148;z++){
    const p=alignJulio(side*5.3,z,side<0?Math.PI:0)
    assert.ok(Math.abs(p.x-busCenter(side,z))<.01)
  }
})
test('both sets of road surfaces join at every bend with no missing panels',()=>{
  const previous=new Map()
  julioAsphalt((p,y,color)=>{
    // The shifted busway eventually passes to the west of the origin.
    const key=(p[2]>p[0]?'east':'west')+color
    if(previous.has(key))assert.deepEqual(p.slice(0,4),previous.get(key))
    else assert.equal(p[1],-1212)
    assert.ok(Math.abs(p[2]-p[0])>9.5&&y>=0&&y<=.15)
    previous.set(key,[p[6],p[7],p[4],p[5]])
  })
  assert.equal(previous.size,4)
  for(const edge of previous.values())assert.equal(edge[1],1779)
})

test('no distance cutoff in the Ministry and Santa Fe blocks, or south of Belgrano',()=>{
  let marks=[],trees=[],signals=[]
  const b={box(x,y,z,w,h,d){if(h>1.6&&w===.655)signals.push(z)},ground(x,z,w,d){if(w===.74&&d===4.13)marks.push(z)},column(){},oval(){},crown(){}}
  boulevard(b,(x,z)=>trees.push(z),()=>.41)
  for(const [z,w] of crossings){
    if(Math.abs(z)<60)continue
    assert.ok(marks.filter(p=>Math.abs(p-z)<w+5).length>25,'zebra at '+z)
  }
  for(const [a,b] of [[-1055,-518],[520,1050],[1164,1779]]){
    assert.ok(trees.filter(z=>z>a&&z<b).length>65)
    assert.ok(signals.filter(z=>z>a&&z<b).length>=6)
  }
})
test('stop lines precede the zebra in the direction of travel on both carriageways',()=>{
  const marks=[]
  const batch={box(){},oval(){},column(){},crown(){},ground(x,z,w,d){if(d===.44||d===.43)marks.push({x,z,d})}}
  boulevard(batch,()=>{},()=>.41)
  for(const side of [-1,1]){
    // Alsina at z=782. On the east, cars head north and buses south.
    const at=marks.filter(m=>Math.sign(m.x)===side&&Math.abs(m.z-782)<16)
    assert.ok(at.some(m=>m.d===.44&&(m.z-782)*side>10))
    assert.ok(at.some(m=>m.d===.43&&(m.z-782)*side< -10))
  }
})

test('every CABA corridor has visible geometry and all stations have a unique cell owner',()=>{
  assert.equal(new Set(platforms.map(p=>p.line)).size,9)
  assert.ok(busways.length>200&&expressway.some(p=>p.length>100))
  assert.equal(metroStops.length,17)
  assert.equal(new Set(metroStops.map(row=>row[0])).size,17)
  for(const [,,...p] of busways)for(let i=0;i<p.length;i+=2)
    assert.ok(Math.abs(p[i])>380||p[i+1]<=-10540||p[i+1]>=17790,'duplicate paint on 9 de Julio')
  const endpoints=busways.filter(([line])=>line==='9 de Julio').flatMap(row=>[row[3],row[5]])
  assert.ok(endpoints.includes(-10540))
  assert.equal(endpoints.filter(z=>z===17790).length,2)
  for(const p of platforms){
    assert.ok(metroCell(p.cell).includes(p))
    assert.ok(p.length>=8&&p.width>=1.8&&p.name)
    for(const [x,z] of p.bays)assert.equal(metroAt(x,z),p)
    for(const u of [-p.length/2+.01,0,p.length/2-.01]){
      const q=stationPoint(p,u,.3),r=stationLocal(p,q.x,q.z)
      assert.ok(Math.abs(r.u-u)<.0001&&Math.abs(r.v-.3)<.0001)
      assert.ok(platformClearance(q.x,q.z))
    }
  }
  const archive=(process.env.FLY_OUTPUT||'public/metro')+'/index.bin'
  if(existsSync(archive)){
    const atlas=JSON.parse(gunzipSync(readFileSync(archive)))
    const tiles=new Set(atlas.tiles.map(([x,z])=>x+'_'+z))
    for(const p of platforms)assert.ok(tiles.has(p.cell),p.name+' is outside the loaded map')
    for(const [kind,x,z] of Object.values(atlas.civic||{}).flat())if(kind===2)assert.ok(metroAt(x,z))
  }
})

test('tree and parking clearances follow the painted lanes through tile boundaries',()=>{
  // A census tree in the del Bajo running lane, next to Sarmiento.
  assert.ok(metroClearance(1043.5,-18.5,.8))
  assert.ok(!metroClearance(1066,-21.5,.8))
  for(const [,,...points] of busways)for(let i=2;i<points.length;i+=2){
    const dx=points[i]-points[i-2],dz=points[i+1]-points[i-1]
    if(Math.hypot(dx,dz)<2.4)continue
    for(const t of [.01,.5,.99])assert.ok(metroClearance((points[i-2]+dx*t)/10,(points[i-1]+dz*t)/10))
  }
})

test('the Belgrano turn follows one curve through the intersection',()=>{
  // Line 98 turns east to south before joining the exclusive bus lane.
  let last
  for(const [x,z,angle] of [[1,1037.7,1.4],[2.86,1038.17,1.06],[3.67,1038.58,.9],
    [4.3,1039.4,.67],[5,1041.2,.33],[5.3,1043.2,.12]]){
    const q=alignJulio(x,z,angle)
    if(last)assert.ok(Math.hypot(q.x-last.x,q.z-last.z)<2.3)
    last=q
  }
})

const services=(process.env.FLY_OUTPUT||'public/metro')+'/colectivos.bin'
test('moving buses clear the citywide decks and follow the 9 de Julio turns',{skip:!existsSync(services)},()=>{
  const trips=network(JSON.parse(gunzipSync(readFileSync(services))))
  let samples=0
  for(const tr of trips){
    let previous
    for(let d=6;d<tr.along.at(-1)-6;d++){
      const q=poseAt(tr,d),{x,z,angle:a}=q
      const julio=Math.abs(x)<45&&z>=-1100&&z<=1860
      if(julio){
        if(previous)assert.ok(Math.hypot(x-previous.x,z-previous.z)<1.6,'jump on line '+tr.route[1])
        previous=q
        samples++
      }else previous=undefined
      if(!platformClearance(x,z,6.3))continue
      for(const side of [-1.29,1.29])for(const offset of [-5.71,0,5.71]){
        const u=x+side*Math.cos(a)+offset*Math.sin(a),v=z-side*Math.sin(a)+offset*Math.cos(a)
        assert.ok(!platformClearance(u,v,.02),'platform overlap on line '+tr.route[1]+' at '+z)
      }
    }
  }
  assert.ok(samples>10000)
})
