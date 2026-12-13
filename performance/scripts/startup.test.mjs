import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {launchComparison} from './launch-comparison.mjs'
import {startupStages,startupStats} from './startup.mjs'
import {scenarios} from './scenarios.mjs'

test('each startup stage attaches exactly once to the game and targets a real guided launch',()=>{
  const labels=new Set()
  for(const name of ['main','world','citywide','sectors','ground','heritage','displays']){
    const id='/src/'+name+'.ts'
    const code=readFileSync('.'+id,'utf8').replaceAll('\r\n','\n')
    const result=startupStages(code,id,(s,k,r)=>{
      assert.equal(s.split(k).length,2,k)
      return s.replace(k,()=>r)
    })
    for(const [,name] of result.matchAll(/window\.B\.(?:tick|part)\(["']([^"']+)["']\)/g)){
      assert.equal(labels.has(name),false,name)
      labels.add(name)
    }
  }
  for(const label of ['Grade refinement','Buffer construction','Prime four bearings','Warmup complete','Structures','Window grain','Shop window atlas'])assert.ok(labels.has(label))
  assert.equal(scenarios('startup')[0].guided,true)
})
test('launch breakdown includes the first draw and rejects reversed clocks',()=>{
  const t={startup:[['A',17],['B',22]],first:27,firstInteractionMs:8}
  const stats=startupStats(t)
  assert.deepEqual(stats.stages.map(s=>s.ms),[17,5,5])
  assert.equal(stats.firstInput,8)
  assert.throws(()=>startupStats({...t,first:20}),/Invalid startup/)
})
test('the startup report pairs adjacent launches even when the order reverses',()=>{
  const row=(arm,n)=>({arm,first:n,atlas:n,grain:n,input:n,fps:n})
  const cases=[row('A',10),row('B',5),row('B',11),row('A',10),row('A',30),row('B',20)]
  const [first]=launchComparison(cases)
  assert.deepEqual(first,{key:'first',A:10,B:11,changePct:10,pairedChange:-5,pairedMAD:5,wins:2})
  assert.throws(()=>launchComparison(cases.slice(1)),/complete/)
  assert.throws(()=>launchComparison([cases[1],cases[2]]),/Unbalanced/)
  assert.throws(()=>launchComparison([{arm:'A'},cases[1]]),/Missing/)
})
