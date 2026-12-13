import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {walkGardens,bounds,surveyMatches,surfaceTone} from '../src/courtyard-survey.ts'
import {walkCourts} from '../src/patio-data.ts'
import {contains,districtAt,directory,siteLink} from '../src/atlas.ts'
import {streetCorners,atCorner} from '../src/corners.ts'
import {airBlock} from '../src/air-block.ts'
import {complete} from '../src/stream-work.ts'
import {cornerHouse,cornerReturns} from '../src/corner-houses.ts'
import {curbAccess} from '../src/curb-access.ts'
import {uncoveredWall} from '../src/barrio.ts'
import homes from '../src/corner-houses.json' with {type:'json'}
import walls from '../src/corner-returns.json' with {type:'json'}
import views from '../src/courtyard-views.json' with {type:'json'}
import flight from '../src/flight-houses.json' with {type:'json'}
import extras from '../src/courtyard-infill.json' with {type:'json'}

const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const atlas=load('index'),patios=load('patios')
atlas.corners=load('corners')
function inside(path,x,z){return contains(path,0,x/2,z/2)}
function clearance(path,x,z){
  let d=Infinity
  for(let i=0,j=path.length-2;i<path.length;j=i,i+=2){
    const a=path[i],b=path[i+1],dx=path[j]-a,dz=path[j+1]-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
    d=Math.min(d,Math.hypot(a+t*dx-x,b+t*dz-z))
  }
  return d
}

test('all 48 barrios use surveyed garden shapes without duplicate planting or pool intrusions',()=>{
  const stats=new Map(),seen=new Set()
  let divider=0,fallback=0,fit=0,secondary=0,water=0,trees=0,shrubs=0
  for(const [cell,raw] of Object.entries(patios)){
    assert.ok(surveyMatches(cell,raw),cell)
    walkGardens(cell,raw,(kind,path,plan)=>{
      if(!kind){divider++;return}
      assert.ok(kind<8,'duplicate coarse planting in '+cell)
      if(!plan){fallback++;return}
      fit++
      const area=districtAt(atlas,path[0],path[1])[0]
      const row=stats.get(area)||{fit:0,water:0,trees:0}
      row.fit++
      stats.set(area,row)
      const pool=plan.parts.find(p=>p.kind<4)
      for(const p of plan.parts){
        const {kind,x,z,a,w,d}=p
        const key=[x,z,kind].join()
        assert.ok(!seen.has(key),key)
        seen.add(key)
        assert.ok(Number.isFinite(x+z+a)&&w>0&&d>0&&a>=0&&a<3.143)
        assert.match(surfaceTone(p),/^#[0-9a-f]{6}$/)
        if(kind<14){
          // A tiled patch can meet the parcel boundary exactly. Test
          // one millimetre inside to avoid a ray landing on that edge.
          const q=bounds(p,kind<4?0:.001)
          for(let j=0;j<8;j+=2)assert.ok(inside(path,q[j],q[j+1]),cell+' '+key)
          if(kind<4){water++;row.water++}
          else secondary++
        }else{
          if(kind>=18){trees++;row.trees++}
          else shrubs++
          assert.ok(inside(path,x,z)&&clearance(path,x,z)>=w,cell+' '+key)
          if(!pool)continue
          const dx=x-pool.x,dz=z-pool.z,c=Math.cos(pool.a),s=Math.sin(pool.a)
          const gap=Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-pool.w/2),
            Math.max(0,Math.abs(dx*s+dz*c)-pool.d/2))
          assert.ok(gap>=w,'plant crosses pool at '+key)
        }
      }
    })
  }
  assert.equal(stats.size,48)
  assert.deepEqual(stats.get('Villa Devoto'),{fit:5946,water:377,trees:4554})
  assert.deepEqual({fit,fallback,divider,secondary,water,trees,shrubs},
    {fit:99374,fallback:474,divider:51277,secondary:29865,water:2363,trees:50124,shrubs:23491})
  let infill=0
  for(const [cell,[,raw]] of Object.entries(extras)){
    assert.ok(patios[cell])
    walkCourts(cell,raw,k=>{assert.equal(k,1);infill++})
  }
  assert.equal(infill,14945)
})

test('a mismatched patio archive retains its original planting and receives no extra geometry',()=>{
  const key='-32_-3',raw=patios['-31_-1'],legacy=[],actual=[]
  assert.ok(extras[key])
  assert.equal(surveyMatches(key,raw),false)
  walkCourts(key,raw,(k,p)=>legacy.push([k,p]))
  walkGardens(key,raw,(k,p,plan)=>{assert.equal(plan,undefined);actual.push([k,p])})
  assert.ok(legacy.some(([k])=>k>=8))
  assert.deepEqual(actual,legacy)
})

