// Recreate the exact frozen control without changing the working game.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {read,base,directories} from '../scripts/archive.mjs'
const name=process.argv[2]??'round1-replay'
if(!/^[a-z0-9-]+$/.test(name))throw Error('Use a new lowercase directory name')
const id=Number(process.argv[3]??3)
const dir='.geo/'+name,source=base+'/'+directories().find(d=>+d.split('-')[3]===id)
if(!fs.existsSync(source+'/source.patch'))throw Error('No stored source patch for '+id)
const {commit}=read(source+'/plan.json')
fs.mkdirSync('.geo',{recursive:true})
fs.mkdirSync(dir)
const archive=execFileSync('git',['archive','--format=tar',commit,'src','tests','scripts','package.json','index.html','tsconfig.json','pnpm-lock.yaml'],{maxBuffer:64e6})
execFileSync('tar',['-xf','-','-C',dir],{input:archive})
const raw=fs.readFileSync(source+'/source.patch')
// The first snapshot was exported through PowerShell with CRLF endings.
const patch=id<=11?raw.toString('utf8').replaceAll('\r\n','\n'):raw
// An exact revision has an empty patch, for example production control 021.
if(patch.length)execFileSync('git',['apply','--directory='+dir,'-'],{input:patch})
fs.writeFileSync(dir+'/source.patch',patch)
fs.writeFileSync(dir+'/head.txt',commit)
console.log('Restored',dir)
