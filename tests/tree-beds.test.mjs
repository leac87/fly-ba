import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas} from '@napi-rs/canvas'
import {fitTreeBeds,treeBedArt} from '../src/tree-beds.ts'
import {random} from '../src/shapes.ts'

function beds(rings,trees,grates=[]){
  const output=[]
  fitTreeBeds(rings,trees,p=>output.push(p),grates)
  return output
}

test('tree openings follow the measured sidewalk and leave drains, roads and neighboring stems clear',()=>{
  const ring=[0,0,120,0,120,30,0,30]
  const jacaranda=[3,2,11,1]
  const lone=beds([ring],[jacaranda])
  assert.equal(lone.length,1)
  const bed=lone[0]
  assert.equal(bed.variant,4)
  assert.ok(bed.z>bed.d/2&&bed.w>1.1)
  assert.equal(beds([ring],[jacaranda, jacaranda,[9,-1,3,0],[8,6.8,8,0]]).length,1)
  assert.equal(beds([ring],[jacaranda],[[150,0,3142,1,2]]).length,0)
  assert.equal(beds([ring],[[3,.17,15,2]]).length,0)
  assert.equal(beds([ring],[[4,1,11,0],[11,3,15,2]]).length,2)
  const diagonal=beds([[0,0,100,100,80,120,-20,20]],[[8,12,9,3]])
  assert.equal(diagonal.length,1)
  assert.ok(Math.abs(diagonal[0].dx-diagonal[0].dz)<.001)
  assert.ok(Math.abs(Math.hypot(diagonal[0].dx,diagonal[0].dz)-1)<.001)
})

test('soil, fallen petals and slatted covers occupy six distinct opaque atlas cells',()=>{
  const canvas=createCanvas(768,512),c=canvas.getContext('2d')
  treeBedArt(c,random(1691))
  const colors=new Set()
  for(let i=0;i<6;i++){
    const a=c.getImageData(i%3*256,Math.floor(i/3)*256,256,256).data
    let h=0
    for(let j=0;j<a.length;j+=4){
      assert.equal(a[j+3],255)
      h=Math.imul(h,31)^(a[j]<<16|a[j+1]<<8|a[j+2])
    }
    colors.add(h)
  }
  assert.equal(colors.size,6)
})
