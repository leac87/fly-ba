import fs from 'node:fs'
import path from 'node:path'
import {root} from '../scripts/archive.mjs'
const [name,from,to]=process.argv.slice(2)
if(!from||!to||fs.existsSync(to)||!['adaptive','bounds','frustum','shadow','grain'].includes(name))throw Error('Use a source snapshot and a fresh destination')
fs.mkdirSync(to,{recursive:true})
for(const file of ['src','tests','index.html','package.json','tsconfig.json','pnpm-lock.yaml','source.patch','head.txt']){
  if(fs.existsSync(from+'/'+file))fs.cpSync(from+'/'+file,to+'/'+file,{recursive:true})
}
function replace(file,match,next){
  const p=to+'/src/'+file
  const text=fs.readFileSync(p,'utf8').replaceAll('\r\n','\n')
  if(text.split(match).length!==2)throw Error('Anchor changed '+match)
  fs.writeFileSync(p,text.replace(match,next))
}
function copy(file,dest){
  fs.copyFileSync(path.join(import.meta.dirname,file),to+'/'+dest,fs.constants.COPYFILE_EXCL)
}
if(name==='grain'){
  copy('window-grain.ts','src/window-grain.ts')
  copy('window-grain.test.mjs','tests/window-grain.test.mjs')
  replace('displays.ts',"import {paint,random} from './shapes'","import {paint,random} from './shapes'\nimport {windowGrain} from './window-grain.ts'")
  replace('displays.ts','  const tex=paint(size*cols,size*rows,c=>{','  const grain=windowGrain(cols,rows,random)\n  const tex=paint(size*cols,size*rows,c=>{')
  replace('displays.ts',`      for(let n=0;n<5600;n++){
        box(rng()*320,rng()*320,rng()*1.42+.54,1.25,rng()>.5?'#fff8e521':'#17162324')
      }`,'      grain(c,i)')
}
if(name==='frustum'){
  copy('frustum.ts','src/batch-visibility.ts')
  copy('frustum.test.mjs','tests/batch-visibility.test.mjs')
  replace('shapes.ts',"import * as T from 'three'","import * as T from 'three'\nimport {staticBatches} from './batch-visibility.ts'")
  replace('shapes.ts','mesh.instanceMatrix.array.set(matrices)','mesh.instanceMatrix.array.set(matrices)\n      if(mesh.count>=128)staticBatches.add(mesh)')
  replace('shapes.ts','const mesh=new T.InstancedMesh(geom,mat,cell.length)','const mesh=new T.InstancedMesh(geom,mat,cell.length)\n    if(mesh.count>=128)staticBatches.add(mesh)')
  replace('world.ts',"import * as T from 'three'","import * as T from 'three'\nimport {installBoxTest} from './batch-visibility'")
  replace('world.ts','  // Fleet meshes move','  installBoxTest(renderer,camera,view,sun)\n  // Fleet meshes move')
}
if(name==='shadow'){
  copy('shadow-index.ts','src/shadow-index.ts')
  copy('shadow-index.test.mjs','tests/shadow-index.test.mjs')
  replace('shapes.ts',"import * as T from 'three'","import * as T from 'three'\nimport {indexShadowPositions} from './shadow-index.ts'")
  replace('shapes.ts','const flat=new T.PlaneGeometry(1,1)','for(const g of [cube,canopy,cylinder,cone])indexShadowPositions(g)\nconst flat=new T.PlaneGeometry(1,1)')
  replace('batch-visibility.ts',"import * as T from 'three'","import * as T from 'three'\nimport {shadowIndices} from './shadow-index.ts'")
  replace('batch-visibility.ts','    draw.call(this,cam,scene,g,mat,obj,group)',`    if(cam===sun.shadow.camera){
      const depth=mat as T.MeshDepthMaterial
      const index=shadowIndices.get(g)
      if(index&&depth.isMeshDepthMaterial&&!depth.map&&!depth.alphaMap&&!depth.displacementMap&&!depth.wireframe){
        // WebGLRenderer binds the element array during this synchronous call.
        // Keep the original index for lit passes, picking and later users.
        const saved=g.index
        g.index=index
        try{return draw.call(this,cam,scene,g,mat,obj,group)}
        finally{g.index=saved}
      }
    }
    draw.call(this,cam,scene,g,mat,obj,group)`)
}
if(name==='adaptive'){
  copy('adaptive.ts','src/desktop-scale.ts')
  copy('adaptive.test.mjs','tests/desktop-scale.test.mjs')
  replace('world.ts',"import * as T from 'three'","import * as T from 'three'\nimport {DesktopScale} from './desktop-scale'")
  replace('world.ts','const quality=new FlightResolution()','const quality=new FlightResolution(),desktop=new DesktopScale()')
  replace('world.ts','const resolution=quality.sample(',`const area=innerWidth*innerHeight*native*native
    const resolution=!mobileGraphics&&area<1400000?
      desktop.sample(performance.now(),!scout&&s.y>=24&&s.time>0,area):
      quality.sample(`)
}
if(name==='bounds'){
  // One variable, the partitioning of dense static sector batches. Preserve
  // the exact instances, materials, bounds padding, collision and shadows.
  replace('sectors.ts','  b.mount(g)\n  return {g,solids}', '  b.mount(g,true,true,128,1200)\n  return {g,solids}')
  replace('sectors.ts','curb.mount(fixtures,true,true,96)','curb.mount(fixtures,true,true,96,1200)')
  replace('sectors.ts','b.mount(g,true,true,96)','b.mount(g,true,true,96,1200)')
  replace('sectors.ts','b.mount(g,false,true,mobileGraphics?128:0,1800)','b.mount(g,false,true,128,1200)')
  copy('bounds.test.mjs','tests/sector-partitions.test.mjs')
}
console.log('Built isolated candidate',name,to)
