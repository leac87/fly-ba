import test from 'node:test'
import assert from 'node:assert/strict'
import {archiveKey,parcelPicker} from '../src/parcel-view.ts'
import {historyViewer} from '../src/memory.ts'

const entrance=[-759,-942,-1571,81,107,581,6,615,86,0,'5-055-005']
const unlinked=[-30679,36723,-2404,18,4,0,1577,2170,16,0,'']
const eye={x:-213.75,z:-242.22,yaw:1.84401,pitch:.379}

test('a chosen entrance wins the centre of the frame and yields when out of sight',()=>{
  const straight=[0,0,0,15,0,0,6,0,0,0,'2-001-003']
  const neighbor=[7,0,0,14,0,0,8,0,0,0,'2-001-012']
  const view={x:1.6,z:10,yaw:0}
  for(const group of [[straight,neighbor],[neighbor,straight]]){
    const free=parcelPicker(view),selected=parcelPicker(view,6),away=parcelPicker({...view,yaw:Math.PI},6)
    for(const f of group){free.consider([f]);selected.consider([f]);away.consider([f])}
    assert.equal(free.selected(),neighbor)
    assert.equal(selected.selected(),straight)
    assert.equal(away.selected(),undefined)
  }
  assert.equal(archiveKey(entrance),'005-055-005')
  assert.equal(archiveKey(unlinked),'')
})
function setup(){
  const elements={}
  const ui={
    createElement(){return {textContent:''}},
    getElementById(k){
      return elements[k]??={
        open:false,children:[],textContent:'',
        replaceChildren(){this.children=[]},
        append(v){this.children.push(v)},
        showModal(){this.open=true},
        close(){this.open=false;this.onclose()},
        removeAttribute(k){delete this[k]},
        blur(){}
      }
    }
  }
  let paused=0
  const data={names:{615:'LIBERTAD',2170:'AV.CNEL. ROCA'},places:{6:[0,0,'school','PRESIDENTE ROCA'],1577:[0,0,'school','JII 13 DE 21']},
    schools:{6:['state','PRESIDENTE ROCA',1,1,'',0],1577:['infant','',0,21,'',-1]},redirects:{}}
  return {viewer:historyViewer(data,()=>paused++,()=>eye,ui),elements,pauses:()=>paused}
}
test('the school comparison loads only on demand, preserves the camera and switches dates',async t=>{
  const request=t.mock.method(globalThis,'fetch',async()=>({ok:true,text:async()=>
    '([{"fecha":"2007","proveedor":"GCBA"},{"fecha":"1997","proveedor":"Catrelsa"}])'}))
  const {viewer,elements:e,pauses}=setup()
  viewer.track(entrance)
  assert.equal(request.mock.callCount(),0)
  await viewer.show()
  assert.equal(request.mock.callCount(),1)
  assert.match(request.mock.calls[0].arguments[0],/smp=005-055-005$/)
  assert.equal(pauses(),1)
  assert.equal(e.pastTitle.textContent,'Libertad 581')
  assert.equal(e.pastNote.children[0].textContent,'Presidente Roca')
  assert.match(e.pastNote.children[1],/Colonnade/)
  assert.match(e.comparison.href,/map_action=pano/)
  assert.equal(e.taken.textContent,'2007')
  e.oldPhoto.onload()
  assert.ok(!e.oldPhoto.hidden)
  e.earlier.onclick()
  assert.equal(e.taken.textContent,'1997')
  assert.match(e.oldPhoto.src,/i=1&/)
  e.later.onclick()
  assert.equal(e.taken.textContent,'2007')
  e.leavePast.onclick()
  assert.ok(!viewer.dialog.open&&!e.oldPhoto.src)
  assert.ok(request.mock.calls[0].arguments[1].signal.aborted)
  viewer.track(unlinked)
  await viewer.show()
  assert.equal(request.mock.callCount(),1)
  assert.equal(e.taken.textContent,'')
  assert.ok(e.oldPhoto.hidden&&e.later.hidden&&e.earlier.hidden)
  assert.match(e.photoStatus.textContent,/approximate/)
  assert.match(e.comparison.href,/map_action=pano/)
})
test('an unavailable photo does not disable the independent map link',async t=>{
  t.mock.method(globalThis,'fetch',async()=>{throw Error('offline')})
  const {viewer,elements:e}=setup()
  viewer.track(entrance)
  await viewer.show()
  assert.match(e.photoStatus.textContent,/internet connection/)
  assert.match(e.comparison.href,/map_action=pano/)
  assert.ok(e.oldPhoto.hidden)
  e.leavePast.onclick()
  viewer.track(undefined)
  assert.ok(e.past.hidden)
})

