import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {directory,districtAt,siteLink} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {blockStudies as rows,frontageStudies,frontageStudy,nextOnBlock,uncoveredWall} from '../src/barrio.ts'
import {schoolApproach,schoolFronts,schoolFront} from '../src/education-fronts.ts'
import {publicEntrance,directoryInstitution} from '../src/institution-doors.ts'
import {mansoBlock,mansoApartments} from '../src/manso-block.ts'
import {mansoStore,mansoStores} from '../src/manso-shops.ts'
import {branchRecords,branchRecord,restaurantBays} from '../src/restaurant-branches.ts'
import {restaurantWalls,restaurantElevation} from '../src/restaurant-walls.ts'
import {fitBays} from '../src/bays.ts'
import {archiveNumber,parcelPicker} from '../src/parcel-view.ts'

const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const atlas=load('index')
atlas.corners=load('corners')
const {search}=directory(atlas)
const codes=items=>items.map(item=>item.lookout)

test('Cuadras keeps the original stops and all tenants sharing an address',()=>{
  assert.equal(rows.length,300)
  assert.equal(rows.filter(p=>p.site<0).length,208)
  assert.equal(new Set(rows.map(p=>p.parcel)).size,288)
  assert.equal(new Set(rows.concat(frontageStudies).map(p=>p.parcel)).size,382)
  assert.equal(new Set(rows.map(p=>p.barrio)).size,48)
  assert.equal(new Set(codes(search('Cuadras'))).size,rows.length)
  for(const area of new Set(rows.map(p=>p.barrio))){
    assert.deepEqual(codes(search('Cuadras '+area)).sort(),rows.filter(p=>p.barrio===area).map(p=>p.id).sort())
  }
  for(const [i,p] of rows.entries()){
    assert.equal(p.id,'Q'+String(i+1).padStart(3,'0'))
    assert.equal(districtAt(atlas,p.x,p.z)?.[0],p.barrio,p.id)
    const item=siteLink(atlas,'#'+p.id.toLowerCase())
    assert.deepEqual(search(p.id),[item])
    assert.ok(codes(search(p.address)).includes(p.id),p.address)
    assert.equal(item.label,p.site<0?p.address:mansoStore(atlas,p.site)?.name??atlas.places[p.site][3])
    if(p.site>=0)assert.equal(search('P'+p.site)[0].site,p.site===42403?32709:p.site)
    const visit=atlasPoint(item,1.75,atlas)
    assert.ok(visit.scout)
    const s=visit.state
    assert.deepEqual([s.x,s.z,s.yaw,s.pitch],p.view)
    assert.ok((p.x-s.x)*Math.sin(s.yaw)-(p.z-s.z)*Math.cos(s.yaw)>3,p.id)
    for(const h of [135,700,3000]){
      const fly=atlasPoint(item,h,atlas)
      assert.ok(!fly.scout&&fly.state.y===h)
    }
  }
  for(const bad of ['#Q00','#Q301','#Q000','#Q0089','#Q0001','#Q123L'])
    assert.equal(siteLink(atlas,bad),undefined)
})

test('Next door moves along the street in order, then returns to its featured address',()=>{
  const anchors=new Set(rows.map(p=>p.anchor))
  assert.equal(anchors.size,85)
  for(const key of anchors){
    const anchor=frontageStudies.find(p=>p.id===key),t=anchor.angle*.001
    const pos=p=>(p.x-anchor.x)*Math.cos(t)-(p.z-anchor.z)*Math.sin(t)
    const run=rows.filter(p=>p.anchor===key).sort((a,b)=>pos(a)-pos(b))
    assert.deepEqual(codes(search('Cuadras '+key)),run.map(p=>p.id))
    for(const [i,p] of run.entries()){
      assert.equal(nextOnBlock(atlas,p.id).lookout,run[i+1]?.id??key,p.id)
    }
  }
  assert.equal(nextOnBlock(atlas,'Q000'),undefined)
})

test('authored walls take only their own part of a shared balcony slab',()=>{
  for(const p of rows){
    const {site,parcel,road,x,z}=p
    assert.equal(frontageStudy(site,parcel,road,x,z),p,p.id)
    assert.equal(frontageStudy(site,parcel,road,x+.25,z),undefined)
    assert.equal(frontageStudy(site,parcel+'X',road,x,z),undefined)
    assert.equal(frontageStudy(site,parcel,road+1,x,z),undefined)
  }
  const p=rows.find(p=>p.id==='Q144')
  const d=p.width+20,c=Math.cos(p.angle*.001),s=Math.sin(p.angle*.001)
  const gaps=uncoveredWall(p.cell,p.x,p.z,c*d,-s*d,d)
  assert.equal(gaps.length,2)
  assert.equal(gaps[0][0],-d/2)
  assert.equal(gaps[1][1],d/2)
  assert.ok(gaps[0][1]<-p.width/2&&gaps[1][0]>p.width/2)
  assert.equal(uncoveredWall(p.cell,p.x,p.z,-c*d,s*d,d),undefined)
  assert.equal(uncoveredWall(p.cell,p.x+4*s,p.z+4*c,c*d,-s*d,d),undefined)
})