test('the mid-distance mesh is present independently of roofs and street trees',()=>{
  const city=complete(airBlock([[],[],[]],{patios},'-32_-3',()=>false))
  assert.ok(city.positions.length>5000&&city.index.length>5000)
  assert.equal(city.span.length*3,city.positions.length)
  assert.equal(city.colors.length,city.positions.length)
  assert.ok(city.index.every(i=>i<city.span.length))
})

test('55 cross-linked blocks have real streets, an unobstructed approach and a residential or public garden',()=>{
  const places=directory(atlas),signs=streetCorners(atlas).all
  assert.equal(places.search('Pulmones de manzana').length,48)
  assert.equal(places.search('Pulmones esquinas').length,48)
  assert.equal(places.search('Pulmones calle Devoto').length,8)
  assert.equal(places.search('Pulmones de Villa Devoto').length,8)
  assert.equal(new Set(views.map(p=>p.area)).size,48)
  assert.equal(new Set(views.map(p=>p.block)).size,55)
  for(const {id,area,block,target,corner,label} of views){
    const air=siteLink(atlas,'#'+id),street=siteLink(atlas,'#'+id.toLowerCase()+'c')
    assert.deepEqual(places.search(id),[air])
    assert.deepEqual(places.search(id+'C'),[street])
    assert.equal(air.label,street.label)
    assert.equal(districtAt(atlas,...target)[0],area)
    assert.ok(contains(atlas.blocks[block],0,...target))
    const post=signs[corner-1]
    assert.equal(atCorner(post).label,label)
    const [x,z,yaw]=street.view,rx=post.x-x,rz=post.z-z
    const forward=rx*Math.sin(yaw)-rz*Math.cos(yaw)
    assert.ok(forward>5&&forward<10,id)
    assert.ok(Math.abs(rx*Math.cos(yaw)+rz*Math.sin(yaw))>1.5,id)
    assert.equal(street.eye,1.75)
    assert.ok(air.eye>39&&air.eye<=99&&air.view[3]<0,id)
  }
})

test('observed elevations match the flight register and exactly scoped building returns',()=>{
  const access=curbAccess(),files=new Map()
  function get(cell){if(!files.has(cell))files.set(cell,load(cell));return files.get(cell)}
  const sizes=(x,y,z,w,h,d)=>assert.ok(Number.isFinite(x+y+z+w+h+d)&&w>0&&h>0&&d>0)
  const glass=(x,y,z,w,h)=>sizes(x,y,z,w,h,.01)
  const skip=()=>{}
  assert.equal(homes.length,88)
  for(const o of homes){
    const {cell,row,lot,x,z,width:w,height:wall,angle}=o
    const [,mask]=flight[cell]
    assert.ok(parseInt(mask[row>>2],16)&1<<(row&3))
    const raw=get(cell)[1]
    assert.ok(raw.some(p=>p[10]===lot),lot)
    const dx=Math.cos(angle*.001),dz=-Math.sin(angle*.001)
    const site={x,z,lot,wall,dx,dz,access,home:0,plant:sizes}
    for(const low of [false,true])assert.equal(cornerHouse({...site,low},w,0,sizes,glass,skip),true)
    assert.equal(cornerHouse({...site,x:x+1},w,0,sizes,glass,skip),false)
  }
  for(const p of walls){
    const [height,,, ...path]=get(p.cell)[0][p.building]
    const k=p.edge*2,j=(k+2)%path.length
    assert.equal(height*.25,p.height)
    assert.equal((path[k]+path[j])/8,p.x)
    assert.equal((path[k+1]+path[j+1])/8,p.z)
    const dx=(path[j]-path[k])*.25,dz=(path[j+1]-path[k+1])*.25
    assert.ok(Math.abs(Math.hypot(dx,dz)-p.width-.063)<.001)
    if(p.height>4)for(const low of [false,true])
      assert.deepEqual(uncoveredWall(p.cell,p.x,p.z,dx,dz,Math.hypot(dx,dz),low),[])
  }
  for(const cell of new Set(walls.map(p=>p.cell))){
    for(const low of [false,true])cornerReturns({box:sizes,crown:sizes},{add(x,y,z,a,w,h){glass(x,y,z,w,h)}},atlas,cell,low)
  }
})
