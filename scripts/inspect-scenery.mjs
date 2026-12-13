// Offline diagnostic views of the actual instanced geometry. Software rasterizer,
// no browser, shadows, shader effects or post-processing. Metrobús views include traffic.
import {createServer} from 'vite'
import * as T from 'three'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas,ImageData,loadImage,Path2D} from '@napi-rs/canvas'
globalThis.Path2D=Path2D
// The atlas uses large sign sheets. Keep thumbnail sheets small even if the
// underlying art is 4K. The in-game texture resolution is unaffected.
const tour=process.argv.slice(2).includes('ESQUINAS')
const scale=Number(process.env.TEXTURE_SCALE||(tour?.43:.19))
const samples=Number(process.env.SAMPLES||(tour?2:1))
if(!Number.isInteger(samples)||samples<1||samples>4)throw Error('Use a sample scale of 1 through 4.')
globalThis.document={createElement:()=>({
  width:4,height:4,getContext(){
    if(!this.tex){
      this.tex=createCanvas(Math.ceil(this.width*scale),Math.ceil(this.height*scale))
      this.tex.getContext('2d').scale(this.tex.width/this.width,this.tex.height/this.height)
    }
    return this.tex.getContext('2d')
  }
})}
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const moduleFor=name=>server.ssrLoadModule('/src/'+name+'.ts')
const {destinations}=await moduleFor('sites')
const {frontageStudies,frontageView,blockStudies,rowStudies,aboveRows}=await moduleFor('barrio')
const {villaDoors,villaBlocks,villaRoofs}=await moduleFor('devoto-paseos')
const {localStops,localView}=await moduleFor('shop-register')
const {devotoViews}=await moduleFor('devoto-views')
const {stageViews}=await moduleFor('carteleras')
const {heritageViews,heritageSite}=await moduleFor('patrimonio')
const {iceViews}=await moduleFor('heladerias')
const {closeViews}=await moduleFor('close-views')
const {courtyardViews}=await moduleFor('courtyard-tour')
const {groveViews,metroViews,barrioViews}=await moduleFor('atlas')
const accessCheck=!!process.env.CHECK_ENTRANCES
const {entrances,lookouts,roofViews,gradeViews,terminalViews,stallViews,directory,atSite,colegioGate,schoolAbove,roadViews,airportViews,carouselViews,parkViews,busViews}=await moduleFor('atlas')
const {highlights,venues,prepareVenues}=await moduleFor('venues')
const {atlasPoint,clearStreet,trunkInView}=await moduleFor('navigation')
const {hit,initial}=await moduleFor('flight')
const {guide,location,panAngle,cornerPan,pathLength}=await moduleFor('guide')
const {structures}=await moduleFor('structures')
const {skyline}=await moduleFor('skyline')
const {geometry,details,flightDetails,replacedSection,sidewalks}=await moduleFor('sectors')
const {airBlock}=await moduleFor('air-block')
const {districtMesh,districtRange,districtMaterial}=await moduleFor('districts')
const {complete}=await moduleFor('stream-work')
const {Batch}=await moduleFor('shapes')
const {plaza}=await moduleFor('plaza')
const {landmarksAndScreens}=await moduleFor('city')
const {belgrano}=await moduleFor('belgrano')
const {calesitas}=await moduleFor('calesitas')
const {colectivos}=await moduleFor('colectivos')
const {railways}=await moduleFor('railways')
const {railStops}=await moduleFor('track')
const {motorwayTraffic}=await moduleFor('motor-traffic')
const {vehicleModel,streets:median,traffic}=await moduleFor('streets')
const {heritage}=await moduleFor('heritage')
const {relief}=await moduleFor('scans')
const {detailWindow,focus,detailedSurveys,surveyDepth}=await moduleFor('relief-window')
const {airport}=await moduleFor('airport')
const {airplane}=await moduleFor('plane')
const {pilot,takeoffPoint}=await moduleFor('runway')
const {escalators}=await moduleFor('subte-scene')
const {stairCuts}=await moduleFor('subte')
const {terrain,treeBedTexture}=await moduleFor('ground')
const {supermercados,superStops,superVisit}=await moduleFor('supermercados')
const {bancos,officeStops,officeVisit}=await moduleFor('bancos')
const {apartments,balconyVisit,balconyStops}=await moduleFor('balcones')
const {clubs,clubVisit,clubOverlooks}=await moduleFor('clubes')
const {motorNetwork}=await moduleFor('viaducts')
const {stadiums}=await moduleFor('arena')

