import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import test from 'node:test'
import {manifestDigest,checkFontOrder} from './bundle.mjs'

test('reordered fonts match the historical checksum but a changed game does not',()=>{
  const a=new Map([['code.js','a'],['a.woff2','1'],['b.woff','2'],['index.html','page']])
  const b=new Map([['code.js','a'],['b.woff','2'],['a.woff2','1'],['index.html','page']])
  const previous=createHash('sha256').update('code.jsa').update('a.woff21').update('b.woff2').update('index.htmlpage').digest('hex')
  assert.equal(manifestDigest(a),manifestDigest(b))
  assert.deepEqual(checkFontOrder(b,[previous]),{found:[{digest:previous,order:['a.woff2','b.woff']}],unmatched:[]})
  b.set('code.js','changed')
  assert.notEqual(manifestDigest(a),manifestDigest(b))
  assert.deepEqual(checkFontOrder(b,[previous]).unmatched,[previous])
})
