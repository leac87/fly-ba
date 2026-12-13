import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {unpackArchive} from './offline.mjs'
import {readFileSync} from 'node:fs'

test('offline package round-trips accented names, frame precision and inline assets',async()=>{
  const source={labels:['9 de Julio','Café Tortoni','</script>'],frames:[[1.234567890123,true,null]],url:'data:image/webp;base64,abcd'}
  const encoded=gzipSync(JSON.stringify(source),{level:4}).toString('base64')
  assert.ok(!encoded.includes('<'))
  assert.deepEqual(await unpackArchive(encoded),source)
})
test('packaged dashboard preserves the original trace and every reviewed milestone',async()=>{
  const html=readFileSync('performance/dashboard.html','utf8')
  const data=html.split('<script id="archive" type="application/octet-stream">')[1].split('</script>')[0]
  const archive=await unpackArchive(data)
  const read=name=>JSON.parse(readFileSync(name,'utf8'))
  assert.deepEqual(archive.traces[0],read('perf-2026-12-12/trace.json'))
  assert.deepEqual(archive.history,read('performance/history.json'))
  assert.deepEqual(archive.experiments,read('performance/experiments.json'))
  for(const m of archive.history)assert.deepEqual(archive.traces[m.id],read(m.folder+'/trace.json'))
  for(const v of archive.views)assert.equal(v.url,'data:image/webp;base64,'+readFileSync(v.file).toString('base64'))
})
