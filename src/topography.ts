import * as T from 'three'
import type {ElevationGrid} from './terrain.ts'

// The height field is shared by near and distant scenery. Sample in world
// space after instance transforms so the two sides of a tile meet, even
// when their batches, origins and units differ. Half floats are exact for
// the 1/64 m survey values up to 32 m, and allow hardware bilinear filtering.
export function topography(grid:ElevationGrid){
  const field=new T.DataTexture()
  const bounds=new T.Vector4()
  function replace({nx,nz,step,x0,z0,units}:ElevationGrid){
    const lut=Uint16Array.from({length:2049},(_,i)=>T.DataUtils.toHalfFloat(i/64))
    const pixels=new Uint16Array(units.length)
    for(let i=0;i<units.length;i++)pixels[i]=lut[units[i]]
    field.dispose()
    field.image={data:pixels,width:nx,height:nz}
    field.format=T.RedFormat;field.type=T.HalfFloatType
    field.minFilter=field.magFilter=T.LinearFilter
    field.needsUpdate=true
    bounds.set(x0-step*.5,z0-step*.5,1/(step*nx),1/(step*nz))
  }
  replace(grid)
  const project=T.ShaderChunk.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;',`
    vec2 baUV = ((modelMatrix * mvPosition).xz - baGrid.xy) * baGrid.zw;
    float baElevation = texture2D(baField,baUV).r;
    mvPosition = modelViewMatrix * mvPosition;
    mvPosition += viewMatrix[1] * baElevation;`)
  const world=T.ShaderChunk.worldpos_vertex.replace('worldPosition = modelMatrix * worldPosition;',`
    worldPosition = modelMatrix * worldPosition;
    worldPosition.y += baElevation;`)
  const materials=new WeakSet<T.Material>()
  function bind(material:T.Material){
    if(materials.has(material))return
    materials.add(material)
    const prior=material.onBeforeCompile,key=material.customProgramCacheKey()
    material.customProgramCacheKey=()=>key+'-caba-terrain'
    material.onBeforeCompile=function(shader,renderer){
      prior.call(this,shader,renderer)
      shader.uniforms.baField={value:field}
      shader.uniforms.baGrid={value:bounds}
      shader.vertexShader='uniform highp sampler2D baField; uniform vec4 baGrid;\n'+shader.vertexShader
        .replace('#include <project_vertex>',project)
        .replace('#include <worldpos_vertex>',world)
    }
    material.needsUpdate=true
  }
  function shadow(){
    const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
    bind(depth)
    return depth
  }
  const opaque=shadow(),cutouts=new WeakMap<T.Material,T.MeshDepthMaterial>()
  const seen=new WeakSet<T.Object3D>()
  function mount(node:T.Object3D){
    const mesh=node as T.Mesh
    if(!mesh.material||node.userData.founded||seen.has(node))return
    seen.add(node)
    const source=mesh.material
    if(Array.isArray(source))source.forEach(bind)
    else bind(source)
    if(mesh.castShadow){
      // Three supplies the map and alpha test at draw time. Preserve separate
      // depth programs for transparent foliage and other cut-out textures.
      if(!Array.isArray(source)&&source.alphaTest>0){
        let depth=cutouts.get(source)
        if(!depth){
          depth=shadow()
          cutouts.set(source,depth)
          const release=depth
          source.addEventListener('dispose',()=>release.dispose())
        }
        mesh.customDepthMaterial=depth
      }else mesh.customDepthMaterial=opaque
    }
    if(!node.frustumCulled)return
    // Do not mutate shared primitive geometry. A mesh-specific bound keeps
    // raised roofs inside both camera and shadow frusta.
    const obj=mesh as T.InstancedMesh
    if(obj.isInstancedMesh){
      if(!obj.boundingSphere)obj.computeBoundingSphere()
    }else{
      if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere()
      obj.boundingSphere=mesh.geometry.boundingSphere!.clone()
    }
    node.updateWorldMatrix(true,false)
    obj.boundingSphere!.radius+=27/Math.max(.001,node.matrixWorld.getMaxScaleOnAxis())
  }
  // Register new subtrees when they arrive. Walking the whole city every
  // frame also visited thousands of hidden skyline and railway objects.
  function added({child}:{child:T.Object3D}){child.traverse(watch)}
  function watch(node:T.Object3D){
    mount(node)
    node.addEventListener('childadded',added)
  }
  function* steps(city:T.Object3D){
    watch(city)
    for(const child of city.children){
      child.traverse(watch)
      yield
    }
  }
  return Object.assign((city:T.Object3D)=>city.traverse(watch),{replace,steps})
}
