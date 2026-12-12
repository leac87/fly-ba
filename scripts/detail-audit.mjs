import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {sites,grounds,collections} from '../src/sites.ts'
import {club,sports} from '../src/clubs.ts'
import {icons,icon} from '../src/monuments.ts'
import {greenPlaces,garden,vaultGroups,crypts} from '../src/gardens.ts'
import {ironwork,portales} from '../src/ironwork.ts'
import {architecture,classic} from '../src/architecture.ts'
import {tower,offices} from '../src/towers.ts'
import {stadium} from '../src/stadium.ts'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

// Counts from the dedicated pre-collection models in venues.ts. Field
// markings and supports are included consistently in both generations.
function former(i){
  const pitch=70,terrace=n=>n*6+n/7+1+11
  if(i===0)return pitch+80*(24+3)+20
  if(i===1)return pitch+3*terrace(21)+10+1+8
  if([2,3,4,13].includes(i))return pitch+4*terrace(14)+1+8
  return i<16?pitch+4*terrace(7)+8:null
}
export function stadiumCounts(){
  return grounds.map(({id},i)=>{
    let boxes=0,seats=0,panels=0,far=0
    const kit={solids:[],
      box(x,y,z,w,h,d,c,...angles){
        assert.ok(Number.isFinite(x+y+z+w+h+d)&&w>0&&h>0&&d>0&&angles.every(Number.isFinite))
        boxes++
      },
      coarse(){far++},
      chair(x,y,z,a){
        assert.ok(Number.isFinite(x+y+z+a)&&y>=0&&y<45)
        seats++
      },
      sign(){panels++}
    }
    stadium(i,kit,false)
    const distant=boxes+far
    stadium(i,kit,true)
    const total=boxes+seats+panels
    const previous=(former(i)||0)+(grounds[i].oldSurfaces||0)
    return {id,previous,total,distant,boxes,seats,panels,solids:kit.solids}
  })
}
function measure(list,draw){
  return list.map(({id,previous},i)=>{
    let n=['B09','A18','A19'].includes(id)?previous:0
    const add=(...values)=>{
      assert.ok(values.every(v=>typeof v!=='number'||Number.isFinite(v)),id)
      n++
    }
    const kit={box(x,y,z,w,h,d,...args){
      assert.ok(w>0&&h>0&&d>0,id)
      add(x,y,z,w,h,d,...args)
    },column:add,spire:add,oval:add,foliage:add,logo:add,cap:add,solids:[]}
    draw(i,kit,false)
    const distant=n
    draw(i,kit,true)
    return {id,previous,total:n,distant,solids:kit.solids}
  })
}
export const iconCounts=()=>measure(icons,icon)
export const gardenCounts=()=>measure(greenPlaces,(i,kit,near)=>{
  garden(i,kit,near)
  if(near)for(const g of vaultGroups)if(g.id===greenPlaces[i].id)crypts(kit,g.items,true)
})
export const historicCounts=()=>[...measure(architecture,classic),...measure(portales,ironwork)]
export const towerCounts=()=>measure(offices,tower)
export const clubCounts=()=>measure(sports.map(s=>({...s,previous:s.previous+(s.oldSurfaces||0)})),club)
export function report(){
  const metrics=[...stadiumCounts(),...towerCounts(),...clubCounts(),...historicCounts(),...gardenCounts(),...iconCounts()]
  const laser=JSON.parse(gunzipSync(readFileSync('public/metro/heritage.bin')))
  const ids={casa:'A01',congreso:'A02',colon:'A03',catedral:'A04',cabildo:'A05',cck:'A08',legislatura:'A13',dique:'Dique 3'}
  const comparisons=metrics.filter(m=>m.previous)
  const gridIds=new Set(laser.map(m=>ids[m.id]).filter(id=>id!=='Dique 3'))
  const missing=metrics.filter(m=>!m.previous).map(m=>m.id).sort()
  assert.equal(new Set([...metrics.map(m=>m.id),...gridIds]).size,200)
  assert.deepEqual(missing,[],'Every destination needs a documented comparison')
  assert.equal(comparisons.length+gridIds.size,200)
  assert.ok(comparisons.every(m=>m.total>=10*m.previous))
  const lines=['# Buenos Aires flight collection','',
    'The four groups reflect a selection for variety, local significance and recognizability. The numbers are map shortcuts. They do not indicate a public ranking. Open Explore and search for an ID or name.','',
    'All 200 destinations reach at least 10× by their respective measures. For '+comparisons.length+' the comparison counts modeled elements. The other '+gridIds.size+' compare façade grid resolution. Neither measure establishes visual fidelity.','',
    'Eleven sites had no dedicated baseline in the original city. For L06, L10–L15, L41 and S22, the comparison starts at the first dedicated versions recorded by the collection audit. For A01–A03, A08 and A13 it starts at the first laser mesh. These comparisons use the model before each subsequent refinement.','',
    'The comparison counts individual modeled elements in the dedicated close view, including seats, rails, stairs, framing, signs, pitch lines and lights. It excludes the city underneath and the simplified models that switch off at close range. A component count measures construction complexity. It cannot establish visual accuracy, and modeled seats do not represent capacity. Tower and sports hall baselines count the replaced survey volumes with an upper allowance for randomized rooftop units, or the original custom courtyard at Juana Manso. Sports comparisons also include the original pitch polygons and marked boundary segments for each covered ground. The first 20 stadium comparisons use their main playing surface. The architecture baseline includes the survey volumes selected for detailing and the pre-existing custom geometry at Barolo, Kavanagh and Colegio Nacional. Those three rows count only new elements in the close view, so their ratios are lower bounds. A18 and A19 compare the retained custom storefronts plus new ornament with the original storefronts. For outdoor sites the previous column covers old purpose-built elements, path segments, and survey shapes removed or dressed by the new scenery. It excludes the underlying park footprint, shared streets, trees and buildings elsewhere on the grounds. The cemetery totals combine all close-range sections. Only the sections around the camera load in full. Dique 3 is an extra survey outside the 200 destinations.','']
  lines.push('## Surveyed façades','','The depth grid includes masked cells and interpolated gaps. Its cell count measures mesh resolution. It cannot establish independent survey returns or accuracy. A04 and A05 previously sampled 3.5 points per metre. The five close-up surveys compare their initial 12 cells per metre with the 48 cells per metre now available at pedestrian distances. Only a 16 m × 10 m patch renders at that resolution at one time.','',
    '| Site | Previous cells | Current cells | Ratio |','|---|---:|---:|---:|')
  const sampling=[],grids=new Map()
  for(const {id,w,h,cols,rows} of laser){
    let baseline=id==='dique'?0:Math.round(w*3.5)*Math.round(h*3.5)
    let count=(cols-1)*(rows-1)
    if(['cck','legislatura','casa','congreso','colon'].includes(id)){
      const page=JSON.parse(gunzipSync(readFileSync('public/metro/surface-'+id+'.bin')))
      baseline=count
      count=(page.cols-1)*(page.rows-1)
      sampling.push('| '+ids[id]+' | '+page.visible+' | '+page.direct+' | '+(page.direct*100/page.visible).toFixed(1)+'% |')
    }
    if(baseline){
      assert.ok(count>=10*baseline,id)
      grids.set(ids[id],{count,baseline})
    }
    lines.push('| '+ids[id]+' | '+(baseline||'')+' | '+count+' | '+(baseline?(count/baseline).toFixed(1)+'×':'')+' |')
  }
  lines.push('','The high-resolution source pages also track where a laser return occupies a visible cell before smoothing. Other cells use nearest-neighbour filling. The percentages describe the 2016 survey at a spacing of roughly two centimetres.','','| Site | Visible cells | Directly sampled | Share |','|---|---:|---:|---:|',...sampling,'')
  for(const [code,group] of Object.entries(collections)){
    lines.push('## '+group,'','| ID | Site | Previous | Close view | Ratio |','|---|---|---:|---:|---:|')
    for(const s of sites.filter(s=>s.id[0]===code)){
      const row=metrics.find(m=>m.id===s.id)
      if(!row&&gridIds.has(s.id)){
        const {count,baseline}=grids.get(s.id)
        lines.push('| '+s.id+' | '+s.label+' | '+baseline+' | ['+count+' cells](#surveyed-façades) | '+(count/baseline).toFixed(1)+'× |')
        continue
      }
      assert.ok(row&&row.total>0,s.id)
      lines.push('| '+s.id+' | '+s.label+' | '+(row?.previous||'')+' | '+(row?.total??'')+' | '+(row?.previous?(row.total/row.previous).toFixed(1)+'×':'')+' |')
    }
    lines.push('')
  }
  writeFileSync('LANDMARKS.md',lines.join('\n'))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)report()

