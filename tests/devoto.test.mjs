import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {directory,districtAt,siteLink} from '../src/atlas.ts'
import {devotoViews,nextDevoto} from '../src/devoto-views.ts'
import {libraryShell,biblioteca} from '../src/devoto-library.ts'
import {schoolVilla} from '../src/devoto-campus.ts'
import {stationHouse} from '../src/devoto-station.ts'
import {arenales} from '../src/arenales.ts'
import {devotoStore} from '../src/devoto-stores.ts'
import {canopySpread,inDevoto} from '../src/devoto-planting.ts'
import {devotoHouses,villaColors} from '../src/villa-trim.ts'

const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const atlas=load('index')
atlas.corners=load('corners')
const {search}=directory(atlas)
test('Paseo por Devoto makes a closed circuit with all its street and rooftop views',()=>{
  const stops=search('Paseo por Devoto')
  assert.equal(stops.length,48)
  assert.equal(search('Paseo por Villa Devoto').length,48)
  assert.equal(search('Paseo por Devoto Casa').length,23)
  assert.equal(search('Plaza Arenales')[0].lookout,'VD01')
  assert.equal(search('Biblioteca Antonio Devoto')[0].site,3356)
  assert.equal(search('Estación Devoto')[0].trainCode,'T21')
  assert.equal(search('Escuela Antonio Devoto')[0].lookout,'VD23')
  assert.ok(stops[0].eye>70)
  assert.ok(stops.filter(s=>s.eye===undefined).length>36)
  for(const [i,item] of stops.entries()){
    const id='VD'+String(i+1).padStart(2,'0')
    assert.equal(devotoViews[i].id,id)
    assert.equal(item.lookout,id)
    assert.equal(item,siteLink(atlas,'#'+id.toLowerCase()))
    assert.equal(search(id)[0],item)
    assert.equal(nextDevoto(id),stops[(i+1)%48])
    assert.ok(item.view.length===4&&item.view.every(Number.isFinite))
    assert.equal(districtAt(atlas,item.x,item.z)[0],'Villa Devoto')
    const [x,z,yaw]=item.view
    const dx=item.x-x,dz=item.z-z
    assert.ok((dx*Math.sin(yaw)-dz*Math.cos(yaw))/Math.hypot(dx,dz)>.94,id)
  }
})
test('Misión Plaza has one address and two linked sections of storefront',()=>{
  assert.equal(search('P26590')[0].site,30078)
  assert.equal(search('P30078')[0].site,30078)
  assert.equal(search('Nueva York 4048')[0].site,30078)
  assert.equal(search('P26591')[0].label,'Banco Provincia')
  assert.equal(devotoStore(26590,-11926,-964).name,'Placeres, Pizza y Café')
  assert.equal(devotoStore(32890,-12005,-829).finish,'sweets')
  assert.equal(devotoStore(30078,0,0),undefined)
})
test('villa and boulevard treatments respect the district boundary and frontage records',()=>{
  assert.equal(Object.keys(devotoHouses).length,173)
  for(const [lot,style] of Object.entries(devotoHouses)){
    assert.match(lot,/^83-/)
    assert.ok(villaColors[style[1]])
    assert.match(style,/^[tbcgp].[elimgn]$/)
  }
  for(let x=-13650;x<-10480;x+=97)for(let z=-3170;z<1310;z+=91){
    const inside=districtAt(atlas,x,z)?.[0]==='Villa Devoto'
    assert.equal(inDevoto(x,z),inside,x+' '+z)
    if(!inside)assert.equal(canopySpread(x,z,3,14),1)
  }
  assert.ok(canopySpread(-11948,-1082,3,15)>1.2)
  assert.equal(canopySpread(-11948,-1082,3,3),1)
  assert.equal(canopySpread(-11948,-1082,4,12),1)
  assert.equal(libraryShell(-94427/8,-8708/8,2.75),true)
  assert.equal(libraryShell(-94427/8,-8708/8,5.5),false)
})
test('the library court and station passage stay open and close geometry adds no duplicate solids',()=>{
  const dimensions=[]
  const shape=(x,y,z,w,h,d,color)=>{
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&Math.min(w,h,d)>0)
    assert.match(color,/^#[0-9a-f]{6}$/i)
    dimensions.push([x,y,z,w,h,d])
  }
  const column=(x,y,z,r,h,color)=>shape(x,y,z,r,h,r,color)
  const kit={box:shape,oval:shape,foliage:shape,column,spire:column,solids:[],
    logo:(label,x,y,z,w,h,a,color)=>shape(x,y,z,w,h,.01,color)}
  for(const draw of [stationHouse,schoolVilla,biblioteca,arenales]){
    kit.solids.length=0
    const start=dimensions.length
    draw(kit,false)
    const count=kit.solids.length
    assert.ok(dimensions.length>start+30)
    draw(kit,true)
    assert.equal(kit.solids.length,count)
    if(draw===stationHouse){
      assert.equal(count,3)
      for(const p of kit.solids){
        assert.ok(p.z+p.d/2+Math.abs(p.w*Math.sin(p.rotation))/2< -732.2)
        assert.ok(Math.abs(p.x+12014.903)>p.w/2+1.96)
      }
    }
    if(draw===biblioteca)assert.equal(count,4)
    if(draw===arenales)assert.ok(kit.solids.some(p=>p.x===-11947.86&&p.z===-1082.87))
  }
})
