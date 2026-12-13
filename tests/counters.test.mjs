import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas} from '@napi-rs/canvas'
import {counterWindows,counterType} from '../src/counters.ts'
import {prints,drawPrint} from '../src/counter-art.ts'
import {directory,sector,simplify,districtAt} from '../src/atlas.ts'
import stores from '../src/store-index.json' with {type:'json'}
import {shopStyle} from '../src/shops.ts'
import {upperFloor,interiorLocation,lobbyNumber} from '../src/upper-units.ts'

test('a lobby number must agree with the listed street and the side of the block',()=>{
  for(const [address,street,parcel,expected] of [
    ['Av. Nazca 388 6º Piso','AV. NAZCA',394,388],['Av. Sta. Fe 1780 2º piso','AV. SANTA FE',1784,1780],
    ['Av. Nazca 388 Piso 6','AV. NAZCA',394,388],
    ['Av. Callao 1121 1° piso','AV. CALLAO',1031,0],['Ceretti 2515 piso 2','AV. ROOSEVELT',5621,0],
    ['Av. Nazca 389 6º piso','AV. NAZCA',394,0],['Av. Nazca 4 piso','AV. NAZCA',12,0]
  ])assert.equal(lobbyNumber(simplify(address),simplify(street),parcel),expected,address)
})

test('only clear upstairs addresses get floor plaques, internal venues do not face the street',()=>{
  for(const [address,expected] of [
    ['Av. Corrientes 1172 torre 3 piso 22 dpto A',22],['Av. Santa Fe 3401 2º piso 4',2],
    ['Av. Córdoba 430 5 piso',5],['Piso 10',10],['Alvear 100 PB y 1er piso',undefined],
    ['P.B. + piso 1',undefined],['Planta baja y piso 2',undefined],['Cabildo 1234 piso',undefined],
    ['Av. Pueyrredón 412 piso 231',undefined]
  ])assert.equal(upperFloor(address),expected,address)
  const inside=address=>interiorLocation([0,0,'kiosk','',address])
  assert.ok(inside('Platea Norte Jorge Newbery'))
  assert.ok(inside('Abasto Planta Alta'))
  assert.ok(inside('Recoleta Mall piso 3'))
  assert.equal(inside('Recoleta Mall PB'),undefined)
  assert.equal(inside('Patio Bullrich'),undefined)
})

test('chain variants match only the relevant businesses',()=>{
  for(const [name,category,code] of [
    ['Open 25 Hs! Market','convenience','open'],['Open 25hs!!','kiosk','open'],
    ['365 Kioscos Argentinos','kiosk','k365'],['Supermercado COTO','grocery_store','coto'],
    ['Dia Supermarket','supermarket','dia'],['Día Sano','grocery_store',undefined],
    ['Open 25 Market','bar',undefined],['Farmacity Look','cosmetics',undefined]
  ])assert.equal(shopStyle(simplify(name),category)?.id,code,name)
  for(const kind of ['veterinarian','cosmetics','perfumery','museum'])
    assert.equal(counterType(undefined,kind,'FARMACIA Y PERFUMERIA','chemist'),undefined)
  assert.equal(counterType(undefined,'','FARMACIA Y PERFUMERIA','chemist'),'farmacia')
  assert.equal(counterType(undefined,'','KIOSCO','kiosk'),'kiosco')
  assert.equal(counterType(undefined,'','ALMACEN','market'),'autoservicio')
})

test('each small window illustration fills its own atlas cell with distinctive artwork',()=>{
  const c=createCanvas(256,256).getContext('2d'),hashes=new Set()
  for(const name of prints){
    c.clearRect(0,0,256,256)
    c.save()
    drawPrint(c,name,()=>.42)
    c.restore()
    const px=c.getImageData(0,0,256,256).data
    let hash=0
    for(let i=0;i<px.length;i+=4){
      assert.equal(px[i+3],255,name)
      hash=Math.imul(hash,31)^(px[i]<<16|px[i+1]<<8|px[i+2])
    }
    assert.ok(!hashes.has(hash),name)
    hashes.add(hash)
  }
  assert.equal(hashes.size,35)
})

function fittings(counter,w,entry,site,brand,seed=233,top=2.64){
  const count=Math.ceil(w/2.72),bay=w/count
  const artwork=[],doors=[],parts=[]
  counterWindows({counter,w,top,count,entry,site,seed,brand,bay,base:'#4e4851',unbacked:false,
    print:(...a)=>artwork.push(a),block:(...a)=>parts.push(a),window:(...a)=>doors.push(a)})
  for(const [u,y,v,width,h,d] of [...parts,...artwork,...doors]){
    assert.ok(Number.isFinite(u+y+v+width+h)&&width>0&&h>0,'Geometry dimensions '+[site,u,y,v,width,h])
    assert.ok(Math.abs(u)+width/2<=w/2+.02,'Overhang on neighbour '+[counter,w,u,width])
    if(typeof d==='number')assert.ok(d>0)
  }
  const labels=artwork.map(p=>p[5])
  assert.ok(labels.filter(x=>x==='helados').length<=1)
  if(count>1||counter!=='kiosco')assert.equal(doors.filter(p=>/aisle/.test(p[5])).length,1)
  return {parts,labels,doors}
}

