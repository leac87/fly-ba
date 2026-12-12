import {test} from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {platforms} from '../src/metrobus.ts'

// Exercise the production model functions in memory, using a real canvas
// for the sign sheets. The control test uses a renderer stub, without a GPU.
test('all platform and motorway study views contain finite, visible geometry',async()=>{
  const source=readFileSync('src/preview.ts','utf8').replace(/const renderer=new T.WebGLRenderer\(.*\)/,'const renderer=globalThis.capture')
  const bundle=await build({stdin:{contents:source,resolveDir:process.cwd()+'/src',loader:'ts'},bundle:true,write:false,format:'iife',platform:'node'})
  const element=()=>({style:{},options:[],value:'',textContent:'',hidden:false,
    add(o){this.options.push(o);if(this.options.length===1)this.value=o.value},
    replaceChildren(){this.options=[];this.value=''},
    setAttribute(k,v){this[k]=v},addEventListener(){},removeEventListener(){},
    getRootNode(){return this}})
  const ids=Object.fromEntries(['#line','#stop','#left','#right','#tour','footer'].map(k=>[k,element()]))
  const buttons=Array.from({length:4},element)
  const frames=new Map()
  let n=0,count=0
  globalThis.document={body:{prepend(){}},createElement:()=>createCanvas(8,8),querySelector:s=>ids[s],querySelectorAll:()=>buttons}
  globalThis.Option=class{constructor(text,value){this.text=text;this.value=value}}
  globalThis.requestAnimationFrame=f=>{frames.set(++n,f);return n}
  globalThis.cancelAnimationFrame=k=>frames.delete(k)
  globalThis.addEventListener=()=>{}
  globalThis.innerWidth=1100;globalThis.innerHeight=640;globalThis.devicePixelRatio=1
  globalThis.capture={setPixelRatio(){},setSize(){},shadowMap:{},domElement:element(),render(scene,camera){
    assert.ok(camera.position.toArray().every(Number.isFinite))
    assert.ok(camera.projectionMatrix.elements.every(Number.isFinite))
    let visible=0
    scene.traverseVisible(m=>{
      if(!m.isInstancedMesh)return
      visible+=m.count
      if(!m.userData.checked){
        assert.ok(m.instanceMatrix.array.every(Number.isFinite))
        m.userData.checked=true
      }
    })
    assert.ok(visible>20);count++
  }}
  Function(bundle.outputFiles[0].text)()
  assert.equal(ids['#line'].options.length,10)
  assert.equal(ids['#stop'].options.length,17)
  ids['#tour'].onclick()
  for(const seconds of [0,20,45,69]){
    const f=frames.get(n)
    if(f)f(performance.now()+seconds*1000)
  }
  ids['#tour'].onclick()
  let stops=0
  for(const o of ids['#line'].options){
    ids['#line'].value=o.value
    ids['#line'].onchange()
    for(const stop of ids['#stop'].options){
      ids['#stop'].value=stop.value
      ids['#stop'].onchange()
      for(const b of buttons)b.onclick()
      stops++
    }
    ids['#left'].onclick();ids['#right'].onclick()
  }
  assert.equal(stops,platforms.length+1)
  assert.ok(count>=stops*4)
})
