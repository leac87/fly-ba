// Separate diagnostic only. Replay the same live light and scene twice.
// Timed pairs never read pixels. A later, untimed pair checks the whole RGBA map.
export function shadowPairs(renderer,info){
  const map=renderer.shadowMap,original=map.render
  const gl=renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const report=info.shadowPairs={timer:!!ext,disjoint:0,unresolved:0,pairs:[],images:[]}
  const pending=[]
  let which,run,age,previous,step=0
  function poll(){
    if(!ext||!pending.length)return
    if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
      report.disjoint++
      for(const {q} of pending)gl.deleteQuery(q)
      pending.length=0
      return
    }
    while(pending.length&&gl.getQueryParameter(pending[0].q,gl.QUERY_RESULT_AVAILABLE)){
      const {q,sample}=pending.shift()
      sample.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
      gl.deleteQuery(q)
    }
  }
  map.render=function(...args){
    if(!which)return original.apply(this,args)
    const mode=which
    which=null
    const order=step%2?['compact','original']:['original','compact']
    const pair={flight:info.runs.length,label:run.label,age,first:order[0]}
    let pixels
    for(const key of order){
      const sample=pair[key]={gpu:null}
      window.B.skipCompact=key==='original'
      this.needsUpdate=true
      const counts=renderer.info.render,calls=counts.calls,tri=counts.triangles
      const q=mode==='timer'&&ext&&pending.length<12?gl.createQuery():null
      if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
      const before=performance.now()
      try{original.apply(this,args)}
      finally{
        sample.cpu=performance.now()-before
        window.B.skipCompact=false
        if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push({q,sample})}
      }
      sample.calls=counts.calls-calls
      sample.triangles=counts.triangles-tri
      if(mode==='image'){
        const target=args[0][0].shadow.map
        const {width,height}=target
        pair.size=[width,height]
        const copy=new Uint8Array(width*height*4)
        renderer.readRenderTargetPixels(target,0,0,width,height,copy)
        if(!pixels)pixels=copy
        else{
          let mismatch=0,nonwhite=0
          for(let i=0;i<copy.length;i++){
            if(copy[i]!==pixels[i])mismatch++
            if(copy[i]!==255)nonwhite++
          }
          pair.mismatch=mismatch
          pair.nonwhite=nonwhite
          pair.bytes=copy.length
        }
      }
    }
    if(mode==='timer'){report.pairs.push(pair);step++}
    else report.images.push(pair)
  }
  return {
    begin(row,flight,t){
      poll()
      run=flight;age=t
      if(run!==previous){step=0;previous=run}
      which=step<10&&age>=1800+step*360&&age<5600?'timer':
        age>=6000&&!report.images.some(r=>r.flight===info.runs.length)?'image':null
    },
    end(){},
    finish(){
      poll()
      report.unresolved=pending.length
      for(const {q} of pending)gl.deleteQuery(q)
    }
  }
}