test('the surveyed examples keep the arched portals, freezers and pharmacy window arrangement',()=>{
  const dia=fittings('autoservicio',8.02,2,2133,'dia')
  assert.deepEqual(dia.labels,['volante','acceso','online'])
  assert.equal(dia.parts.filter(p=>p.length===9).length,30)
  const cabildo=fittings('farmacia',5.77,2,1898,'farmacity')
  assert.equal(cabildo.labels.filter(v=>v==='solar').length,1)
  const jevi=fittings('kiosco',9.27,1,8799,'jevi')
  assert.equal(jevi.labels.filter(x=>x==='helados').length,1)
  assert.ok(jevi.labels.includes('heladera')&&jevi.labels.includes('agua'))
  const express=fittings('autoservicio',7.02,1,2142,'carrefour')
  assert.equal(express.labels.filter(x=>x==='volante').length,1)
})

test('counter fixtures stay inside the allotted width for each door position',()=>{
  for(const kind of ['kiosco','farmacia','autoservicio'])for(const w of [1.56,2.47,2.73,3.19,4.27,5.45,6,7,12.4,14,25.77]){
    const n=Math.ceil(w/2.72)
    for(let i=0;i<n;i++)for(const seed of [8,43])fittings(kind,w,i,-1,undefined,seed,1.74)
  }
})

test('each merged branch uses contiguous bays at one door and both codes still find it',()=>{
  const load=k=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+k+'.bin')))
  const data=load('index'),index=directory(data)
  const entries=Object.entries(data.branchWalls)
  assert.equal(entries.length,35)
  const merged=new Set()
  for(const [key,original] of entries){
    const id=+key,p=data.places[id],aliases=original.slice(4)
    const rows=load(sector(p[6]/4,p[7]/4))[1]
    const wall=rows.find(r=>r[6]===id)
    assert.deepEqual(p.slice(6,10),wall.slice(0,4))
    assert.ok(wall[3]>original[3]&&wall[3]<=57)
    const brand=q=>shopStyle(simplify(q[3]),q[2]).id
    for(const n of aliases){
      const row=rows.find(r=>r[6]===n)
      assert.ok(row[10]&&row[5])
      for(const j of [10,7,5,2])assert.equal(row[j],wall[j])
      assert.equal(brand(data.places[n]),brand(p))
      assert.equal(data.redirects[n],id)
      assert.equal(data.redirects[id],undefined)
      assert.deepEqual(index.search('P'+n),index.search('P'+id))
      assert.equal(index.search('P'+id)[0].site,id)
      merged.add(n)
    }
  }
  assert.equal(merged.size,36)
  assert.deepEqual([data.redirects[32946],data.redirects[43542]],[20921,5435])
})

test('all named counter windows can be found by barrio and trade in Explore',()=>{
  const data=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
  const index=directory(data),seen=new Set()
  const route=index.search('Comercios')
  assert.equal(new Set(route.map(p=>districtAt(data,p.x,p.z)[0])).size,48)
  assert.equal(route.length,48)
  for(const [area,l] of Object.entries(stores)){
    assert.equal(route.find(p=>p.site===l.stop)?.shopTour,'Comercios')
    for(const [kind,prefix] of [['farmacia','Farmacias'],['kiosco','Kioscos'],['autoservicio','Supermercados']]){
      const query=prefix+' '+area,results=index.search(query)
      assert.deepEqual(new Set(results.map(p=>p.site)),new Set(l[kind]),query)
      for(const item of results){
        assert.equal(item.shopTour,query)
        assert.equal(districtAt(data,item.x,item.z)[0],area)
        assert.ok(!seen.has(item.site))
        seen.add(item.site)
      }
    }
  }
  // Specialist cheese counters have their own windows. M24 kioscos
  // and Tendy markets use the fitted counters, even on convenience pins.
  assert.ok(!seen.has(6145),'Beiró 4567 has showroom windows')
  assert.equal(seen.size,3090)
  assert.ok(seen.has(18205)&&seen.has(22320))
  assert.ok(!seen.has(32747)&&!seen.has(40571))
  for(const [query,id] of [['Comercios Cabildo 1848',1898],['Kioscos Palermo Santa Fe',8799],
    ['Supermercados Riobamba 1014',2133],['Comercios Corrientes 1974',2142]]){
    assert.ok(index.search(query).some(p=>p.site===id),query)
  }
})
