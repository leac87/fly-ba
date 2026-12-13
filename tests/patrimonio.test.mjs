import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {atSite,directory,districtAt,siteLink} from '../src/atlas.ts'
import {atlasPoint,streetView} from '../src/navigation.ts'
import {heritage,heritageLink,heritageSection,nextHeritage,localHeritage,parishes} from '../src/patrimonio.ts'
import {neighborhoodHeritage,cornerLetters} from '../src/devoto-corners.ts'
import {waterworks,waterSection} from '../src/waterworks.ts'
import {ceci,ceciVolume,palacioCeci,gateLettering} from '../src/ceci.ts'
import {inmaculada,parishPart,parroquia} from '../src/seminario.ts'
import {church} from '../src/parishes.ts'
const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=load('index')
data.corners=load('corners')
const {search}=directory(data)

test('Patrimonio links open the same façades from the directory, barrio and route',()=>{
  const tour=search('Patrimonio')
  assert.equal(tour.length,39)
  assert.equal(new Set(tour.map(q=>q.lookout)).size,tour.length)
  assert.equal(search('Patrimonio Devoto').length,11)
  assert.equal(new Set(heritage.map(q=>q.barrio)).size,22)
  for(const [i,p] of heritage.entries()){
    const t=tour[i]
    assert.equal(p.id,'PA'+String(i+1).padStart(3,'0'))
    assert.equal(siteLink(data,'#'+p.id.toLowerCase()),t)
    assert.equal(search(p.id)[0],t)
    assert.equal(nextHeritage(p.id),tour[(i+1)%tour.length])
    assert.ok(search('Patrimonio '+p.barrio).includes(t))
    assert.equal(districtAt(data,t.x,t.z)[0],p.barrio)
    const [x,z,yaw]=p.view,u=p.x-x,v=p.z-z
    assert.ok((u*Math.sin(yaw)-v*Math.cos(yaw))/Math.hypot(u,v)>.98,p.id)
    for(const altitude of [1.75,82,570]){
      const {state}=atlasPoint(t,altitude,data)
      assert.ok([state.x,state.z,state.y,state.pitch,state.yaw].every(Number.isFinite))
    }
    if(p.site<0)continue
    const raw=data.places[p.site],old=atSite(data,p.site)
    assert.deepEqual(siteLink(data,'#P'+p.site).view,t.view,p.id)
    if(raw.length>=10)assert.deepEqual([old.x,old.z],[raw[6]/4,raw[7]/4])
  }
  assert.equal(heritageLink('PA000'),undefined)
  assert.deepEqual(search('PA999'),[])
})

test('School visits resolve the fitted gates and the bank stays independent of the hospital',()=>{
  for(const [name,code] of [['Ayrolo','PA003'],['CENS 66','PA004'],['Lincoln 4305','PA002'],
    ['Delfín Gallo','PA038'],['Hospital Zubizarreta','PA037'],['Beiró 4150','PA001'],
    ['Sanabria 3302','PA034'],['Parroquia Esperanza','PA026'],['Casa de Beiró','PA039']]){
    assert.equal(search(name)[0]?.lookout,code,name)
  }
  assert.equal(atSite(data,577,'CENS').lookout,'PA004')
  assert.equal(siteLink(data,'#P30362').lookout,'PA037')
  assert.equal(siteLink(data,'#P29284').label,'Banco Ciudad')
  for(const id of [1186,577,553,599]){
    const school=siteLink(data,'#P'+id)
    const camera=streetView(school,data)
    assert.deepEqual([camera.x,camera.z],school.view.slice(0,2))
    assert.ok(Math.hypot(camera.x-school.x,camera.z-school.z)>6)
  }
  const plates=[]
  gateLettering(577,plates,3.25)
  for(const p of localHeritage)cornerLetters(p.lot,p.site===25448?29284:p.site,Math.round(p.a*1000),plates,()=>3.25)
  for(const name of ['Ayrolo','Ramicone','CENS','Café de García','ABEL AYERZA','DELFÍN GALLO','Zubizarreta'])
    assert.ok(plates.some(p=>p.name.includes(name)),name)
  assert.ok(plates.every(p=>p.foundation===3.25))
})

