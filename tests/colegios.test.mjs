import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import test from 'node:test'
import {createServer} from 'vite'
import {createCanvas} from '@napi-rs/canvas'
import {colegios,colegioLayout,schoolCells} from '../src/colegio-plan.ts'
import {schoolTiles,schoolTile} from '../src/colegio-art.ts'
import {devotoSchools} from '../src/devoto-schools.ts'
import {reference} from '../src/education.ts'
import {atSite,siteLink,directory,districtAt,contains} from '../src/atlas.ts'
import {streetView} from '../src/navigation.ts'
import gates from '../src/colegio-views.json' with {type:'json'}

const read=id=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+id+'.bin')))
const data=read('index')
data.corners=read('corners')
const {search}=directory(data)

test('Barrio walks reach each listed school entrance once and preserve aliases',()=>{
  const all=[]
  for(const [barrio] of data.districts){
    const walk=search('Colegios de '+barrio)
    assert.ok(walk.some(t=>colegios.has(t.site)),barrio)
    assert.deepEqual(search('Escuelas en '+barrio),walk)
    for(const t of walk){
      assert.equal(districtAt(data,t.x,t.z)[0],barrio)
      assert.equal(t.shopTour,'Colegios de '+barrio)
      all.push(t.site)
    }
  }
  assert.equal(all.length,1814)
  assert.deepEqual(new Set(all),new Set(Object.keys(data.schools).map(Number)))
  const devoto=search('Colegios Devoto')
  assert.equal(devoto.length,51)
  assert.equal(devoto.filter(t=>colegios.has(t.site)).length,36)
  assert.equal(devoto.filter(t=>devotoSchools.has(t.site)).length,7)
  assert.equal(devoto.find(t=>t.site===577).lookout,'PA003')
  assert.ok(!colegios.has(1186))
})

test('Fitted camera and raw quarter-metre pin stay independent',()=>{
  assert.equal(colegios.size,990)
  assert.equal(new Set([...colegios.values()].map(p=>p.smp)).size,970)
  assert.equal(Object.keys(gates).length,colegios.size+devotoSchools.size)
  let asymmetric=0
  for(const p of colegios.values()){
    const key='P'+p.site,raw=atSite(data,p.site),dest=siteLink(data,'#'+key)
    assert.equal(raw.x,data.places[p.site][6]/4)
    assert.equal(raw.z,data.places[p.site][7]/4)
    assert.deepEqual(dest,search(key)[0],key)
    assert.ok(!reference.has(p.site))
    const {x,z,pitch,yaw}=streetView(dest,data)
    assert.deepEqual([dest.x,dest.z,x,z,yaw,pitch],gates[p.site])
    const dx=dest.x-x,dz=dest.z-z,range=Math.hypot(dx,dz)
    assert.ok(range>3&&range<27&&pitch>0&&pitch<.46,key)
    assert.ok((dx*Math.sin(yaw)-dz*Math.cos(yaw))/range>.95,key)
    const f=colegioLayout(p,data.schoolFacades[p.site])
    if(Math.abs(f.u)>.1)asymmetric++
    assert.ok(Math.abs(f.u)+f.pw/2<=f.w/2,key)
  }
  assert.equal(asymmetric,354)
})

test('The print sheet has a distinct opaque image for every new tile',()=>{
  const images=new Set()
  for(const k of schoolTiles){
    const tile=createCanvas(256,256),c=tile.getContext('2d')
    schoolTile(c,k)
    const pixels=c.getImageData(0,0,256,256).data
    for(let i=3;i<pixels.length;i+=4)assert.equal(pixels[i],255,k)
    images.add(tile.toBuffer('image/png').toString('base64'))
  }
  assert.equal(images.size,10)
})

test('Setback wings use the correct streets and keep their own lettering',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  const names=new Map([[591,'ANTONIO DEVOTO'],[595,'BARTOLINA SISA'],[605,'ANTONIO DEVOTO'],[1206,'Colegio San Vicente de Paul'],
    [1207,'COLEGIO EPISCOPAL DE BUENOS AIRES'],[1218,'NUESTRA SEÑORA DE LA MISERICORDIA'],[1225,'COLEGIO PRESENCIA']])
  try{
    const {layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const {devotoSchool,gardenTrees}=await server.ssrLoadModule('/src/devoto-schools.ts')
    for(const [id,p] of devotoSchools){
      const {cell,smp}=p
      const rows=read(cell)[1]
      assert.ok(rows.some(q=>q[6]===id&&q[10]===smp))
      const batch=new Proxy({},{get:()=>()=>{}})
      const {signs}=layoutFrontages(batch,rows,data,[],cell)
      const main=signs.find(q=>q.site===id&&q.school)
      assert.equal(main.name,names.get(id))
      const dest=siteLink(data,'#P'+id)
      assert.ok(Math.hypot(main.x-dest.x,main.z-dest.z)<.001)
      assert.ok(main.subtitle?.includes('D.E. 17')||id>1000)
      const [x,z,yaw]=dest.view,dx=dest.x-x,dz=dest.z-z,d=Math.hypot(dx,dz)
      assert.ok(d>3&&d<27&&(dx*Math.sin(yaw)-dz*Math.cos(yaw))/d>.95)
      const boxes=[],plates=[]
      devotoSchool({box:(...v)=>boxes.push(v)},data,p,undefined,plates)
      assert.equal(plates[0].name,main.name)
      assert.ok(Math.hypot(plates[0].x-main.x,plates[0].y-main.y,plates[0].z-main.z)<.001)
      assert.ok(plates.every(q=>q.school))
      assert.ok(boxes.length>16)
      assert.ok(boxes.every(b=>b.slice(0,6).every(Number.isFinite)&&b.slice(3,6).every(n=>n>0)))
      if(id===1206){
        const trees=[]
        gardenTrees(data,cell,trees)
        const first=trees.length
        gardenTrees(data,cell,trees)
        assert.equal(first,8)
        assert.equal(trees.length,first)
      }
      if(id===1207)assert.match(dest.note,/Side wall/)
    }
  }finally{await server.close()}
})

