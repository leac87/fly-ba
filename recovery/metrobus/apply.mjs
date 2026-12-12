// Install the city modules into an existing Fly BA tree. The independent
// preview's shapes, people, sign types, camera and toy skyline stay here.
// Usage: node apply.mjs <path to fly-ba> [--check]
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const source=dirname(fileURLToPath(import.meta.url))
if(!process.argv[2])throw Error('Provide the Fly BA project folder')
const root=resolve(process.argv[2]),check=process.argv.includes('--check')
const read=p=>readFileSync(p,'utf8').replaceAll('\r\n','\n')
const material=p=>read(join(source,p))
const target=p=>join(root,p)
if(!existsSync(target('public/metro/index.bin'))||JSON.parse(read(target('package.json'))).name!=='fly-ba')
  throw Error('The target is missing Fly BA or its map archive.')
const changes=new Map()
function edit(name,modify){
  const path=target(name),original=read(path)
  let value=original
  const swap=(pattern,replacement)=>{
    if(!value.match(typeof pattern==='string'?new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')):pattern))
      throw Error('Source changed. Check '+name+' at '+String(pattern).slice(0,88))
    value=value.replace(pattern,()=>replacement)
  }
  const region=(first,last,replacement)=>{
    const start=value.indexOf(first),end=value.indexOf(last,start+1)
    if(start<0||end<start)throw Error('Source changed. Check '+name+' at '+first)
    value=value.slice(0,start)+replacement+value.slice(end)
  }
  modify(swap,region,head=>value=head+'\n'+value)
  if(original!==value)changes.set(name,value)
}
if(read(target('src/streets.ts')).includes('julioFlight(b)'))throw Error('The roadway patch is already present.')
edit('src/streets.ts',(swap,region,prepend)=>{
  prepend("import {boulevard} from './boulevard'\nimport {carriageway} from './nueve'\nimport {julioFlight} from './metrobus-scene'\nimport {expressLane} from './metrobus-lanes'")
  swap("import { BLOCK } from './flight'\n","")
  region('const stripe=', 'export function streets(', "const charcoal='#4e5860',cream='#e2d6bc'\nexport const lane=(x:number,z:number)=>carriageway(1,x,z)\n\n")
  region('  for(const s of [-1,1]){\n    for(let n=-9;n<=8;n++){','  // Quay furniture',
    '  boulevard(b,tree,rng)\n  julioFlight(b)\n  expressLane(b)\n')
  swap('v.side*(v.lane<40?lane(v.lane,z):v.lane)','carriageway(v.side,v.lane,z)')
  swap('v.lane<40?Math.atan2((lane(v.lane,z+1)-lane(v.lane,z-1))*v.side,2):0',
    'Math.atan2(carriageway(v.side,v.lane,z+1)-carriageway(v.side,v.lane,z-1),2)')
})
edit('src/bus-service.ts',(swap,region,prepend)=>{
  prepend("import {alignJulio} from './nueve.ts'")
  swap('  return {x,z,angle}\n}', '  return alignJulio(x,z,angle)\n}')
})
edit('src/sidewalk.ts',(swap,region,prepend)=>{
  prepend("import {metroPrint} from './metrobus-art'\nimport {metroClearance} from './metrobus'")
  region("    case 'metro':","    case 'bus':","    case 'metro':\n      metroPrint(c,s,w)\n      break\n")
  swap('    const bay=stopPlacement(kind,x4,z4,theta)',
    '    if(kind===2)continue\n    const bay=stopPlacement(kind,x4,z4,theta)')
  swap('    const {x,z,a}=bay','    const {x,z,a}=bay\n    if((kind===5||kind===6)&&metroClearance(x,z,0,true))continue')
  region('    if(bay.compact){','    }else if(kind===6||kind===7){',`    if(kind<=1){
      const point=access([kind,x4,z4,theta,name,more])
      if(point)entrance(b,signs,point)
    }else if(kind===5){
      const w=4.23,h=2.58
      for(const u of [-1.94,1.94]){
        box(u,h*.5+.09,-.59,.127,h,.175,steel)
        box(u,h-.075,0,.11,.13,1.87,steel)
      }
      box(0,.88,-.59,3.66,.117,.063,silver)
      box(0,.637,-.33,3.43,.103,.41,'#909994')
      box(0,h+.08,0,w,.157,1.85,steel)
      box(0,h-.14,.812,w,.375,.17,night)
      if(name){
        const len=Math.min(w-.35,.98+.166*name.length)
        box(0,h-.14,.896,len,.45,.11,night)
        print(0,h-.14,.958,a,len,.442,'bus')
      }
      box(1.92,1.39,0,.113,2.18,1.59,steel)
      box(1.92,1.46,0,.144,1.83,1.34,'#698491')
`)
})
edit('src/sectors.ts',(swap,region,prepend)=>{
  prepend("import {metroPlatforms} from './metrobus-scene'\nimport {metroLanes} from './metrobus-lanes'\nimport {metroClearance} from './metrobus'")
  swap('  for(let i=0;i<roads.length;i+=24){','  metroLanes(b,cell)\n  metroPlatforms(b,cell)\n  yield\n  for(let i=0;i<roads.length;i+=24){')
  swap('  const {signs,occupied}=yield* frontageSteps(g,b,tile[1],atlas,roads,name,tile[2])',
    '  const {signs,occupied}=yield* frontageSteps(g,b,tile[1],atlas,roads,name,tile[2])\n  b.foundation=undefined\n  metroPlatforms(b,name,signs)\n  yield')
  swap('    trees.push([x*2,z*2,h,type,nearPost','    if(metroClearance(x,z,.8))continue\n    trees.push([x*2,z*2,h,type,nearPost')
})
edit('src/atlas.ts',(swap,region,prepend)=>{
  prepend("import {metroStops} from './metrobus-views.ts'\nimport {metroView,platforms} from './metrobus.ts'")
  swap('export const groveViews=groveStops.map(parkView)','export const groveViews=groveStops.map(parkView)\nexport const metroViews=metroStops.map(parkView)')
  swap('export function siteLink(data:Atlas,hash:string){',`export function siteLink(data:Atlas,hash:string){
  if(/^#mb\\d\\d$/i.test(hash))return metroViews.find(p=>p.id===hash.slice(1).toUpperCase())?.item`)
  swap('    if(kind>2||!name)continue', '    if(kind>=2||!name)continue')
  swap('  return [...best.values()].map(p=>p.item)',`  for(const p of platforms){
    const id='metro/'+p.line+'/'+p.name
    const routes=[...new Set(p.bays.flatMap(r=>r[3].split(' ')))].filter(Boolean)
    const prior=best.get(id)
    if(prior&&prior.score>=p.length)continue
    const view=metroView(p)
    best.set(id,{score:p.length,item:{x:p.x,z:p.z,label:'Metrobus '+p.name,
      note:p.line+' · '+routes.join(' '),view,yaw:view[2],entrance:7,eye:1.76}})
  }
  return [...best.values()].map(p=>p.item)`)
  swap("    if(q==='cochabamba 1414')return [detailView('D10')]",`    if(/^mb\\d\\d$/.test(q))return metroViews.filter(p=>p.id===q.toUpperCase()).map(p=>p.item)
    if(/^(?:metrobus|metrobus 9 de julio|avenida 9 de julio|av 9 de julio)$/.test(q))
      return metroViews.filter(p=>q==='metrobus'||p.id<='MB08').map(p=>p.item)
    if(q==='cochabamba 1414')return [detailView('D10')]`)
})
edit('src/explorer.ts',swap=>{
  swap("      if(!category&&!query&&i===5&&data.groves)",`      if(!category&&!query&&i===5)
        routeButton('Metrobus','16 views · 9 de Julio, stations and boulevards')
      if(!category&&!query&&i===5&&data.groves)`)
  swap("    const grove=choice.lookout?.startsWith('AR')","    const metro=choice.lookout?.startsWith('MB')\n    const grove=choice.lookout?.startsWith('AR')")
  swap("search.value=grove?'Arboledas'", "search.value=metro?'Metrobus':grove?'Arboledas'")
  swap("if(detail||rooftop||grove||", "if(metro||detail||rooftop||grove||")
})
edit('scripts/inspect-scenery.mjs',swap=>{
  swap("const {groveViews}=await moduleFor('atlas')","const {groveViews,metroViews}=await moduleFor('atlas')")
  swap("selected.push(...groveViews.filter", "selected.push(...metroViews.filter(({id})=>ids.includes('METROBUS')||ids.includes(id)))\nselected.push(...groveViews.filter")
})
edit('README.md',(swap,region)=>{
  swap('# Fly BA · Ciudad de Buenos Aires',`# Fly BA · Ciudad de Buenos Aires

Open **Explore → All → Metrobus**. Try **MB01** on the approach to the Ministry, **MB03** under the roof at Yrigoyen and **MB05** toward the Obelisco. See [the modeling notes](METROBUS.md) and [the three scenery levels](AGENTS.md).`)
  region('Lanes and shelters are estimates.','Some vehicles and scenery', 'See [Metrobús](METROBUS.md) for the current platform and busway model. ')
})
for(const name of ['src/nueve.ts','src/boulevard.ts','src/metrobus.ts','src/metrobus-scene.ts','src/metrobus-art.ts',
  'src/metrobus-views.ts','src/metrobus-lanes.ts','src/metrobus-plan.json','scripts/metrobus-plan.mjs',
  'scripts/metrobus-osm.py','tests/metrobus.test.mjs','METROBUS.md','AGENTS.md']){
  const data=material(name)
  if(existsSync(target(name))&&read(target(name))!==data){
    if(name==='AGENTS.md'){changes.set(name,read(target(name))+'\n'+data);continue}
    throw Error('Refusing to replace a different '+name)
  }
  changes.set(name,data)
}
for(const name of ['.geo/estaciones-de-metrobus.geojson','.geo/recorrido-de-metrobus.geojson','.geo/mb-osm.json']){
  if(!existsSync(target(name))&&existsSync(join(source,name)))changes.set(name,material(name))
}
console.log(check?'Checked':'Applying',changes.size,'files in',root)
if(!check){
  for(const [name,body] of changes){
    mkdirSync(dirname(target(name)),{recursive:true})
    writeFileSync(target(name),body,'utf8')
  }
  console.log('Run the GIS fit and project checks described in METROBUS.md.')
}