const districts=new Map()
function nearby({x,z}){
  const result=[]
  for(let i=Math.floor((x-101)/384);i<=Math.floor((x+101)/384);i++)
    for(let j=Math.floor((z-101)/384);j<=Math.floor((z+101)/384);j++){
      const key=i+'_'+j
      if(!districts.has(key))districts.set(key,load(key)[0])
      result.push(...districts.get(key))
    }
  return result
}
function center(q){
  const xs=[],zs=[]
  for(let i=3;i<q.length;i+=2){xs.push(q[i]/4);zs.push(q[i+1]/4)}
  return [(Math.min(...xs)+Math.max(...xs))*.5,(Math.min(...zs)+Math.max(...zs))*.5,q[0]/4]
}

test('The replacement set matches the installed survey with no duplicate edges',()=>{
  const seen=new Set()
  for(const p of [...parishes,...localHeritage]){
    const matches=nearby(p).filter(heritageSection)
    for(const [h,x,z,u,v] of p.pieces){
      const found=matches.filter(q=>q[0]===h&&q[3]===x&&q[4]===z&&q[5]===u&&q[6]===v)
      assert.equal(found.length,1,p.label)
      const q=found[0]
      assert.ok(!seen.has(q));seen.add(q)
      assert.equal(heritageSection([h+1,...q.slice(1)]),false)
      assert.equal(heritageSection([h,q[1],q[2],x,z,u+1,v]),false)
    }
  }
  assert.equal(seen.size,103)
  assert.deepEqual(waterworks.map(p=>nearby(p).filter(q=>waterSection(...center(q))).length),[27,7])
  assert.equal(nearby(ceci).filter(q=>ceciVolume(...center(q))).length,7)
  assert.equal(nearby(inmaculada).filter(parishPart).length,6)
})

function sample(draw){
  const solids=[],logos=[]
  let n=0
  const shape=(...args)=>{
    n++
    assert.ok(args.filter(a=>typeof a==='number').every(Number.isFinite))
    assert.ok(args.slice(3,5).every(t=>t>0))
  }
  const k={solids,box:shape,column:shape,spire:shape,oval:shape,foliage:shape,
    logo(...args){logos.push(args.at(-1))}}
  draw(k,false)
  const permanent=n,count=solids.length
  assert.ok(count>0&&solids.every(s=>s.h>0&&s.w>0&&s.d>0&&Number.isFinite(s.rotation+s.x+s.z)))
  n=0
  draw(k,true)
  assert.equal(solids.length,count)
  return {solids,permanent,close:n,logos}
}
test('Approaching the waterworks, houses or seminary brings up trim without duplicating collision volumes',()=>{
  for(const obj of [...waterworks,...neighborhoodHeritage,{draw:palacioCeci},{draw:parroquia}]){
    const {permanent,close,logos,solids}=sample(obj.draw)
    assert.ok(close>permanent)
    if(obj.draw===parroquia){
      assert.equal(logos.length,4)
      assert.equal(Math.max(...solids.map(s=>s.h)),29.748)
      for(const art of logos)art.draw(createCanvas(art.width,art.height).getContext('2d'))
    }
  }
})

test('All 27 additional churches keep their nave, towers and roofs at flight distance',()=>{
  assert.equal(new Set(parishes.map(p=>p.lot)).size,27)
  for(const p of parishes){
    const {permanent,close,solids}=sample((kit,near)=>church(kit,p,near))
    assert.ok(permanent>55&&permanent<500&&close>400&&close<3500,p.label)
    assert.ok(solids.some(s=>s.h===p.h&&s.rotation===p.a))
    if(p.tower)assert.ok(solids.some(s=>s.w===p.tower[2]&&s.h>p.h),p.label)
    if(p.dome)assert.ok(solids.some(s=>s.h>p.dome[2]-2),p.label)
  }
})
