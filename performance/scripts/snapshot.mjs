import fs from 'node:fs'
import {execFileSync,spawnSync} from 'node:child_process'
import {git,sha} from './archive.mjs'

const [name]=process.argv.slice(2)
if(!name||!/^[a-z0-9-]+$/.test(name))throw Error('Supply a fresh snapshot name in .geo')
const dir='.geo/'+name
fs.mkdirSync('.geo',{recursive:true})
fs.mkdirSync(dir)
const paths=['src','tests','index.html','package.json','tsconfig.json','pnpm-lock.yaml']
const commit=git('rev-parse','HEAD')
const known=git('ls-files','--cached','--others','--exclude-standard','--',...paths).split('\n')
for(const file of paths)fs.cpSync(file,dir+'/'+file,{recursive:true})
const changes=[execFileSync('git',['diff','--binary',commit,'--',...paths],{maxBuffer:32e6})]
const added=git('ls-files','-o','--exclude-standard','--',...paths).split('\n').filter(Boolean)
for(const file of added){
  const patch=spawnSync('git',['diff','--binary','--no-index','--','/dev/null',file],{maxBuffer:32e6})
  if(patch.status!==1||!patch.stdout.length)throw Error('Cannot record '+file+' '+patch.stderr)
  changes.push(patch.stdout)
}
for(const file of known){
  if(!fs.existsSync(file)&&!fs.existsSync(dir+'/'+file))continue
  if(sha(fs.readFileSync(file))!==sha(fs.readFileSync(dir+'/'+file)))throw Error('Concurrent edit to '+file)
}
fs.writeFileSync(dir+'/head.txt',commit+'\n')
fs.writeFileSync(dir+'/source.patch',Buffer.concat(changes))
console.log('Frozen',dir,commit,known.length,'files',added.length,'new')
