import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {directory,cityDistance,districtAt,atSite,sector,SIZE,streetURL} from '../src/atlas.ts'
import {atlasPoint,explore,clearStreet} from '../src/navigation.ts'

const source=new URL('../public/metro/',import.meta.url)
const unpack=name=>JSON.parse(gunzipSync(readFileSync(new URL(name+'.bin',source))))
const data=unpack('index')
const doors=unpack('doors')
const areas=directory(data,doors)
test('all official barrio launch points and street ranges are accessible',()=>{
  assert.equal(data.districts.length,48)
  assert.equal(new Set(data.districts.map(p=>p[0])).size,48)
  assert.equal(data.roads.length,31916)
  for(const [name,x,z] of data.districts){
    assert.equal(districtAt(data,x,z)?.[0],name)
    assert.equal(cityDistance(data,x,z),0)
    const dest=areas.search(name).find(d=>d.label===name&&d.note==='Barrio')
    assert.ok(dest,name)
    for(const h of [1.75,135,700,3000]){
      const {state}=atlasPoint(dest,h,data)
      assert.equal(state.y,h)
      assert.ok(cityDistance(data,state.x,state.z)<60,name+' '+h+' m')
      if(h>2)assert.ok(Math.abs((x-state.x)*Math.cos(state.yaw)+(z-state.z)*Math.sin(state.yaw))<1e-6)
      assert.ok(Number.isFinite(state.x+state.z+state.yaw))
    }
  }
  assert.ok(cityDistance(data,-17000,-13000)>790)
  assert.ok(cityDistance(data,-12823,3810)<1)
})
test('real street numbers, Argentina-style intersection queries and range fallbacks',()=>{
  let count=0
  for(const [road,rows] of Object.entries(doors)){
    assert.ok(data.names[road])
    assert.equal(rows.length%5,0)
    for(let i=0;i<rows.length;i+=5){
      assert.ok(rows[i]>0&&(!i||rows[i]>rows[i-5]))
      assert.ok(Math.abs(rows[i+3])<=3142&&rows[i+4]>0)
      count++
    }
  }
  assert.ok(count>=330000)
  const cnba=areas.search('Bolívar 263')[0]
  const school=areas.search('Colegio Nacional de Buenos Aires')[0]
  assert.deepEqual([cnba.x,cnba.z,cnba.yaw],[school.x,school.z,school.yaw])
  assert.equal(areas.search('Rivadavia 5201')[0].note,'Surveyed parcel')
  assert.match(areas.search('Rivadavia 5200')[0].note,/Approximate/)
  for(const q of ['Corrientes y Callao','av cabildo & juramento','Corrientes esq. 9 de Julio']){
    assert.equal(areas.search(q)[0].note,'Intersection')
  }
  assert.equal(areas.search('Av Corrientes 992')[0].x,73.5)
})
test('every indexed sector decodes with valid heights, orientation, sign and tree fields',()=>{
  let buildings=0,signs=0,trees=0,wrong=0
  const covered=new Set(),schools=new Set()
  const sites=new Set()
  const cells=new Set()
  for(const [i,j,nb,nf,nt] of data.tiles){
    const key=i+'_'+j
    assert.ok(!cells.has(key))
    cells.add(key)
    const [parts,rows,growth]=unpack(key)
    assert.deepEqual([parts.length,rows.length,growth.length],[nb,nf,nt])
    assert.ok(existsSync(new URL('overview/'+Math.floor(i/8)+'_'+Math.floor(j/8)+'.webp',source)))
    buildings+=nb;trees+=nt
    for(const p of parts){
      assert.ok(p[0]>0&&p[0]<=1080&&p[1]>=0&&p[1]<=16&&p[2]>=0&&p[2]<=8&&p.length>=9&&p.length%2===1)
      let area=0
      for(let a=3,b=p.length-2;a<p.length;b=a,a+=2)area+=p[b]*p[a+1]-p[b+1]*p[a]
      if(area>=0)wrong++
    }
    for(const [x,z,h,t] of growth)assert.ok(Number.isFinite(x+z)&&h>=2&&h<=35&&t>=0&&t<=4)
    for(const [x,z,a,w,kind,,index,street] of rows){
      assert.ok(Math.abs(a)<=3142&&w>0&&data.kinds[kind]!==undefined&&data.names[street])
      if(index<0)continue
      assert.ok(!sites.has(index))
      sites.add(index)
      const p=data.places[index]
      const loc=atSite(data,index)
      assert.equal(loc.x,x/4);assert.equal(loc.z,z/4)
      signs++
      const district=districtAt(data,x/4,z/4)
      if(district)covered.add(district[0])
      if(p[5]===1)schools.add(index)
    }
  }
  assert.ok(buildings>=1200000)
  assert.ok(trees>=400000)
  assert.ok(signs>=40000)
  assert.equal(covered.size,48)
  assert.equal(schools.size,data.places.filter(p=>p[5]===1).length)
  assert.equal(wrong,0)
  for(const [i,j,p] of unpack('sky')){
    assert.ok(cells.has(i+'_'+j))
    for(let k=7;k<p.length;k+=7)assert.ok(p[k]<=p[k-7])
  }
})
test('an exact school search leads to its entrance, with a movable camera and altitude floor',()=>{
  const target=areas.search('Colegio Nacional de Buenos Aires')[0]
  assert.equal(target.note,'Bolivar 263')
  const shot=atlasPoint(target,1.75,data)
  assert.ok(shot.scout)
  const s=shot.state
  assert.ok(Math.abs(Math.atan2(target.x-s.x,s.z-target.z)-s.yaw)<.001)
  const cell=sector(s.x,s.z)
  assert.ok(unpack(cell)[1].some(f=>f[6]===target.site))
  for(let i=0;i<60;i++)explore(s,1/60,0,0,0,-1,0,false)
  assert.equal(s.y,1.75)
  for(let i=0;i<60;i++)explore(s,1/60,1,1,0,1,-1,false)
  assert.ok(s.y>6&&s.pitch<0&&Math.hypot(s.x-shot.destination.x,s.z-shot.destination.z)<SIZE)
})
test('street entrances avoid neighbouring structures across a narrow street',()=>{
  const target=areas.search('Bolivar 263')[0]
  const {state}=atlasPoint(target,1.75,data)
  const blocked=p=>p.x>702
  assert.ok(blocked(state))
  clearStreet(state,target,blocked)
  assert.ok(!blocked(state))
  assert.ok(state.x>target.x+2)
  assert.ok(Math.abs(state.yaw+1.579)<.002)
})
test('schools on a shared campus remain individually findable',()=>{
  const school=areas.search('COLEGIO Nº 02 DOMINGO FAUSTINO SARMIENTO DE 01')[0]
  assert.match(school.label,/Domingo Faustino Sarmiento/i)
  assert.equal(school.note,'Libertad 1257')
})
test('panorama links use geographic north and the game coordinate frame',()=>{
  const view=new URL(streetURL(-6651,-4964,-2.07,.02))
  assert.equal(view.searchParams.get('viewpoint'),'-34.562036,-58.456694')
  assert.equal(view.searchParams.get('heading'),'239')
  assert.equal(view.searchParams.get('map_action'),'pano')
})
test('five colour laser surveys supply independent relief meshes',()=>{
  const records=unpack('heritage')
  assert.equal(records.length,5)
  for(const {id,x,z,rows,cols,depth,map} of records){
    assert.ok(districtAt(data,x,z),id)
    assert.equal(depth.length,rows*cols)
    assert.ok(depth.every(v=>Number.isFinite(v)&&Math.abs(v)<2400))
    assert.ok(new Set(depth).size>70)
    assert.equal(Buffer.from(map,'base64').toString('ascii',8,12),'WEBP')
  }
})
test('search handles accents, addresses and venues in distant districts',()=>{
  for(const [q,name] of [['nunez','Núñez'],['av. corrientes 992','Corrientes'],['estadio monumental','Estadio Monumental'],['bombonera','La Bombonera']]){
    assert.ok(areas.search(q).some(p=>p.label.includes(name)),q)
  }
})
