import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {createCanvas} from '@napi-rs/canvas'
import {Group,Matrix4,Vector3} from 'three'
import {railStops} from '../src/track.ts'
import {atlasPoint} from '../src/navigation.ts'
import {hit} from '../src/flight.ts'

test('the actual station and train meshes load and animate at all platform launches',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  const previous=globalThis.document
  globalThis.document={createElement:()=>createCanvas(4,4)}
  try{
    const {railways}=await server.ssrLoadModule('/src/railways.ts')
    const data=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
    const city=new Group(),solids=[]
    const update=railways(city,data.rail,data.trackside,new Map(),solids)
    assert.ok(solids.length>200)
    const matrix=new Matrix4(),point=new Vector3()
    for(const stop of railStops(data.rail)){
      const {item,name}=stop
      const {state}=atlasPoint(item,1.75,data)
      assert.equal(hit(state,solids),null,name)
      update.focus(item.train,100)
      const cab=city.getObjectByName('Cab '+item.train[0])
      const cars=city.getObjectByName('Cars '+item.train[0])
      const vertices=car=>car.geometry.attributes.position.count
      assert.ok(vertices(cab)>0&&vertices(cars)>0)
      function position(t){
        update(t,state)
        let closest=Infinity,at
        for(const mesh of [cab,cars]){
          assert.ok(mesh.count<=mesh.instanceMatrix.count)
          for(let i=0;i<mesh.count;i++){
            mesh.getMatrixAt(i,matrix)
            assert.ok(matrix.elements.every(Number.isFinite))
            if(mesh!==cab)continue
            point.setFromMatrixPosition(matrix)
            const distance=Math.hypot(point.x-state.x,point.z-state.z)
            if(distance<closest){closest=distance;at=point.clone()}
          }
        }
        assert.ok(at&&closest<160,name+' nearest cab '+closest)
        return at
      }
      const start=position(100),approach=position(104)
      assert.ok(approach.distanceTo(start)>1,name)
      if(stop.d>132&&stop.d<stop.route.path.at(-4)-140){
        assert.ok(position(112).distanceTo(position(119))<.001,'dwell at '+name)
      }
    }
    update.focus(undefined,124)
    update(124,{x:0,y:1200,z:0})
  }finally{
    if(previous===undefined)delete globalThis.document
    else globalThis.document=previous
    await server.close()
  }
})

