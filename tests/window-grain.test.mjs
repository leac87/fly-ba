import assert from 'node:assert/strict'
import test from 'node:test'
import {windowGrain} from '../src/window-grain.ts'

test('each storefront gets a distinct full-density grain pair without retaining 196 masks',()=>{
  const previous=globalThis.document
  try{
    for(const pixels of [288,144]){
      const tiles=[],seeds=[],pairs=new Set()
      globalThis.document={createElement(){
        const canvas={id:tiles.length,count:0,getContext:()=>({
          canvas,setTransform(x,a,b,y){assert.equal(x,pixels/320);assert.equal(y,x)},
          fillRect(){canvas.count++}
        })}
        tiles.push(canvas)
        return canvas
      }}
      const paint=windowGrain(14,14,seed=>{seeds.push(seed);return ()=>.5})
      const draws=[]
      const target={canvas:{width:14*pixels},save(){this.old=this.imageSmoothingEnabled},
        imageSmoothingEnabled:true,restore(){this.imageSmoothingEnabled=this.old},
        drawImage(layer,...rect){
          assert.equal(layer.width,pixels);assert.equal(layer.height,pixels)
          assert.deepEqual(rect,[0,0,320,320])
          assert.equal(this.imageSmoothingEnabled,false)
          draws.push(layer.id)
        }}
      for(let i=0;i<196;i++){
        paint(target,i)
        assert.equal(draws.length,2)
        assert.equal(target.imageSmoothingEnabled,true)
        pairs.add(draws.join('/'))
        draws.length=0
      }
      assert.equal(tiles.length,28)
      assert.equal(new Set(seeds).size,28)
      assert.equal(pairs.size,196)
      assert.ok(tiles.every(t=>t.count===2800))
    }
  }finally{
    if(previous===undefined)delete globalThis.document
    else globalThis.document=previous
  }
})
