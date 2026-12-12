import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import {shopStyle,signFace,emblem,blades,shopTag,merchandise} from '../src/shops.ts'
import {roadProfile,travelOffset} from '../src/roadProfile.ts'
import {createCanvas} from '@napi-rs/canvas'
import {directory,contains,simplify,cityDistance,districtAt,atSite,sector,SIZE,streetURL} from '../src/atlas.ts'
import {railStops,railPoint,trainCycle,deckHeight,deckLength,deckPoint} from '../src/track.ts'
import {atlasPoint,explore,clearStreet} from '../src/navigation.ts'

const source=process.env.FLY_OUTPUT?pathToFileURL(process.env.FLY_OUTPUT+'/'):new URL('../public/metro/',import.meta.url)
const unpack=name=>JSON.parse(gunzipSync(readFileSync(new URL(name+'.bin',source))))
const data=unpack('index')
const doors=unpack('doors')
const areas=directory(data,doors)
test('all official barrio launch points and street ranges are accessible',()=>{
  assert.equal(data.districts.length,48)
  assert.equal(new Set(data.districts.map(p=>p[0])).size,48)
  assert.equal(data.roads.length,31916)
  for(const [name,x,z] of data.districts){
    assert.equal(districtAt(data,x,z)?.[0],name)
    assert.equal(cityDistance(data,x,z),0)
    const dest=areas.search(name).find(d=>d.label===name&&d.note==='Barrio')
    assert.ok(dest,name)
    for(const h of [1.75,135,700,3000]){
      const {state}=atlasPoint(dest,h,data)
      assert.equal(state.y,h)
      assert.ok(cityDistance(data,state.x,state.z)<60,name+' '+h+' m')
      if(h>2)assert.ok(Math.abs((x-state.x)*Math.cos(state.yaw)+(z-state.z)*Math.sin(state.yaw))<1e-6)
      assert.ok(Number.isFinite(state.x+state.z+state.yaw))
    }
  }
  assert.ok(cityDistance(data,-17000,-13000)>790)
  assert.ok(cityDistance(data,-12823,3810)<1)
})
test('real street numbers, Argentina-style intersection queries and range fallbacks',()=>{
  let count=0
  for(const [road,rows] of Object.entries(doors)){
    assert.ok(data.names[road])
    assert.equal(rows.length%5,0)
    for(let i=0;i<rows.length;i+=5){
      assert.ok(rows[i]>0&&(!i||rows[i]>rows[i-5]))
      assert.ok(Math.abs(rows[i+3])<=3142&&rows[i+4]>0)
      count++
    }
  }
  assert.ok(count>=330000)
  const cnba=areas.search('Bolívar 263')[0]
  const school=areas.search('Colegio Nacional de Buenos Aires')[0]
  assert.deepEqual([cnba.x,cnba.z,cnba.yaw],[school.x,school.z,school.yaw])
  assert.equal(areas.search('Rivadavia 5201')[0].note,'Surveyed parcel')
  assert.match(areas.search('Rivadavia 5200')[0].note,/Approximate/)
  for(const q of ['Corrientes y Callao','av cabildo & juramento','Corrientes esq. 9 de Julio']){
    assert.equal(areas.search(q)[0].note,'Intersection')
  }
  assert.equal(areas.search('Av Corrientes 992')[0].x,73.5)
})
test('every indexed sector decodes with valid heights, orientation, sign and tree fields',()=>{
  let supplements=0,coveredByAerial=0
  let buildings=0,signs=0,trees=0,wrong=0,houses=0,garage=0,pavements=0
  const covered=new Set(),schools=new Set()
  const treeDistricts=new Set(),wingCounts=new Map()
  let added=0
  const sites=new Set()
  const cells=new Set()
  for(const [i,j,nb,nf,nt,np] of data.tiles){
    const key=i+'_'+j
    assert.ok(!cells.has(key))
    cells.add(key)
    const [parts,rows,growth,walks,canopy=[]]=unpack(key)
      const wings=data.schoolWings[key]||[]
      assert.equal(wings.length%2,0)
      for(let k=0;k<wings.length;k+=2){
        const i=wings[k],id=wings[k+1]
        assert.ok(i>=0&&i<parts.length&&Number.isInteger(i)&&(!k||i>wings[k-2]))
        assert.equal(data.schoolFacades[id][6],1)
        assert.ok(parts[i][0]>=11&&parts[i][0]<=122)
        wingCounts.set(id,(wingCounts.get(id)||0)+1)
      }
      const line=data.treeRows[key]||[],used=new Set()
      assert.equal(line.length%3,0)
      for(let k=0;k<line.length;k+=3){
        const index=line[k],x=line[k+1]*.1,z=line[k+2]*.1
        const [u,v,h]=growth[index]
        assert.ok(!used.has(index)&&h>=4)
        assert.equal(sector(x,z),key)
        assert.ok(growth.some(([a,b],n)=>n<index&&a===u&&b===v))
        assert.ok(Math.hypot(x-u*.5,z-v*.5)<33)
        assert.ok(walks.some(p=>contains(p,0,x*5,z*5)))
        assert.ok(!parts.some(p=>contains(p,3,x*2,z*2)))
        for(let j=0;j<k;j+=3)assert.ok(Math.hypot(line[j+1]*.1-x,line[j+2]*.1-z)>4.47)
        treeDistricts.add(districtAt(data,x,z)[0])
        used.add(index)
        added++
      }
    if(canopy.length)coveredByAerial++
    for(const [u,v,h,type] of canopy){
      assert.equal(type,0)
      assert.ok(Number.isInteger(h)&&h>=5&&h<=20,key)
      assert.equal(Math.floor(u/768),i)
      assert.equal(Math.floor(v/768),j)
      assert.ok(growth.every(([x,z])=>(x-u)**2+(z-v)**2>=16**2),key)
      supplements++
    }
    assert.equal(np,walks.length)
    pavements+=walks.length
    for(const p of walks){
      assert.ok(p.length>=6&&p.length%2===0)
      const a=[],b=[]
      for(let u=0;u<p.length;u+=2){a.push(p[u]);b.push(p[u+1])}
      assert.equal(sector((Math.max(...a)+Math.min(...a))/20,(Math.max(...b)+Math.min(...b))/20),key)
    }
    assert.deepEqual([parts.length,rows.length,growth.length],[nb,nf,nt])
    assert.ok(existsSync(new URL('overview/'+Math.floor(i/8)+'_'+Math.floor(j/8)+'.webp',source)))
    buildings+=nb;trees+=nt
    for(const p of parts){
      assert.ok(p[0]>0&&p[0]<=1080&&p[1]>=0&&p[1]<=16&&p[2]>=0&&p[2]<=8&&p.length>=9&&p.length%2===1)
      let area=0
      for(let a=3,b=p.length-2;a<p.length;b=a,a+=2)area+=p[b]*p[a+1]-p[b+1]*p[a]
      if(area>=0)wrong++
    }
    for(const [x,z,h,t] of growth)assert.ok(Number.isFinite(x+z)&&h>=2&&h<=35&&t>=0&&t<=4)
    for(const [x,z,a,w,kind,,index,street,,,,home] of rows){
      if(home){
        assert.equal(kind,1)
        assert.ok((home>>5)<=26)
        houses++
        if((home>>2)&7)garage++
      }
      assert.ok(Math.abs(a)<=3142&&w>0&&data.kinds[kind]!==undefined&&data.names[street])
      if(index<0)continue
      assert.ok(!sites.has(index))
      sites.add(index)
      const p=data.places[index]
      const loc=atSite(data,index)
      assert.equal(loc.x,x/4);assert.equal(loc.z,z/4)
      signs++
      const district=districtAt(data,x/4,z/4)
      if(district)covered.add(district[0])
      if(p[5]===1)schools.add(index)
    }
  }
  assert.equal(pavements,323460)
  assert.deepEqual([treeDistricts.size,added],[48,21058])
  assert.equal(wingCounts.size,848)
  assert.equal([...wingCounts.values()].reduce((s,n)=>s+n,0),4497)
  assert.equal([...wingCounts.values()].filter(n=>n>1).length,794)
  assert.deepEqual(new Set(Object.values(data.schoolProperties)),new Set(wingCounts.keys()))
  assert.ok(buildings>=1226000)
  assert.ok(houses>=250000&&garage>=145000)
  assert.ok(trees>=400000)
  assert.equal(supplements,15841)
  assert.equal(coveredByAerial,596)
  assert.ok(signs>=40000)
  assert.equal(covered.size,48)
  assert.equal(schools.size,data.places.filter(p=>p[5]===1).length)
  assert.equal(wrong,0)
  for(const [i,j,p] of unpack('sky')){
    assert.ok(cells.has(i+'_'+j))
    for(let k=7;k<p.length;k+=7)assert.ok(p[k]<=p[k-7])
  }
})
test('curb widths, lane assignments and surfacing align with road segments',()=>{
  assert.equal(data.roads.length,data.profiles.length)
  let sides=0,both=0,stone=0,concrete=0
  for(const [i,[id,type,low,,dir,,...points]] of data.roads.entries()){
    const profile=data.profiles[i]
    assert.equal(profile.length,(points.length-2)*2)
    for(let k=0;k<profile.length;k+=4){
      const r=roadProfile(type,profile,k)
      assert.ok(r.width>2&&r.width<=33&&r.lanes>=1)
      if(profile[k]||profile[k+1])sides++
      if(profile[k]&&profile[k+1])both++
      if(r.surface===2)stone++
      if(r.surface===3)concrete++
      for(const side of [-1,1])for(const bus of [false,true]){
        const off=travelOffset(r,dir,side,bus,false)
        assert.ok(Math.abs(off-r.center)<r.width/2)
      }
      if(data.names[id]==='AYACUCHO'&&low===1601){
        assert.equal(r.width,8.2)
        assert.ok(Math.abs(r.center+.1)<.01)
      }
      if(data.names[id]==='DEFENSA'&&low===1601)assert.equal(r.surface,2)
    }
  }
  assert.deepEqual([sides,both,stone,concrete],[31015,23993,2571,6882])
})
test('an exact school search leads to its entrance, with a movable camera and altitude floor',()=>{
  const target=areas.search('Colegio Nacional de Buenos Aires')[0]
  assert.equal(target.note,'Bolivar 263')
  const shot=atlasPoint(target,1.75,data)
  assert.ok(shot.scout)
  const s=shot.state
  assert.ok(Math.abs(Math.atan2(target.x-s.x,s.z-target.z)-s.yaw)<.001)
  const cell=sector(s.x,s.z)
  assert.ok(unpack(cell)[1].some(f=>f[6]===target.site))
  for(let i=0;i<60;i++)explore(s,1/60,0,0,0,-1,0,false)
  assert.equal(s.y,1.75)
  for(let i=0;i<60;i++)explore(s,1/60,1,1,0,1,-1,false)
  assert.ok(s.y>6&&s.pitch<0&&Math.hypot(s.x-shot.destination.x,s.z-shot.destination.z)<SIZE)
})
test('street entrances avoid neighbouring structures across a narrow street',()=>{
  const target=areas.search('Bolivar 263')[0]
  const {state}=atlasPoint(target,1.75,data)
  const blocked=p=>p.x>702
  assert.ok(blocked(state))
  clearStreet(state,target,blocked)
  assert.ok(!blocked(state))
  assert.ok(state.x>target.x+2)
  assert.ok(Math.abs(state.yaw+1.579)<.002)
})
test('schools on a shared campus remain individually findable',()=>{
  const school=areas.search('COLEGIO Nº 02 DOMINGO FAUSTINO SARMIENTO DE 01')[0]
  assert.match(school.label,/Domingo Faustino Sarmiento/i)
  assert.equal(school.note,'Libertad 1257')
})
test('primary numbers and districts resolve to the correct shared school gates',()=>{
  assert.equal(Object.keys(data.schools).length,1814)
  const numbered=Object.entries(data.schools).filter(([,s])=>s[2])
  assert.equal(numbered.length,416)
  const keys=new Set()
  for(const [key,[style,name,n,de,,row]] of numbered){
    assert.ok(!keys.has(n+'-'+de))
    keys.add(n+'-'+de)
    const p=data.places[key]
    assert.ok(style==='state'&&name&&p[5]===1&&p[3].split(' / ')[row])
    assert.ok(de>0&&de<=21)
  }
  for(const query of ['Escuela Nº 01 D.E. 01','Escuela 1 de 1','Escuela 1 distrito 1','Juan José Castelli']){
    const site=areas.search(query)[0]
    assert.match(site.label,/Juan José Castelli/)
    assert.equal(site.note,'Ayacucho 1670 - Ayacucho 1680')
  }
  assert.match(areas.search('Escuela 5 DE 7')[0].label,/Juan B. Peña/)
  assert.deepEqual(areas.search('Escuela 1 DE 78'),[])
})
test('neighbourhood and number searches distinguish nearby outlets',()=>{
  const results=areas.search('Farmacity Palermo')
  assert.ok(results.length>5)
  for(const p of results.slice(0,5)){
    assert.equal(p.label,'Farmacity')
    assert.equal(districtAt(data,p.x,p.z)[0],'Palermo')
  }
  assert.ok(new Set(results.slice(0,5).map(p=>p.note)).size>=3)
  assert.equal(areas.search('Loi Suites Vicente López 1955').length,1)
  assert.equal(areas.search('Estación Belgrano C').filter(p=>p.note.startsWith('Tren')).length,1)
  const branches=new Set(Object.values(data.branchWalls).flatMap(p=>p.slice(4)))
  const merged=Object.entries(data.redirects).filter(([from,id])=>!data.schools[id]&&!branches.has(+from))
  assert.equal(merged.length,27)
  for(const [k,j] of merged){
    assert.equal(data.places[j][5],2)
    assert.equal(data.places[k][5],3)
    assert.equal(data.redirects[j],undefined)
  }
})
test('directory plaques use shop numbers on the same block and omit conflicting numbers',()=>{
  const shop=areas.search('Av. Santa Fe 4180')[0]
  assert.equal(shop.label,'Farmacity')
  assert.equal(data.posted[shop.site],4180)
  assert.equal(shop.note,'Avenida Santa Fe 4180')
  const door=unpack(sector(shop.x,shop.z))[1].find(r=>r[6]===shop.site)
  assert.equal(door[5],4156)
  assert.equal(data.names[door[7]],'AV. SANTA FE')
  assert.equal(Object.keys(data.hints).length,17771)
  for(const name of ['Via Vaca Carnicería','Verduleria Karim','Vestidos para quince Penelope']){
    const p=areas.search(name)[0]
    assert.ok(p.note.endsWith('Map location'),name)
    assert.equal(data.hints[p.site],undefined)
    assert.equal(data.posted[p.site],undefined)
  }
  assert.ok(Object.values(data.posted).filter(n=>n>0).length>=4900)
  for(const [site,n] of Object.entries(data.posted)){
    if(n)assert.ok(data.places[site][4].endsWith(' '+n))
  }
  const belts=areas.search('Havanna Belgrano')
  assert.equal(belts.find(p=>/Juramento 2374/.test(p.note))?.note,'Juramento 2374 · Map location')
  assert.ok(!belts[0].note.includes('Map location'))
})
test('shops show the named tenant’s inventory even if the parcel had a different use',()=>{
  for(const [name,category,landUse,expected] of [
    ['Farmacity','pharmacy','BANCO','chemist'],
    ['Burger King','fast_food','FARMACIA Y PERFUMERIA','coffee'],
    ['Grido','ice_cream','BANCO','gelato'],
    ['Banco Nación','bank','FERRETERIA','bank'],
    ['Carrefour Express','convenience','LIBROS (VENTA)','market'],
    ['','yes','LIBROS (VENTA)','books'],
    ['','', 'FARMACIA Y PERFUMERIA','chemist']
  ])assert.equal(merchandise(simplify(shopTag(name,category,landUse))),expected)
})
test('retail signs can be drawn at every supported width',()=>{
  const labels=new Map()
  for(const [i,p] of data.places.entries()){
    if(p.length<10||data.redirects[i]!==undefined)continue
    const style=shopStyle(simplify(p[3]),p[2])
    if(style)labels.set(style.id,p[3])
  }
  assert.equal(labels.size,55)
  assert.equal(shopStyle('puma','sportswear_store'),undefined)
  assert.equal(shopStyle('puma','fuel')?.id,'puma')
  assert.equal(shopStyle('365','bank'),undefined)
  const c=createCanvas(768,64).getContext('2d')
  for(const [id,name] of labels){
    for(const width of [112,277,761]){
      c.clearRect(0,0,768,64)
      signFace(c,id,width,name)
      assert.ok(c.getImageData(0,0,width,64).data.some(v=>v>128),name)
    }
  }
  for(const id of blades){
    c.clearRect(0,0,768,64)
    emblem(c,id,32,32)
    assert.ok(c.getImageData(0,0,64,64).data.some(v=>v>128),id)
  }
})
test('panorama links use geographic north and the game coordinate frame',()=>{
  const view=new URL(streetURL(-6651,-4964,-2.07,.02))
  assert.equal(view.searchParams.get('viewpoint'),'-34.562036,-58.456694')
  assert.equal(view.searchParams.get('heading'),'239')
  assert.equal(view.searchParams.get('map_action'),'pano')
})
test('eight colour laser surveys supply independent relief meshes',()=>{
  const records=unpack('heritage')
  assert.equal(records.length,8)
  for(const {id,x,z,rows,cols,depth,map} of records){
    assert.ok(districtAt(data,x,z),id)
    assert.equal(depth.length,rows*cols)
    const record=records.find(p=>p.id===id)
    assert.ok((cols-1)*(rows-1)>=10*Math.round(record.w*3.5)*Math.round(record.h*3.5),id+' measured relief resolution')
    assert.ok(depth.every(v=>Number.isFinite(v)&&Math.abs(v)<2400))
    assert.ok(new Set(depth).size>70)
    assert.equal(Buffer.from(map,'base64').toString('ascii',8,12),'WEBP')
  }
})
test('search handles accents, addresses and venues in distant districts',()=>{
  for(const [q,name] of [['nunez','Núñez'],['av. corrientes 992','Corrientes'],['estadio monumental','Estadio Monumental'],['bombonera','La Bombonera']]){
    assert.ok(areas.search(q).some(p=>p.label.includes(name)),q)
  }
})

