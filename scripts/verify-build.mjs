// Check the actual portable release. Catch broken script inlining or missing
// sectors even when the Vite version serves them successfully over HTTP.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {spawnSync} from 'node:child_process'

const html=readFileSync('dist/Fly-BA.html','utf8')
const module=html.match(/<script type="module">([\s\S]+?)<\/script>/)
assert.ok(module,'inline module')
const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:module[1],encoding:'utf8'})
assert.equal(result.status,0,result.stderr)
assert.ok(html.endsWith('</body></html>'))
assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href="\/assets\//i)
const payloads=new Map()
payloads.set('metro-obelisco','dist/metro/obelisco.bin')
const data=JSON.parse(gunzipSync(readFileSync('public/metro/index.bin')))
for(const name of ['index','sky','doors','heritage','surface-cck','surface-legislatura','surface-casa','surface-congreso','surface-colon','motor','fringe','colectivos','busways','plazas','walls','rooftops','patios','horizon','terrain','corners',...data.tiles.map(t=>t[0]+'_'+t[1])]){
  payloads.set('metro-'+name,'public/metro/'+name+'.bin')
}
for(const f of readdirSync('public/metro/overview').filter(n=>n.endsWith('.webp'))){
  payloads.set('overview-'+f.slice(0,-5),'public/metro/overview/'+f)
}
const count=payloads.size
for(const match of html.matchAll(/<script type="application\/octet-stream" id="([^"]+)">([^<]+)<\/script>/g)){
  const [,id,raw]=match
  assert.ok(payloads.has(id),'unexpected data '+id)
  const src=readFileSync(payloads.get(id))
  assert.ok(Buffer.from(raw,'base64').equals(src),id)
  payloads.delete(id)
}
assert.equal(payloads.size,0,'missing embedded files '+[...payloads.keys()].slice(0,5))
console.log('Verified embedded module and '+count+' payloads in the '+(Buffer.byteLength(html)/1e6).toFixed(1)+' MB portable release')
