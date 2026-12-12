import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {districtAt,roofViews} from '../src/atlas.ts'
import {studyLink} from './study-links.mjs'
import {housingRows} from '../src/house-edges.ts'
import {homeStudies,byParcel,studyVolume} from '../src/home-references.ts'
import {gardenRows} from '../src/front-garden.ts'
import {fitBays} from '../src/bays.ts'
import {archiveKey,parcelPicker} from '../src/parcel-view.ts'
import gardenData from '../src/front-gardens.json' with {type:'json'}

const base=process.env.FLY_OUTPUT||'public/metro'
const unpack=id=>JSON.parse(gunzipSync(readFileSync(base+'/'+id+'.bin')))
const atlas=unpack('index'),approach={},areas=new Map(),review=new Map()
let candidates=0,merged=0,lots=0,garage=0,fitted=0
for(const [i,j] of atlas.tiles){
 const key=i+'_'+j,tile=unpack(key),rows=tile[1]
 const plus=gardenRows(rows,key),adjusted=housingRows(plus,atlas,key)
 merged+=rows.length-adjusted.length
 for(const code of gardenData[key]||[]){
   const k=code>>7,row=rows[k],q=code&127
   assert.ok(q>=12&&q<94&&row[5]&&row[8]&&row[10]&&!row[9]&&row[4]===1&&row[6]<0)
   assert.equal(plus[k][14],q)
   assert.ok(row.length<=13)
   candidates++
   const lifts=atlas.homeLifts[key]||[]
   let depth=q
   for(let i=0;i<lifts.length;i+=2)if(lifts[i]===k)depth+=Math.ceil(lifts[i+1]*.1)
   if(depth>Math.min(130,Math.max(60,row[3]*2.125))-47.5)approach[row[0]+'/'+row[1]]=depth
 }
 for(const row of fitBays(adjusted,atlas)){
   if(!row[14]||byParcel.has(row[10]))continue
   const a=districtAt(atlas,row[0]*.25,row[1]*.25)?.[0]||'Outside boundary'
   const tally=areas.get(a)||[0,0,0]
   tally[0]++
   if(row[11]&28){garage++;tally[1]++}
   tally[2]+=row[14]
   areas.set(a,tally)
   fitted++
 }
 const study=homeStudies.find(r=>r.cell===key)
 if(study){
   const [above,street]=roofViews.slice((study.id-1)*2,study.id*2)
   const [x,z,yaw]=street.item.view
   const picker=parcelPicker({x,z,yaw},undefined,atlas)
   picker.consider(rows)
   const row=picker.selected()
   assert.equal(row?.[10],study.smp,above.id+' archive')
   const models=tile[0].filter(p=>studyVolume(study,p))
   assert.equal(models.length,1,above.id+' volume')
   const p=models[0],size=(p.length-3)/2
   assert.ok(study.edges.every(k=>k<size))
   review.set(study.id,[above,street,study,archiveKey(row)])
   lots++
 }
}
assert.equal(lots,16)
assert.ok(fitted>20000)
const fmt=n=>n.toLocaleString('en-US')
console.log({candidates,merged,fitted,garage,areas:areas.size,approaches:Object.keys(approach).length})
const packed=JSON.stringify(approach)+'\n'
if(!existsSync('src/garden-approaches.json')||readFileSync('src/garden-approaches.json','utf8')!==packed)writeFileSync('src/garden-approaches.json',packed)
const report=['# Casas y jardines','',
  'Open **F → Tejados** and select a stop. Switch between the sidewalk and a view over the block. Press **H** on the street for the municipal parcel archive, a short field note and a link to Street View. The photos require an internet connection. The modeled façades work offline.','',
  '[Compare the façades](Casas-comparacion.html) · [Street views](Tejados-calle.png) · [Above the block](Tejados.png)','',
  '## Sixteen field studies','',
  'These are original interpretations. Street View sometimes stops in front of a neighbouring door. The addresses below use the municipal parcel records. Each source link opens the same street or the current first photograph for that parcel, which may change over time. The dates describe the references used for this edition. Heights, setbacks, plants and ironwork are approximate.','',
  '| View | Address | Barrio | USIG | Street View | Look for |','| --- | --- | --- | --- | --- | --- |',
  ...[...review.values()].sort((a,b)=>a[2].id-b[2].id).map(([above,street,s,smp])=>{
    const v=studyLink(s.id)
    return '| '+[above.id+' / '+street.id,above.item.label,above.barrio,'['+s.archive+'](https://fotos.usig.buenosaires.gob.ar/getFoto?smp='+smp+'&i=0&w=720&h=640)','['+s.seen+']('+v+')',s.cue].join(' | ')+' |'
  }),
  '','## Front gardens','',
  'Matching [parcel fronts](https://data.buenosaires.gob.ar/dataset/parcelas) to the [building survey](https://data.buenosaires.gob.ar/dataset/tejido-urbano) identified '+fmt(candidates)+' clear spaces. The test excludes intersecting building footprints and mapped tree positions. It is a geometry check. Private drives, path materials, plants and gates are artistic estimates. Open space may be paved.','',
  'After fitting shared frontages, '+fmt(fitted)+' ordinary residential records retain a depth estimate, including '+fmt(garage)+' with a recorded garage. These figures exclude the 16 field studies and precede final exclusions for custom buildings. '+fmt(merged)+' repeated wall segments were merged before fitting. A building can have multiple addresses.','',
  '| Barrio | Fitted fronts | Recorded garage | Mean depth |','| --- | ---: | ---: | ---: |',
  ...[...areas.entries()].sort((a,b)=>a[0].localeCompare(b[0],'es')).map(([name,[n,g,d]])=>'| '+name+' | '+fmt(n)+' | '+fmt(g)+' | '+(d/n/10).toFixed(1)+' m |'),
  '','Run `python scripts/front_gardens.py` after rebuilding the cadastral cache, then `node --experimental-strip-types scripts/garden-audit.mjs` to check the links and refresh the street approach distances.','']
writeFileSync('CASAS.md',report.join('\n'))
