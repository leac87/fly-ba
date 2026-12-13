import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
import {problems,summarize} from './metrics.mjs'

export const root=path.resolve(import.meta.dirname,'..','..')
process.chdir(root)
export const base='performance/runs'
export const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
export const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
export const save=(file,d)=>fs.writeFileSync(file,JSON.stringify(d,null,2)+'\n',{flag:'wx'})
export const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:32e6}).trimEnd()
export const stamp=(date=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Argentina/Buenos_Aires',
  year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(date).replace(' ','T')+'-03:00'
export const directories=()=>fs.readdirSync(base).filter(f=>/^\d{4}-\d\d-\d\d-\d+-/.test(f))
  .sort((a,b)=>Number(a.split('-')[3])-Number(b.split('-')[3]))
export function reserve(slug,date=stamp()){
  if(!/^[a-z0-9-]+$/.test(slug))throw Error('Use a short lowercase slug')
  const id=directories().length
  const folder=base+'/'+date.slice(0,10)+'-'+String(id).padStart(3,'0')+'-'+slug
  fs.mkdirSync(folder)
  return {folder,id,date}
}
export function seal(meta,trace){
  const {folder,series,id}=meta
  const errors=series==='matrix'?problems(trace,id===0):trace.events.map(e=>e[1])
  const summary=summarize(trace)
  save(folder+'/record.json',{...meta,errors,sha256:sha(fs.readFileSync(folder+'/trace.json')),
    bundle:trace.bundle,gpu:trace.gpu,ua:trace.ua,cores:trace.cores,dpr:trace.dpr,size:trace.size,buffer:trace.buffer,
    longTasks:trace.tasks?.length??null,...summary})
  console.log('Saved',folder,errors,summary.summary)
}
export function importOriginal(){
  fs.mkdirSync(base,{recursive:true})
  const archive='perf-2026-12-12'
  const data=fs.readFileSync(archive+'/trace.json')
  if(sha(data)!=='01b1bc0ebafcb229322d303ded58fc2b5880a14ac201b39cbf56c8d23322d6e7')throw Error('Original trace changed')
  if(directories().length)return
  const trace=JSON.parse(data)
  if(problems(trace,true).length)throw Error('Invalid baseline')
  const meta=reserve('baseline','2026-12-12')
  for(const name of ['trace.json','summary.csv'])fs.copyFileSync(archive+'/'+name,meta.folder+'/'+name,fs.constants.COPYFILE_EXCL)
  seal({...meta,description:'Original internal browser capture',method:'BA1',series:'matrix',mode:'Auto',commit:'953df1d',
    tree:null,tests:null,timeNote:'Capture clock unavailable. Original trace file modification time in this checkout was 19:58:04 ART.',
    imported:stamp(),status:'accepted',visual:'No visual assessment archived. Local changes at capture were not fingerprinted.'},trace)
}
