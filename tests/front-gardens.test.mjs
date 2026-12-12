import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {roofViews} from '../src/atlas.ts'
import {housingRows,joinResidentialWalls} from '../src/house-edges.ts'
import {gardenRows,frontGarden} from '../src/front-garden.ts'
import {curbAccess} from '../src/curb-access.ts'
import {homeStudies,byParcel,frontGable,studyVolume} from '../src/home-references.ts'
import {studiedHouse} from '../src/studied-houses.ts'
import {heightOnRoof,roofShape} from '../src/roof-profile.ts'
import {parcelPicker} from '../src/parcel-view.ts'
import {streetView} from '../src/navigation.ts'
import {fitBays} from '../src/bays.ts'
import approaches from '../src/garden-approaches.json' with {type:'json'}
const load=file=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+file+'.bin')))

test('coincident returns merge without moving a different number or corner entrance',()=>{
  const main=[0,0,0,24,1,134,-1,500,22,0,'1-234-001',65,undefined,4,47]
  const extra=main.slice()
  extra[0]=-12;extra[13]=12
  const joined=joinResidentialWalls([main,extra])
  assert.equal(joined.length,1)
  assert.deepEqual(joined[0].slice(0,4),[-6,0,0,36])
  assert.equal(joined[0][14],undefined)
  assert.equal(main[14],47)
  for(const [i,value] of [[2,1571],[5,136],[7,406],[8,11],[10,'1-234-002'],[13,20],[13,28]]){
    const other=extra.slice()
    other[i]=value
    assert.equal(joinResidentialWalls([main,other]).length,2)
  }
})

test('measured front yards leave a driveway and hold back curb furniture',()=>{
  const access=curbAccess()
  access.garden(0,0,1,0,8,5)
  assert.equal(access.gardens,1)
  assert.ok(access.blocks(1,4,true)&&access.blocks(-3.6,2,false))
  assert.ok(!access.blocks(0,6.6,true)&&!access.blocks(-6,3,false))
  const boxes=[],plants=[]
  frontGarden(5,9,-3.3,1.13,2.77,2.96,'#222','#ccc','#777',(...a)=>boxes.push(a),(...a)=>plants.push(a),.727,false,false)
  assert.ok(plants.length>2&&boxes.length>20)
  for(const [u,y,v,w,h,d] of boxes){
    assert.ok([u,y,v,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0)
    if(v>4.71&&y>.32)assert.ok(u+w/2<1.46||u-w/2>4.04,'fence inside driveway')
  }
})

test('address cameras respect the measured garden and ordinary views are unchanged',()=>{
  assert.ok(Object.keys(approaches).length>9000)
  const [key,d]=Object.entries(approaches).find(([,depth])=>depth>61)
  const [x,z]=key.split('/').map(n=>n/4)
  const expected=streetView({x,z,yaw:0,road:1,entrance:7,label:'Casa'},{})
  assert.ok(expected.z-z>=d/10+4.74)
  const natural=streetView({x:117,z:143,yaw:0,road:1,entrance:7,label:'Casa'},{})
  assert.equal(natural.z,149)
})

test('each illustrated stop opens its own archive and retains the surveyed entrances',()=>{
  const atlas=load('index'),roofs=load('rooftops')
  assert.equal(homeStudies.length,16)
  assert.equal(byParcel.size,16)
  for(const study of homeStudies){
    const {cell,smp,id}=study,tile=load(cell)
    const [x,z,yaw]=roofViews[id*2-1].item.view
    const picker=parcelPicker({x,z,yaw},undefined,atlas)
    picker.consider(tile[1])
    assert.equal(picker.selected()?.[10],smp)
    const idx=tile[0].findIndex(p=>studyVolume(study,p))
    assert.ok(idx>=0)
    const p=tile[0][idx]
    const shape=roofShape(p,roofs[cell][1][idx])
    const gable=frontGable(study,shape)
    if(id===1||id===4){
      const [u,h,v]=gable.points[4],[rx,,rz]=gable.points[5]
      const crest=heightOnRoof(shape,u*.71+rx*.29,v*.71+rz*.29)
      assert.ok(Math.abs(crest-h)<.001,'roof and collision disagree at '+id)
    }else assert.equal(gable,undefined)
    const rows=fitBays(housingRows(gardenRows(tile[1],cell),atlas,cell),atlas)
    const boxes=[],tags=[],panels=[]
    for(const row of rows.filter(r=>r[10]===smp)){
      const [u,v,a,w,,number]=row
      studiedHouse(study,a,w/4-.23,number,(...args)=>boxes.push(args),(...args)=>panels.push(args),
        (...args)=>tags.push(args),curbAccess(),u/4,v/4,Math.cos(a*.001),-Math.sin(a*.001),()=>{})
    }
    const entries=panels.filter(r=>['pasillo','porter','zaguan','tablero','vidrio'].includes(r[5]))
    assert.equal(entries.length,1,'wrong entry count at '+id)
    assert.ok(tags.some(r=>roofViews[id*2-1].item.label.endsWith(' '+r[5])))
    assert.ok(boxes.length>=20)
    for(const [u,y,v,w,h,d] of boxes){
      assert.ok([u,y,v,w,h,d].every(Number.isFinite)&&w>0&&h>0&&d>0)
    }
  }
})