const {ElevationGrid}=await moduleFor('terrain')
const {board}=await moduleFor('corner-scene')
const {streetCorners,atCorner,cornerId}=await moduleFor('corners')
await server.close()
const base=process.env.FLY_OUTPUT||'public/metro'
const unpack=id=>JSON.parse(gunzipSync(readFileSync(base+'/'+id+'.bin')))
// Survey surfaces carry their own baked colour. Decode each WebP once,
// then choose the same three depth-grid resolutions as the live renderer.
const surveys=unpack('heritage')
const reliefMaterials=new Map()
async function drawSurvey(item){
  const eye=cam.position.clone()
  eye.y-=heightAt(eye.x,eye.z)
  const d=Math.hypot(item.x-eye.x,item.z-eye.z,item.h*.5-eye.y)
  if(d>cam.far+item.w||!frustum.intersectsSphere(sphere.set(new T.Vector3(item.x,item.h*.5+heightAt(item.x,item.z),item.z),Math.hypot(item.w,item.h)*.61)))return
  const goal=focus(item,eye,cam.getWorldDirection(new T.Vector3()))
  const fine=!process.env.STANDARD_SURVEY&&detailedSurveys.includes(item.id)&&goal.d<36&&goal.front
  const key=item.id+(fine?'_fine':'')
  if(!reliefMaterials.has(key)){
    const page=fine?unpack('surface-'+item.id):item
    const photo=await loadImage(Buffer.from(page.map,'base64'))
    const tex=createCanvas(photo.width,photo.height)
    tex.getContext('2d').drawImage(photo,0,0)
    const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),alphaTest:.42,side:T.DoubleSide})
    reliefMaterials.set(key,{page,material,depth:fine?surveyDepth(page,Buffer.from(page.values,'base64')):null})
  }
  const {page,material,depth}=reliefMaterials.get(key)
  const mesh=relief(item,material,d<154?1:d<460?3:7)
  const area=fine?detailWindow(item,mesh,page,depth):null
  if(area)area.move(goal.col,goal.row)
  mesh.updateMatrixWorld()
  mesh.traverseVisible(display)
  area?.dispose()
  mesh.geometry.dispose()
}
const atlas=unpack('index')
atlas.corners=unpack('corners')
if(!process.env.FLAT_CITY)atlas.elevation=new ElevationGrid(unpack('terrain'))
const heightAt=(x,z)=>atlas.elevation?.height(x,z)??0
atlas.motor=unpack('motor')
atlas.buses=unpack('colectivos')
atlas.busways=unpack('busways')
atlas.plazas=unpack('plazas')
atlas.walls=unpack('walls')
if(!process.env.LEGACY_ROOFS)atlas.rooftops=unpack('rooftops')
if(!process.env.LEGACY_ROOFS&&!process.env.NO_PATIOS)atlas.patios=unpack('patios')
atlas.fringe=unpack('fringe')
prepareVenues(atlas)
const places=destinations([...directory(atlas).special,...highlights])
const ids=process.argv.slice(2),level=Number(process.env.ALT||1.75)
const changes=JSON.parse(process.env.VIEWS||'{}')
const portals=JSON.parse(readFileSync('src/portales.json','utf8'))
if(ids.includes('ESC-NUEVAS'))for(const p of portals)ids.push('P'+p.site)
if(ids.includes('ESC-DEVOTO')||ids.includes('ESC-DEVOTO-AIRE')){
  for(const p of directory(atlas).search('Colegios de Villa Devoto'))ids.push('P'+p.site+(ids.includes('ESC-DEVOTO-AIRE')?'A':''))
}
if(ids.includes('ESC-VUELO'))for(const key in atlas.schools)ids.push('P'+key+'A')
if(ids.includes('ESC-AIRE'))for(const p of portals)ids.push('P'+p.site+'A')
const stops=ids.filter(id=>/^P\d+$/.test(id)).map(id=>({id,item:heritageSite(atlas,+id.slice(1))??colegioGate(atlas,+id.slice(1))??atSite(atlas,+id.slice(1))}))
const upperSchools=ids.filter(id=>/^P\d+A$/.test(id))
if(upperSchools.length)process.env.FLIGHT_TRIM='1'
for(const id of upperSchools)stops.push({id,item:schoolAbove(atlas,+id.slice(1,-1))})
const trainStops=railStops(atlas.rail).map((stop,i)=>({id:'T'+String(i+1).padStart(2,'0'),item:stop.item}))
const selected=[...places.concat(roadViews,carouselViews,lookouts,stallViews).filter(({id})=>ids.some(k=>id.startsWith(k))),...airportViews.filter(({id})=>ids.includes(id)||ids.includes('AEP')), ...parkViews.flatMap(p=>p.options.filter(({id})=>ids.includes(id))),...busViews.filter(({id})=>ids.includes(id)||ids.includes("BUS")),...stops,...gradeViews(atlas).filter(({id})=>ids.includes(id)||ids.includes('GRADES')),...terminalViews.filter(({id})=>ids.includes(id)),...trainStops.filter(({id})=>ids.includes(id)||ids.includes('TRAINS'))].flatMap(p=>
  changes[p.id]?.map(view=>({...p,item:{...p.item,view}}))||p)
