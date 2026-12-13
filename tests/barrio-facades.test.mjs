import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {createCanvas} from '@napi-rs/canvas'
import {directory,districtAt,siteLink} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {frontageStudies,frontageStudy,studiedEdge} from '../src/barrio.ts'
import {houseElevation} from '../src/barrio-homes.ts'
import {merchants,merchantLettering,shopElevation} from '../src/barrio-shops.ts'
import {shopLettering,doorNumerals} from '../src/barrio-lettering.ts'
import {paintRoom,shopInterior,shopRooms} from '../src/barrio-rooms.ts'
import {createHash} from 'node:crypto'

const load=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const atlas=load('index')
atlas.corners=load('corners')
const {search}=directory(atlas)
const number=p=>p.address.match(/\d+$/)[0]

test('Fachadas pairs a real house and shop in every barrio without replacing P links',()=>{
  const {length:n}=frontageStudies
  assert.equal(n,96)
  assert.equal(new Set(frontageStudies.map(p=>p.parcel)).size,n)
  assert.equal(new Set(merchants.map(m=>m.site)).size,48)
  assert.equal(search('Fachadas').length,48)
  assert.equal(search('Fachadas locales').length,48)
  assert.deepEqual(search('Fachadas La Mezzetta').map(r=>r.lookout),['F42L'])
  for(const alias of ['Gráfica Los Incas','Su Imprenta','Fachadas locales Gráfica Los Incas'])
    assert.equal(search(alias)[0].lookout,'F25L')
  assert.deepEqual(search('Fachadas locales Almagro').map(r=>r.lookout),['F02L'])
  for(const code of ['#F00','#F49L','#F2','#F01a','#F01#'])assert.equal(siteLink(atlas,code),undefined)
  const districts=new Set()
  for(const [i,p] of frontageStudies.entries()){
    const key='F'+String(1+(i>>1)).padStart(2,'0')
    assert.equal(p.id,key+(i%2?'L':''))
    assert.equal(districtAt(atlas,p.x,p.z)?.[0],p.barrio,p.id)
    districts.add(p.barrio)
    assert.deepEqual(search('Fachadas '+p.barrio).map(r=>r.lookout),[key,key+'L'])
    const d=siteLink(atlas,'#'+p.id.toLowerCase())
    assert.deepEqual(search(p.id),[d])
    assert.equal(search(p.address)[0].lookout,p.id,p.address)
    const pair=search(p.id.endsWith('L')?key:key+'L')[0]
    assert.equal(pair.lookout,frontageStudies[i^1].id)
    assert.equal(d.lookout,p.id)
    assert.equal(d.label,p.site<0?p.address:atlas.places[p.site][3])
    if(p.site>=0){
      assert.equal(d.site,p.site)
      assert.equal(search('P'+p.site)[0].site,p.site)
      assert.equal(merchants[i>>1].site,p.site)
    }
    const {scout,state:s}=atlasPoint(d,1.75,atlas)
    assert.ok(scout)
    assert.deepEqual([s.x,s.z,s.yaw,s.pitch],p.view)
    const distance=Math.hypot(p.x-s.x,p.z-s.z)
    assert.ok(distance>4&&distance<26,p.id)
    assert.ok(((p.x-s.x)*Math.sin(s.yaw)-(p.z-s.z)*Math.cos(s.yaw))/distance>.92,p.id)
    for(const y of [135,700,3000]){
      const flight=atlasPoint(d,y,atlas)
      assert.ok(!flight.scout&&flight.state.y===y)
    }
  }
  assert.equal(districts.size,48)
})

test('the wall key and upper-storey replacement leave adjacent buildings intact',()=>{
  for(const p of frontageStudies){
    const {x,z,site,parcel,road,width:w,cell,angle}=p,t=angle*.001
    assert.equal(frontageStudy(site,parcel,road,x,z),p)
    assert.equal(frontageStudy(site,parcel,road+1,x,z),undefined)
    assert.equal(frontageStudy(site,parcel,road,x+.25,z),undefined)
    assert.equal(frontageStudy(site,parcel+'B',road,x,z),undefined)
    const draw=studiedEdge(cell),dx=Math.cos(t)*w,dz=-Math.sin(t)*w
    assert.equal(!!draw?.(x,z,dx,dz,w),p.height>0&&p.height<=10,p.id)
    assert.ok(!draw?.(x+dx,z+dz,dx,dz,w))
    assert.ok(!draw?.(x,z,-dx,-dz,w))
  }
})

