// Read-only checks for a recovered copy. Never execute the recovered files.
import {readFileSync,statSync,readdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {joinedProfiles} from './src/road-joins.ts'

const base=resolve(process.argv[2]||'D:/Development/fly-ba')
const path=(...parts)=>join(base,...parts)
const hash=b=>createHash('sha256').update(b).digest('hex')
const files=['src/road-joins.ts','src/roadProfile.ts','tests/road-joins.test.mjs','src/diagonal.ts','scripts/diagonal.mjs']
const normalize=s=>s.replaceAll('\r','').trimEnd()
const problem=(...args)=>{console.error(...args);process.exitCode=1}
function check(file,fn){
  try{fn()}catch(e){problem(file,e.message)}
}
if(!statSync(base,{throwIfNoEntry:false})?.isDirectory()){
  console.error('Project directory not accessible',base)
  process.exit(2)
}
for(const file of files)check(file,()=>{
  const recovered=normalize(readFileSync(path(file),'utf8'))
  const saved=normalize(readFileSync(new URL(file,import.meta.url),'utf8'))
  if(recovered!==saved)problem('Compare source for later edits',file)
  else console.log('Source matches',file)
})
for(const [file,needles] of [
  ['src/ground.ts',['joinedProfiles(','junctionTrim(','fitTreeBeds(','diagonalCrossing(']],
  ['src/diagonal-scene.ts',['diagonalShops','diagonalShell','Café Martínez']],
  ['src/atlas.ts',['AR01','AR02','AR16']],
  ['src/tree-forms.ts',['fittedTrunks','treeFamily']],
  ['tests/groves.test.mjs',['15015,48']],
  ['scripts/curb-trees.mjs',['unverified','treeCurbs']],
  ['scripts/school-views.mjs',['schoolViews']],
  ['scripts/groves.py',['groves']]
])check(file,()=>{
  const text=readFileSync(path(file),'utf8')
  for(const key of needles)if(!text.includes(key))problem('Review',file,key)
})
for(const folder of ['public','dist']){
  const root=path(folder,'metro')
  check(root,()=>{
    const list=readdirSync(root).filter(s=>s.endsWith('.bin'))
    console.log(folder,list.length,'archives')
    if(list.length!==1433)problem('Expected 1433 archives unless changed',folder)
    for(const name of list)check(join(root,name),()=>{
      const bytes=readFileSync(join(root,name))
      const json=JSON.parse(gunzipSync(bytes))
      if(folder==='dist'&&hash(bytes)!==hash(readFileSync(path('public','metro',name))))problem('Build differs',name)
      if(name!=='index.bin')return
      const index=json
      let fits=0,profiles=0
      for(const values of Object.values(index.treeCurbs))fits+=values.length/3
      const joined=joinedProfiles(index.roads,index.profiles)
      joined.forEach((p,i)=>{
        const raw=index.profiles[i]
        for(let j=0;j<p.length;j+=4)if(raw[j]!==p[j]||raw[j+1]!==p[j+1])profiles++
      })
      const counts=[index.tiles.length,Object.keys(index.groves).length,fits,Object.keys(index.schoolViews).length,profiles]
      console.log('Sectors, tree cells, curb placements, school views, road fits',counts)
      if(counts.join()!=='1413,1299,15015,1811,761')problem('Check against the last build')
      for(const [id,name] of [[15577,'Café Martínez'],[11485,'BBVA'],[41774,'Edificio Shell'],[37361,'Edificio YPF']]){
        if(index.places[id]?.[3]!==name)problem('Review name',id)
      }
    })
  })
}
check('dist/Fly-BA.html',()=>{
  const portable=readFileSync(path('dist','Fly-BA.html'))
  console.log('Portable bytes',portable.length,'SHA-256',hash(portable))
  if(!portable.subarray(-2048).toString().toLowerCase().includes('</html>'))problem('Check portable file ending')
})
console.log('This check reads files only. Also verify the embedded payloads with scripts/verify-build.mjs from the intact project.')
