import * as T from 'three'

// These batches are immutable after construction. The city graph owns them,
// so retiring a streamed sector must not leave it in a renderer-side list.
export const staticBatches=new WeakSet<T.InstancedMesh>()

// Three has already rejected objects by sphere. A long thin batch can still
// have a very loose sphere. Test the tighter box just before draw submission.
// The sun and the main camera have separate frusta. Never change scene
// visibility, draw ranges or instance counts shared between the two passes.
export function installBoxTest(renderer:T.WebGLRenderer,camera:T.Camera,
    view:T.Frustum,sun:T.DirectionalLight){
  const box=new T.Box3()
  const draw=renderer.renderBufferDirect
  renderer.renderBufferDirect=function(cam,scene,g,mat,obj,group){
    const planes=cam===camera?view:cam===sun.shadow.camera?sun.shadow.getFrustum():null
    if(planes&&obj.frustumCulled){
      const mesh=obj as T.InstancedMesh
      let bounds:T.Box3|null=null
      let lower=0,raise=0
      if(mesh.isInstancedMesh){
        if(mesh.count>=128&&staticBatches.has(mesh)&&mesh.instanceMatrix.version===0){
          if(!mesh.boundingBox)mesh.computeBoundingBox()
          bounds=mesh.boundingBox
          if(!obj.userData.founded)raise=32
        }
      }else if(obj.userData.pavement||g.attributes.airSpan){
        if(!g.boundingBox)g.computeBoundingBox()
        bounds=g.boundingBox
        // districtMaterial lowers roofs and trees by at most 127/2 + .36 m.
        if(g.attributes.airSpan)lower=64
        else raise=32
      }
      if(bounds&&!bounds.isEmpty()){
        box.copy(bounds).applyMatrix4(obj.matrixWorld)
        box.min.y-=lower
        box.max.y+=raise
        // Include a small margin for float transforms near the clipping plane.
        box.expandByScalar(.125)
        if(!planes.intersectsBox(box))return
      }
    }
    draw.call(this,cam,scene,g,mat,obj,group)
  }
}
