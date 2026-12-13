// Only the diagnostic series wraps GL entry points. Never wait for the GPU.
export function diagnostics(renderer,info){
  const gl=renderer.getContext()
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const queue=[]
  let active,serial=0,draws,upload,count,compile
  const diag=info.diagnostic={timer:!!ext,disjoint:0,unresolved:0,samples:[],calls:{}}
  function drain(){
    if(!ext||!queue.length)return
    if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
      diag.disjoint++
      for(const [q] of queue)gl.deleteQuery(q)
      queue.length=0
      return
    }
    while(queue.length&&gl.getQueryParameter(queue[0][0],gl.QUERY_RESULT_AVAILABLE)){
      const [q,r]=queue.shift()
      r[20]=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
      gl.deleteQuery(q)
    }
  }
  for(const key of ['bufferData','bufferSubData','texImage2D','texSubImage2D','texStorage2D','generateMipmap',
    'compileShader','linkProgram','deleteBuffer','deleteTexture']){
    const call=gl[key].bind(gl)
    const stats=diag.calls[key]={n:0,ms:0,peak:0}
    gl[key]=function(...args){
      const a=performance.now()
      const value=call(...args)
      const dt=performance.now()-a
      stats.n++;stats.ms+=dt;stats.peak=Math.max(stats.peak,dt)
      if(key==='compileShader'||key==='linkProgram')compile+=dt
      else if(!key.startsWith('delete')){upload+=dt;count++}
      return value
    }
  }
  const original=renderer.renderBufferDirect
  renderer.renderBufferDirect=function(camera,scene,g,m,o,group){
    if(draws){
      const n=Math.min(g.index?.count??g.attributes.position.count,g.drawRange.count,group?.count??Infinity)
      const instances=o.isInstancedMesh?o.count:1
      const name=o.userData.pavement?'Pavement':g.attributes.airSpan?'District':
        o.userData.all?'Skyline':o.name||g.type
      const key=[name,m.type,!!m.map,!!o.frustumCulled].join(' / ')
      const entry=draws[key]??={calls:0,triangles:0,instances:0}
      entry.calls++;entry.triangles+=n*instances/3;entry.instances+=instances
    }
    return original.call(this,camera,scene,g,m,o,group)
  }
  return {
    begin(row,run,age){
      drain()
      if(ext&&++serial%4===0&&queue.length<8){
        active=gl.createQuery()
        gl.beginQuery(ext.TIME_ELAPSED_EXT,active)
      }
      if(age>3500&&!run.profiled){
        run.profiled=true
        draws={}
        diag.samples.push({label:run.label,draws})
      }
    },
    end(row){
      if(active){
        gl.endQuery(ext.TIME_ELAPSED_EXT)
        queue.push([active,row])
        active=null
      }
      row[22]=upload||0;row[23]=count||0;row[24]=compile||0
      upload=count=compile=0
      draws=null
    },
    finish(){
      drain()
      diag.unresolved=queue.length
      for(const [q] of queue)gl.deleteQuery(q)
    }
  }
}
