import {buildElevation} from '../src/geometry.mjs'
import {writeFileSync} from 'node:fs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import assert from 'node:assert/strict'

const g=buildElevation()
const parts=[],accessors=[],bufferViews=[]
let total=0
for(const attr of [g.attributes.position,g.attributes.normal,g.attributes.color,g.index]){
  const a=attr.array,buf=Buffer.from(a.buffer,a.byteOffset,a.byteLength)
  bufferViews.push({buffer:0,byteOffset:total,byteLength:a.byteLength,target:attr===g.index?34963:34962})
  const meta={bufferView:accessors.length,componentType:a instanceof Float32Array?5126:a instanceof Uint16Array?5123:5125,count:attr.count,type:attr.itemSize===3?'VEC3':'SCALAR'}
  if(attr===g.attributes.position){
    meta.min=g.boundingBox.min.toArray()
    meta.max=g.boundingBox.max.toArray()
  }
  accessors.push(meta)
  parts.push(buf)
  total+=buf.length
  const pad=(4-total%4)%4
  if(pad){parts.push(Buffer.alloc(pad));total+=pad}
}
const json={asset:{version:'2.0',generator:'Fly BA'},scene:0,scenes:[{nodes:[0]}],
  nodes:[{mesh:0,name:'YPF • Diagonal Norte 777',extras:{wall:'Main elevation',units:'m'}}],
  meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,COLOR_0:2},indices:3,material:0}]}],
  materials:[{pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.92}}],
  accessors,bufferViews,buffers:[{byteLength:total}]}
const text=Buffer.from(JSON.stringify(json),'utf8')
const jlen=(text.length+3)&~3
const header=Buffer.alloc(20),bin=Buffer.alloc(8)
;[0x46546c67,2,28+jlen+total,jlen,0x4e4f534a].forEach((n,i)=>header.writeUInt32LE(n,4*i))
bin.writeUInt32LE(total);bin.writeUInt32LE(0x004e4942,4)
const bytes=Buffer.concat([header,text,Buffer.alloc(jlen-text.length,32),bin,...parts])
const parsed=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const result=parsed.scene.children[0].geometry
assert.deepEqual(result.index.array,g.index.array)
for(const key of ['position','color','normal'])assert.deepEqual(result.attributes[key].array,g.attributes[key].array)
writeFileSync('YPF-777.glb',bytes)
console.log('Verified GLB',bytes.length,'bytes,',g.index.count/3,'triangles,',g.attributes.position.count,'vertices')
