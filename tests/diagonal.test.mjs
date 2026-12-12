import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {atSite,siteLink,directory} from '../src/atlas.ts'
import {atlasPoint} from '../src/navigation.ts'
import {hit} from '../src/flight.ts'
import {Batch} from '../src/shapes.ts'
import {diagonalShell,diagonalShops} from '../src/diagonal-scene.ts'
import {diagonalCell,diagonalCoordinates,diagonalCrossing,diagonalWall,islandView,onDiagonal,districtFront} from '../src/diagonal.ts'
import {fittedTrunks} from '../src/tree-forms.ts'

const read=name=>JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/'+name+'.bin')))
const data=read('index'),tile=read(diagonalCell)
const ids=[15577,41774,11485,37361]

test('the former Shell and YPF buildings retain their directory names without office banners',()=>{
  const signs=[],windows=[]
  diagonalShops(new Batch(),signs,{add(...a){windows.push(a)}},data)
  assert.deepEqual(signs.filter(s=>s.site!==undefined).map(s=>s.name),['Café Martínez','BBVA','788','777'])
  assert.equal(windows.length,5)
  for(const id of ids){
    const p=atSite(data,id),front=tile[1].find(f=>f[6]===id)
    assert.ok(districtFront(front[10],front[7]))
    assert.deepEqual(front.slice(0,4),data.places[id].slice(6,10))
    assert.deepEqual(siteLink(data,'#P'+id),p)
    assert.ok(diagonalWall(p.x,p.z))
    assert.equal(signs.filter(s=>s.site===id).length,1)
  }
  const list=directory(data)
  for(const q of ['Diagonal Norte','Diagonal Norte y Perón','Perón y Esmeralda']){
    const results=list.search(q)
    assert.equal(results[0].lookout,'AR02')
    assert.deepEqual(results[1],islandView())
    assert.deepEqual(results.slice(2).map(p=>p.site),[15577,11485,41774,37361])
  }
})

test('short crossings meet the pedestrian island, and the clock and canopy have collision volumes',()=>{
  const solids=[]
  diagonalShell(new Batch(),solids,data)
  for(const [u,v] of [[10.35,15.95],[59.47,16.15],[42.44,-7.95]]){
    const {x,z}=onDiagonal(u,v)
    assert.ok(diagonalCrossing(x,z))
    assert.ok(!diagonalCrossing(x+1,z+1))
  }
  for(const target of [...ids.map(i=>atSite(data,i)),islandView()]){
    const {state}=atlasPoint(target,1.75,data)
    assert.equal(hit(state,solids),null,target.label)
  }
  const tower=solids.find(p=>p.h>40)
  assert.equal(hit({x:tower.x,z:tower.z,y:40},solids),'Building')
  const under=onDiagonal(7,1.2)
  assert.equal(hit({...under,y:1.75},solids,undefined,true),null)
  assert.equal(hit({...under,y:3.6},solids),'Building')
})

test('address markers on the diagonal have fitted sidewalk positions in both resolutions',()=>{
  const moved=fittedTrunks(data.treeCurbs[diagonalCell])
  for(const n of [48,49,50,51,58,59,60,63,154,155,157,176,190,193]){
    const [x,z]=moved.get(n),p=diagonalCoordinates(x,z)
    assert.ok(p.v<5.49||p.v>25.3,n+' on the roadway')
  }
})
