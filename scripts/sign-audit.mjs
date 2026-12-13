// Compare the actual placement plan against the directory. This deliberately
// excludes custom hand-lettering, transit furniture, street and house numbers.
import {createServer} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {counterIndex} from './counter-index.mjs'
import {flightShopSurvey} from './flight-shops.mjs'
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
const load=name=>server.ssrLoadModule('/src/'+name+'.ts')
const {bankSides,banks}=await load('bancos')
const {supermercados,superAliases}=await load('supermercados')
const matched=new Map(supermercados.map(p=>[p.site,p]))
const {layoutFrontages,layoutRows,customZone}=await load('fronts')
const {localStops}=await load('shop-register')
const {branchRecords,branchRecord}=await load('restaurant-branches')
const splitTrees=process.env.SIGN_REPORT?(await load('sectors')).separateTrees:null
const trees={}
const {simplify,districtAt}=await load('atlas')
const {terraces}=await load('terraces')
const {stages}=await load('carteleras')
const {iceStops,sharedParlor}=await load('heladerias')
const {shopTag,merchandise}=await load('shops')
const {localProfile}=await load('local-shops')
const {pharmacyFronts}=await load('boticas')
await server.close()
const data=process.env.FLY_OUTPUT||'public/metro'
const unpack=name=>JSON.parse(gunzipSync(readFileSync(data+'/'+name+'.bin')))
const atlas=unpack('index'),out=[],metrics={},skips={},totals={}
atlas.corners=unpack('corners')
const writeFlight=process.argv.includes('--flight-shops')
const airborne=writeFlight||process.argv.includes('--check-flight')?flightShopSurvey(atlas,pharmacyFronts):undefined
const batch=new Proxy({},{get:()=>()=>{}})
const add=(counter,name,n=1)=>counter[name]=(counter[name]||0)+n
const seen=new Set(),generic={},seated=new Set(),matchingFaces=new Map()
const venuePlates=new Set(),venueBarrios=new Set()
let alvear=false
const descriptive=[]
const registered=[],pending=new Map(localStops.map(p=>[p.id,p]))
let numbered=0
let tables=0,joinedReturns=0,lobbies=0
const counters={},barrios=new Set(),branches=new Set(),selected=[]
function countShop(kind,id,x,z,w){
  const barrio=districtAt(atlas,x,z)?.[0]
  if(barrio)barrios.add(barrio)
  const item=counters[kind]??={all:0,named:0}
  item.all++
  if(id>=0){
    if(branches.has(id))throw Error('Duplicate shop window at '+id)
    branches.add(id)
    item.named++
    selected.push([id,kind,barrio,w])
  }
}
for(const [i,j] of atlas.tiles){
  const key=i+'_'+j,tile=unpack(key),rows=tile[1]
  if(splitTrees){
    splitTrees(tile,atlas,key)
    trees[key]=tile[2].map(([x,z])=>[Math.round(x*50),Math.round(z*50)])
  }
  const {signs}=layoutFrontages(batch,rows,atlas,[],key,[],undefined,countShop)
  airborne?.collect(key,signs,Array.from(layoutRows(rows,atlas,key)))
  for(const s of signs){
    if(!s.art||s.site===undefined||!s.name)continue
    if(s.site===-1&&s.name==='Teatro Presidente Alvear'&&key==='-3_0')alvear=true
    if(s.site<0)continue
    if(venuePlates.has(s.site))throw Error('Duplicate principal venue plate '+s.site)
    venuePlates.add(s.site)
    const barrio=districtAt(atlas,s.x,s.z)?.[0]
    if(barrio)venueBarrios.add(barrio)
  }
  // Four trade candidates belong to existing businesses. Verify both
  // the principal entrance and the continuation before dropping a trade.
  for(const r of rows){
    if(r[10]==='81-050-011B'&&r[7]===662&&r[2]===2159&&r[12]===6189){
      const near=signs.filter(s=>Math.hypot(s.x+11479.75,s.z+359.75)<5)
      const left=near.find(s=>s.name==='Anva Natural'),right=near.find(s=>s.site===31142&&s.shopBay)
      if(!left||!right||right.z>=left.z||!near.some(s=>s.name==='3096')||near.some(s=>s.surveyBay!==undefined))
        throw Error('Check the shops on either side of Chivilcoy 3096')
      lobbies++
    }
    if(r[10]==='71-009-010A'&&r[0]===-42582&&r[1]===-4988&&r[12]===6399){
      const extra=signs.filter(s=>s.returnOf===8390&&s.name==='Simmons')
      if(extra.length!==1||Math.hypot(extra[0].x-r[0]/4,extra[0].z-r[1]/4)>.61||
        !signs.some(s=>s.site===8390&&s.name==='Simmons'&&s.shopBay)||
        signs.some(s=>s.surveyBay!==undefined&&Math.hypot(s.x-r[0]/4,s.z-r[1]/4)<2))
        throw Error('Check the two Simmons signs on Beiró')
      joinedReturns++
    }
    if(r[10]==='36-128-039'&&r[7]===1130&&r[6]===-1&&r[12]===1643){
      const row=signs.filter(s=>s.boedo&&s.site!==undefined)
      if(r[5]!==821||!row.some(s=>s.site===14486&&s.boedo==='martinez')||
        !row.some(s=>s.site===20540&&s.boedo==='pigmento')||!row.some(s=>s.site===20551&&s.boedo==='shoes')||
        signs.some(s=>s.surveyBay!==undefined&&Math.hypot(s.x-r[0]/4,s.z-r[1]/4)<2))throw Error('Check the shop row on Boedo')
      joinedReturns++
    }
    if(r[10]==='87-009B-022A'&&r[0]===-50805&&r[4]===33){
      if(!signs.some(s=>s.site===26459&&s.name==='Coto'&&s.shopBay&&Math.abs(s.a)<.01)||
        signs.some(s=>s.surveyBay!==undefined&&Math.hypot(s.x+12701.25,s.z-978.25)<3.1))
        throw Error('Check the chamfer at Lope de Vega 2503')
      joinedReturns++
    }
    if(r[10]!=='48-132-001'||r[7]!==1345||r[6]>=0||!(r[12]&1))continue
    const near=s=>Math.hypot(s.x-r[0]/4,s.z-r[1]/4)<2.25
    if(!signs.some(s=>s.site===12215&&s.name==='Tienda de Café')||
       !signs.some(s=>near(s)&&s.name==='2101')||
       signs.some(s=>near(s)&&s.surveyBay!==undefined))throw Error('Check the corner of Directorio and Camacuá')
    joinedReturns++
  }
  const actual=new Map()
  for(const s of signs){
    const store=matched.get(s.site)
    if(store&&s.name===store.label){
      if(store.cell!==key||Math.hypot(store.x-s.x,store.z-s.z)>Math.max(1.6,store.w/4)||
        Math.abs(store.a-s.a)>.001||!s.width||s.h<.3)throw Error('Bad supermarket sign '+store.id)
      if(store.site<0)registered.push([store.id,s.x,s.z,s.a,s.width,s.y,s.h,'branch',s.name])
      matched.delete(store.site)
    }
    if(s.surveyDoor){
      if(s.site!==-1||!/^\d+$/.test(s.name)||s.h>=.3)throw Error('Invalid address plate')
      numbered++
    }
    if(s.localCode){
      const p=pending.get(s.localCode)
      if(!p||p.name!==s.name||s.site!==-1||s.width<=0||s.h<.3||!s.shopBay||
         Math.hypot(p.x-s.x,p.z-s.z)>1.25)throw Error('Invalid storefront '+s.localCode)
      registered.push([p.id,s.x,s.z,s.a,s.width,s.y,s.h,'local',p.name])
      pending.delete(p.id)
      continue
    }
    if(s.surveyBay!==undefined){
      if(s.site!==-1||s.name!==s.card?.line||!s.name||s.width<=0)throw Error('Invalid trade lettering')
      const barrio=districtAt(atlas,s.x,s.z)?.[0]||'Outside simplified boundary'
      const t=totals[barrio]??=[0,0,0,0,0,0]
      t[5]++
      descriptive.push(['trade '+key+' '+s.name,s.x,s.z,s.a,s.width,s.y,s.h,'trade'])
      continue
    }
    if(!(s.site>=0)||s.h<.3)continue
    if(!s.name?.trim()||!Number.isFinite(s.width+s.h+s.x+s.y+s.z+s.a)||s.width<.1)throw Error('Invalid sign '+s.site)
    const prev=actual.get(s.site)
    if(!prev||s.width*s.h>prev.width*prev.h)actual.set(s.site,s)
    if(prev)add(metrics,'additional plates')
  }
  for(const [x,z,a,w,kind,,id,,h,,parcel] of rows){
    if(id<0||atlas.redirects[id]!==undefined)continue
    if(seen.has(id))throw Error('duplicate '+id)
    seen.add(id)
    const [,,category,name,address,source]=atlas.places[id]
    const s=actual.get(id)
    const district=districtAt(atlas,x/4,z/4)?.[0]||'Outside simplified boundary'
    const t=totals[district]??=[0,0,0,0,0,0]
    t[0]++
    if((id===25265||id===25266)&&s)throw Error('Museum ship has a duplicate shop at '+id)
    if(!s){
      add(skips,customZone(x/4,z/4)?'custom zones':category)
      if(process.env.LIST_SKIPS)console.log('skip',id,name,category,h,w)
      continue
    }
    add(metrics,'signed');t[1]++
    if(s.subtitle?.startsWith('PISO '))add(metrics,'upper-floor plate')
    if(s.cafe)add(metrics,'historic café')
    if(terraces[id]&&!process.env.SIGN_REPORT){
      if(!s.shopBay)throw Error('Stale terrace '+id)
      const [width,door]=s.shopBay
      const rows=terraces[id]
      for(let j=1;j<rows.length;j+=2){
        const center=rows[j]/100
        if(Math.abs(center)>width/2-.93||Math.abs(center-door)<1.68)throw Error('Terrace entrance clearance '+id)
        tables++
      }
      seated.add(id)
    }
    if(s.brand){add(metrics,'brand-specific');t[2]++}
    if(s.brand&&parcel&&/\d/.test(address)){
      const key=[s.brand,parcel,simplify(address)].join('/')
      if(!matchingFaces.has(key))matchingFaces.set(key,[])
      matchingFaces.get(key).push(id)
    }
    if(source===1){add(metrics,'school');t[3]++}
    if(source>=5){add(metrics,'retail matches');t[4]++}
    const finish=localProfile(s.brand)?.finish??merchandise(simplify(shopTag(name,category,atlas.kinds[kind])),category)
    if(!s.school&&s.h===.91)add(generic,finish)
    out.push([id,s.x,s.z,s.a,s.width,s.y,s.h,category,s.name,address,h,s.brand,finish,district,s.shopBay])
  }
}
if(matched.size)throw Error('Missing supermarket signs '+[...matched.keys()].join(' '))
const expected=atlas.places.reduce((n,p,i)=>n+Number(p.length>=10&&atlas.redirects[i]===undefined),0)
if(seen.size!==expected)throw Error('directory and tile record counts differ')
console.log('Windows',counters,'Named',branches.size,'Barrios',barrios.size)
if(process.env.COUNTER_REPORT)writeFileSync(process.env.COUNTER_REPORT,JSON.stringify(selected))
console.log('Directory placements',seen.size,'Generated signs',metrics,'Omissions',skips,'Retail window styles',{...generic})
// Compare the principal name plates after fitting, including adjacent sectors.
// Parallel walls within 63 cm and a shared vertical range are potential
// collisions. The tolerance allows for the quarter-metre survey quantisation.
const grid=new Map(),conflicts=[]
for(const row of out.concat(descriptive,registered)){
  const [id,x,z,a,w,y,h,kind]=row
  if(kind==='fuel')continue
  const i=Math.floor(x/14),j=Math.floor(z/14)
  for(let ix=i-1;ix<=i+1;ix++)for(let iz=j-1;iz<=j+1;iz++){
    for(const q of grid.get(ix+'_'+iz)||[]){
      if(Math.cos(q[3]-a)<.981||Math.abs(y-q[5])>=(h+q[6])*.5)continue
      const u=q[1]-x,v=q[2]-z
      const depth=u*Math.sin(a)+v*Math.cos(a)
      const span=u*Math.cos(a)-v*Math.sin(a)
      if(Math.abs(depth)<.63&&(q[4]+w)*.5-Math.abs(span)>.1)conflicts.push([id,q[0]])
    }
  }
  const key=i+'_'+j
  if(!grid.has(key))grid.set(key,[])
  grid.get(key).push(row)
}
console.log('Descriptive trade panels',descriptive.length,'Potential principal plate collisions',conflicts.length)
const renamed=localStops.filter(p=>p.tradePanel).length
console.log('Locales',localStops.length,'new supermarket names',registered.length-localStops.length,'replacing trade panels',renamed,'other numbered doors',numbered)
if(pending.size||numbered!==10570)throw Error('Inspect storefronts '+[...pending.keys()].join(' '))
if(!process.env.SIGN_REPORT){
  console.log('Terrace fronts',seated.size,'tables',tables)
  if(seated.size!==Object.keys(terraces).length)throw Error('Unmatched terrace position')
}
// Abasto's two side streets and one stray pin across Anchorena formerly
// carried eight automatic signs. The custom window art has its own audit.
for(const id of [5578,20241,20245,20250,20252,35562,38830,42929]){
  if(!seen.has(id)||out.some(row=>row[0]===id))throw Error('Check Abasto sign '+id)
}
// The 41 duplicate branch descriptions remain in the source directory.
// Require their actual restaurant and check the seven named street faces.
const boards=new Map(out.map(r=>[r[0],r[8]]))
let sharedBranches=0
for(const [id,primary,,,role] of branchRecords){
  if(!branchRecord(atlas,id))throw Error('Check restaurant directory pair P'+id)
  if(boards.get(role==='main'?id:primary)!=="McDonald's")throw Error('Missing restaurant P'+primary)
  if(role==='window'){
    if(boards.has(id))throw Error('Duplicate restaurant P'+id)
    sharedBranches++
  }else if(boards.get(id)!=="McDonald's")throw Error('Street name on restaurant P'+id)
}
const iceAliases=[[32034,22339],[30752,2914],[30154,8540]]
for(const [id,p] of bankSides){
  if(!seen.has(id)||boards.has(id)||p.main&&!boards.has(p.main)&&!bankSides.has(p.main))
    throw Error('Duplicate bank listing '+id)
}
for(const [id,p] of banks)if(id>0&&!boards.has(id))throw Error('Missing public sign '+p.id)
const duplicateListings=[[15425,28188],[17146,36720],...iceAliases,...superAliases]
for(const [old,primary] of duplicateListings)if(!seen.has(old)||boards.has(old)||!boards.has(primary))throw Error('Duplicate directory sign '+old)
for(const [old,primary] of iceAliases)if(sharedParlor(atlas,old)?.site!==primary)throw Error('Wrong heladería redirect '+old)
for(const p of iceStops){
  const plate=out.find(([id])=>id===p.site)
  if(!plate||Math.hypot(plate[1]-p.x,plate[2]-p.z)>.91||Math.cos(plate[3]-p.a)<.995)
    throw Error('Missing heladería or wrong wall '+p.code)
}
console.log('Heladerías',iceStops.length,'unique barrios',new Set(iceStops.map(p=>p.barrio)).size)
const cervantes=1983
// A23 has its own portico lettering. San Antonio has no commercial sign.
for(const item of stages)if(item.site>=0&&item.site!==cervantes&&!venuePlates.has(item.site))throw Error('Missing venue plate '+item.id)
console.log('Cultural plates',venuePlates.size,'barrios',venueBarrios.size,'Alvear',alvear)
if(!alvear||venueBarrios.size!==48||venuePlates.size!==1113)throw Error('Check Carteleras coverage')
if(!seen.has(cervantes)||boards.has(cervantes)||atlas.places[cervantes][3]!=='Teatro Cervantes')throw Error('Check the A23 portal')
if(sharedBranches!==41||metrics['historic café']!==73||conflicts.length||metrics.school!==1811||metrics.signed+sharedBranches+duplicateListings.length+bankSides.size+1!==43365||metrics['retail matches']!==1052||joinedReturns!==4||lobbies!==1||descriptive.length+joinedReturns+lobbies+renamed!==21141)throw Error('Inspect name placements '+JSON.stringify(conflicts.slice(0,10)))
if(process.argv.includes('--write'))counterIndex(selected,atlas)
if(process.argv.includes('--write')||process.argv.includes('--marquesinas')){
  // A directory name alone is insufficient. Include only fitted main
  // panels with their own lettering, excluding interior units and aliases.
  const byArea={}
  for(const row of out){
    if(!row[11])continue
    const district=districtAt(atlas,row[1],row[2])?.[0]||row[13]
    ;(byArea[district]??=[]).push(row[0])
  }
  const areas=Object.keys(byArea).sort((a,b)=>a.localeCompare(b,'es'))
  const catalog=Object.fromEntries(areas.map(k=>[k,byArea[k].sort((a,b)=>a-b)]))
  writeFileSync('src/marquesinas.json',JSON.stringify(catalog)+'\n')
  // Keep distinct door IDs and all physical panels. Group only very
  // close views on the same parcel, with the same tenant and address.
  const sameBranch=[...matchingFaces.values()].filter(ids=>ids.length>1&&ids.every(i=>ids.every(j=>{
    const a=atlas.places[i],b=atlas.places[j]
    return Math.hypot(a[6]-b[6],a[7]-b[7])<=64
  }))).map(ids=>ids.sort((a,b)=>Number(atlas.posted?.[a]===0)-Number(atlas.posted?.[b]===0)||a-b))
  writeFileSync('src/branch-views.json',JSON.stringify(sameBranch)+'\n')
}
if(process.argv.includes('--write')){
  const all=Object.entries(totals).sort(([a],[b])=>a.localeCompare(b,'es'))
  const sum=all.reduce((a,[,b])=>a.map((n,i)=>n+b[i]),[0,0,0,0,0,0])
  const row=([name,values])=>'| '+[name,...values.map(n=>n.toLocaleString('en-US'))].join(' | ')+' |'
  writeFileSync('STOREFRONTS.md',[
    '# Fly BA · Street signs',
    '',
    'This report runs the same frontage layout as the game. Each named location counts once, even when it has multiple plates or a projecting sign. The brand, school and matched retail counts are subsets of the generated names. The final column counts additional signs with a trade only. The remaining placements include special buildings, attractions, shared interior shops and records withheld from display. Bespoke lettering in the landmark models falls outside this audit.',
    '',
    '| Barrio | Placement records | Generated names | Brand-specific lettering | Municipal school registry | Retail matches | Trade only |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...all.map(row),row(['**Total**',sum]),
    '',
    'The directory retains 36 old search codes for 35 stores and banks that were listed more than once. Each group now shares one continuous frontage on the same parcel.',
    '',
    '## Marquesinas',
    '',
    'Search **Marquesinas** in Explore for a selection of street views. Add a barrio, business or street to find the rest, for example **Marquesinas Caballito** or **Marquesinas Daniel**. The index includes only mounted signs and covers '+areas.length+' barrios. At '+sameBranch.length+' addresses the results group nearby signs on the same parcel under one entrance. Each side still has its own P code.',
    '',
    '## Shop windows',
    '',
    'These illustrated window layouts appear across '+barrios.size+' barrios. The count includes unnamed commercial bays identified by the land use survey. The final column counts the subset with a directory ID.',
    '',
    '| Activity | Frontages | Directory records |',
    '| --- | ---: | ---: |',
    ...Object.entries(counters).sort().map(([k,v])=>'| '+({autoservicio:'Groceries',farmacia:'Pharmacies',kiosco:'Kioscos'})[k]+' | '+v.all.toLocaleString('en-US')+' | '+v.named.toLocaleString('en-US')+' |'),
    '| **Total** | **'+Object.values(counters).reduce((n,v)=>n+v.all,0).toLocaleString('en-US')+'** | **'+branches.size.toLocaleString('en-US')+'** |',
    '',
    'Use **F → All → Comercios** for a street-level stop in each barrio. See the [window guide](README.md#comercios) for search examples and dated references.',
    '',
    'The directory preserves '+Object.values(atlas.branchWalls||{}).reduce((n,row)=>n+row.length-4,0)+' duplicate branch listings as aliases. These share a street wall and entrance with their matching record. Across all activities, '+metrics['upper-floor plate']+' businesses have floor plaques on shared entrances.',
    '',
    '## Schools and cafés',
    '',
    'The directory preserves 52 alternate school listings as search aliases. Each resolves to the same parcel and entrance as its corresponding school in the municipal register. The audit counts that entrance once.',
    '',
    'Villa Devoto School, Colegio Nacional de Buenos Aires and Instituto La Providencia have dedicated models with their own lettering. A campus may host multiple schools.',
    '',
    'The historic café collection includes '+metrics['historic café']+' named fronts in this batch and the separately modeled Café Tortoni. Search for **bares notables** in Explore.',
    '',
    '## How the check works',
    '',
    'The test found '+conflicts.length+' flagged pairs of primary sign panels. It checks vertical overlap and more than 10 cm of horizontal overlap between panels on near-parallel walls less than 63 cm apart. It excludes station canopies, projectors, secondary plates, street furniture and hand-made landmark signs. It cannot establish visibility from every camera angle or determine whether two businesses operated at the same time.',
    '',
    'The game selects interior illustrations by business type and, where that is missing, surveyed land use. Sizes and shop layouts are estimates. A placement does not establish whether a business is still open.',
    '',
    'Run `pnpm run audit:signs` to regenerate this table. See [survey coverage](COVERAGE.md) for addresses, public transport and street furniture.',
    ''
  ].join('\n'))
}
airborne?.finish(writeFlight)
if(process.env.SIGN_REPORT){
  writeFileSync(process.env.SIGN_REPORT,JSON.stringify({totals,skips,out}))
  writeFileSync(process.env.SIGN_REPORT+'.trees',JSON.stringify(trees))
}

