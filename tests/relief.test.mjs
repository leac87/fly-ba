import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {decode} from '../src/atlas.ts'
import {relief} from '../src/scans.ts'
import {detailWindow,focus,detailedSurveys,surveyDepth} from '../src/relief-window.ts'
import {postal,legislature} from '../src/masonry.ts'

const unpack=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
const walls=unpack('heritage')

for(const id of detailedSurveys)test(id+' detailed window follows the eye with intact seams and restores the previous indices',()=>{
  const item=walls.find(w=>w.id===id),page=unpack('surface-'+id)
  const depth=surveyDepth(page,decode(page.values))
  assert.equal(page.id,id)
  assert.equal(depth.length,page.cols*page.rows)
  assert.ok(page.measured>=page.direct&&page.direct>(page.offset?700000:480000)&&page.visible>page.direct)
  assert.equal((page.cols-1)*(page.rows-1),(item.cols-1)*(item.rows-1)*16)
  assert.equal(Buffer.from(page.map,'base64').toString('ascii',8,12),'WEBP')
  const m=new T.MeshBasicMaterial()
  const outer=relief(item,m,1)
  const idx=outer.geometry.index.array,initial=idx.slice()
  const patch=detailWindow(item,outer,page,depth)
  const g=patch.mesh.geometry
  assert.ok(!patch.mesh.visible)
  const step=4
  const a=item.angle*Math.PI/180
  const c=Math.cos(a),s=Math.sin(a)
  const position=new T.Vector3(item.x+8*s,1.75,item.z+8*c)
  const look=new T.Vector3(-s,.21,-c).normalize()
  const ground=focus(item,position,look)
  assert.ok(ground.front&&ground.d<=8.001)
  assert.ok(!focus(item,position,look.clone().negate()).front)
  const high=focus(item,position,new T.Vector3(-s,3.8,-c).normalize())
  assert.ok(ground.row>high.row)
  function inspect(col,row){
    patch.move(col,row)
    outer.updateMatrixWorld()
    assert.ok(patch.mesh.visible)
    assert.ok(patch.mesh.matrixWorld.equals(outer.matrixWorld))
    const cols=16*48+1,rows=10*48+1
    assert.equal(g.index.count,(cols-1)*(rows-1)*6)
    const pos=g.getAttribute('position'),uv=g.getAttribute('uv')
    const parent=outer.geometry.getAttribute('position')
    const check=(i,j)=>{
      const n=j*cols+i
      const edge=Math.min(i,j,cols-1-i,rows-1-j)===0
      const p=col+Math.floor(i/step)+(row+Math.floor(j/step))*item.cols
      const next=i%step?p+1:j%step?p+item.cols:p
      const t=((i%step)||(j%step))/step
      const z=edge?parent.getZ(p)*(1-t)+parent.getZ(next)*t:
        (depth[(row*step+j)*page.cols+col*step+i]+page.offset)*.01
      assert.ok(Math.abs(pos.getZ(n)-z)<.00001)
      assert.ok(Math.abs(uv.getX(n)-(col*step+i)/(page.cols-1))<.000001)
      assert.ok(Math.abs(uv.getY(n)-(1-(row*step+j)/(page.rows-1)))<.000001)
      assert.ok(g.boundingSphere.containsPoint(new T.Vector3().fromBufferAttribute(pos,n)))
    }
    for(let i=0;i<cols;i++){check(i,0);check(i,rows-1)}
    for(let j=0;j<rows;j++){check(0,j);check(cols-1,j)}
    for(let j=17;j<rows-6;j+=29)for(let i=9;i<cols-6;i+=71)check(i,j)
    for(let j=0;j<item.rows-1;j++){
      const start=j*(item.cols-1)*6
      for(const i of [0,col-1,col,col+191,col+192,item.cols-2]){
        if(i<0||i>=item.cols-1)continue
        const k=start+i*6+2,inside=i>=col&&i<col+192&&j>=row&&j<row+120
        assert.equal(idx[k],inside?0:initial[k])
      }
    }
  }
  inspect(ground.col,ground.row)
  inspect(high.col,high.row)
  inspect(0,0)
  inspect(item.cols-193,item.rows-121)
  patch.dispose()
  assert.equal(outer.children.length,0)
  assert.ok(Buffer.from(idx.buffer).equals(Buffer.from(initial.buffer)))
  assert.throws(()=>detailWindow(item,outer,page,depth.subarray(1)),/Mismatched/)
  m.dispose();outer.geometry.dispose()
})

test('both survey entrances have separate close-range doors, window mouldings and column capitals',()=>{
  for(const draw of [postal,legislature]){
    let n=0
    const kit={solids:[],box(x,y,z,w,h,d,c,...r){
      assert.ok(w>0&&h>0&&d>0&&[x,y,z,...r].every(Number.isFinite));n++
    },column(x,y,z,r,h){
      assert.ok(r>0&&h>0&&[x,y,z].every(Number.isFinite));n++
    }}
    draw(kit,false)
    const far=n
    draw(kit,true)
    assert.ok(n-far>3200&&far>0)
  }
})

