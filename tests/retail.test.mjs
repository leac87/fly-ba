import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {directory,districtAt,simplify} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {shopCard,paintCard} from '../src/trade-signs.ts'
import {shopScenes,shoppingWindow} from '../src/retail-windows.ts'
import {foodWindow} from '../src/food-windows.ts'
import {merchandise} from '../src/shops.ts'
import {glazing} from '../src/shopfront.ts'

const load=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
const data=load('index'),db=directory(data)
const barrio=p=>districtAt(data,p.x,p.z)?.[0]
test('Vidrieras has a usable arrival in every barrio and exact barrio filters',()=>{
  const starts=db.search('Vidrieras'),names=new Set(),filtered=new Set()
  assert.equal(starts.length,48)
  assert.deepEqual(starts,db.search('shop tour'))
  for(const p of starts){
    const name=barrio(p)
    assert.ok(name&&!names.has(name));names.add(name)
    assert.equal(p.shopTour,'Vidrieras')
    assert.equal(db.search('P'+p.site)[0].site,p.site)
    const {state,scout}=atlasPoint(p,1.75,data)
    assert.ok(scout&&state.y===1.75&&Math.hypot(state.x-p.x,state.z-p.z)<16,p.label)
    const result=db.search('Vidrieras '+name)
    assert.ok(result.some(t=>t.site===p.site))
    for(const shop of result){
      assert.equal(barrio(shop),name)
      assert.equal(shop.shopTour,'Vidrieras '+name)
      assert.ok(!filtered.has(shop.site))
      filtered.add(shop.site)
    }
  }
  assert.equal(filtered.size,1054)
  assert.equal(db.search('Vidrieras Flores').length,115)
  assert.equal(db.search('Vidrieras El Celu')[0].site,47017)
  assert.ok(db.search('Vidrieras Cuenca 3380').some(p=>p.site===46256))
})
test('added shopfronts have distinct surveyed doors and only named places enter the directory',()=>{
  const {retailStart,tiles,kinds,places,redirects,posted}=data
  assert.equal(retailStart,46167)
  const ids=new Set(),doors=new Map(),labels=new Set()
  let trades=0,panels=0
  for(const [i,j] of tiles)for(const r of load(i+'_'+j)[1]){
    const id=r[6],enhanced=r[12]!==undefined
    if(redirects[id]!==undefined||id<0&&!enhanced)continue
    const door=enhanced?r[12]>>>1:(posted[id]??r[5])
    if(door&&r[10]){
      const key=[r[10],r[7],door].join('/')
      if(enhanced||doors.get(key))assert.ok(!doors.has(key),key)
      doors.set(key,enhanced)
    }
    if(!enhanced)continue
    trades++
    assert.ok(r[12]>=0&&r[12]<50000&&r[10]&&r[11]===0)
    if(id>=0){
      assert.ok(id>=retailStart&&door&&!(r[12]&1)&&!ids.has(id))
      ids.add(id)
      const p=places[id]
      assert.equal(posted[id]??r[5],door)
      assert.ok(p[4].endsWith(' '+door))
      assert.ok(p[5]>=5&&p[5]<=8)
      assert.deepEqual(p.slice(6,9),r.slice(0,3))
      assert.ok(Math.hypot(p[0]-r[0]/4,p[1]-r[1]/4)<=20.01)
      const result=db.search('P'+id)[0]
      assert.equal(result.site,id)
      assert.match(result.note,p[5]===5?/Survey match$/:/Municipal directory$/)
    }else if(r[12]&1){
      panels++
      const card=shopCard(kinds[r[4]],0)
      assert.ok(card)
      labels.add(card.line)
    }
  }
  assert.equal(trades,35814)
  assert.equal(panels,21141)
  assert.equal(labels.size,90)
  assert.equal(ids.size,1052)
  assert.equal(places.length,retailStart+ids.size)
})
test('trade artwork uses authentic category names and draws at storefront and narrow widths',()=>{
  const c=createCanvas(390,64).getContext('2d')
  assert.equal(shopCard('SIN USO',0),undefined)
  assert.equal(shopCard('VINOS (VENTA)',0).line,'Vinoteca')
  const groups=new Set()
  for(const key of data.kinds)for(const width of [92,390]){
    const card=shopCard(key,width===92?1234:7)
    if(!card)continue
    groups.add(card.group)
    assert.notEqual(merchandise(simplify(key)),'lounge',key)
    c.clearRect(0,0,390,64)
    paintCard(c,width,card,'#333333','#ffffff')
    assert.ok(c.getImageData(0,0,width,64).data.some(v=>v>32),key)
  }
  assert.equal(groups.size,21)
})
test('artisan windows, produce, baked goods and cheese counters have distinct display variants',()=>{
  const c=createCanvas(320,320).getContext('2d'),hashes=new Set()
  const kinds=[...shopScenes,'bread','grocer','fiambres']
  for(const kind of kinds)for(const alt of [false,true]){
    c.clearRect(0,0,320,320)
    const draw=shopScenes.includes(kind)?shoppingWindow:foodWindow
    draw(c,kind,()=>alt?.187:.573,alt)
    const frame=c.getImageData(0,0,320,320).data
    assert.ok(frame.every((v,i)=>i%4!==3||v===255),kind)
    hashes.add(frame.reduce((h,b)=>Math.imul(h,31)+b|0,0))
  }
  assert.equal(hashes.size,46)
  assert.equal(merchandise('pizzeria'),'coffee')
  assert.equal(merchandise('antiguedades'),'antiques')
  assert.equal(merchandise('agencia de viajes y turismo'),'travel')
  assert.equal(merchandise('escuela de danzas'),'dance')
  assert.equal(glazing('hardware',true,2),'tool-aisle')
  assert.equal(glazing('chemist',true,2),'pharmacy-aisle')
})
