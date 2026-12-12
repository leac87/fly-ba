import {mkdirSync,writeFileSync,readFileSync,copyFileSync,mkdtempSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const read=f=>readFileSync(f,'utf8').replaceAll('\r','')
const files=['salta-iron.ts','salta-art.ts','salta.ts']
const sections=read('integration.diff').split(/^--- a\//m).slice(1)
for(const kind of ['before','interrupted','conflict']){
  const root=mkdtempSync('check-'+kind+'-')
  for(const path of ['src','tests'])mkdirSync(root+'/'+path)
  writeFileSync(root+'/package.json','{"name":"fly-ba"}')
  const state=new Map()
  for(const group of sections){
    const name=group.split('\n')[0]
    const chunks=group.split(/^@@ .+?@@\n/m).slice(1)
    function body(before){
      const text=chunks.map(c=>c.replace(/\n$/,'').split('\n').filter(l=>l[0]!== (before?'+':'-')).map(l=>l.slice(1)).join('\n')).join('\n// untouched\n')
      return '// header\n'+text+'\n// footer\n'
    }
    state.set(name,body(false))
    let original=body(kind!=='interrupted')
    if(kind==='conflict'&&name==='src/sectors.ts')original=original.replace('obj.air','obj.extra')
    writeFileSync(root+'/'+name,original.replaceAll('\n','\r\n'))
  }
  for(const f of files){
    state.set('src/'+f,read('src/'+f))
    if(kind==='interrupted')copyFileSync('revision/'+f,root+'/src/'+f)
  }
  const apply=()=>spawnSync(process.execPath,['Fly-BA-Salta/restore.mjs',root,'--apply'],{encoding:'utf8'})
  const res=apply()
  if(kind==='conflict'){
    assert.ok(res.status!==0)
    assert.match(res.stderr,/Cannot uniquely match src\/sectors.ts/)
    assert.ok(read(root+'/src/close-views.ts').includes('-207.3,1365.15'))
  }else{
    assert.equal(res.status,0,res.stderr)
    for(const [f,s] of state)assert.equal(read(root+'/'+f),s,f)
    assert.match(apply().stdout,/current/)
  }
  console.log(kind,'verified')
}