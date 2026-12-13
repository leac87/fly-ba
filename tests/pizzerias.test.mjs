import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {createServer} from 'vite'
import {directory,districtAt,listedSite} from '../src/atlas.ts'
import {pizzerias,pizzaAt,pizzaViews,pizzaColors,pizzaTop,pizzaBays} from '../src/pizzerias.ts'
import {pizzaElevation,pizzaSigns} from '../src/pizzeria-front.ts'
import {pizzaSign} from '../src/pizzeria-signs.ts'
import {pizzaTiles,pizzaRoom} from '../src/pizzeria-rooms.ts'
import {pizzaCorners,pizzaReturn} from '../src/pizzeria-corners.ts'
import {flightStores,storefrontCells} from '../src/flight-shops.ts'

const read=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=read('index')
data.corners=read('corners')
const {search}=directory(data)

test('Pizzerías starts at one real entrance in every barrio and preserves individual links',()=>{
  const route=search('Pizzerías')
  assert.equal(route.length,48)
  assert.equal(new Set(route.map(p=>districtAt(data,p.x,p.z)[0])).size,48)
  const full=data.districts.flatMap(([name])=>search('Pizzerías en '+name))
  assert.equal(full.length,605)
  assert.deepEqual(new Set(full.map(p=>p.site)),new Set(pizzerias.keys()))
  for(const p of full){
    const entry=pizzerias.get(p.site)
    assert.equal(entry.barrio,districtAt(data,p.x,p.z)[0])
    assert.equal(p.label,listedSite(data,p.site).label)
    assert.ok(p.shopTour&&p.note.startsWith(entry.barrio+' · '))
    assert.equal(pizzaAt(p.site,'other'),undefined)
    assert.equal(pizzaAt(p.site,entry.lot),entry)
    assert.ok(['fit','street','parcel'].includes(entry.source))
  }
  assert.deepEqual(search('Pizzerias Corrientes').map(p=>p.site),[2392,2393,1998,10726,10159,10157,12667])
  const devoto=search('Pizzerías de Devoto')
  assert.equal(devoto.length,20)
  assert.equal(devoto[0].site,27960)
  assert.equal(devoto.find(p=>p.site===32789).label,'Don Antonio')
  assert.equal(devoto.filter(p=>p.site===30078).length,1)
  assert.ok(!devoto.some(p=>p.site===5670||p.site===26590))
  for(const [id,camera] of Object.entries(pizzaViews))assert.deepEqual(listedSite(data,+id).view,camera,id)
})

test('Pizzería windows, entrances and signs stay in their bays at both detail levels',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const {Displays}=await server.ssrLoadModule('/src/displays.ts')
    const batch=new Proxy({},{get:()=>()=>{}})
    const seen=new Set(),tiles=new Set()
    for(const [cell,rows] of Object.entries(storefrontCells)){
      if(!rows.some((id,i)=>i%9===0&&pizzerias.has(id)))continue
      const plates=[],windows=new Displays()
      for(const _ of flightStores(batch,data,cell,plates,windows)){}
      assert.ok(!windows.posters&&windows.uv.every(v=>v>0&&v<1),cell)
      const raw=read(cell)[1],street=layoutFrontages(batch,raw,data,[],cell)
      for(const s of plates.filter(p=>pizzerias.has(p.site))){
        const p=pizzerias.get(s.site),key='P'+s.site
        assert.ok(!seen.has(s.site),key)
        seen.add(s.site)
        assert.ok(raw.some(r=>r[6]===s.site&&r[10]===p.lot),key)
        const sign=street.signs.find(r=>r.site===s.site&&r.shopBay)
        assert.equal(s.theme,pizzaColors(p)[0],key)
        assert.equal(sign.name,s.name,key)
        for(const k of ['width','x','z','a','h','y'])assert.ok(Math.abs(sign[k]-s[k])<=.00051,key+' '+k)
        const [span,door]=s.shopBay,top=pizzaTop(p,s.y-.51)
        assert.ok(top>=2.35&&Math.abs(door)+.436<span/2&&s.width<=span,key)
        assert.ok(Math.abs(sign.shopBay[1]-door)<.00051,key)
        for(const air of [false,true]){
          let bays=0
          const geometry=(u,y,v,w,h,d,t)=>{
            assert.ok(Number.isFinite(u+y+v+w+h+d)&&w>0&&h>0&&d>0&&/^#[a-f0-9]{6}$/i.test(t),key)
            assert.ok(Math.abs(u)+w/2<=span/2+.14,key)
          }
          pizzaElevation(p,span,top,door,geometry,(u,y,v,w,h,k)=>{
            assert.ok(Number.isFinite(u+y+v+w+h)&&w>0&&h>0,key)
            if(air)assert.ok(['comedor','counter','pizza'].includes(k),key)
            else{assert.ok(pizzaTiles.includes(k));tiles.add(k)}
            bays++
          },geometry,air)
          assert.ok(bays>=pizzaBays(p,span))
        }
      }
    }
    assert.deepEqual(seen,new Set(pizzerias.keys()))
    assert.deepEqual(tiles,new Set(pizzaTiles))
  }finally{await server.close()}
})

test('Projecting letters, turned corners and painted rooms survive both directions of travel',()=>{
  const c=createCanvas(512,256).getContext('2d')
  const patterns=new Set()
  for(const k of pizzaTiles){
    c.save();pizzaRoom(c,k);c.restore()
    const rgb=c.getImageData(0,0,256,256).data
    let sig=0
    for(let i=0;i<rgb.length;i+=76)sig=(sig*31+rgb[i])>>>0
    patterns.add(sig)
  }
  assert.equal(patterns.size,12)
  const signs=[]
  for(const site of [10726,2023,6204,12667,2393]){
    const s={site,h:.91,width:4,shopBay:[4,1],x:0,y:3,z:0,a:.65,foundation:2}
    signs.push(s)
    const out=pizzaSigns([s])
    assert.equal(out.length,site===2393?2:3)
    if(site!==2393)assert.ok(Math.abs(out[1].a-out[2].a+Math.PI)<.001)
    for(const side of out){
      assert.equal(side.foundation,2)
      c.save();assert.ok(pizzaSign(c,Math.max(70,64*side.width/side.h),side));c.restore()
    }
  }
  assert.equal(pizzaSigns(signs).length,14)
  assert.equal(signs.length,5)
  const air=JSON.parse(readFileSync(new URL('../scripts/pizzeria-views.json',import.meta.url)))
  assert.equal(Object.keys(air).length,16)
  for(const [id,[x,z,yaw,pitch,y]] of Object.entries(air)){
    const site=+id.slice(2,-1),[, , , , , ,u,v]=data.places[site]
    assert.ok(pizzerias.has(site)&&air[id.slice(0,-1)+(id.endsWith('A')?'B':'A')])
    const angle=Math.atan2(u/4-x,z-v/4)
    assert.ok(Math.cos(angle-yaw)>.99&&pitch<0&&y>=7,id)
  }
  assert.equal(pizzaSigns([{site:8847,shopBay:[9,2],h:.91,a:.57}]).length,3)
  assert.equal(pizzaCorners[8847].length,2)
  assert.ok(pizzaReturn('87-090A-009B',-11739,471.5))
  assert.ok(pizzaReturn('81-071-001D',-10966.5,-30.25))
  assert.ok(!pizzaReturn('81-071-001D',-10963.75,-29.5))
})
