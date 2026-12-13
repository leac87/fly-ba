// Only for independent profiling sessions. Each query is read in a later
// frame, after availability is reported. Never nest TIME_ELAPSED queries.
export function passes(renderer,info){
  const gl=renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const report=info.passes={timer:!!ext,disjoint:0,unresolved:0,groups:{},startup:window.B.phases}
  const pending=[]
  let current,shadow,serial=0,started,frame
  function poll(){
    if(!ext||!pending.length)return
    if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
      report.disjoint++
      for(const {q} of pending)gl.deleteQuery(q)
      pending.length=0
      return
    }
    while(pending.length&&gl.getQueryParameter(pending[0].q,gl.QUERY_RESULT_AVAILABLE)){
      const {q,row,index}=pending.shift()
      row[index]=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
      gl.deleteQuery(q)
    }
  }
  function beginQuery(index){
    if(!ext||pending.length>=12)return
    const q=gl.createQuery()
    if(!q)return
    gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
    current={q,row:frame,index}
  }
  function endQuery(){
    if(!current)return
    gl.endQuery(ext.TIME_ELAPSED_EXT)
    pending.push(current)
    current=null
  }
  const map=renderer.shadowMap,render=map.render,draw=renderer.renderBufferDirect
  renderer.renderBufferDirect=function(cam,scene,g,mat,obj,group){
    if(!shadow)return draw.call(this,cam,scene,g,mat,obj,group)
    const counts=renderer.info.render,calls=counts.calls,before=counts.triangles
    const result=draw.call(this,cam,scene,g,mat,obj,group)
    if(counts.calls!==calls){
      const kind=g.attributes.airSpan?'District':g.type
      const key=kind+(obj.isInstancedMesh?' instances':'')+(mat.alphaTest?' cutout':'')+
        (mat.map?' mapped':'')+(mat.displacementMap?' displaced':'')
      const total=report.groups[key]??={calls:0,triangles:0,instances:0}
      total.calls+=counts.calls-calls
      total.triangles+=counts.triangles-before
      total.instances+=obj.isInstancedMesh?obj.count:1
    }
    return result
  }
  map.render=function(...args){
    if(!frame||!map.needsUpdate)return render.apply(this,args)
    const stats=renderer.info.render,before=stats.triangles,calls=stats.calls
    shadow=true
    beginQuery(27)
    const start=performance.now()
    try{return render.apply(this,args)}
    finally{
      const elapsed=performance.now()-start
      endQuery()
      shadow=false
      frame[28]=elapsed
      frame[29]=stats.calls-calls
      frame[30]=stats.triangles-before
      beginQuery(31)
    }
  }
  return {
    begin(){
      poll()
      started=performance.now()
      ++serial
      // The probe still appends the common columns before end(). Use a
      // separate array during rendering, then redirect the pending queries.
      frame=[]
      if(!map.needsUpdate&&serial%12===0)beginQuery(31)
    },
    end(row){
      endQuery()
      for(const item of pending)if(item.row===frame)item.row=row
      row.push(null,frame[28]??null,frame[29]??null,frame[30]??null,null,performance.now()-started-(frame[28]??0))
      frame=null
    },
    finish(){
      poll()
      report.unresolved=pending.length
      for(const {q} of pending)gl.deleteQuery(q)
    }
  }
}
