// Injected into a production build in memory. No driver, browser launch or virtual clock.
export function probe(config){
  const {queue,series,fixed,columns}=config
  const info={ua:navigator.userAgent,cores:navigator.hardwareConcurrency,dpr:devicePixelRatio,
    size:[innerWidth,innerHeight],epoch:performance.timeOrigin,events:[],tasks:undefined,runs:[],columns,fixed}
  for(const type of ['resize','visibilitychange','blur','error','unhandledrejection'])
    addEventListener(type,e=>info.events.push([performance.now(),type,e.message,document.hidden,innerWidth,innerHeight]))
  if(PerformanceObserver.supportedEntryTypes.includes('longtask')){
    info.tasks=[]
    new PerformanceObserver(list=>{for(const t of list.getEntries())info.tasks.push([t.startTime,t.duration])}).observe({type:'longtask',buffered:true})
  }
  const post=(url,d)=>fetch(url,{method:'POST',body:JSON.stringify(d)}).then(r=>{if(!r.ok)throw Error(r.statusText)})
  let i=-1,start,last,row,stamp,run,record,lag,shadow,diag,firstInput,input,heap,heapTime=0
  const profile=series==='profile'
  const extra=series==='supplement'
  const visuals=series==='views'
  let shot=false,beneath,ahead,launchInput
  window.B={
    startGuide(){
      launchInput=performance.now()
      dispatchEvent(new KeyboardEvent('keydown',{code:'Space'}))
      dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}))
    },
    coverage(s,ready){
      beneath=ready(s.x,s.z)
      ahead=ready(s.x+Math.sin(s.yaw)*s.speed*1.25,s.z-Math.cos(s.yaw)*s.speed*1.25)
    },
    begin(s,launch,phase,now){
      const t=performance.now()
      if(i<0){info.init=t;i=0;start=t;return true}
      if(record&&row){row[0]=t-last;run.frames.push(row)}
      if(!run||t-start>=queue[i].ms||phase==='crashed'){
        if(run){
          run.crash=phase==='crashed'
          if(run.crash)info.events.push([t,'crash',i])
          i++
          if(i<queue.length)post('/step',run)
        }
        if(i===queue.length){
          diag?.finish()
          document.title='Saving Fly BA'
          document.body.innerHTML='<h1>Saving flights…</h1>'
          post('/save',info).then(()=>{
            document.title='Complete'
            document.querySelector('h1').textContent=i+' flights saved'
          })
          return false
        }
        const {alt,speed,label,x=17,z=-176,yaw=Math.PI,pitch=0,scout=false,guided=false}=queue[i]
        run={alt,speed,start:t,label,frames:[]}
        info.runs.push(run)
        start=t;this.alt=guided||scout?null:alt;shot=false
        if(!guided)Object.assign(s,{x,y:alt,z,yaw,pitch,bank:0,speed:speed/3.6,time:0})
        launch(scout,guided,guided||queue[i].startInput)
        document.title='Fly BA '+(i+1)+'/'+queue.length
      }
      const age=t-start
      if(extra){
        const spec=queue[i]
        if(spec.climb)this.alt=39+961*(1-Math.cos(age*Math.PI/4000))/2
        if(spec.walk&&age>1600&&!firstInput){
          firstInput=performance.now()
          dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
        }
        if(spec.walk&&age>4000&&!spec.released){
          dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
          spec.released=true
        }
      }
      record=age>=1500
      last=stamp=t;lag=t-now
      row=[null]
      return true
    },
    mark(){if(row){const t=performance.now();row.push(t-stamp);stamp=t}},
    before(r,camera,height,frustum,limit){
      shadow=+r.shadowMap.needsUpdate
      this.mark()
      if(diag&&row)diag.begin(row,run,last-start,camera,height,frustum,limit)
    },
    end(r,s,scale){
      if(!info.gpu){
        const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
        info.gpu=gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)
        info.buffer=[gl.drawingBufferWidth,gl.drawingBufferHeight]
        info.first=performance.now()
        if(profile)diag=diagnostics(r,info)
        if(series==='visibility')diag=visibility(r,info)
      }
      if(!row)return
      this.mark()
      const {render:a,memory:m,programs}=r.info
      if(last-heapTime>500){heapTime=last;heap=performance.memory?.usedJSHeapSize/1048576||null}
      if(firstInput>0&&!input&&s.speed>0)input=performance.now()-firstInput
      row.push(a.calls,a.triangles,scale,s.z,s.y,s.speed,document.hidden,
        Math.floor(innerWidth*r.getPixelRatio()*scale),Math.floor(innerHeight*r.getPixelRatio()*scale),
        m.geometries,m.textures,programs?.length,heap,shadow,null,lag,null,null,null,s.x,input||null)
      if(extra){
        row.push(beneath,ahead)
        if(launchInput){info.firstInteractionMs=performance.now()-launchInput;launchInput=0}
        if(input){info.walkInputMs=input;input=null;firstInput=-1}
      }
      if(diag)diag.end(row)
      if(visuals&&!shot&&last-start>=queue[i].at){
        shot=true
        info.shots??=[]
        const view={label:run.label,x:s.x,z:s.z,y:s.y,scale,width:row[13],height:row[14]}
        info.shots.push(view)
        const canvas=document.createElement('canvas')
        canvas.width=1280;canvas.height=720
        canvas.getContext('2d').drawImage(r.domElement,0,r.domElement.height-view.height,view.width,view.height,0,0,1280,720)
        post('/shot/'+i,{image:canvas.toDataURL('image/webp',.95)})
      }
    }
  }
}
