import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {metrics,aggregate,problems,matrix,summarize} from './metrics.mjs'
import {read,base,sha} from './archive.mjs'
const original=read('perf-2026-12-12/trace.json')
test('historical trace and CSV preserved, all original cells reproduce',()=>{
  const dir=base+'/2026-12-12-000-baseline/'
  for(const name of ['summary.csv','trace.json'])
    assert.equal(sha(fs.readFileSync(dir+name)),sha(fs.readFileSync('perf-2026-12-12/'+name)))
  assert.deepEqual(problems(original,true),[])
  const {summary:s,scenarios}=summarize(original)
  assert.deepEqual([s.n,s.slow,s.hang,s.over200],[5166,467,19,3])
  assert.deepEqual([s.fps,s.p95,s.p99,s.max,s.loss].map(v=>v.toFixed(1)),['44.1','57.7','79.8','372.8','58.7'])
  for(const line of fs.readFileSync(dir+'summary.csv','utf8').trim().split('\n').slice(1)){
    const [alt,speed,n,sec,fps,p50,p95,p99,max,slow,hang,loss]=line.split(',').map(Number)
    const row=scenarios.find(r=>r.alt===alt&&r.speed===speed)
    for(const [k,v] of Object.entries({n,sec,fps,p50,p95,p99,max,slow,hang,loss}))assert.ok(Math.abs(v-row[k])<1e-8,k)
  }
})
test('three full passes with original order, reversed order, rotated order',()=>{
  assert.equal(matrix.length,27)
  for(let i=0;i<3;i++)assert.equal(new Set(matrix.slice(i*9,i*9+9)).size,9)
  assert.deepEqual(matrix.slice(0,9),matrix.slice(9,18).reverse())
  assert.notEqual(matrix[17],matrix[18])
})
test('strict thresholds, episode boundaries, missing metrics and resolution changes',()=>{
  const row=ms=>[ms,1,1,1,1,1,12,24,1,0,39,10,false]
  const a=aggregate([{frames:[row(50),row(51)]},{frames:[row(100),row(200)]}],[1280,720])
  assert.equal(a.slow,3);assert.equal(a.hang,1);assert.equal(a.over200,0)
  assert.equal(a.streak,2);assert.equal(a.perMin,120/a.sec);assert.equal(a.loss,201/a.sec)
  assert.equal(a.low1,null);assert.equal(a.gpu,null);assert.equal(a.heap,null)
  const frames=Array.from({length:1000},()=>row(20))
  frames.at(-1)[8]=.8
  const s=aggregate([{frames}],[1280,720])
  assert.equal(s.low01,50);assert.equal(s.switches,1);assert.equal(s.resolutions['1024×576'],1)
  assert.equal(metrics(frames.slice(0,999)).low01,null)
})
test('disqualify hidden samples, changed routes, crashes, time loss and resize',()=>{
  const d=structuredClone(original)
  d.runs[1].frames[3][12]=true
  d.runs[2].frames[3][11]=0
  d.runs[3].crash=true
  d.runs[4].frames.length=2
  d.size[0]=900
  assert.deepEqual(problems(d,true),['viewport','flight 2','flight 3','flight 4','flight 5'])
})
