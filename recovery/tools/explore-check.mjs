import {build} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
function probe(){
  return `
import {explorer} from './explorer'
import {mapSteps,el} from './hud'
import {complete} from './stream-work'
import {unpack} from './atlas'
import {initial} from './flight'
import {detailView} from './close-views'
const assert=(valid,msg)=>{if(!valid)throw Error(msg)}
async function run(){
  const [atlas,rooftops]=await Promise.all([unpack('index'),unpack('rooftops')])
  atlas.rooftops=rooftops
  complete(mapSteps(atlas))
  let call
  const app=explorer(atlas,initial,()=>{},()=>{},async (launch,guided)=>{call={...launch,guided}})
  function choose(q){
    if(!app.dialog.open)app.show()
    el('search').value=q
    el('search').dispatchEvent(new Event('input'))
    const row=el('results').querySelector('button')
    assert(row,'no result '+q)
    row.click()
    const fly=el('go')
    assert(fly.textContent==='Fly here'&&!fly.disabled&&fly.getBoundingClientRect().width>45,'fly missing at '+q)
    assert(el('visit').getBoundingClientRect().width>45,'view missing at '+q)
  }
  async function launch(id){
    call=null
    el(id).click()
    await Promise.resolve()
    assert(call&&!app.dialog.open,id+' failed')
    return call
  }
  choose('Salta 668')
  const first=await launch('go')
  assert(first.destination.lookout==='D12'&&first.guided&&!first.scout&&first.state.y===20,'default flight at Salta')
  choose('Salta 668')
  const door=await launch('visit')
  assert(!door.guided&&door.scout&&door.state.y===detailView('D12').eye&&door.state.x===detailView('D12').view[0],'door view at Salta')
  choose('D33')
  document.querySelector('[data-level="700"]').click()
  const elevated=await launch('visit')
  assert(elevated.scout&&elevated.state.y===130,'Macro close-up')
  for(const code of ['Salta 668','D02','D33','J01','AEP3','T26','U105','Palermo','P40','Escuelas por barrio','Vidrieras','Tejados','Parque Saavedra']){
    choose(code)
    const air=await launch('go')
    assert(air.guided&&!air.scout&&air.state.y===700&&!air.state.runway,'air '+code)
  }
  choose('T26')
  assert(el('visit').textContent.includes('Visit platform'),'platform label')
  assert((await launch('visit')).scout,'train view')
  choose('J01')
  assert(!el('stairs').hidden&&(await launch('stairs')).destination.lookout==='J01P','rooftop alternate')
  choose('AEP3')
  assert(!el('takeoff').hidden&&(await launch('takeoff')).state.runway==='roll','takeoff')
  choose('Salta 668')
  document.querySelector('[data-level="3000"]').click()
  assert((await launch('go')).state.y===3000,'city launch')
  await app.openDetail(detailView('D12'),'view')
  assert(call.scout&&call.state.y===detailView('D12').eye,'gallery view')
  await app.openDetail(detailView('D12'),'fly')
  assert(!call.guided&&!call.scout&&call.state.y===3000,'gallery flight')
  choose(location.hash.slice(1)||'Salta 668')
  document.querySelector('[data-level="135"]').click()
  el('load').remove()
  app.dialog.dataset.test='pass'
}
run().catch(e=>{document.body.textContent=e.stack;document.body.style.background='firebrick'})
`
}
const {output}=await build({configFile:false,publicDir:false,logLevel:'error',build:{write:false},plugins:[{name:'test-explorer',enforce:'pre',transform(code,id){if(id.endsWith('/src/main.ts'))return probe()}}]})
const game=readFileSync('dist/Fly-BA.html','utf8')
const html=game.slice(0,game.indexOf('<script type="application/octet-stream"')).replace(/<script type="module">[\s\S]*?<\/script>/,()=>'<script type="module">'+output.find(r=>r.type==='chunk').code.replaceAll('</script','<\\/script')+'</script>')
const binary=['index','rooftops','doors'].map(id=>'<script type="application/octet-stream" id="metro-'+id+'">'+readFileSync('public/metro/'+id+'.bin').toString('base64')+'</script>').join('')
writeFileSync('.geo/explore-check.html',html+binary+'</body></html>')
writeFileSync('.geo/explore-narrow.html','<!DOCTYPE html><style>body{margin:0}iframe{border:0}</style><iframe width="390" height="780" src="explore-check.html#J01P"></iframe>')
