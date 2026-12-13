// A separate series, never active in timing comparisons. Measure one real main
// camera pass per leg, without changing its order, materials or depth state.
export function visibility(renderer,info){
  const gl=renderer.getContext(),draw=renderer.renderBufferDirect
  const pending=[],samples=[]
  info.visibility=samples
  let capture,frustum,height,fogLimit,camera
  function drain(){
    while(pending.length&&gl.getQueryParameter(pending[0].query,gl.QUERY_RESULT_AVAILABLE)){
      const {query,record}=pending.shift()
      record.passed=!!gl.getQueryParameter(query,gl.QUERY_RESULT)
      gl.deleteQuery(query)
    }
  }
  function estimate(o,g,record){
    if(!o.isInstancedMesh)return
    if(!g.boundingSphere)g.computeBoundingSphere()
    const bound=g.boundingSphere.clone(),matrix=o.matrixWorld.clone()
    const px=gl.drawingBufferHeight*camera.projectionMatrix.elements[5]
    record.instances=o.count
    record.outside=record.subpixel=record.fogged=0
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,matrix)
      bound.copy(g.boundingSphere).applyMatrix4(matrix).applyMatrix4(o.matrixWorld)
      const p=bound.center
      if(!o.userData.founded)p.y+=height(p.x,p.z)
      if(!frustum.intersectsSphere(bound)){record.outside++;continue}
      p.applyMatrix4(camera.matrixWorldInverse)
      const depth=-p.z-bound.radius
      if(depth>fogLimit)record.fogged++
      if(depth>0&&px*bound.radius/depth<1)record.subpixel++
    }
  }
  renderer.renderBufferDirect=function(cam,scene,g,m,o,group){
    if(!capture||cam!==camera||m.transparent||!m.depthTest||!m.depthWrite||!o.isMesh)
      return draw.call(this,cam,scene,g,m,o,group)
    const size=Math.min(g.index?.count??g.attributes.position.count,g.drawRange.count,group?.count??Infinity)
    const triangles=(o.isInstancedMesh?o.count:1)*size/3
    if(triangles<500)return draw.call(this,cam,scene,g,m,o,group)
    const record={name:o.userData.pavement?'Pavement':g.attributes.airSpan?'District':
      o.userData.all?'Skyline':o.name||g.type,triangles,passed:null}
    capture.draws.push(record)
    estimate(o,g,record)
    const query=gl.createQuery()
    gl.beginQuery(gl.ANY_SAMPLES_PASSED,query)
    try{return draw.call(this,cam,scene,g,m,o,group)}
    finally{
      gl.endQuery(gl.ANY_SAMPLES_PASSED)
      pending.push({query,record})
    }
  }
  return {
    begin(row,run,age,view,ground,planes,limit){
      drain()
      if(age<4700||run.census)return
      run.census=true
      camera=view;frustum=planes;height=ground;fogLimit=limit
      capture={label:run.label,age,draws:[]}
      samples.push(capture)
    },
    end(row){
      if(capture){capture.totalTriangles=row[7];capture.calls=row[6]}
      capture=null
    },
    finish(){drain();for(const item of pending)gl.deleteQuery(item.query)}
  }
}