test('Every wall fits the allocated frontage and both detail passes agree on the primary door',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {layoutRows,layoutFrontages}=await server.ssrLoadModule('/src/fronts.ts')
    const {flightSchool}=await server.ssrLoadModule('/src/colegio-wall.ts')
    const batch=new Proxy({},{get:()=>()=>{}})
    for(const [cell,list] of schoolCells){
      const raw=read(cell)[1]
      const placements=layoutRows(raw,data,cell)
      const {signs}=layoutFrontages(batch,raw,data,[],cell)
      for(const p of list){
        const row=placements.find(r=>r[6]===p.site&&r[10]===p.smp)
        const key='P'+p.site
        assert.ok(row,key)
        const c=Math.cos(.001*p.a),s=Math.sin(.001*p.a)
        const offset=(p.x-row[0]/4)*c-(p.z-row[1]/4)*s
        assert.ok(Math.abs((p.x-row[0]/4)*s+(p.z-row[1]/4)*c)<.001,key)
        assert.ok(Math.abs(offset)+p.width/2<=row[3]/8+.001,key)
        const name=signs.find(q=>q.site===p.site&&q.school&&q.h>.35)
        assert.ok(name?.name,key)
        const [x,z]=gates[p.site]
        assert.ok(Math.hypot(name.x-x,name.z-z)<.001,key)
        const {u,pw}=colegioLayout(p,data.schoolFacades[p.site])
        const boxes=[],plates=[]
        flightSchool({box:(...args)=>boxes.push(args)},data,p,plates)
        assert.equal(plates.length,1,key)
        assert.equal(plates[0].name,name.name,key)
        assert.ok(Math.hypot(plates[0].x-name.x,plates[0].y-name.y,plates[0].z-name.z)<.001,key)
        assert.ok(boxes.length>5&&boxes.length<750,key)
        assert.ok(boxes.every(b=>b.slice(0,6).every(Number.isFinite)&&b.slice(3,6).every(v=>v>0)),key)
        assert.ok(boxes.some(([X,,Z,w,,d])=>Math.abs((X-p.x)*c-(Z-p.z)*s-u)<.001&&Math.abs(w-pw)<.001&&d===.156),key)
      }
    }
  }finally{await server.close()}
})

test('Clear the full visible width at three offsets, including walls in the next sector',()=>{
  const tiles=new Set(data.tiles.map(([i,j])=>i+'_'+j)),index=new Map()
  function shapes(key){
    if(!tiles.has(key))return []
    if(!index.has(key)){
      const items=read(key)[0].map(q=>{
        let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity
        for(let i=3;i<q.length;i+=2){
          const x=q[i]/4,z=q[i+1]/4
          l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z)
        }
        return {q,l,r,t,b}
      })
      index.set(key,items)
      if(index.size>116)index.delete(index.keys().next().value)
    }
    return index.get(key)
  }
  for(const group of schoolCells.values())for(const {site,cell,x,z,a,width} of group){
    const c=Math.cos(a*.001),s=Math.sin(a*.001),[i,j]=cell.split('_').map(Number)
    const reach=width/2+3,near=[]
    for(let k=i-1;k<=i+1;k++)for(let m=j-1;m<=j+1;m++){
      if(x+reach<384*k||x-reach>384*(k+1)||z+reach<384*m||z-reach>384*(m+1))continue
      for(const p of shapes(k+'_'+m))if(p.l<x+reach&&p.r>x-reach&&p.t<z+reach&&p.b>z-reach)near.push(p)
    }
    const n=Math.ceil(width*12)
    for(let k=0;k<n;k++){
      const u=width*((k+.5)/n-.5)
      if(Math.abs(u)>width/2-.14)continue
      for(const v of [.442,.793,1.336]){
        const X=x+c*u+s*v,Z=z-s*u+c*v
        assert.ok(!near.some(({q,l,r,t,b})=>l<X&&r>X&&t<Z&&b>Z&&contains(q,3,2*X,2*Z)),'P'+site)
      }
    }
  }
})
