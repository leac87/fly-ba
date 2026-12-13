import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {directory,districtAt,siteLink} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {iceStops,iceLink,nextIce} from '../src/heladerias.ts'
import {iceTrim,iceLettering,gelatoPalette,gelatoPane} from '../src/gelato-fronts.ts'
import {gelatoWindows,gelatoArt} from '../src/gelato-windows.ts'
import {shopRooms} from '../src/barrio-rooms.ts'
import {tradeRooms} from '../src/trade-rooms.ts'
import {schoolPrints} from '../src/school-art.ts'
import {prints} from '../src/counter-art.ts'
const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=load('index')
data.corners=load('corners')
const {search}=directory(data)

test('Heladerías visits every barrio and keeps the eleven Devoto addresses together',()=>{
  const tour=search('Heladerías')
  assert.equal(tour.length,58)
  assert.equal(new Set(iceStops.slice(0,48).map(p=>p.barrio)).size,48)
  assert.equal(new Set(tour.map(p=>p.site)).size,58)
  assert.equal(search('Heladerías en Villa Devoto').length,11)
  assert.equal(search('Heladerias Devoto').length,11)
  assert.equal(search('Heladerías Cadore').length,2)
  assert.equal(search('Scannapieco')[0].lookout,'HE08')
  assert.equal(search('Diecci')[0].site,29989)
  for(const [j,p] of iceStops.entries()){
    const stop=tour[j]
    assert.equal(stop,iceLink(p.code))
    assert.equal(stop,siteLink(data,'#'+p.code.toLowerCase()))
    assert.equal(stop,search(p.code)[0])
    assert.equal(districtAt(data,p.x,p.z)[0],p.barrio)
    assert.ok(search('Heladerías '+p.barrio).includes(stop))
    assert.equal(nextIce(p.code),tour[(j+1)%tour.length])
    const raw=data.places[p.site]
    assert.ok(Math.hypot(p.x-raw[6]/4,p.z-raw[7]/4)<2,p.code)
    const [x,z,yaw]=p.view
    assert.ok(((p.x-x)*Math.sin(yaw)-(p.z-z)*Math.cos(yaw))/Math.hypot(p.x-x,p.z-z)>.99,p.code)
    for(const y of [1.75,80,480]){
      const {state}=atlasPoint(stop,y,data)
      assert.ok([state.x,state.z,state.y,state.yaw,state.pitch].every(Number.isFinite))
    }
  }
})
test('Duplicate names share one door and the dock window sits on the brick building',()=>{
  for(const [id,code] of [[32034,'HE02'],[30752,'HE05'],[30154,'HE48'],[19883,'HE27']]){
    assert.equal(siteLink(data,'#P'+id),iceLink(code))
    assert.deepEqual(search('P'+id)[0].view,iceLink(code).view)
  }
  const p=iceLink('HE27')
  const a=-87.48*Math.PI/180
  assert.ok(Math.abs((p.x-1358.9)*Math.sin(a)+(p.z-493.3)*Math.cos(a)-.992)<.1)
  assert.equal(iceLink('HE00'),undefined)
  assert.equal(siteLink(data,'#HE99'),undefined)
})

test('Four distinct counters use the last free spaces in the existing print atlas',()=>{
  const n=prints.length+schoolPrints.length+shopRooms.length+tradeRooms.length
  assert.equal(Math.ceil((n+gelatoWindows.length)/5),Math.ceil(n/5))
  const pictures=new Set()
  for(const name of gelatoWindows){
    const sheet=createCanvas(256,256),c=sheet.getContext('2d')
    gelatoArt(c,name)
    assert.ok(c.getImageData(75,105,1,1).data[3]===255)
    pictures.add(sheet.toBuffer('image/png').toString('base64'))
  }
  assert.equal(pictures.size,4)
  assert.equal(gelatoPane(iceStops[31],0,2,1,46),'ice-steel')
  assert.equal(gelatoPane(iceStops[30],1,4,1,46),'ice-cafe')
})

test('Every fitted fascia renders at the directory width, including the small Devoto bays',()=>{
  const count=new Set()
  for(const p of iceStops){
    if(p.frame==='existing')continue
    const [tone,ink]=gelatoPalette(p,12)
    assert.ok(tone&&ink&&tone!==ink)
    const w=Math.min(14,data.places[p.site][9]/4-.23)
    const plate=createCanvas(Math.ceil(w*64),64)
    iceLettering(plate.getContext('2d'),plate.width,p)
    count.add(plate.toBuffer('image/png').toString('base64'))
    let shapes=0
    function add(...values){
      assert.ok(values.slice(0,6).every(Number.isFinite),p.code)
      assert.ok(values.slice(3,6).every(n=>n>0),p.code)
      shapes++
    }
    iceTrim(p,w,2.366,0,w/Math.ceil(w/2.72),{box:add,oval:add,sign:()=>{}})
    assert.ok(shapes>8&&shapes<154,p.code)
  }
  assert.ok(count.size>=49)
})
