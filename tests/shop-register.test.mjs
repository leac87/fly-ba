import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {simplify,siteLink,directory,districtAt} from '../src/atlas.ts'
import {localStops,localAt,localReveal,surveyNumber} from '../src/shop-register.ts'
import {tradeRooms,shopPane,tradeRoom,paintTradeRoom} from '../src/trade-rooms.ts'
import {localElevation,surveyHead} from '../src/registered-bays.ts'
import {archiveNumber} from '../src/parcel-view.ts'
import {merchandise} from '../src/shops.ts'
import doors from '../src/shop-doors.json' with {type:'json'}
const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const atlas=load('index')
atlas.corners=load('corners')
const {search}=directory(atlas)
test('Locales opens the matching shop door and keeps the directory intact',()=>{
  assert.equal(localStops.length,378)
  assert.equal(new Set(localStops.map(p=>p.id)).size,378)
  assert.equal(new Set(localStops.map(p=>p.barrio)).size,48)
  assert.equal(localStops.filter(p=>p.tradePanel).length,76)
  assert.equal(search('Locales').length,378)
  assert.equal(search('Locales Villa Devoto').length,9)
  assert.equal(search('Locales RinTinTin')[0].label,'RinTinTin')
  assert.equal(search('Av. Francisco Beiro 3095')[0].lookout,'LC001')
  assert.equal(search('P1894')[0].label,'Farmacity')
  assert.equal(siteLink(atlas,'#LC258'),undefined)
  for(const p of localStops){
    assert.deepEqual(siteLink(atlas,'#'+p.id.toLowerCase()),search(p.id)[0])
    assert.equal(districtAt(atlas,p.x,p.z)[0],p.barrio)
    assert.ok(search('Locales '+p.barrio).some(item=>item.lookout===p.id))
    assert.equal(localAt(p.lot,p.road,p.kind,p.x,p.z),p)
    assert.equal(localAt(p.lot,p.road,p.kind,p.x+2,p.z),undefined)
    assert.equal(surveyNumber(p.lot,p.road,p.kind),undefined)
    const f=[p.x*4,p.z*4,0,25,p.kind,1,-1,p.road,11,0,p.lot]
    assert.equal(archiveNumber(atlas,f),p.number)
    assert.ok(p.address.endsWith(' '+p.number))
    assert.match(p.style,/^[BLCASRTVPUGMFX][obnsmdrtgpy][1-6][1-6]$/)
    assert.ok(p.view.length===4&&p.view.every(Number.isFinite))
    if(p.source==='overture')assert.ok(p.confidence>=.45&&p.metres<=20,p.id)
  }
})
test('number plates only match the specific anonymous parcel, road and use',()=>{
  assert.equal(doors.length,10570)
  assert.equal(new Set(doors.map(r=>r.slice(0,3).join('/'))).size,doors.length)
  for(const [lot,road,kind,number] of doors){
    assert.equal(surveyNumber(lot,road,kind),number)
    const f=[0,0,0,18,kind,0,-1,road,11,0,lot]
    assert.equal(archiveNumber(atlas,f),number)
    f[12]=109
    assert.equal(archiveNumber(atlas,f),54)
    f[9]=1;f[12]=undefined
    assert.equal(archiveNumber(atlas,f),0)
  }
})
test('every registered shop draws a positive-size sign and a door in its own frontage',()=>{
  const geometry=(u,y,v,w,h,d,tint)=>{
    assert.ok([u,y,v,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0)
    assert.match(tint,/^#[0-9a-f]{6}$/i)
  }
  for(const p of localStops){
    const tag=simplify(atlas.kinds[p.kind]),stock=merchandise(tag)
    const scene=tradeRoom(undefined,atlas.kinds[p.kind],tag)
    for(const width of [2.246,5,11.75,18]){
      const labels=[],f={box:geometry,panel:(u,y,v,w,h)=>geometry(u,y,v,w,h,.01,'#ffffff'),
        sign:(u,y,v,w,h,label,ink)=>{geometry(u,y,v,w,h,.024,ink);labels.push(label);assert.ok(Math.abs(u)+w/2<=width/2)}}
      const entry=localElevation(p,width,2.66,stock,scene,tag,undefined,f)
      assert.ok(Math.abs(entry)<width/2)
      assert.deepEqual(labels,[String(p.number),p.name])
      surveyHead(geometry,width,2.66,2.237,'#948978','#afca86',stock,p.number)
    }
  }
  for(const id of ['LC282','LC387']){
    const p=localStops.find(p=>p.id===id)
    const crop=localReveal(p.lot,p.road,p.x,p.z)
    assert.ok(crop[4]+crop[5]>.15)
  }
})
test('a vet and a pet shop no longer receive human pharmacy imagery',()=>{
  assert.equal(merchandise('veterinaria','veterinarian'),'pets')
  assert.equal(merchandise('farmacia','pharmacy'),'chemist')
  assert.equal(tradeRoom('veterinarian','','vet'),'vid-clinic')
  assert.equal(tradeRoom('pharmacy','VETERINARIA (ATENCION)','farmacia'),undefined)
  assert.equal(shopPane('vid-clinic',true,2,false,'entry'),'vid-wait')
  assert.equal(shopPane('vid-groom',false,1,true,'entry'),'vid-groom')
  assert.equal(tradeRoom(undefined,'CERRAJERIA','cerrajeria'),'vid-keys')
  const art=new Set()
  for(const key of tradeRooms){
    const c=createCanvas(256,256),ctx=c.getContext('2d')
    paintTradeRoom(ctx,key,()=>.47)
    const bytes=ctx.getImageData(0,0,256,256).data
    let colors=new Set()
    for(let i=0;i<bytes.length;i+=4)colors.add(bytes[i]*65536+bytes[i+1]*256+bytes[i+2])
    assert.ok(colors.size>24,key)
    art.add(c.toBuffer('image/png').toString('base64'))
  }
  assert.equal(art.size,10)
})
