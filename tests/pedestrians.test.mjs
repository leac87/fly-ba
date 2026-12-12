import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,PerspectiveCamera} from 'three'
import {createServer} from 'vite'

test('crowds keep their street positions and shed close details at flight height',async()=>{
  const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false,ws:false,watch:null},appType:'custom',optimizeDeps:{noDiscovery:true,include:[]}})
  try{
    const {crowd}=await server.ssrLoadModule('/src/pedestrians.ts')
    const street=new Group(),people=crowd()
    const x=-5085,z=1360
    for(let i=0;i<21;i++)people.add(x,z+i,.24,i*.448,.97,i*39239,'#7894ae','#da976e','#503a26',!!(i%2))
    people.add(65,12,.29,0,1.05,26,'#234367','#a87050','#322526')
    people.mount(street)
    street.updateMatrixWorld(true)
    const cam=new PerspectiveCamera(),matrix=new Matrix4()
    const sample=(px,y,pz)=>{
      cam.position.set(px,y,pz)
      cam.updateMatrixWorld(true)
      street.traverse(o=>{if(o.isLOD)o.update(cam)})
      let n=0
      street.traverseVisible(o=>{
        if(!o.isInstancedMesh)return
        for(let j=0;j<o.count;j++){
          o.getMatrixAt(j,matrix)
          matrix.premultiply(o.matrixWorld)
          assert.ok(matrix.elements.every(Number.isFinite))
          assert.ok(matrix.determinant()>0)
          assert.ok(Math.abs(matrix.elements[12]-px)<1)
          assert.ok(Math.abs(matrix.elements[14]-pz)<22)
          assert.ok(matrix.elements[13]>.21&&matrix.elements[13]<2.4)
          n++
        }
      })
      return n
    }
    assert.ok(sample(x,1.75,z)>=21*29)
    assert.equal(sample(x,260,z),21*3)
    assert.equal(sample(x,700,z),0)
    assert.ok(sample(65,1.75,12)>=29)
    assert.equal(sample(65,3000,12),0)
  }finally{await server.close()}
})
