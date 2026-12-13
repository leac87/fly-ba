// Injected into the separate startup series only. Each label measures the
// elapsed interval ending at the named boundary on the main thread.
const stages={
  'main.ts':[
    ['async function run(){','Module entry',true],
    ['data.corners=corners','Initial archives'],
    ['prepareMap(data)','Decode setup and frame yield'],
    ['const {solids,render,busFocus','Navigation map'],
    ['far.length=0','Compilation dispatch'],
    ['if(!entry)await warm(initial())','Release inputs and prepare HUD'],
    ['let scout=false,','Warmup complete']
  ],
  'world.ts':[
    ['prepareVenues(data)','WebGL, atmosphere and terrain shader'],
    ['const roads=terrain(city,data)','Venue and survey setup'],
    ['const pavement=city.children','Pavement buffers'],
    ['const animateCity=landmarksAndScreens','Airport, water and buses'],
    ['venues(city,batch,data,solids)','Landmarks and screens'],
    ['const buildings=structures','Venues and stadiums'],
    ['heritage(city,batch,solids)','Structures'],
    ['belgrano(city,solids,batch)','Landmark towers and Congress'],
    ['const survey=surveyMeshes','Belgrano'],
    ['streets(city,batch)','Survey meshes'],
    ['const flags=plaza','Street props'],
    ['const railwayTraffic=railways','Plaza and traffic'],
    ['const stream=sectors','Railways'],
    ['batch.mount(city,true,true,288,1500)','Sector manager and skyline'],
    ['const plane=airplane()','Mount static batches'],
    ['setTerrain?.(city)','Aircraft and scene graph'],
    ['const quality=new FlightResolution()','Terrain binding and bounds'],
    ['const programs=renderer.compileAsync','Drawing buffer setup'],
    ['firstDraw=false;primeViews(s)','First update and camera'],
    ['firstDraw=false;primeViews(s)','Prime four bearings',true]
  ],
  'heritage.ts':[
    ['  devotoSchool(group)','Colegio'],
    ['  avenueLandmarks(group)','Devoto school'],
    ['  congress(b,solids)','Avenue landmarks']
  ],
  'displays.ts':[
    ['const tex=paint(size*cols,size*rows,c=>{','Avenue geometry before windows'],
    ['windowAtlas=tex','Shop window atlas']
  ],
  'ground.ts':[
    ['const port=data.port,submerged','Ground backing, viaducts and fringe'],
    ['for(const p of data.blocks){','Shore, paths and busways'],
    ['for(const p of data.parks){','Block polygons'],
    ['for(const [ri,[id,type,,,,,...p]]','Parks and land use'],
    ['for(const [ri,[id,type,low,high,dir,cycle,...p]]','Road index'],
    ['for(const surface of [...foundations,...sheets.values()])','Roads and cuts']
  ],
  'sectors.ts':[
    ['nearby.forEach((id,i)=>{','Request and decode starting tiles'],
    ['    dirty=true\n  }\n  function update(s:State){','Assemble starting tiles']
  ]
}
export function startupStages(code,id,inject){
  // Historical captures still use a single scene builder. In the streamed
  // version the local renderer and the city builder have distinct probes.
  const file=id.split('/').at(-1)
  let list=stages[file]
  if(file==='main.ts'&&code.includes('if(city)await connect(city)')){
    list=[...list.slice(0,2),['if(pack)complete(mapSteps(data))','Decode setup and frame yield'],
      ['const {solids,render,busFocus','Renderer setup'],...list.slice(4,-1),
      ['if(city)await connect(city)','Warmup complete',true]]
  }
  if(file==='world.ts'&&code.includes('export function flightRenderer')){
    list=[['const plane=airplane()','WebGL and atmosphere'],['const screens=corrientes','Aircraft and terrain shader'],
      ['const finishStreets=avenue','Corrientes'],['const flags=plaza','Street props'],
      ['setTerrain(city)','Plaza, traffic and batches'],['const quality=new FlightResolution()','Terrain binding and bounds'],
      ['const programs=renderer.compileAsync','City terrain binding'],...list.slice(-2)]
  }
  if(file==='citywide.ts'){
    const world=stages['world.ts']
    list=[['yield* indexSites(data)','Navigation map'],['prepareVenues(data)','Place index'],
      ['const roads=yield* terrainSteps','Venue and survey setup'],...world.slice(2,5),
      ['const buildings=yield* structureSteps','Venues and stadiums'],...world.slice(6,8),['const survey=yield* surveyMeshes','Belgrano'],
      ['const flow=motorwayTraffic','Survey meshes'],['const railwayTraffic=yield* railwaySteps','Motorways and escalators'],
      ['const backdrop=yield* skylineSteps','Railways'],['const stream=sectors','Skyline'],
      ['batch.mount(city,true,true,288,1500)','Sector manager']]
  }
  if(!list||!id.includes('/src/'))return code
  for(const [anchor,name,after] of list){
    const stamp='window.B.tick('+JSON.stringify(name)+');'
    code=inject(code,anchor,after?anchor+';'+stamp:stamp+anchor)
  }
  if(id.endsWith('/src/displays.ts')){
    const start=code.includes('grain(c,i)')?'grain(c,i)':'for(let n=0;n<5600;n++){'
    code=inject(code,start,'window.B.part();'+start)
    code=inject(code,'const shade=c.createLinearGradient(0,0,0,320)',"window.B.part('Window grain');const shade=c.createLinearGradient(0,0,0,320)")
  }
  if(id.endsWith('/src/ground.ts')){
    for(const [anchor,stage] of [
      ['motor.excavate.apply(surface)','Excavation'],
      ['if(data.elevation)refineGrade(surface,data.elevation,floor)','Grade refinement'],
      ['const mesh=surface.mesh(mat)','Buffer construction'],
      ['mesh.geometry.computeBoundingSphere()','Bounding spheres']
    ]){
      code=inject(code,anchor,'window.B.part();'+anchor+';window.B.part('+JSON.stringify(stage)+')')
    }
  }
  return code
}
export function startupStats(t){
  const rows=[...t.startup,['First visible submission',t.first]]
  let previous=0
  const stages=rows.map(([name,end])=>{
    if(!Number.isFinite(end)||end<previous)throw Error('Invalid startup timing for '+name)
    const ms=end-previous
    previous=end
    return {name,ms,end}
  })
  return {stages,terrain:t.terrain,firstInput:t.firstInteractionMs,init:t.init,first:t.first}
}
