export const order=[0,4,8,2,3,7,1,5,6]
export const matrix=[...order,...order.toReversed(),...order.slice(4),...order.slice(0,4)]
export const columns=['interval','flight','viewport','stream','scene','render','calls','triangles','scale','z','alt','mps','hidden',
  'width','height','geometries','textures','programs','heapMiB','shadow','gpu','callbackLag','uploadMs','uploads','compileMs','x','inputMs']
export const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null
const sum=a=>a.reduce((s,v)=>s+v,0)
export function metrics(rows){
  if(!rows.length)return {}
  const t=rows.map(r=>r[0]).sort((a,b)=>a-b), n=t.length, ms=sum(t), sec=ms/1000
  const q=p=>t[Math.ceil(p*n)-1], over=x=>t.filter(v=>v>x).length
  const low=p=>p*n>=1?1000/mean(t.slice(-Math.ceil(p*n))):null
  const sample=k=>rows.map(r=>r[k]).filter(Number.isFinite)
  const cpu=r=>r[1]+r[2]+r[3]+r[4]+r[5]
  const slow=rows.filter(r=>r[0]>50)
  let streak=0,peakStreak=0,episodes=0,switches=0,scale
  for(const r of rows){
    if(r[0]>50){if(!streak)episodes++; peakStreak=Math.max(peakStreak,++streak)}
    else streak=0
    if(scale!=null&&scale!==r[8])switches++
    scale=r[8]
  }
  const avg=ms/n
  return {n,sec,fps:n/sec,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),low1:low(.01),low01:low(.001),
    over33:over(33.3),slow:slow.length,hang:over(100),over200:over(200),loss:sum(t.map(v=>Math.max(0,v-50)))/sec,
    perMin:episodes*60/sec,streak:peakStreak,sd:Math.sqrt(mean(t.map(v=>(v-avg)**2))),
    cpu:mean(rows.map(cpu)),outside:mean(rows.map(r=>r[0]-cpu(r))),slowOutside:mean(slow.map(r=>r[0]-cpu(r))),
    stream:mean(sample(3)),scene:mean(sample(4)),render:mean(sample(5)),calls:mean(sample(6)),triangles:mean(sample(7)),
    geometries:mean(sample(15)),textures:mean(sample(16)),programs:mean(sample(17)),heap:mean(sample(18)),
    shadows:sample(19).length?sum(sample(19)):null,gpu:mean(sample(20)),gpuN:sample(20).length,
    lag:mean(sample(21)),upload:mean(sample(22)),uploads:mean(sample(23)),compile:mean(sample(24)),input:mean(sample(26)),
    reduced:100*rows.filter(r=>r[8]<1).length/n,switches}
}
export function aggregate(runs,buffer){
  const result=metrics(runs.flatMap(r=>r.frames))
  result.resolutions={}
  result.switches=0
  for(const run of runs){
    let prev
    for(const f of run.frames){
      const size=[f[13]??Math.floor(buffer[0]*f[8]),f[14]??Math.floor(buffer[1]*f[8])].join('×')
      result.resolutions[size]=(result.resolutions[size]??0)+1
      if(prev&&prev!==size)result.switches++
      prev=size
    }
  }
  const separate=runs.filter(r=>r.frames.length).map(r=>metrics(r.frames))
  if(separate.length>1){
    result.perMin=sum(separate.map(r=>Math.round(r.perMin*r.sec/60)))*60/result.sec
    result.streak=Math.max(...separate.map(r=>r.streak))
  }
  const fps=separate.map(r=>r.fps).filter(Number.isFinite)
  return {...result,flights:runs.length,fpsSD:fps.length>=2?Math.sqrt(mean(fps.map(v=>(v-mean(fps))**2))):null}
}
export function summarize(trace){
  const {runs,buffer}=trace
  const individual=runs.map(({frames,...r},i)=>({...r,index:i+1,...aggregate([runs[i]],buffer)}))
  const scenarios=[...new Set(runs.map(r=>r.label||r.alt+'/'+r.speed))].map(key=>{
    const group=runs.filter(r=>(r.label||r.alt+'/'+r.speed)===key)
    return {key,alt:group[0].alt??null,speed:group[0].speed??null,...aggregate(group,buffer)}
  })
  const passes=[]
  if(!runs[0].label)for(let i=0;i<runs.length;i+=9)passes.push(aggregate(runs.slice(i,i+9),buffer))
  return {summary:{...aggregate(runs,buffer),startup:trace.first/1000},individual,scenarios,passes}
}
export function problems(trace,baseline=false){
  const errors=[]
  if(trace.runs.length!==(baseline?18:27))errors.push('incomplete matrix')
  if([...trace.size,...trace.buffer,trace.dpr].join()!=='1280,720,1280,720,1')errors.push('viewport')
  if(trace.events.length)errors.push('browser events')
  trace.runs.forEach((r,i)=>{
    if(r.alt!==[39,150,1000][Math.floor(matrix[i]/3)]||r.speed!==[36,198,800][matrix[i]%3])errors.push('order '+i)
    if(r.crash||sum(r.frames.map(f=>f[0]))<6000||r.frames.some(f=>f.length!==(baseline?13:columns.length)||f[12]||
      f[10]!==r.alt||Math.abs(f[11]*3.6-r.speed)>.01||!Number.isFinite(f[0])||f[0]<=0||
      ((baseline||trace.fixed)&&f[8]!==1)||(!baseline&&[13,14].some(k=>f[k]!==Math.floor(trace.buffer[k-13]*f[8])))))errors.push('flight '+(i+1))
  })
  return errors
}