test('surveyed bus routes, school crossings, kiosks and Subte entrances stay attached to real sectors',()=>{
  const valid=new Set(data.tiles.map(([i,j])=>i+'_'+j)),lines=new Set(),stations=new Set()
  let routeCount=0
  const stats=new Array(9).fill(0)
  for(const [name,rows] of Object.entries(data.civic)){
    assert.ok(valid.has(name))
    for(const [kind,x,z,a,label,extra] of rows){
      stats[kind]++
      assert.equal(sector(x/4,z/4),name)
      assert.ok(Math.abs(a)<=3142)
      if(kind<2){
        assert.ok(label.length>0)
        lines.add(extra[0])
        stations.add(label+' '+extra[0])
      }
      if((kind===5||kind===6)&&extra!==undefined&&label)routeCount++
    }
  }
  assert.deepEqual([...lines].sort(),['A','B','C','D','E','H'])
  assert.equal(stations.size,90)
  assert.ok(routeCount>6400&&stats[3]+stats[4]>=500&&stats[8]>360&&stats[7]>75)
  assert.ok(data.signals.length>=3500)
  const q=areas.search('subte acoyte')[0]
  assert.equal(q.note,'Línea A')
  const {state}=atlasPoint(q,1.75,data)
  assert.ok(Math.hypot(q.x-state.x,q.z-state.z)<12)
  assert.ok(Math.abs(Math.atan2(q.x-state.x,state.z-q.z)-state.yaw)<.001)
  assert.equal(areas.search('subte juramento')[0].note,'Línea D')
  assert.equal(areas.search('subte san pedrito')[0].note,'Línea A')
})
test('the Devoto School door matches its own number on a shared parcel',()=>{
  const site=areas.search('Villa Devoto School')[0]
  const address=areas.search('Pedro Morán 4441')[0]
  assert.deepEqual([site.x,site.z],[address.x,address.z])
  const front=unpack(sector(site.x,site.z))[1].find(f=>f[6]===site.site)
  assert.equal(front[5],4441)
  const shot=atlasPoint(site,1.75,data)
  assert.deepEqual(shot.state,atlasPoint(address,1.75,data).state)
  assert.equal(shot.state.yaw,-.591)
})
test('Café Tortoni retains its front corner after survey grid rounding',()=>{
  const dest=areas.search('Café Tortoni')[0]
  const parts=unpack(sector(dest.x,dest.z))[0]
  assert.ok(parts.some(p=>p[0]>=44&&contains(p,3,281*2,564*2)))
  assert.ok(!parts.some(p=>contains(p,3,281*2,569*2)))
})