test('street layout retains actual house numbers, shop signs and school names on their own walls',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  let layoutFrontages
  try{({layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts'))}
  finally{await server.close()}
  const cache=new Map(),batch=new Proxy({},{get:()=>()=>{}})
  function grid(id){
    if(!cache.has(id)){
      const fronts=load(id)[1]
      cache.set(id,{fronts,signs:layoutFrontages(batch,fronts,atlas,[],id).signs})
    }
    return cache.get(id)
  }
  for(const p of rows){
    const local=grid(p.cell).signs.filter(s=>s.site===p.site&&Math.hypot(p.x-s.x,p.z-s.z)<p.width*.5+.5)
    const number=p.address.match(/\d+$/)[0]
    assert.ok(local.some(s=>s.name===number&&s.h<.3),p.id)
    if(p.site<0)continue
    const main=local.find(s=>s.h>.3)
    assert.ok(main,p.id)
    if(p.id==='Q008')assert.equal(main.name,'IFTS N° 21 DE 08')
    else if(p.id==='Q285')assert.equal(main.name,'Comisaría Vecinal 12-C')
    else if(p.profile.sign&&p.profile.sign!=='.')assert.ok(local.some(s=>s.theme==='#'+p.profile.sign),p.id)
  }
  assert.equal(schoolFronts.length,65)
  for(const [key,p] of Object.entries(mansoStores)){
    const local=grid(atlas.places[key][7]<3072?'4_1':'4_2').signs.filter(s=>s.site===+key)
    assert.deepEqual(local.filter(s=>s.h>.3).map(s=>s.name),[p.name])
    assert.deepEqual(local.filter(s=>s.h<.3).map(s=>s.name),p.number?[String(p.number)]:[])
  }
  assert.equal(search('Juana Manso 1121').length,1)
  assert.equal(search('Juana Manso 1125')[0].lookout,'Q294')
  assert.equal(search('Hedonist')[0].lookout,'Q299')
  assert.equal(search('Madero Store')[0].lookout,'Q300')
  assert.equal(search('P42403')[0].site,32709)
  assert.equal(search('P9891')[0].site,4211)
  assert.equal(schoolFronts.filter(r=>r[5]).length,53)
  for(const [id,parcel] of schoolFronts){
    const p=atlas.places[id]
    assert.equal(directoryInstitution(p[2]),'education')
    assert.ok(schoolFront(id,parcel))
    assert.equal(schoolFront(id,parcel+'X'),undefined)
    const {fronts,signs}=grid(Math.floor(p[6]/1536)+'_'+Math.floor(p[7]/1536))
    assert.ok(fronts.some(r=>r[6]===id&&r[10]===parcel),String(id))
    const local=signs.filter(s=>s.site===id)
    assert.ok(local.some(s=>s.school&&s.name&&s.h>.3),String(id))
    assert.ok(!local.some(s=>s.shopBay))
    if(schoolApproach[id])assert.deepEqual(search('P'+id)[0].view,schoolApproach[id])
  }
})

test('school gates, fire station bays and civic plaques fit positive geometry even at setbacks',()=>{
  for(const [id,parcel] of schoolFronts.concat([[29047,'51-096-020'],[-1,'']])){
    const p=atlas.places[id],type=p?directoryInstitution(p[2]):'fire'
    for(const [w,h] of [[1.86,0],[6,0],[8.26,7.5],[18,17]]){
      let labels=0
      function face(...args){
        assert.ok(args.slice(0,5).every(Number.isFinite),String(id))
        assert.ok(args[3]>0&&args[4]>0,String(id))
      }
      const solid=(...args)=>{face(...args);assert.ok(args[5]>0)}
      publicEntrance(type,id,p?.[3]??'Bomberos',parcel,w,h,410,
        {box:solid,panel:face,oval:solid,sign:face,print(){}},(...args)=>{face(...args);labels++})
      assert.ok(labels>0,String(id))
    }
  }
})

test('branch names remain searchable without painting an intersection across a shop',()=>{
  assert.equal(branchRecords.length,48)
  assert.equal(new Set(branchRecords.map(r=>r[1])).size,37)
  assert.equal(branchRecords.filter(r=>r[4]==='window').length,41)
  for(const [id,primary,,lot,role] of branchRecords){
    assert.ok(branchRecord(atlas,id,lot))
    assert.equal(branchRecord(atlas,id,lot+'X'),undefined)
    const p=siteLink(atlas,'#P'+id)
    assert.equal(p.site,role==='window'?primary:id)
    assert.match(p.label,/^McDonald['’]s$/)
    assert.ok(p.view,String(id))
    assert.deepEqual(p,search('P'+id)[0])
  }
  assert.deepEqual(search('P40839'),search('P5474'))
  assert.equal(search('McDonalds Triunvirato')[0].site,40989)
  assert.equal(search('Cuadras McDonald')[0].lookout,'Q012')
  assert.equal(search('Av. Corrientes 3946')[0].site,42952)
  assert.match(search('P40029')[0].note,/Galería Patagonia · Local 6/)
  assert.equal(search('P40029')[0].x,search('P14562')[0].x)
})

test('merged Almagro walls and the even side of Triunvirato preserve adjacent shops and raw placements',()=>{
  for(const [cell,ids] of [['-10_-1',[5474,42952,18285,14562]],['-25_-10',[40989,13128,13129,28842]]]){
    const source=fitBays(load(cell)[1],atlas)
    const saved=structuredClone(source)
    const updated=restaurantBays(source,atlas,cell)
    assert.deepEqual(source,saved)
    for(const id of ids)assert.equal(updated.filter(r=>r[6]===id).length,1)
    if(cell==='-10_-1'){
      assert.ok(!updated.some(r=>r[6]===40839||r[6]===40029))
      assert.equal(updated.find(r=>r[6]===5474)[10],'17-092-009')
      assert.ok(updated.find(r=>r[6]===42952)[3]>30)
    }else{
      const row=updated.find(r=>r[6]===40989)
      assert.equal(row[10],'51-049-025')
      assert.equal(row[5],4680)
      assert.equal(row[0]/4,search('P28841')[0].x)
    }
  }
})

test('restaurant assemblies have valid geometry, inset entries and exactly one main name per face',()=>{
  assert.equal(Object.keys(restaurantWalls).length,25)
  for(const [key,[lot]] of Object.entries(restaurantWalls)){
    const id=+key,point=search('P'+id)[0]
    const cell=Math.floor(point.x/384)+'_'+Math.floor(point.z/384)
    const row=restaurantBays(fitBays(load(cell)[1],atlas),atlas,cell).find(r=>r[6]===id)
    assert.equal(row?.[10],lot,key)
    const w=Math.min(14,row[3]/4-.23)
    const labels=[]
    function face(x,y,z,width,h){
      assert.ok([x,y,z,width,h].every(Number.isFinite)&&width>0&&h>0,key)
    }
    const tools={box(...p){face(...p);assert.ok(p[5]>0)},panel:face,print:face,sign(...p){face(...p);labels.push(p)}}
    assert.equal(restaurantElevation(id,lot+'X',w,row[8]/4,tools),undefined)
    const u=restaurantElevation(id,lot,w,row[8]/4,tools)
    assert.ok(Math.abs(u)<w/2,key)
    assert.deepEqual(labels.filter(p=>p[4]>.3).map(p=>p[5]),["McDonald's"])
  }
})

test('the archive badge agrees with the shop plate across shared lots and moved pins',()=>{
  for(const [code,number] of [['Q012',3966],['Q298',3946],['Q294',1125],['Q293',1129],
    ['Q299',1123],['Q300',1133],['P40989',4680],['P13128',4672],['P13129',4668],['P28766',2034]]){
    const item=search(code)[0],s=atlasPoint(item,1.75,atlas).state
    const pick=parcelPicker(s,item.site,atlas)
    const cell=Math.floor(item.x/384)+'_'+Math.floor(item.z/384)
    pick.consider(load(cell)[1])
    assert.equal(archiveNumber(atlas,pick.selected()),number,code)
  }
})

test('Juana Manso apartments follow the measured outline across the streaming boundary',()=>{
  const row=load('4_2')[0].find(r=>r[0]===95&&r[3]===6688&&r[4]===2922)
  const outline=[row[0]/2,row[1],...row.slice(3).map(x=>x*.5)]
  assert.ok(mansoBlock('4_2',outline,row[0]/4))
  assert.ok(!mansoBlock('4_1',outline,row[0]/4))
  assert.ok(!mansoBlock('4_2',outline,29.5))
  const sides=new Set(),faces=new Set()
  mansoApartments({box(x,y,z,w,h,d){
    assert.ok([x,y,z,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0)
    assert.ok(y>3.3&&y<24)
  }},{add(x,y,z,a,w,h,finish){
    assert.ok(w>0&&h>0)
    faces.add(finish)
    sides.add(Math.floor(z/384))
  }},outline)
  assert.deepEqual(sides,new Set([1,2]))
  assert.deepEqual(faces,new Set(['brick','vidrio','persiana']))
})
