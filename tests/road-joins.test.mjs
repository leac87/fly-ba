import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {joinedProfiles,junctionTrim} from '../src/road-joins.ts'
import {roadProfile} from '../src/roadProfile.ts'

test('only missing sides bracketed by consistent survey data are filled',()=>{
  const roads=[[7,2,1,50,1,0,0,0,40,0],[7,2,51,100,1,0,40,0,80,0],[7,2,101,150,-1,0,120,0,80,0]]
  const input=[[91,106,1,4],[92,0,1,4],[110,91,1,4]]
  const fit=joinedProfiles(roads,input)
  assert.deepEqual(fit[1],[92,108,1,4])
  assert.deepEqual(input[1],[92,0,1,4])
  assert.equal(fit[0],input[0])
  for(const conflict of [[110,91,1,3],[134,91,1,4],[110,0,1,4]]){
    const source=[input[0],input[1],conflict]
    assert.deepEqual(joinedProfiles(roads,source),source)
  }
  const path=[[7,2,0,0,0,0,0,0,40,0,60,0,80,0,100,0,140,0]]
  const adjacent=[[91,106,1,4,0,0,1,4,91,110,1,4,0,0,1,4,92,110,1,4]]
  assert.deepEqual(joinedProfiles(path,adjacent)[0],[91,106,1,4,91,108,1,4,91,110,1,4,92,110,1,4,92,110,1,4])
  const chain=[[91,106,1,4,0,0,1,4,0,0,1,4,0,0,1,4,92,110,1,4]]
  assert.deepEqual(joinedProfiles(path,chain),chain)
})

test('slanted pedestrian paving meets the nearer edge of an asymmetric through avenue',()=>{
  const a={id:1,type:2,dx:1,dz:0,width:10,center:-.8,length:60}
  const b={...a,dx:-1,center:.8}
  const c={id:2,type:1,dx:.8,dz:.6,width:3,center:-.5,length:50}
  for(const sign of [-1,1]){
    const cuts=junctionTrim([a,b,c],2,.8,sign*.6,-.5,3)
    assert.notEqual(cuts[0],cuts[1])
    for(const [i,u] of [2.5,-3.5].entries()){
      const y=cuts[i]*sign*.6+.8*u
      assert.ok(Math.abs(y-(sign*(10-.55)-.8))<1e-6)
    }
    assert.deepEqual(junctionTrim([b,a,c],2,.8,sign*.6,-.5,3),cuts)
    assert.equal(junctionTrim([a,b],2,.8,sign*.6,-.5,3),undefined)
    assert.equal(junctionTrim([{...a,length:1},b,c],2,.8,sign*.6,-.5,3),undefined)
  }
})

test('Diagonal Norte keeps the four lanes aligned on both sides of the island',()=>{
  const data=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
  const fit=joinedProfiles(data.roads,data.profiles)
  let segments=0
  for(let i=0;i<fit.length;i++){
    const row=fit[i],survey=data.profiles[i]
    for(let j=0;j<row.length;j+=4){
      if(row[j]===survey[j]&&row[j+1]===survey[j+1])continue
      segments++
      assert.equal(row[j+2],survey[j+2])
      assert.equal(row[j+3],survey[j+3])
      assert.ok(roadProfile(data.roads[i][1],row,j).measured)
      if(survey[j])assert.equal(row[j],survey[j])
      if(survey[j+1])assert.equal(row[j+1],survey[j+1])
    }
  }
  assert.equal(segments,761)
  assert.deepEqual(fit[10260],[92,108,1,4])
  const roads=[10386,10260,10215].map(i=>roadProfile(2,fit[i]))
  assert.equal(roads[1].width,20)
  for(const p of roads){
    assert.equal(p.lanes,4)
    assert.ok(Math.abs(p.center-roads[1].center)<.3)
  }
})
