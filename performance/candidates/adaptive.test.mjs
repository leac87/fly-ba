import test from 'node:test'
import assert from 'node:assert/strict'
import {DesktopScale} from '../src/desktop-scale.ts'
test('isolated stalls and small viewports stay native, sustained pressure recovers',()=>{
  const q=new DesktopScale()
  let t=0
  const frame=(gap,active=true,pixels=921600)=>q.sample(t+=gap,active,pixels)
  for(let i=0;i<150;i++)assert.equal(frame(i===10?120:16),1)
  frame(16,false)
  for(let i=0;i<31;i++)assert.equal(frame(33),1)
  assert.equal(frame(33),.875)
  for(let i=0;i<48;i++)frame(33)
  assert.equal(frame(33),.8)
  for(let i=0;i<160;i++)assert.equal(frame(16),.8)
  for(let i=0;i<480;i++)frame(16)
  assert.equal(frame(16),1)
  for(let i=0;i<90;i++)assert.equal(frame(32,true,800*600),1)
  for(let i=0;i<80;i++)frame(36)
  assert.equal(frame(36),.8)
  assert.equal(frame(36,false),1)
})