const corners=streetCorners(atlas)
selected.push(...devotoViews.filter(({id})=>ids.includes('DEVOTO')||ids.includes(id)))
selected.push(...stageViews.filter(({id})=>ids.includes('CARTELERAS')||ids.includes(id)))
selected.push(...heritageViews.filter(({id})=>ids.includes('PATRIMONIO')||ids.includes(id)))
selected.push(...iceViews.filter(({id})=>ids.includes('HELADERIAS')||ids.includes(id)))
for(const p of supermercados){
  if(ids.includes(p.id)||ids.includes('SUPERS')||ids.includes('SUPERS-DEVOTO')&&p.barrio==='Villa Devoto'||
    ids.includes('SUPERS-CALLE')&&superStops.includes(p))selected.push({id:p.id,item:superVisit(p)})
  if(ids.includes(p.id+'A')||ids.includes('SUPERS-AIRE')&&superStops.includes(p)||ids.includes('SUPERS-VUELO'))
    selected.push({id:p.id+'A',item:superVisit(p,true)})
}
if(ids.includes('SUPERS-AIRE')||ids.includes('SUPERS-VUELO'))process.env.FLIGHT_TRIM='1'
for(const p of bancos){
  if(ids.includes(p.id)||ids.includes('BANCOS')||ids.includes('BANCOS-DEVOTO')&&p.barrio==='Villa Devoto'||
    ids.includes('BANCOS-CALLE')&&officeStops.includes(p))selected.push({id:p.id,item:officeVisit(p)})
  if(ids.includes(p.id+'A')||ids.includes('BANCOS-AIRE')&&officeStops.includes(p))
    selected.push({id:p.id+'A',item:officeVisit(p,true)})
}
if(ids.includes('BANCOS-AIRE'))process.env.FLIGHT_TRIM='1'
for(const p of apartments){
  if(ids.includes(p.id)||ids.includes('BALCONES')||ids.includes('BALCONES-DEVOTO')&&p.barrio==='Villa Devoto'||
    ids.includes('BALCONES-CALLE')&&balconyStops.includes(p)){
    selected.push({id:p.id,item:balconyVisit(p)})
  }
  if(ids.includes(p.id+'A')||ids.includes('BALCONES-AIRE')&&balconyStops.includes(p)){
    selected.push({id:p.id+'A',item:balconyVisit(p,true)})
  }
}
if(ids.includes('BALCONES-AIRE'))process.env.FLIGHT_TRIM='1'
for(const p of clubs)if(ids.includes(p.id)||ids.includes('CLUBES')||ids.includes('CLUBES-DEVOTO')&&p.barrio==='Villa Devoto'){
  selected.push({id:p.id,item:clubVisit(p)})
}
for(const p of localStops)if(ids.includes(p.id)||ids.includes('LOCALESBA')){
  selected.push({id:p.id,item:localView(p)})
}
for(const item of villaRoofs)if(ids.includes(item.lookout)||ids.includes('TEJADOS-DEVOTO'))selected.push({id:item.lookout,item})
for(const item of [...villaDoors,...villaBlocks]){
  if(ids.includes(item.lookout)||ids.includes(item.eye>2?'DEVOTO-AIRE':'JARDINES-DEVOTO'))selected.push({id:item.lookout,item})
}
for(const item of aboveRows)if(ids.includes(item.lookout)||ids.includes('CASAS-AIRE')){
  selected.push({id:item.lookout,item})
}
for(const p of rowStudies)if(ids.includes(p.id)||ids.includes('CASAS')){
  selected.push({id:p.id,item:frontageView(atlas,p)})
}
for(const p of blockStudies)if(ids.includes(p.id)||ids.includes('CUADRAS')){
  selected.push({id:p.id,item:frontageView(atlas,p)})
}
for(const p of frontageStudies)if(ids.includes(p.id)||ids.includes(p.site<0?'FACHADAS':'LOCALES')){
  selected.push({id:p.id,item:frontageView(atlas,p)})
}
selected.push(...closeViews.filter(({id})=>ids.includes('DETAILS')||ids.includes(id)))
selected.push(...metroViews.filter(({id})=>ids.includes('METROBUS')||ids.includes(id)))
selected.push(...courtyardViews.filter(({id,side})=>ids.includes(id)||ids.includes(side?'PULMONES-CALLE':'PULMONES')))
selected.push(...groveViews.filter(({id})=>ids.includes('ARBOLEDAS')||ids.includes(id)))
selected.push(...barrioViews.filter(({id,kind})=>ids.includes(['BARRIOS','AZOTEAS','PLAZAS'][kind])||ids.includes(id)))
selected.push(...roofViews.filter(({id,street})=>ids.includes(id)||ids.includes(street?'VEREDAS':'TEJADOS')))
if(tour&&corners.tour.length!==48)throw Error('Missing corner launch')
for(const p of tour?corners.tour.map(t=>t.p):corners.all){
  const id=cornerId(p)
  if(!tour&&!ids.includes(id))continue
  const item=atCorner(p)
  for(const view of changes[id]||[item.view])selected.push({id,item:{...item,view},cornerSite:p})
}
for(const {id,item,steps,p} of entrances(atlas)){
  if(ids.includes(id)||ids.includes('SUBTE')||ids.includes('SUBTE'+p.lines[0]))selected.push({id,item,accessSite:p})
  if(ids.includes(id+'S')||!p.lift&&ids.includes('STEPS'))selected.push({id:id+'S',item:steps,down:p})
}
if(process.env.ADDRESSES){
  const search=directory(atlas,unpack('doors')).search
  for(const [id,address] of Object.entries(JSON.parse(process.env.ADDRESSES))){
    const item=search(address).find(t=>t.note==='Surveyed parcel')
    if(!item)throw Error('No surveyed parcel for '+address)
    selected.push({id,item})
  }
}
const airShops=ids.includes('VIDRIERAS-AIRE'),airPizza=ids.includes('PIZZERIAS-AIRE')
const clubFlight=ids.includes('CLUBES-AIRE')||ids.includes('COMUNICACIONES-AIRE')
for(const item of clubOverlooks){
  if(ids.includes(item.lookout)||ids.includes('CLUBES-AIRE')&&item.lookout!=='CB018A'){
    selected.push({id:item.lookout,item})
  }
}
if(ids.includes('COMUNICACIONES-AIRE')){
  const approaches=[
    [-9899.60119,-1211.26882,-0.72505,-0.338,12],
    [-9947.84433,-1212.53345,0.9154,-0.421,17],
    [-9933.78732,-1219.77227,0.84883,-0.325,10],
    [-9906.88551,-1217.26371,-0.6554,-0.385,11]
  ]
  for(const [i,pose] of approaches.entries()){
    const [x,z,yaw,pitch,y]=pose
    selected.push({id:'SM'+(i+1),item:{label:'Comunicaciones',x,z,pose:{x,z,yaw,pitch,y}}})
  }
}
const marketFlight=ids.includes('MERCADOS-AIRE')
const coffeeFlight=ids.includes('CAFETERIAS-AIRE')
if(airShops||airPizza||coffeeFlight||marketFlight||clubFlight)process.env.FLIGHT_TRIM='1'
const cameras=marketFlight?readFileSync(new URL('./mercado-views.json',import.meta.url),'utf8'):
  coffeeFlight?readFileSync(new URL('./coffee-views.json',import.meta.url),'utf8'):
  airPizza?readFileSync(new URL('./pizzeria-views.json',import.meta.url),'utf8'):
  airShops?readFileSync(new URL('./store-flight-views.json',import.meta.url),'utf8'):process.env.CAMERAS||'{}'