test('mapped track network replaces every ground strip and joins at continuous elevations',()=>{
  const {tracks,skip}=data.trackside
  const ends=new Map(),gauges=new Set(),matched=new Set()
  let metres=0
  for(const [id,gauge,...p] of tracks){
    if(id>=0){
      assert.equal(data.ways[id][0],'rail')
      assert.ok(!matched.has(id))
      matched.add(id)
    }
    gauges.add(gauge)
    assert.ok(p.length>=6&&p.length%3===0)
    for(let i=0;i<p.length;i+=3){
      const key=p[i]+'/'+p[i+1]
      if(ends.has(key))assert.equal(p[i+2],ends.get(key))
      ends.set(key,p[i+2])
      if(!i)continue
      const span=Math.hypot(p[i]-p[i-3],p[i+1]-p[i-2])*.1
      assert.ok(span>0)
      metres+=span
      assert.ok(Math.abs(p[i+2]-p[i-1])*.01<=.044*span+.01)
    }
  }
  assert.equal(matched.size,data.ways.filter(([k])=>k==='rail').length)
  assert.deepEqual([...gauges].sort(),[1000,1435,1676])
  assert.ok(metres>354000&&metres<356000)
  assert.equal(skip.length,new Set(skip.map(p=>p.join('/'))).size)
  assert.ok(skip.every(p=>p[2]<=34))
})

