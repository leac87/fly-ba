import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {directory,districtAt,siteLink,atSite} from '../src/atlas.ts'
import {nextStage,stages,stageViews} from '../src/carteleras.ts'
import {devotoScenes} from '../src/devoto-culture.ts'
import {padua,paduaSection,sanAntonio} from '../src/padua.ts'
import {playhouses,theaterWall,theatreScenes} from '../src/playhouses.ts'
import {playArt} from '../src/cartel-art.ts'
import {createCanvas} from '@napi-rs/canvas'

const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=load('index')
data.corners=load('corners')
const {search}=directory(data)

test('Carteleras offers a door-facing view for each stop throughout the city',()=>{
  const list=search('Carteleras')
  assert.equal(list.length,328)
  assert.equal(new Set(list.map(v=>v.lookout)).size,list.length)
  assert.equal(new Set(list.map(v=>districtAt(data,v.x,v.z)[0])).size,48)
  for(const [i,p] of stages.entries()){
    assert.equal(p.id,'CT'+String(i+1).padStart(3,'0'))
    const item=stageViews[i].item
    assert.equal(siteLink(data,'#'+p.id.toLowerCase()),item)
    assert.equal(search(p.id)[0],item)
    assert.equal(districtAt(data,item.x,item.z)[0],p.barrio)
    assert.ok(p.street&&item.label&&item.view.every(Number.isFinite))
    const [x,z,yaw]=item.view,u=item.x-x,v=item.z-z
    assert.ok((u*Math.sin(yaw)-v*Math.cos(yaw))/Math.hypot(u,v)>.98,p.id)
    if(p.site<0)continue
    assert.equal(siteLink(data,'#P'+p.site)?.lookout,p.id)
    const r=data.places[p.site],old=atSite(data,p.site)
    assert.deepEqual([old.x,old.z],[r[6]/4,r[7]/4])
    if(r[5]>=5)assert.match(old.note,/Survey match$|Municipal directory$/)
  }
})
test('Villa Devoto and Corrientes close their own circuits and keep the old names searchable',()=>{
  for(const [term,n] of [['Devoto cultural',20],['Teatros de Corrientes',16]]){
    const list=search(term)
    assert.equal(list.length,n)
    for(let i=0;i<n;i++)assert.equal(nextStage(list[i].lookout),list[(i+1)%n])
  }
  assert.equal(search('Carteleras Villa Devoto').length,20)
  assert.equal(search('Paseo por Devoto').length,48)
  for(const [query,id] of [['Auditorio Misericordia','CT138'],['Teatro Devoto','CT138'],
    ['Castillito de Devoto','CT318'],['Lincoln 3751','CT105'],['Teatrarte','CT319'],
    ['Teatro Alvear','CT012'],['Lola Membrives','CT010'],['Cine Aconcagua','CT139'],
    ['La Maja Libros','CT283'],['El Nacional','CT013'],['Teatro Sarmiento','CT103']]){
    assert.equal(search(query)[0]?.lookout,id,query)
  }
  for(const [alias,primary] of [[15425,28188],[17146,36720]]){
    assert.equal(siteLink(data,'#P'+alias).site,primary)
    assert.deepEqual(siteLink(data,'#P'+alias).view,siteLink(data,'#P'+primary).view)
  }
  assert.deepEqual(siteLink(data,'#P5669').view,siteLink(data,'#P29894').view)
  assert.ok(!stages.some(p=>p.label==='Utilería'))
})

function fixture(){
  const calls=[],solids=[]
  const shape=(...args)=>{
    assert.ok(args.filter(v=>typeof v==='number').every(Number.isFinite))
    calls.push(args)
  }
  return {calls,solids,kit:{solids,box:shape,oval:shape,column:shape,spire:shape,foliage:shape}}
}
test('only four low volumes are replaced at Lincoln 3751 and the cupola persists at altitude',()=>{
  const removed=load('-30_-3')[0].filter(paduaSection)
  assert.deepEqual(removed.map(p=>p[0]).sort((a,b)=>a-b),[11,11,22,22])
  const {kit,solids,calls}=fixture()
  sanAntonio(kit,false)
  const count=solids.length
  assert.ok(calls.length>150)
  assert.ok(solids.some(p=>p.x===padua.x&&p.z===padua.z&&p.h>38))
  assert.equal(solids.filter(p=>p.h>27&&p.h<28&&p.w<4).length,2)
  calls.length=0
  sanAntonio(kit,true)
  assert.ok(calls.length>300)
  assert.equal(solids.length,count)
})
test('theatre shells persist at both approaches without displacing adjoining shops',()=>{
  assert.equal(playhouses.length,12)
  for(const p of playhouses){
    assert.ok(Math.abs(p.door)+p.span/2<=p.w/2+.012,p.label)
    assert.ok(p.y-.6>3.2)
    assert.ok(theaterWall(p.x,p.z,p.a,p.h))
    assert.ok(!theaterWall(p.x,p.z,p.a+Math.PI,p.h))
    assert.ok(!theaterWall(p.x,p.z,p.a,p.h+10))
  }
  for(const scene of [...theatreScenes,...devotoScenes]){
    const {kit,solids,calls}=fixture()
    scene.draw(kit,false)
    const volume=solids.length
    assert.ok(calls.length>=5)
    calls.length=0
    scene.draw(kit,true)
    assert.ok(calls.length>6)
    assert.equal(solids.length,volume)
  }
})
test('the illustrated glass panels render different book cases, ticket offices and lobby interiors',()=>{
  const images=new Set()
  for(const style of ['spines','reading','foyer','tickets','poster','record','reel']){
    // A poster may itself be a reel or a record. Compare the range of
    // artwork instead of assuming every seed has a unique subject.
    const variations=new Set()
    for(const seed of [1,6,10,13,17]){
      const canvas=createCanvas(144,192),c=canvas.getContext('2d')
      c.scale(3,3)
      playArt(c,48,style,seed,'','#eee','#222')
      const bytes=canvas.toBuffer('image/png')
      assert.ok(bytes.length>460)
      variations.add(bytes.toString('base64'))
    }
    assert.ok(variations.size>=2,style)
    images.add([...variations].join(','))
  }
  assert.equal(images.size,7)
})