for(const [id,[x,z,yaw,pitch,y,label]] of Object.entries(JSON.parse(cameras))){
  selected.push({id,item:{x,z,label:label||id,pose:{x,z,yaw,pitch,y}}})
}
for(const [seconds,look,tilt,label] of JSON.parse(process.env.DEPARTURES||'[]')){
  const {state}=takeoffPoint(airportViews[0].item)
  for(let i=0;i<seconds*90;i++)pilot(state,{turn:0,gas:0,lift:0},1/90,false,atlas.elevation)
  selected.push({id:seconds+'s',item:{...airportViews[0].item,label,pose:state,look,tilt,seconds}})
}
// Sample the same metre-based path and pan used by the assisted flight.
if(ids.includes('ROUTE'))for(const metres of [0,97,191,478,926,1240,1550,pathLength+80]){
  const pose=initial()
  guide(pose,metres,0,0)
  const seconds=pose.time=metres/pose.speed
  const pan=cornerPan(metres),orbit=Number(metres>pathLength)
  const look=-orbit*1.54-pan*panAngle+.034*Math.exp(-seconds*1.7)
  const tilt=-.178+.76*pose.pitch-orbit*.31-pan*(.245+.76*pose.pitch)
  const follow=pose.y<67?Math.min(20,Math.max(8,Math.hypot(pose.x,pose.z)-6)):20
  selected.push({id:Math.round(metres)+'m',item:{x:pose.x,z:pose.z,label:location(pose),pose,seconds,look,tilt,follow}})
}
if(!selected.length)throw Error('Pass site IDs or category letters.')
const B=new Batch(),common=new T.Group(),solids=[]
B.cuts=stairCuts(atlas)
const plane=process.env.DEPARTURES||ids.includes('ROUTE')?airplane():null
const aircraft=new WeakSet()
if(plane){
  common.add(plane.pivot)
  plane.pivot.traverse(node=>aircraft.add(node))
}
const airfield=airport(common,solids)
const parks=calesitas(common,solids)
const update=structures(common,solids,B.cuts,atlas.areas,atlas.elevation),sport=stadiums(common,solids)
plaza(common,B)
landmarksAndScreens(common,B,solids,atlas)
heritage(common,B,solids)
venues(common,B,atlas,solids)
belgrano(common,solids,B)
median(common,B)
B.mount(common)
const floor=new T.Group()
const streets=terrain(floor,atlas)
const movingStairs=escalators(floor,atlas)
const transitViews=selected.some(p=>/^MB\d\d$/.test(p.id))
const cars=transitViews?traffic(floor,streets):null
const buses=transitViews||selected.some(p=>p.item.bus)?colectivos(floor,atlas.buses):null
const rail=railways(floor,atlas.rail,atlas.trackside,streets,solids)
const flow=process.env.TRAFFIC?motorwayTraffic(floor,atlas,vehicleModel):null
const loaded=new Map()
const survey=new Set(atlas.tiles.map(([i,j])=>i+'_'+j))
const keys=new Set(survey)
for(const [id,part] of motorNetwork(atlas).local)if(part.pieces.length||part.items.length)keys.add(id)
const highFlight=!!process.env.HORIZON
const background=new T.Group()
let backdrop
if(highFlight){
  atlas.horizon=unpack('horizon')
  const {replacedSkyline}=await moduleFor('towers')
  backdrop=skyline(background,atlas,unpack('sky'),replacedSkyline)
  const plane=new T.PlaneGeometry(3072,3072,96,96)
  const wide=new T.PlaneGeometry(6144,6144,96,96)
  const regions=new Set(atlas.tiles.map(([x,z])=>Math.floor(x/8)+'_'+Math.floor(z/8)))
  if(!process.env.LEGACY_DISTRICTS)for(const [i,j] of JSON.parse(readFileSync('src/province-pages.json','utf8'))){
    if(selected.some(({item})=>Math.hypot((i+.5)*6144-item.x,(j+.5)*6144-item.z)<Math.min(18800,8000+level*4)))regions.add('p'+i+'_'+j)
  }
  for(const id of regions){
    const outer=id.startsWith('p'),span=outer?6144:3072
    const [i,j]=id.replace(/^p/,'').split('_').map(Number),x=(i+.5)*span,z=(j+.5)*span
    const photo=await loadImage(readFileSync(base+'/overview/'+id+'.webp'))
    const tex=createCanvas(photo.width,photo.height)
    tex.getContext('2d').drawImage(photo,0,0)
    const mesh=new T.Mesh(outer?wide:plane,new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),alphaTest:.32}))
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.82,z)
    mesh.userData.overview=true
    background.add(mesh)
  }
}
function streetScene(x,z,height){
  const active=new Set()
  const distance=id=>{
    const [i,j]=id.split('_').map(Number)
    return Math.hypot(Math.max(0,Math.abs((i+.5)*384-x)-192),Math.max(0,Math.abs((j+.5)*384-z)-192))
  }
  const near=new T.Group(),walls=[],trees=[],stateRange=Number(process.env.RANGE||(tour?98:172))
  for(const id of keys){
    const [i,j]=id.split('_').map(Number),d=distance(id)
    if(d>(highFlight?(height>845?-1:height>550?410:Number(process.env.RANGE||665)):level>2?332:stateRange))continue
    active.add(id)
    if(highFlight&&loaded.has(id)&&loaded.get(id).trim!==(height<460&&d<230))loaded.delete(id)
    if(!loaded.has(id)){
      const tile=survey.has(id)?unpack(id):[[],[],[]]
      const seed=(i+77)*338+j+89,geo=geometry(tile,atlas,seed,id,streets.get(id)||[])
      if(process.env.FLIGHT_TRIM||process.env.FLIGHT_DETAIL&&height<460&&d<245){
        if(height<60&&d<205)geo.g.add(sidewalks(tile,atlas,id))
        geo.g.add(complete(flightDetails(geo.solids,seed,undefined,id,atlas,undefined,tile)))
      }
      else if(!highFlight||height<460&&d<230)geo.g.add(details(tile,geo.solids,atlas,streets.get(id)||[],id,seed))
      loaded.set(id,{...geo,trim:height<460&&d<230,trees:[...tile[2],...tile[4]||[]]})
    }
    const o=loaded.get(id)
    near.add(o.g);walls.push(...o.solids);trees.push(...o.trees)
  }
  for(const key of loaded.keys())if(tour||loaded.size>7)loaded.delete(key)
  if(highFlight&&!process.env.LEGACY_DISTRICTS){
    const reach=districtRange(height),{mat}=districtMaterial()
    let bytes=0,faces=0,blocks=0
    for(const id of survey){
      if(!reach||distance(id)>reach||active.has(id))continue
      const block=complete(airBlock(unpack(id),atlas,id,replacedSection))
      const mesh=districtMesh(id,block,mat)
      near.add(mesh);active.add(id)
      blocks++
      faces+=block.index.length/3
      for(const a of Object.values(block))bytes+=a.byteLength
    }
    console.log('Air blocks',blocks,faces,'triangles',Math.round(bytes/1024),'KiB')
  }
  backdrop?.refresh(height,2600+Math.min(10000,height*5.1),distance,active)
  return {near,walls,trees}
}
const width=Number(process.env.VIEW_W||(tour?412:300)),height=Math.round(width*.6)
const W=width*samples,H=height*samples
const files='.geo/views'
mkdirSync(files,{recursive:true})
const pageSize=ids.includes('DETAILS')?20:24
const canvas=createCanvas(width*4,(height+25)*(process.env.FIT_ENTRANCES?6:Math.min(pageSize/4,Math.ceil(selected.length/4)))),ctx=canvas.getContext('2d')
const view=createCanvas(W,H),source=view.getContext('2d')
ctx.imageSmoothingEnabled=true
ctx.imageSmoothingQuality='high'
const cam=new T.PerspectiveCamera(54,W/H,.09,accessCheck?25:tour?205:highFlight?28000:2000),frustum=new T.Frustum()
const distantWindow=new T.Color(.091,.152,.206)
const light=new T.Vector3(-.48,.74,-.49).normalize()
const zbuffer=new Float64Array(W*H),pixels=new Uint8ClampedArray(W*H*4)
const textures=new WeakMap()
function texture(map){
  const source=map?.image?.tex||map?.image
  if(!source||!source.getContext)return
  if(!textures.has(source)){
    const w=source.width,h=source.height
    textures.set(source,{rgba:source.getContext('2d').getImageData(0,0,w,h).data,w,h})
  }
  return textures.get(source)
}
const matrix=new T.Matrix4(),meshWorld=new T.Matrix4(),projection=new T.Matrix4(),mvp=new T.Matrix4(),trans=new T.Vector4()
const sphere=new T.Sphere(),tone=new T.Color(),tint=new T.Color()
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),normal=new T.Vector3()
let points=new Float64Array(2048)
function display(o){
  if(!o.isMesh||!o.geometry.getAttribute('position'))return
  const g=o.geometry,mat=o.material,pos=g.attributes.position,uv=g.attributes.uv,colors=g.attributes.color,idx=g.index?.array
  const finish=g.attributes.finish
  const layer=finish?texture(treeBedTexture()):texture(mat.map)
  const distantShader=highFlight&&o.parent===background&&!o.userData.overview
  if(!g.boundingSphere)g.computeBoundingSphere()
  if(!g.boundingSphere||g.boundingSphere.radius<1e-5)return
  const lifted=atlas.elevation&&!o.userData.founded&&!aircraft.has(o)
  if(o.frustumCulled&&!o.isInstancedMesh){
    sphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)
    if(lifted)sphere.radius+=27
    if(!frustum.intersectsSphere(sphere))return
  }
  if(points.length<pos.count*5+15)points=new Float64Array(pos.count*5+15)
  for(let instance=0;instance<(o.isInstancedMesh?o.count:1);instance++){
    if(o.isInstancedMesh){
      if((accessCheck||tour)&&o.matrixWorld.equals(identity)){
        const row=o.instanceMatrix.array,k=instance*16
        const radius=cam.far+2*(Math.abs(row[k])+Math.abs(row[k+1])+Math.abs(row[k+2])+Math.abs(row[k+4])+Math.abs(row[k+5])+Math.abs(row[k+6])+Math.abs(row[k+8])+Math.abs(row[k+9])+Math.abs(row[k+10]))+12
        if(Math.abs(row[k+12]-cam.position.x)>radius||Math.abs(row[k+14]-cam.position.z)>radius)continue
      }
      o.getMatrixAt(instance,matrix)
      meshWorld.multiplyMatrices(o.matrixWorld,matrix)
      sphere.copy(g.boundingSphere).applyMatrix4(meshWorld)
      if(lifted){
        sphere.center.y+=heightAt(sphere.center.x,sphere.center.z)
        sphere.radius+=Math.min(25,sphere.radius*.075)
      }
      if(!frustum.intersectsSphere(sphere)||sphere.center.distanceTo(cam.position)>Math.min((highFlight?3700:1100)+sphere.radius,Math.max(222,sphere.radius*H*4)))continue
      if(o.instanceColor)o.getColorAt(instance,tone)
      else tone.copy(mat.color||new T.Color())
    }else{
      meshWorld.copy(o.matrixWorld)
      tone.set(mat.color||0xffffff)
    }
    mvp.multiplyMatrices(projection,meshWorld)
    for(let j=0;j<pos.count;j++){
      trans.set(pos.getX(j),pos.getY(j),pos.getZ(j),1)
      if(lifted){
        trans.applyMatrix4(meshWorld)
        trans.y+=heightAt(trans.x,trans.z)
        trans.applyMatrix4(projection)
      }else trans.applyMatrix4(mvp)
      const z=1/trans.w,k=j*5
      points[k]=(trans.x*z+1)*W/2;points[k+1]=(1-trans.y*z)*H/2;points[k+2]=z
      if(layer&&uv&&(!finish||finish.getX(j)===11)){
        points[k+3]=uv.getX(j)*z;points[k+4]=(1-uv.getY(j))*z
      }
    }
    for(let j=0;j<Math.min(idx?.length??pos.count,g.drawRange.count);j+=3){
      const A=idx?idx[j]:j,D=idx?idx[j+1]:j+1,E=idx?idx[j+2]:j+2
      const ia=A*5,ib=D*5,ic=E*5
      const za=points[ia+2],zb=points[ib+2],zc=points[ic+2]
      // Clip triangles straddling the eye, especially road surfaces. Keep
      // perspective-correct texture coordinates on the new near-plane edge.
      if(za>0&&zb>0&&zc>0&&Math.max(za,zb,zc)<=11.11)triangle(A,D,E,ia,ib,ic)
      else if(za>0&&za<=11.11||zb>0&&zb<=11.11||zc>0&&zc<=11.11){
        let next=pos.count*5
        const polygon=[]
        for(const [p,q] of [[ia,ib],[ib,ic],[ic,ia]]){
          const pz=points[p+2],qz=points[q+2],inside=pz>0&&pz<=11.11
          if(inside)polygon.push(p)
          if(inside===(qz>0&&qz<=11.11)||!Number.isFinite(pz+qz))continue
          const t=(1/11.11-1/pz)/(1/qz-1/pz)
          for(let i=0;i<5;i++)points[next+i]=11.11*(points[p+i]*(1-t)/pz+points[q+i]*t/qz)
          polygon.push(next)
          next+=5
        }
        for(let i=2;i<polygon.length;i++)triangle(A,D,E,polygon[0],polygon[i-1],polygon[i])
      }
    }
    function triangle(A,D,E,ia,ib,ic){
      const tex=finish&&finish.getX(A)!==11?null:layer
      const za=points[ia+2],zb=points[ib+2],zc=points[ic+2]
      const x=points[ia],y=points[ia+1],u=points[ib],v=points[ib+1],s=points[ic],t=points[ic+1]
      const lo=Math.max(0,Math.ceil(Math.min(x,u,s))),hi=Math.min(W-1,Math.floor(Math.max(x,u,s)))
      if(lo>hi)return
      const low=Math.max(0,Math.ceil(Math.min(y,v,t))),high=Math.min(H-1,Math.floor(Math.max(y,v,t)))
      if(low>high)return
      const det=(v-t)*(x-s)+(s-u)*(y-t)
      if(Math.abs(det)<.00001||det>0&&mat.side!==T.DoubleSide)return
      a.fromBufferAttribute(pos,A).applyMatrix4(meshWorld)
      b.fromBufferAttribute(pos,D).applyMatrix4(meshWorld)
      c.fromBufferAttribute(pos,E).applyMatrix4(meshWorld)
      normal.crossVectors(b.sub(a),c.sub(a)).normalize()
      let gain=mat.isMeshBasicMaterial?1:.59+.545*Math.max(0,normal.dot(light))+.153*normal.y
      tint.copy(tone)
      if(colors&&mat.vertexColors)tint.multiply(new T.Color().fromBufferAttribute(colors,A))
      // Approximate the integrated window colour of the distant shader.
      if(g.attributes.airSpan&&normal.y<.15&&g.attributes.airSpan.getX(A)<128)tint.lerp(distantWindow,.25125)
      if(distantShader){
        if(normal.y>.5)gain*=.87
        else tint.lerp(distantWindow,.25125)
      }
      tint.multiplyScalar(gain).convertLinearToSRGB()
      const R=tint.r,G=tint.g,BL=tint.b
      for(let Y=low;Y<=high;Y++)for(let X=lo;X<=hi;X++){
        const m=((v-t)*(X-s)+(s-u)*(Y-t))/det
        if(m<0||m>1)continue
        const n=((t-y)*(X-s)+(x-s)*(Y-t))/det,r=1-m-n
        if(n<0||r<0)continue
        const z=za*m+zb*n+zc*r,at=Y*W+X
        if(z<=zbuffer[at])continue
        const k=at*4
        if(tex&&uv){
          const U=(points[ia+3]*m+points[ib+3]*n+points[ic+3]*r)/z,V=(points[ia+4]*m+points[ib+4]*n+points[ic+4]*r)/z
          const texU=mat.map.wrapS===T.RepeatWrapping?U-Math.floor(U):U
          const texV=mat.map.wrapT===T.RepeatWrapping?V-Math.floor(V):V
          const i=(Math.min(tex.w-1,Math.max(0,Math.floor(texU*tex.w)))+tex.w*Math.min(tex.h-1,Math.max(0,Math.floor(texV*tex.h))))*4
          if(tex.rgba[i+3]<(mat.alphaTest?mat.alphaTest*255:85))continue
          if(o.userData.overview){
            const slant=Math.hypot(1,(2*X-W)/H*.5095,(2*Y/H-1)*.5095)/z
            if(slant<652.5)continue
          }
          pixels[k]=tex.rgba[i]*R;pixels[k+1]=tex.rgba[i+1]*G;pixels[k+2]=tex.rgba[i+2]*BL
        }else{
          pixels[k]=R*255;pixels[k+1]=G*255;pixels[k+2]=BL*255
        }
        if(process.env.DEBUG_CENTER&&X===Math.floor(W/2)&&Y===Math.floor(H/2)&&z>.12){
          const e=meshWorld.elements
          console.log(g.type,g.attributes.finish?'pavement':'',tone.getHexString(),e.slice(0,12).map(v=>+v.toFixed(2)).join(','),'at',e.slice(12,15).map(v=>v.toFixed(2)).join(','),'depth',(1/z).toFixed(3))
        }
        zbuffer[at]=z
      }
    }
  }
}