test('yard vehicles, overhead lines and railway parcel layers reference mapped ground data',()=>{
  const {tracks,wire,parked,buffers,cross,cover}=data.trackside
  const ids=new Map(tracks.filter(([id])=>id>=0).map(p=>[p[0],p]))
  assert.ok(wire.length>80&&wire.every(id=>ids.has(id)))
  assert.ok(parked.length>50&&buffers.length>=80&&cross.length>200)
  assert.ok(cover.length>200&&cover.every(p=>p.length>=7&&p.length%2===1))
  for(const [id,style,...cars] of parked){
    assert.ok(style>=0&&style<=4&&cars.length%3===0)
    const line=ids.get(id)
    assert.ok(line)
    for(let i=0;i<cars.length;i+=3){
      let best=Infinity
      for(let j=5;j<line.length;j+=3){
        const x=cars[i]-line[j-3],z=cars[i+1]-line[j-2]
        const u=line[j]-line[j-3],v=line[j+1]-line[j-2]
        const d=Math.max(0,Math.min(1,(u*x+v*z)/(u*u+v*v)))
        best=Math.min(best,Math.hypot(x-u*d,z-v*d)*.1)
      }
      assert.ok(best<.35,id+' siding offset '+best)
    }
  }
  const terminals=areas.search('Fachadas ferroviarias')
  assert.equal(terminals.length,2)
  for(const [i,key] of ['T26F','T27F'].entries()){
    assert.deepEqual(areas.search(key),[terminals[i]])
    assert.equal(atlasPoint(terminals[i],1.75,data).state.y,1.75)
  }
})

