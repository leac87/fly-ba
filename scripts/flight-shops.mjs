// Bake the principal shop faces from the street renderer. Do not infer a
// second set of addresses from point coordinates. Some pins are several
// metres from the doorway and some corner windows have no separate pin.
import {readFileSync,writeFileSync} from 'node:fs'

export function flightShopSurvey(atlas,pharmacyFronts){
  const styles=[],lookup=new Map(),extra={},cells={},seen=new Set()
  const mm=x=>Math.round(x*1000)
  let alias=0
  function collect(cell,signs,rows){
    const faces=[]
    const unbacked=new Set(rows.filter(row=>row[6]>=0&&!row[8]).map(row=>row[6]))
    for(const s of signs){
      if((!s.shopBay&&!s.returnOf)||pharmacyFronts.has(s.site)||s.blade)continue
      if(s.site===undefined||!s.name||s.school||s.h<.3)throw Error('Invalid shop sign in '+cell)
      const id=s.site===-1?--alias:s.site
      if(seen.has(id))throw Error('Two principal signs for P'+id)
      seen.add(id)
      const style=[s.theme,s.ink,s.brand||'',s.trade||'',mm(s.h),Number(unbacked.has(id))]
      const key=JSON.stringify(style)
      if(!lookup.has(key))lookup.set(key,styles.push(style)-1)
      const patch={}
      if(s.cafe&&s.h===.85)patch.cafeHeight=rows.find(r=>r[6]===id)[8]/4
      if(s.brand==='mcd'&&s.detail==='letters'){
        const [x,z,,,,,,,h]=rows.find(r=>r[6]===id)
        patch.branch=[x/4,z/4,h/4]
      }
      if(id<0||s.name!==atlas.places[id][3].split(' / ')[0])patch.name=s.name
      for(const k of ['card','art','seed','cafe','localCode','detail','boedo','returnOf','letter','subtitle']){
        if(s[k]!==undefined&&s[k]!=='')patch[k]=s[k]
      }
      if(Object.keys(patch).length)extra[id]=patch
      const [span,door]=s.shopBay??[s.width,0]
      faces.push(id,mm(s.x),mm(s.z),mm(s.a),mm(s.width),mm(s.y),lookup.get(key),mm(span),mm(door))
    }
    if(faces.length)cells[cell]=faces
  }
  function finish(write){
    const file='src/flight-shops.json'
    const list=o=>Object.entries(o).map(([key,value])=>'  '+JSON.stringify(key)+':'+JSON.stringify(value)).join(',\n')
    const text='{"styles":'+JSON.stringify(styles)+',\n"extra":{\n'+list(extra)+'\n},\n"cells":{\n'+list(cells)+'\n}}\n'
    if(write)writeFileSync(file,text)
    else if(readFileSync(file,'utf8').replaceAll('\r','')!==text)throw Error('Outdated shop signs in flight. Rebuild with node scripts/sign-audit.mjs --flight-shops')
    console.log('Airborne shops',seen.size,'unlisted faces',-alias,'cells',Object.keys(cells).length,'styles',styles.length)
  }
  return {collect,finish}
}