const identity=new T.Matrix4()
let page=1
for(const [n,{item,id,accessSite,down,cornerSite}] of selected.entries()){
  const {state}=atlasPoint(item,level,atlas)
  if(item.pose)Object.assign(state,item.pose)
  const {near,walls,trees}=streetScene(state.x,state.z,state.y)
  const [fromX,fromZ]=[state.x,state.z]
  if(item.pose){} 
  else if(level<2)clearStreet(state,item,p=>!!(hit(p,solids)||hit(p,walls,atlas.elevation)||trunkInView(p,trees)))
  else while(hit(state,solids)||hit(state,walls,atlas.elevation))state.y+=12
  for(let i=0;i<85;i++)update(state,i===0)
  sport(state)
  parks(Number(process.env.RIDE_TIME||0),state)
  airfield(Number(process.env.TRAFFIC||0),state,item.seconds===undefined)
  flow?.(Number(process.env.TRAFFIC),state)
  movingStairs(Number(process.env.STEP_TIME||0),state)
  rail.focus(item.train,0)
  rail(Number(process.env.RAIL_TIME||0),state)
  buses?.focus(item.bus,0)
  const time=Number(process.env.BUS_TIME||0)
  const coaches=buses?.update(time,state,undefined,transitViews)
  cars?.(time,state,coaches,()=>true,true)
  cam.rotation.set(level<2||item.pose?state.pitch:-.474,-state.yaw,0,'YXZ')
  const elevation=heightAt(state.x,state.z)
  cam.position.set(state.x,elevation+state.y,state.z)
  if(plane){
    plane.pivot.visible=item.seconds!==undefined
    if(plane.pivot.visible){
      if(hit(state,solids)||hit(state,walls,atlas.elevation))throw Error('Aircraft collision at '+item.seconds)
      plane.display(item.seconds,state,false)
      plane.pivot.position.y+=elevation
      cam.rotation.set(item.tilt,-state.yaw-item.look,-state.bank*.115,'YXZ')
      const d=item.follow??20
      cam.position.copy(plane.pivot.position).add(new T.Vector3(0,.186*d,d).applyQuaternion(cam.quaternion))
    }
  }
  cam.updateMatrixWorld(true)
  projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  frustum.setFromProjectionMatrix(projection)
  zbuffer.fill(0)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const k=(y*W+x)*4,g=y/H-.5-Math.tan(cam.rotation.x)
    pixels[k]=highFlight?197:g>0?164:177+105*g;pixels[k+1]=highFlight?220:g>0?168:214+86*g;pixels[k+2]=highFlight?236:g>0?148:243;pixels[k+3]=255
  }
  for(const scene of [near,common,floor,background]){
    scene.updateMatrixWorld(true)
    scene.traverse(o=>{if(o.isLOD&&o.autoUpdate)o.update(cam)})
    scene.traverseVisible(display)
  }
  for(const item of surveys)await drawSurvey(item)
  if(highFlight){
    const density=.00112/(1+Math.max(0,state.y-65)*.0043)
    for(let i=0;i<zbuffer.length;i++){
      if(!zbuffer[i])continue
      const haze=1-Math.exp(-Math.pow(density/zbuffer[i],2))
      for(let j=0;j<3;j++)pixels[i*4+j]+=([197,220,236][j]-pixels[i*4+j])*haze
    }
  }
  near.clear()
  // Corner stops are in different barrios. Do not retain unrelated
  // districts or their large CPU texture copies between renders.
  if(tour||n%6===5)globalThis.gc?.()
  const left=(n%4)*width,top=Math.floor(n%pageSize/4)*(height+25)
  source.putImageData(new ImageData(pixels,W,H),0,0)
  ctx.drawImage(view,left,top,width,height)
  ctx.fillStyle='#18334a';ctx.fillRect(left,top+height,width,25)
  ctx.font='13px Arial';ctx.fillStyle='#ffffff';ctx.fillText(id+' '+item.label,left+8,top+height+17,width-16)
  const veryNear=zbuffer.reduce((k,z)=>k+(z>.42?1:0),0)/W/H
  if(cornerSite){
    const p=cornerSite
    const scores=[p.first,p.second].map(arm=>{
      const b=board(p,arm)
      let visible=0
      for(const u of [-.41,-.2,0,.2,.41])for(const v of [-.14,0,.14]){
        trans.set(b.x+b.dx*b.width*u,heightAt(p.x,p.z)+b.y+v,b.z+b.dz*b.width*u,1).applyMatrix4(projection)
        const ix=Math.floor((1+trans.x/trans.w)*W/2),iy=Math.floor((1-trans.y/trans.w)*H/2)
        if(ix>=0&&ix<W&&iy>=0&&iy<H&&Math.abs(1/zbuffer[iy*W+ix]-trans.w)<.18)visible++
      }
      return visible
    })
    console.log('Pair',id,scores.join('/'),'of 15/15')
    if(tour&&(scores.some(n=>n<15)||Math.hypot(fromX-state.x,fromZ-state.z)>.02||veryNear>.08))process.exitCode=1
  }
  if(accessCheck&&down){
    // Probe the sloping treads at three depths. The stepped surface and
    // moving combs can sit at different heights at the same coordinate.
    const p=down,dx=Math.cos(p.angle),dz=-Math.sin(p.angle)
    let visible=0
    for(const distance of [.79,2.55,4.36])for(const v of [-.51,-.25,.24,.51]){
      const u=-2.79+distance
      const x=p.x+u*dx-v*dz,z=p.z+u*dz+v*dx
      trans.set(x,heightAt(x,z)+.17-3.23*distance/5.58,z,1).applyMatrix4(projection)
      const ix=Math.round((1+trans.x/trans.w)*W/2),iy=Math.round((1-trans.y/trans.w)*H/2)
      if(ix>=0&&ix<W&&iy>=0&&iy<H&&Math.abs(1/zbuffer[iy*W+ix]-trans.w)<.87)visible++
    }
    console.log('Treads',id,visible,'of 12')
  }
  if(accessCheck&&accessSite){
    // Project a 5×3 grid inside each entrance panel. Compare with the
    // rendered depth of scenery in front, including other props and signs.
    const p=accessSite,ang=p.lift?p.a:p.angle,dx=Math.cos(ang),dz=-Math.sin(ang)
    let visible=0
    for(const u of [-.69,-.34,0,.34,.69])for(const h of [-.124,0,.124]){
      const along=p.lift?u:-3.204,across=p.lift?1.118:u
      const x=p.x+along*dx-across*dz,z=p.z+along*dz+across*dx
      trans.set(x,heightAt(x,z)+(p.lift?2.979:2.57)+h,z,1).applyMatrix4(projection)
      const ix=Math.round((1+trans.x/trans.w)*W/2),iy=Math.round((1-trans.y/trans.w)*H/2)
      if(ix>=0&&ix<W&&iy>=0&&iy<H&&Math.abs(1/zbuffer[iy*W+ix]-trans.w)<.23)visible++
    }
    console.log('Panel',id,visible,'of 15')
    if(process.env.FIT_ENTRANCES){
      const change=Math.hypot(state.x-fromX,state.z-fromZ)
      if(visible===15&&change<.01&&veryNear<.035){
        console.log('Fitted',id,JSON.stringify([state.x,state.z]))
      }else{
        const alternatives=p.lift?
          [[1.93,5.53],[-1.3,5.25],[0,5.2],[3.18,6],[.71,4.68],[-3,6.17],[1,6.72],[-.5,4.6]]:
          [[8.1,2.95],[7.57,3.5],[7.11,4.78],[8.49,1.47],[8.17,.45],[7.9,2.02],[7.66,5.15],[8.11,-1.22],[9.28,2.76],[7.05,6.42],[7.71,-2.81],[8.72,.14],[8.02,-3.45],[9.36,4.17],[9.6,-1.17],[6.1,2.6],[6.5,3.8],[6.5,1],[6.25,-1.5],[7.3,-4.1],[7.7,7.3],[8.9,6.2]]
        if(!p.lift)for(const across of [8.4,9.8,11.5,-5.5,-7.5,1,4.5,7.5,-1.1])
          for(const along of [9.6,7.1,10.8,6.2,12.4,5.7])alternatives.push([along,across])
        const j=selected[n].trial||0
        if(j<alternatives.length){
          const [u,v]=alternatives[j]
          const a=p.lift?u:-u,b=p.lift?v:v*p.side
          const eyeX=+(p.x+a*dx-b*dz).toFixed(2),eyeZ=+(p.z+a*dz+b*dx).toFixed(2)
          const focus=p.lift?0:1.46
          const view=[eyeX,eyeZ,Math.atan2(p.x-eyeX-focus*dx,eyeZ-p.z-focus*dz),.021]
          selected.splice(n+1,0,{id,item:{...item,view},accessSite:p,trial:j+1})
        }else console.log('Unresolved',id)
      }
    }
  }
  if(process.env.VERIFY_VIEWS&&veryNear>.4)process.exitCode=1
  console.log(id,'shift',Math.hypot(fromX-state.x,fromZ-state.z).toFixed(2),'altitude',state.y,'close pixels',veryNear.toFixed(3))
  if(n%pageSize===pageSize-1||n===selected.length-1){
    writeFileSync(files+'/'+(process.env.GROUP||(tour?'Esquinas':'sites'))+'-'+level+'-'+page+'.png',canvas.toBuffer('image/png'))
    ctx.clearRect(0,0,canvas.width,canvas.height)
    page++
  }
}
