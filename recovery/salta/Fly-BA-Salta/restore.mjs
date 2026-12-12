// Restore one Fly BA feature after interruption, with a preflight on all files.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const home=fileURLToPath(new URL('.',import.meta.url))
const args=process.argv.slice(2)
const root=resolve(args.find(a=>!a.startsWith('--'))||'.')
const read=f=>readFileSync(f,'utf8')
const lf=s=>s.replaceAll('\r\n','\n')
if(JSON.parse(read(join(root,'package.json'))).name!=='fly-ba')throw Error('Select a Fly BA project folder')
const writes=new Map()
function plan(name,source){
  const file=join(root,name)
  const original=existsSync(file)?read(file):''
  if(lf(original)!==source)writes.set(file,original.includes('\r\n')?source.replaceAll('\n','\r\n'):source)
}
const accepted={
  "src/salta-art.ts": "8c9d47a2cd4ee764b274e154c8d6f3c60594c3abc17a2c6db2fe55fe2deeaf3c",
  "src/salta-iron.ts": "5aeacf34397cf3d17dfafb0411623e62615bf97d9f2d3b4a966d8fa8d58b1186",
  "src/salta.ts": "8f1957bfee59d64da36f99c082633260153c4c090e05930ad31b4f94e9fb9b63"
}
for(const name of [...Object.keys(accepted),'tests/salta.test.mjs']){
  const path=join(root,name)
  const source=lf(read(join(home,name)))
  if(existsSync(path)){
    const current=lf(read(path))
    if(current!==source&&createHash('sha256').update(current).digest('hex')!==accepted[name])
      throw Error('Unrecognized version of '+name+' — no files changed')
  }
  plan(name,source)
}
const diff=lf(read(join(home,'integration.diff')))
for(const group of diff.split(/^--- a\//m).slice(1)){
  const name=group.split('\n')[0]
  if(!['src/close-views.ts','src/corridors.ts','src/fronts.ts','src/sectors.ts','tests/close-views.test.mjs'].includes(name))throw Error('Unknown target')
  let body=lf(read(join(root,name)))
  for(const chunk of group.split(/^@@ .+?@@\n/m).slice(1)){
    const lines=chunk.replace(/\n$/,'').split('\n')
    const from=lines.filter(l=>!l.startsWith('+')).map(l=>l.slice(1)).join('\n')+'\n'
    const to=lines.filter(l=>!l.startsWith('-')).map(l=>l.slice(1)).join('\n')+'\n'
    if(body.includes(to))continue
    if(body.split(from).length!==2)throw Error('Cannot uniquely match '+name+' — no files changed')
    body=body.replace(from,()=>to)
  }
  plan(name,body)
}
const doc=join(root,'DETALLE.md')
if(existsSync(doc)){
  const body=lf(read(doc))
    .replace('opens the door view at Salta 668','opens opposite the second-floor balcony of Salta 668')
    .replace('Start at 668 or look along both sides of the street from opposite ends of the block.', 'D12 faces the green enclosure at 668. Descend with **Q** to the timber doors or rise with **E** past the six curved iron balconies. D13 and D14 look along the block.')
    .replace('The façade finishes, balconies, plants and doors are illustrations.', 'The balcony shapes, screens and openings at Salta 668 follow [June 2024 Street View](https://www.google.com/maps/@?api=1&map_action=pano&pano=Z-gE2u87VnH_JUcrX3tOSw&heading=90.25&pitch=41.26&fov=43). Earlier views helped with details behind the street tree. Measurements, finishes, plants and hidden areas are approximate. The García del Río façade is illustrative.')
  plan('DETALLE.md',body)
}
for(const [file,body] of writes){
  console.log(args.includes('--apply')?'Updating':'Would update',file)
  if(args.includes('--apply'))writeFileSync(file,body)
}
if(!writes.size)console.log('Salta 668 is current.')
else if(!args.includes('--apply'))console.log('No files changed. Add --apply to install.')