test('all platform launches start at passenger eye level on the correct side of the train',()=>{
  const stops=railStops(data.rail),list=areas.search('Estaciones de tren')
  assert.equal(list.length,40)
  const shapes=new Set()
  for(const [i,s] of stops.entries()){
    const id='T'+String(i+1).padStart(2,'0')
    const item=areas.search(id)[0]
    assert.deepEqual(item,list[i],id)
    assert.deepEqual(item.train,[s.route.relation,s.d])
    const {state,scout}=atlasPoint(item,1.75,data)
    assert.ok(scout)
    assert.ok(Math.abs(state.y-s.loc.y-deckHeight(s.route)-1.75)<.01)
    const [deck]=s.decks
    const p=deckPoint(deck,s.boarding.t)
    assert.ok(Math.hypot(state.x-p.x,state.z-p.z)<p.w/2-.65)
    const at=s.d+(p.x-s.loc.x)*s.loc.dx+(p.z-s.loc.z)*s.loc.dz
    const rail=railPoint(s.route,at)
    const gap=s.side*((p.x-rail.x)*rail.dz-(p.z-rail.z)*rail.dx)-p.w*.5
    assert.ok(gap>=1.5&&gap<=2.04,id+' gap '+gap)
    for(const d of s.decks){
      assert.ok(!shapes.has(d.way))
      shapes.add(d.way)
      assert.ok(deckLength(d)>90)
      assert.ok(d.path.length%3===0&&d.path.every(Number.isFinite))
      assert.ok(d.cover.length%2===0&&d.cover.every(t=>t>=0&&t<=1))
    }
    for(const height of [135,700,3000]){
      const launch=atlasPoint(item,height,data)
      assert.equal(launch.state.y,height)
      assert.ok(!launch.scout)
    }
  }
  assert.equal(shapes.size,102)
  assert.equal(areas.search('Tren Belgrano Norte').length,3)
  assert.equal(areas.search('Tren Mitre').length,14)
  assert.equal(areas.search('T28')[0].eye,12.35)
  assert.equal(stops[18].decks.filter(d=>d.island).length,2)
  assert.ok(stops[28].decks[0].access.filter(p=>p.length===2).length>=4)
})

