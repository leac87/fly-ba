import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {ShapeUtils} from 'three'
import {cutouts,roofFaces} from '../src/cutouts.ts'
import {roofSeat} from '../src/upper-floors.ts'
import {basins,basinShape} from '../src/basins.ts'
import {hit} from '../src/flight.ts'
import {Batch} from '../src/shapes.ts'
import {natatorio} from '../src/aquatic-centre.ts'
import {contains,directory,poolViews,lakeViews,sector} from '../src/atlas.ts'
import {extrusion} from '../src/skyline.ts'

const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const atlas=load('index')
function verify(outer,holes,label){
  const [path,...inner]=cutouts([outer,...holes],1)
  assert.ok(ShapeUtils.area(path)<0,label)
  for(const hole of inner)assert.ok(ShapeUtils.area(hole)>0,label)
  const expected=-ShapeUtils.area(path)-inner.reduce((v,p)=>v+ShapeUtils.area(p),0)
  const pts=[...path,...inner.flat()]
  const faces=roofFaces(path,inner)
  let area=0
  for(const [i,j,k] of faces){
    const a=pts[i],b=pts[j],c=pts[k]
    area+=Math.abs((a.x-b.x)*(c.y-b.y)-(a.y-b.y)*(c.x-b.x))/2
  }
  assert.ok(expected>0&&area===expected,label+' area '+area+' expected '+expected)
}
test('a roof fixture stays on masonry and flight can descend into a stepped court',()=>{
  const p=[50,1,0,0,0,80,80,80,80,0]
  const courts=[[0,0,12,12,68,12,68,68,12,68]]
  const seat=roofSeat(p,20,20,courts)
  assert.ok(seat.r>2&&Math.min(seat.x,40-seat.x,seat.z,40-seat.z)<6)
  const shell={x:20,z:20,w:40,d:40,h:25,rotation:0,outline:p,courts}
  const row=[shell,{x:20,z:20,w:8,d:8,h:6,rotation:0}]
  assert.equal(hit({x:20,z:20,y:9},row),null)
  assert.equal(hit({x:20,z:20,y:4},row),'Building')
  assert.equal(hit({x:3,z:20,y:9},row),'Building')
})
test('all city roof triangles preserve measured solid area after removing inner rings',()=>{
  let count=0,sections=0
  for(const [cell,cuts] of Object.entries(atlas.lightwells)){
    const roofs=load(cell)[0]
    for(const [idx,holes] of Object.entries(cuts)){
      verify(roofs[idx].slice(3),holes,cell+' roof '+idx)
      count+=holes.length;sections++
    }
  }
  assert.ok(count>=3775&&sections>=3281)
})
test('distant openings reference valid tower tiers or a replaced low-rise box',()=>{
  const skyline=load('horizon')
  const low=new Map(load('sky').map(([x,z,p])=>[x+'_'+z,p]))
  let count=0,replaced=0
  for(const [cell,cuts] of Object.entries(atlas.skyCourts)){
    const [omit,extra]=atlas.courtRows[cell]||[[],[]]
    const raw=skyline[cell][1],header=Buffer.from(raw,'base64')
    const data=[...new Int16Array(header.buffer,header.byteOffset,header.byteLength/2),...extra]
    let found=0,boxes=0
    for(let t=0;t<data.length;){
      const n=data[t+5]
      if(cuts[t]){
        verify(data.slice(t+6,t+6+n*2),cuts[t],cell+' tier '+t)
        found++
        count+=cuts[t].length
      }
      if(t>=header.byteLength/2){
        assert.equal(data[t],low.get(cell)[omit[boxes++]])
        assert.ok(data[t]<100)
      }
      t+=6+n*2
    }
    assert.equal(found,Object.keys(cuts).length)
    assert.equal(boxes,omit.length)
    replaced+=boxes
    if(cell==='4_2'||cell==='4_3'){
      const {g,high,peaks,tall,mid,all}=extrusion(raw,cuts,extra)
      assert.ok(all>=mid&&mid>=tall&&tall>=high&&high>=peaks)
      assert.equal(g.index.count,all)
      assert.equal(g.getAttribute('position').count,g.getAttribute('uv').count)
      g.dispose()
    }
  }
  assert.ok(count>=1702&&replaced>=620)
})
test('pool geometry stays anchored to the correct footprint or to open ground',()=>{
  let elevated=0,lanes=0
  for(const [id,plan] of Object.entries(atlas.basins)){
    assert.equal(atlas.areas[id][0],'swimming_pool')
    const [h,u,v]=plan,{p,size,lanes:n}=basinShape(plan)
    const cell=sector(h?u/8:p[0]/4,h?v/8:p[1]/4)
    assert.ok(basins(atlas,cell).includes(plan)&&size>0)
    if(n)lanes++
    if(h){
      const roofs=load(cell)[0]
      assert.ok(roofs.some(([height,,, ...xy])=>{
        if(height!==h)return false
        const x=xy.filter((_,i)=>i%2===0),z=xy.filter((_,i)=>i%2===1)
        return u===Math.min(...x)+Math.max(...x)&&v===Math.min(...z)+Math.max(...z)
      }))
      elevated++
    }
  }
  assert.ok(Object.keys(atlas.basins).length>=211&&elevated>=9&&lanes>=10)
  assert.equal(basinShape(atlas.basins[1648]).lanes,10)
  assert.equal(basinShape(atlas.basins[1649]).lanes,0)
})
test('Olympic pool hall has a solid ceiling and clear spectator and deck views',()=>{
  const solids=[]
  natatorio(new Batch(),solids)
  assert.equal(hit({x:-5996,z:7284,y:15.3},solids),'Building')
  assert.equal(hit({x:-5996,z:7284,y:9},solids),null)
  assert.equal(hit({x:-5996,z:7284,y:22},solids),null)
  const find=directory(atlas)
  assert.equal(find.search('piletas').length,12)
  assert.equal(find.search('piletas Puerto Madero').length,6)
  assert.equal(find.search('natatorio Parque Olímpico').length,4)
  for(const {id,item} of poolViews){
    assert.equal(find.search(id)[0].lookout,id)
    assert.equal(hit({x:item.x,z:item.z,y:item.eye},solids),null)
  }
})
test('lake islands remove water coverage and keep inferred tree trunks on land',()=>{
  const dry=[]
  for(const [id,holes] of Object.entries(atlas.islands)){
    const area=atlas.areas[id]
    assert.equal(area[0],'water')
    const path=area.slice(3).map(v=>v*2)
    const outer=cutouts([path],1)[0]
    if(ShapeUtils.area(outer)>0){
      path.length=0
      for(const p of outer.reverse())path.push(p.x,p.y)
    }
    verify(path,holes,'lake '+id)
    dry.push(...holes)
  }
  assert.equal(dry.length,42)
  const trees=Object.values(atlas.islandTrees).flat()
  assert.ok(trees.length>600)
  for(const [x,z] of trees)assert.ok(dry.some(p=>contains(p,0,x,z)))
  const find=directory(atlas)
  assert.equal(find.search('lagos').length,6)
  for(const {id,item} of lakeViews)assert.deepEqual(find.search(id),[item])
})
test('the Seguí chapel and school have separate street views, with shared school aliases',()=>{
  const find=directory(atlas)
  const [school]=find.search('P942'),[chapel]=find.search('Capilla Dillon')
  assert.ok(Math.abs(Math.hypot(school.x-chapel.x,school.z-chapel.z)-48.45)<.1)
  for(const key of ['P25122','P36680','Instituto Monseñor Dillon'])
    assert.equal(find.search(key)[0].site,942)
  const [x,z]=atlas.schoolViews[942]
  const row=load('-18_2')[1].find(p=>p[6]===942)
  assert.deepEqual([school.x,school.z],[row[0]/4,row[1]/4])
  assert.ok(Math.abs(Math.hypot(school.x-x,school.z-z)-12.5)<.12)
  assert.equal(find.search('Seguí 921')[0].label,chapel.label)
})