test('all elevations have distinct solid geometry, a readable number and a painted entrance',()=>{
  const shapes=new Set(),legends=new Set()
  const canvas=createCanvas(512,64),ctx=canvas.getContext('2d')
  for(const p of frontageStudies){
    const faces=[],plates=[]
    function shape(kind,...args){
      assert.ok(args.slice(0,5).every(Number.isFinite),p.id)
      assert.ok(args[3]>0&&args[4]>0,p.id)
      if(kind!=='panel')assert.ok(args[5]>0&&Number.isFinite(args[5]),p.id)
      faces.push([kind,...args])
    }
    const draw={box:(...args)=>shape('box',...args),panel:(...args)=>shape('panel',...args),
      oval:(...args)=>shape('oval',...args),sign:(...args)=>plates.push(args),print(){}}
    if(p.site<0)houseElevation(p,p.width,+number(p),{reserve(){}},draw)
    else{
      const name=atlas.places[p.site][3]
      const door=shopElevation(p,p.width,2.64,+number(p),name,draw)
      assert.ok(Math.abs(door)<p.width*.5,p.id)
      const [,,,w,h,title,theme]=plates.at(-1)
      assert.equal(title,name)
      ctx.fillStyle=theme;ctx.fillRect(0,0,512,64);ctx.textBaseline='middle';ctx.textAlign='center'
      assert.ok(merchantLettering(ctx,512,p.site,h))
      assert.ok(w>.55)
      legends.add(createHash('sha256').update(canvas.toBuffer('image/png')).digest('hex'))
    }
    assert.ok(faces.length>20&&faces.some(([kind])=>kind==='panel'),p.id)
    assert.ok(plates.some(a=>a[4]<.3&&a[5]===number(p)),p.id)
    shapes.add(createHash('sha256').update(JSON.stringify(faces)).digest('hex'))
  }
  assert.equal(shapes.size,96)
  assert.equal(legends.size,48)
})

test('the streaming layout still selects every featured frontage on fitted city parcels',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},
    appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const batch=new Proxy({},{get:()=>()=>{}})
    for(const p of frontageStudies){
      const {signs}=layoutFrontages(batch,load(p.cell)[1],atlas,[],p.cell)
      const local=signs.filter(s=>s.site===p.site&&Math.hypot(s.x-p.x,s.z-p.z)<p.width*.5+.45)
      assert.ok(local.some(s=>s.name===number(p)&&s.h<.3),p.id)
      if(p.site>=0){
        const boards=local.filter(s=>s.shopBay)
        assert.equal(boards.length,1,p.id)
        const [s]=boards
        assert.equal(s.name,atlas.places[p.site][3])
        assert.equal(s.theme,merchants.find(m=>m.site===p.site).paint)
        assert.ok(Math.abs(s.shopBay[0]-p.width)<.001,p.id)
        if(p.id==='F08L')assert.equal(signs.filter(s=>s.detail==='falena').length,3)
        if(p.id==='F02L')assert.equal(signs.filter(s=>s.detail==='pin').length,2)
      }else{
        // Authored enamel plates have a light surround and this specific colour.
        assert.ok(local.some(s=>s.name===number(p)&&s.theme==='#142c40'),p.id)
      }
    }
  }finally{await server.close()}
})

test('ordinary storefront artwork preserves listing text and is stable for the same name',()=>{
  const ctx=createCanvas(450,64).getContext('2d')
  const sample={name:'Librería del Congreso',site:19,trade:'books',shopBay:[6,1],theme:'#242221',ink:'#fff6ca',h:.91}
  assert.ok(!shopLettering(ctx,450,{...sample,site:-1}))
  assert.ok(!shopLettering(ctx,450,{...sample,shopBay:undefined}))
  const draw=site=>{
    const rows=[]
    const proxy=new Proxy(ctx,{set(t,k,v){t[k]=v;return true},get(t,k){
      if(k==='fillText')return txt=>rows.push(txt)
      return typeof t[k]==='function'?t[k].bind(t):t[k]
    }})
    assert.ok(shopLettering(proxy,450,{...sample,site}))
    return rows
  }
  const rows=draw(19)
  assert.ok(rows.includes('LIBRERÍA')&&rows.includes('DEL CONGRESO'))
  assert.deepEqual(rows,draw(20))
  assert.ok(doorNumerals(ctx,121,{...sample,name:'3954'}))
  assert.ok(!doorNumerals(ctx,121,{...sample,name:'PISO 3'}))
})

test('shop doors show the recorded trade and eleven independent, opaque room designs',()=>{
  const canvas=createCanvas(256,256),ctx=canvas.getContext('2d'),hashes=new Set()
  for(const kind of shopRooms){
    ctx.clearRect(0,0,256,256)
    ctx.save()
    paintRoom(ctx,kind,()=>.412)
    ctx.restore()
    const pixels=ctx.getImageData(0,0,256,256).data
    assert.ok(pixels.every((v,j)=>j%4!==3||v===255),kind)
    hashes.add(createHash('sha256').update(pixels).digest('hex'))
  }
  assert.equal(hashes.size,11)
  assert.equal(shopInterior('coffee','hamburguesería'),'salon-rapido')
  assert.equal(shopInterior('coffee','pizzeria'),'salon-pizza')
  assert.equal(shopInterior('coffee','cafe'),'salon-cafe')
  assert.equal(shopInterior('coffee','restaurante'),'entry')
  assert.equal(shopInterior('salon','estetica'),'entry')
  assert.equal(shopInterior('salon','hairdresser'),'salon-corte')
  assert.equal(shopInterior('bread','panaderia'),'salon-panes')
})