test('railway alignments, stops, grades, and smooth scheduled dwell',()=>{
  assert.equal(new Set(data.rail.map(r=>r.line)).size,7)
  assert.equal(railStops(data.rail).length,40)
  for(const r of data.rail){
    const p=r.path
    assert.equal(p.length%4,0)
    for(let k=4;k<p.length;k+=4){
      const span=p[k]-p[k-4]
      assert.ok(span>0&&span<32)
      assert.ok(Math.abs(p[k+3]-p[k-1])/span<.05)
      assert.ok(Math.abs(span-Math.hypot(p[k+1]-p[k-3],p[k+2]-p[k-2]))<.15)
    }
    const cycle=trainCycle(r)
    for(const s of cycle.legs){
      const at=s.start+s.run
      assert.ok(Math.abs(cycle.position(at+2)-s.to)<1e-6)
      assert.ok(Math.abs(cycle.position(at-1)-s.to)<.5)
      assert.ok(Math.abs(cycle.position(at+9)-s.to)<1e-6)
      const pt=railPoint(r,s.to)
      assert.ok(Number.isFinite(pt.x+pt.y+pt.z+pt.yaw+pt.slope))
    }
  }
  for(const [name,line] of [['Devoto','San Martín'],['Antonio Devoto','Urquiza'],['Belgrano C','Mitre'],['Flores','Sarmiento']]){
    const dest=areas.search('estacion '+name)[0]
    assert.equal(dest.note,'Tren · '+line)
    assert.ok(dest.view.every(Number.isFinite))
  }
})
