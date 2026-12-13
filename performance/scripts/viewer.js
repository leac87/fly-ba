const {history:ledger,experiments,traces,views}=await unpackArchive(document.getElementById('archive').textContent)
const $=id=>document.getElementById(id)
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const num=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—'
const id=n=>'#'+String(n).padStart(3,'0')
const tag=m=>'<span class="tag '+esc(m.status)+'">'+esc(m.id===0?'Baseline':(m.id===3||m.id===8||m.id===13||m.id===16||m.id===21||m.id===27||m.id===36)&&m.status==='accepted'?'Accepted control':m.status)+'</span>'
const title=(v,n='')=>'<div class="section"><h2>'+v+'</h2><span class="sub">'+n+'</span></div>'
const panel=body=>'<article class="panel">'+body+'</article>'
const table=(head,rows)=>'<table><thead><tr>'+head.split('|').map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
const label=m=>id(m.id)+' · '+m.description
const option=(v,l,s)=>'<option value="'+esc(v)+'" '+(String(s)===String(v)?'selected':'')+'>'+esc(l)+'</option>'
const select=(k,l,arr,s,wide=false)=>'<label class="'+(wide?'wide':'')+'">'+l+'<select id="'+k+'">'+arr.map(v=>Array.isArray(v)?option(...v,s):option(v,v,s)).join('')+'</select></label>'
const find=n=>ledger.find(m=>m.id===Number(n))
const goal={fps:[55,60,75],p95:[40,28,20],p99:[55,40,30],loss:[29,12,5],startup:[12,9,null]}
const meta={
  fps:['Average FPS','fps'],p95:['P95 interval','ms'],p99:['P99 interval','ms'],loss:['Excess delay','ms/s'],startup:['First draw','s'],
  perMin:['Stutters','/min'],calls:['Draw calls','/frame'],triangles:['Triangles','/frame'],cpu:['Game sections','ms'],
  gpu:['GPU elapsed','ms'],heap:['JS heap','MiB'],geometries:['Geometries',''],textures:['Textures',''],stream:['Streaming','ms'],
  render:['Renderer call','ms'],upload:['Upload calls','ms'],sd:['Pacing σ','ms'],hang:['Over 100 ms','frames'],max:['Longest freeze','ms'],
  lag:['Callback lag','ms'],input:['Input to draw','ms'],slow:['Over 50 ms','frames']
}
const keys=Object.keys(goal)
const bigger=k=>k==='fps'||k==='low1'||k==='low01'
const delta=(a,b,k)=>{
  if(!Number.isFinite(a)||!Number.isFinite(b))return '—'
  if(a===b||b&&Math.abs(a/b-1)<.0005)return '0%'
  return '<b class="'+((a>b)===bigger(k)?'good':'bad')+'">'+(a>b?'+':'−')+num(Math.abs(b?(a/b-1)*100:a-b))+(b?'%':'')+'</b>'
}
const shortNames=['Original baseline','Control · excluded','GPU profiling','Native control','Adaptive viewport','Native views','Adaptive views','Smaller cells','Native recheck','Cell views','Extended flights','Visibility','HUD startup error','Workspace recheck','Frozen repeat','Workspace views','Round 2 control','Static bounds','Bounds views','Bounds repeat','Native repeat','Live control','Live bounds','Live control views','Release views','Control · excluded','Shadow profile','Round 3 control','Paired shadows','Shadow indices','Reverse pairs','Pass recheck','Shadow views','Closing control','Release · excluded','Production · Providencia','Round 4 control','Startup overview','Terrain stages','Window cost',...Array.from({length:12},(_,i)=>[0,3,5,6,8,11].includes(i)?'Launch · original':'Launch · layers'),'Window layers','Window pixels','Original streets','Layered streets','Grain repeat','Closing control','Layered release']
const opts=arr=>arr.map(m=>[m.id,id(m.id)+' · '+(shortNames[m.id]??m.description)])
const valid=ledger.filter(m=>m.comparable)
const first=ledger[0]
const current=valid.findLast(m=>m.status==='accepted')??first
const referenceFor=m=>find(m?.comparedTo)??valid.findLast(v=>v.id<m?.id)??first
const earlier=referenceFor(current)
const all=(arr,word='All')=>[['',word],...new Set(arr)]
const filters=[
  ['series','Series',[['matrix','Standard matrix'],['profile','GPU profile'],['passes','Render passes'],['startup','Startup'],['atlas','Window pixels'],['shadow-pairs','Shadow pairs'],['visibility','Visibility'],['supplement','Supplementary'],['views','Visual checks'],['','All series']]],
  ['alt','Altitude',all([39,150,1000],'All heights')],['speed','Speed',all([36,198,800],'All speeds')],
  ['date','Date · ART',all(ledger.map(m=>m.date.slice(0,10)))],['method','Method',all(ledger.map(m=>m.method))],
  ['mode','Rendering',all(ledger.map(m=>m.mode))],['res','Resolution',all(ledger.flatMap(m=>Object.keys(m.summary.resolutions)))],
  ['hardware','Hardware',all(ledger.map(m=>m.gpu))],['only','Milestone',[['','All'],...opts(ledger)]],
  ['status','Status',all(ledger.map(m=>m.status))]
]
const defaultSelection=()=>({series:'matrix',alt:'',speed:'',date:'',method:'',mode:'',res:'',hardware:'',only:'',status:''})
let state=defaultSelection(),active=current.id,against=earlier.id,filtered=[],open=false,selectionChanged=false
const matches=(m,key,value)=>!state[key]||String(value)===state[key]
const match=m=>matches(m,'series',m.series)&&matches(m,'date',m.date.slice(0,10))&&matches(m,'method',m.method)&&
  matches(m,'hardware',m.gpu)&&matches(m,'only',m.id)&&matches(m,'status',m.status)&&matches(m,'mode',m.mode)&&
  (!state.res||Object.hasOwn(m.summary.resolutions,state.res))&&
  (!state.alt&&!state.speed||m.individual.some(r=>matches(m,'alt',r.alt)&&matches(m,'speed',r.speed)))
const slice=m=>{
  if(!m)return
  const runList=traces[m.id].runs.filter(r=>matches(m,'alt',r.alt)&&matches(m,'speed',r.speed))
  const summary=state.alt||state.speed?{...aggregate(runList,m.buffer),startup:m.summary.startup}:m.summary
  return {...m,summary,runs:runList}
}
function controls(){
  filtered=ledger.filter(match).map(slice)
  if(!filtered.some(m=>m.id===active)){
    active=(filtered.findLast(m=>m.comparable)??filtered.at(-1))?.id
    selectionChanged=false
  }
  if(!selectionChanged)against=referenceFor(find(active)).id
  $('filters').innerHTML='<div class="filters">'+select('active','Inspect',opts(filtered),active,true)+
    select('against','Compare with',opts(ledger),against,true)+filters.slice(0,3).map(([k,l,a])=>select(k,l,a,state[k])).join('')+
    '<button id="reset">Reset</button></div><details '+(open?'open':'')+'><summary>More filters · '+filtered.length+' of '+ledger.length+' captures</summary><div class="filters">'+
    filters.slice(3).map(([k,l,a])=>select(k,l,a,state[k])).join('')+'</div><small>Resolution matches captures containing that viewport. All frames in a matching flight still count. Comparison and baseline remain available outside filters.</small></details>'
  $('filters').querySelector('details').ontoggle=e=>open=e.target.open
  for(const [k] of filters)$(k).onchange=e=>{state[k]=e.target.value;draw()}
  $('reset').onclick=()=>{state=defaultSelection();active=current.id;selectionChanged=open=false;draw()}
  $('active').onchange=e=>{active=Number(e.target.value);selectionChanged=false;draw()}
  $('against').onchange=e=>{against=Number(e.target.value);selectionChanged=true;draw()}
}
function evidence(m,b){
  if(!m.comparable||!b.comparable||m.id===b.id)return ''
  const paired=m.individual.flatMap((r,i)=>{
    const other=b.individual[i]
    if(!other||other.alt!==r.alt||other.speed!==r.speed||!matches(m,'alt',r.alt)||!matches(m,'speed',r.speed))return []
    return [{fps:r.fps-other.fps,loss:r.loss-other.loss,tri:r.triangles-other.triangles}]
  })
  if(!paired.length)return ''
  const spread=x=>mean(x.scenarios.filter(s=>matches(x,'alt',s.alt)&&matches(x,'speed',s.speed)).map(c=>c.fpsSD).filter(Number.isFinite))
  const count=predicate=>paired.filter(predicate).length+' / '+paired.length
  const noise=Math.max(spread(m),spread(b))
  return '<details><summary>Repeatability · '+count(p=>p.fps>0)+' faster flights · '+count(p=>p.loss<0)+' with less delay</summary>'+
    '<p>Mean within-condition FPS deviation was '+num(spread(m),2)+' for '+id(m.id)+' and '+num(spread(b),2)+' for '+id(b.id)+'. '+count(p=>p.tri<0)+' flights submitted fewer triangles.</p>'+
    (Math.abs(m.summary.fps-b.summary.fps)<noise?'<p class="note">The FPS gap is smaller than the observed spread. More trials are needed to separate it from run variability.</p>':'')+
    '<small>Flight order and condition are matched. This descriptive check cannot control concurrent system load. Strict wins exclude ties.</small></details>'
}
function launchEvidence(m){
  if(m.id<40||m.id>58)return ''
  const visits=ledger.filter(v=>v.id>=40&&v.id<=51)
  if(visits.length!==12)return ''
  const a=visits[0],b=visits[1]
  const rows=visits.map(v=>{
    const p=v.startupProfile
    const arm=v.tree===a.tree?'A':v.tree===b.tree?'B':''
    return {arm,first:p.first,atlas:p.stages.find(s=>s.name==='Shop window atlas').ms,
      grain:p.terrain['Window grain'].ms,input:p.firstInput,fps:v.summary.fps}
  })
  const labels={first:'First draw',atlas:'Shop window atlas',grain:'Grain only',input:'Input to draw'}
  const data=launchComparison(rows).filter(r=>labels[r.key])
  return '<details'+(m.series==='startup'?' open':'')+'><summary>Round 4 startup | Six pairs of guided launches</summary>'+
    '<p>Fixed comparison of #040 to #051. First draw was faster in '+data[0].wins+' of 6 pairs. Times in milliseconds.</p>'+
    table('Stage|Original median|Layered median|Paired change|Paired MAD|Faster pairs',data.map(r=>[
      labels[r.key],num(r.A,2),num(r.B,2),num(r.pairedChange,2),num(r.pairedMAD,2),r.wins+' / 6']))+
    '<small>Each pair contains one launch per build. Paired change is the median difference, layered minus original. MAD measures the median absolute deviation of those differences. All launches share one machine.</small></details>'
}
function overview(m,b){
  const s=m.summary,base=slice(first).summary,prev=slice(valid.findLast(h=>h.id<m.id)),accepted=slice(valid.findLast(h=>h.status==='accepted'&&h.id<m.id))
  const gpu=m.gpu.includes('Iris')?'Intel Iris Xe':m.gpu
  $('subtitle').textContent=[id(m.id),m.date.slice(0,10),gpu,m.size.join(' × '),s.flights+' flights',num(s.n,0)+' frames'].join('   ·   ')
  const compare=(other,k)=>delta(s[k],other?.summary[k],k)
  const ok=m.comparable&&b.comparable&&m.gpu===b.gpu&&m.method===b.method&&m.buffer.join()===b.buffer.join()
  const cards=keys.map(k=>{
    const t=goal[k][0],gain=(s[k]-base[k])/(t-base[k])
    const progress=Number.isFinite(gain)?Math.min(100,Math.max(0,gain*100)):0
    return '<article class="card"><div class="eyebrow">'+meta[k][0]+'</div><strong class="big">'+num(s[k],k==='startup'?2:1)+' <span>'+meta[k][1]+'</span></strong>'+
      '<small>vs '+id(b.id)+' &nbsp; '+compare(b,k)+'</small>'+
      '<small>vs original &nbsp; '+delta(s[k],base[k],k)+'</small>'+
      (m.series==='matrix'?'<div class="rail"><i style="width:'+progress+'%"></i></div><small>Round 1 &nbsp; '+(bigger(k)?'≥ ':'≤ ')+t+' '+meta[k][1]+'</small>':'')+'</article>'
  }).join('')
  const stats='p50 low1 low01 max over33 slow hang over200 loss perMin streak sd cpu outside slowOutside lag gpu gpuN calls triangles geometries textures programs heap shadows stream render upload input reduced switches'.split(' ')
  const names=['Median ms','1% low FPS','0.1% low FPS','Peak ms','>33.3 ms','>50 ms','>100 ms','>200 ms','Excess ms/s','Stutters/min','Slow streak','Frame σ ms','Timed CPU ms','Untimed ms','Untimed on slow ms','Callback lag ms','GPU ms','GPU samples','Draws/frame','Triangles/frame','Geometries','Textures','Programs','Heap MiB','Shadow refreshes','Stream ms','Render ms','Upload ms','Response ms','Reduced %','Scale changes']
  const warn=!ok?'<p class="note">Different series, invalid matrix or different environment. Deltas are descriptive only. '+esc(m.errors.join(', '))+'</p>':''
  const extras=m.coverage?'<details open><summary>Streaming and response</summary><p>First launch input to render submission '+num(m.firstInteractionMs)+' ms · Walk key to motion '+num(m.walkInputMs)+' ms</p>'+
    table('Flight|Surveyed frames|Missing beneath|Surveyed ahead|Missing ahead',m.coverage.map(c=>[esc(c.label),c.surveyed,c.missing,c.surveyedAhead,c.late]))+
    '<small>Detailed tile probes exclude locations outside the survey. Above the near layer, the game deliberately uses a district or skyline mesh.</small></details>':''
  const matching=m.series==='matrix'&&m.id!==0&&!state.alt&&!state.speed?'<p class="sub">First two passes on the historic schedule · '+num(m.passes.slice(0,2).reduce((sum,p)=>sum+p.n,0)/m.passes.slice(0,2).reduce((sum,p)=>sum+p.sec,0),2)+' FPS · '+num(m.passes.slice(0,2).reduce((sum,p)=>sum+p.sec*p.loss,0)/m.passes.slice(0,2).reduce((sum,p)=>sum+p.sec,0),2)+' ms/s across all conditions</p>':''
  $('overview').innerHTML='<div class="top"><h2>'+esc(label(m))+'</h2>'+tag(m)+'</div><p class="sub">'+esc(m.notes||m.description)+'</p>'+warn+extras+
    '<div class="cards">'+cards+'</div><p class="sub">'+m.mode+' · '+esc(Object.entries(s.resolutions).map(([v,n])=>v+' for '+num(n,0)+' frames').join(' · '))+
    ' · '+num(s.sec)+' measured seconds · '+num(s.switches,0)+' in-flight resolution changes</p>'+matching+evidence(m,b)+launchEvidence(m)+
    (m.series==='matrix'?'<details open><summary>Comparison and targets</summary>'+table('Metric|Original|Previous '+(prev?id(prev.id):'')+'|Last accepted '+(accepted?id(accepted.id):'')+'|Selected '+id(b.id)+'|Current '+id(m.id)+'|Round 1|Round 2|Long term',
    keys.map(k=>[meta[k].join(' · '),num(base[k],2),...([prev,accepted,b].map(h=>h?num(h.summary[k],2)+' &nbsp; '+compare(h,k):'—')),num(s[k],2),...goal[k].map((v,j)=>v==null?'—':j===2&&k==='loss'?'&lt;5':j===2&&k==='fps'?'75+':v)]))+
    '<small>Changes are relative to the column reference. The stricter 25% FPS target is '+num(first.summary.fps*1.25,2)+' FPS. Startup is one navigation per capture. Counts depend on sample length. Color shows direction only.</small></details>':'')+
    '<details><summary>Frame pacing, resources and renderer timings</summary>'+table('Measurement|Original|Reference|Current',stats.map((k,i)=>[names[i],...([base,b.summary,s].map(d=>num(d[k],2)))]))+
    '<p class="sub">Game timings include driver waits. GPU queries sample separate profiling flights and overlap CPU time. Counts are Three.js resource indicators. Heap samples are browser estimates.</p></details>'
}
function chart(key,data){
  const [name,unit]=meta[key],w=328,h=133,x=i=>44+(data.length<2?133:i*263/(data.length-1))
  const vals=data.map(m=>m.summary[key]),finite=vals.filter(Number.isFinite)
  if(!finite.length)return '<article class="chart"><h3>'+name+'</h3><p class="sub">Unavailable in this selection'+(key==='gpu'||key==='upload'?'. Select GPU profile to see diagnostics.':'.')+'</p></article>'
  const target=data.every(m=>m.series==='matrix')?goal[key]?.[0]:null
  const max=Math.max(1,...finite,target??0)*1.15,y=v=>103-86*v/max
  const short=n=>n>=1e6?num(n/1e6,2)+'M':n>=1e4?num(n/1000,1)+'k':num(n,n<100?1:0)
  let paths='',points=''
  for(const v of [0,max/2,max])paths+='<path d="M44 '+y(v)+'H315" stroke="#dfe8ec"/><text x="39" text-anchor="end" y="'+(y(v)+4)+'">'+short(v)+'</text>'
  if(target)paths+='<path d="M44 '+y(target)+'H315" stroke="#c46126" stroke-dasharray="4 3"/>'
  let last
  vals.forEach((v,i)=>{
    const m=data[i]
    if(!Number.isFinite(v)){last=null;return}
    if(last&&last.series===m.series&&last.method===m.method&&last.gpu===m.gpu){
      paths+='<path d="M'+x(i-1)+' '+y(vals[i-1])+'L'+x(i)+' '+y(v)+'" stroke="#10877f" stroke-width="2.3" fill="none"/>'
    }
    const color=m.status==='rejected'?'#bc542d':m.id===active?'#102d42':'#00877d'
    points+='<circle data-pick="'+m.id+'" cx="'+x(i)+'" cy="'+y(v)+'" r="5.5" stroke="white" stroke-width="1.5" fill="'+color+'" style="cursor:pointer"><title>'+esc(label(m))+' · '+num(v,2)+' '+unit+'</title></circle>'
    if(i%Math.ceil(data.length/6)===0||i===data.length-1)paths+='<text x="'+x(i)+'" y="124" text-anchor="middle">'+id(m.id)+'</text>'
    last=m
  })
  return '<article class="chart"><div class="top"><h3>'+name+'</h3><small>'+unit+'</small></div><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+name+' by milestone">'+paths+points+'</svg><small>'+finite.length+' observations · latest '+num(finite.at(-1),2)+(target?' · R1 '+target:'')+'</small></article>'
}
function trends(){
  const data=filtered.filter(m=>m.series!=='matrix'||m.comparable)
  const annotations=data.map(m=>[id(m.id),esc(m.description),tag(m),m.mode,num(m.summary.fps,2),num(m.summary.loss,2),num(m.summary.startup,2)])
  $('trends').innerHTML=title('Performance history','Select a point to inspect its capture')+
    '<p class="sub">Only measured points are shown. Invalid matrices stay in the experiment log. Orange points mark rejected changes. Dashed lines mark Round 1 targets. Filters apply to every chart.</p>'+
    '<details open><summary>Milestones · '+data.length+' measured</summary>'+table('ID|Change|Review|3D viewport|FPS|Excess ms/s|Startup s',annotations)+'</details>'+
    '<div class="grid" style="margin-top:14px">'+Object.keys(meta).map(k=>chart(k,data)).join('')+'</div>'
  $('trends').querySelectorAll('[data-pick]').forEach(e=>e.onclick=()=>{active=+e.dataset.pick;selectionChanged=false;draw();$('overview').scrollIntoView()})
}
const scenarioName=r=>r.label||r.alt+' m · '+r.speed+' km/h'
function scenarios(m,b){
  function heat(k,color){
    let content='<small>Height</small>'+[36,198,800].map(s=>'<small>'+s+' km/h</small>').join('')
    const peak=Math.max(1,...m.scenarios.map(s=>s[k]))
    for(const a of [39,150,1000]){
      content+='<small>'+a+' m</small>'
      for(const s of [36,198,800]){
        const c=m.scenarios.find(r=>r.alt===a&&r.speed===s)
        const on=+state.alt===a&&+state.speed===s
        content+=c?'<button class="'+(on?'active':'')+'" data-cond="'+a+'-'+s+'" style="background:rgba('+color+','+(.06+.54*c[k]/peak)+')" aria-label="'+a+' metres '+s+' km/h, '+num(c[k])+' '+meta[k][1]+'">'+num(c[k])+'<small>'+c.flights+' flights</small></button>':'<span>—</span>'
      }
    }
    return panel('<h3>'+meta[k].join(' · ')+'</h3><div class="heat">'+content+'</div><small>Darker cells have larger values. Select a condition to filter history.</small>')
  }
  const rows=m.scenarios.filter(c=>matches(m,'alt',c.alt)&&matches(m,'speed',c.speed)).map(c=>{
    const pair=b.scenarios.find(r=>r.key===c.key&&m.series===b.series)
    const flights=m.individual.filter(r=>(r.label||r.alt+'/'+r.speed)===c.key)
    return [esc(c.key),c.flights,num(c.n,0),num(c.fps),delta(c.fps,pair?.fps,'fps'),num(c.fpsSD),
      flights.map(r=>num(r.fps)).join(' / '),num(c.p95),num(c.p99),num(c.loss),c.slow,c.hang,num(c.reduced)+'%']
  })
  const indiv=m.individual.filter(r=>matches(m,'alt',r.alt)&&matches(m,'speed',r.speed))
  const matrix=m.series==='matrix'
  const evolution=filtered.filter(x=>x.series==='matrix'&&x.comparable)
  const sKeys=[...new Set(evolution.flatMap(x=>x.scenarios.map(c=>c.key)))].filter(key=>{
    const [alt,speed]=key.split('/');return matches(m,'alt',alt)&&matches(m,'speed',speed)
  }).sort((a,b)=>+a.split('/')[0]-b.split('/')[0]||+a.split('/')[1]-b.split('/')[1])
  const passes=m.passes.map((p,i)=>['ABC'[i]??i,p.n,num(p.sec),num(p.fps),num(p.p95),num(p.p99),num(p.loss),p.slow,p.hang,num(p.max)])
  $('matrix').innerHTML=title('Scenario comparison',matrix?'Altitude in metres / speed in km/h · σ across flight averages':'Independent checks')+
    (matrix?'<div class="two">'+heat('fps','51,186,165')+heat('loss','248,148,91')+'</div>':'')+
    '<details open><summary>Repetitions and variability</summary>'+table('Condition|Runs|Frames|FPS|vs '+id(b.id)+'|FPS σ|Pass FPS|P95|P99|ms/s|>50|>100|Reduced',rows)+'</details>'+
    (matrix?'<details><summary>Full passes in capture order</summary>'+table('Pass|Frames|Seconds|FPS|P95|P99|ms/s|>50|>100|Peak',passes)+'</details>'+
      '<details open><summary>Scenario evolution · FPS / excess ms per second</summary>'+table('Condition|'+evolution.map(x=>id(x.id)).join('|'),sKeys.map(key=>[key,...evolution.map(x=>{
        const c=x.scenarios.find(c=>c.key===key)
        return c?num(c.fps)+' / '+num(c.loss):'—'
      })]))+'</details>':'')+
    '<details><summary>Individual flights · '+indiv.length+' samples</summary>'+table('Flight|Condition|Frames|Seconds|FPS|P50|P95|P99|Peak|ms/s|>33.3|>50|>100|>200|Streak|3D viewport',indiv.map(r=>[r.index,esc(scenarioName(r)),r.n,num(r.sec,2),num(r.fps),num(r.p50),num(r.p95),num(r.p99),num(r.max),num(r.loss),r.over33,r.slow,r.hang,r.over200,Object.entries(r.resolutions).map(([v,n])=>v+' × '+n).join(', ')]))+'</details>'
  $('matrix').querySelectorAll('[data-cond]').forEach(el=>el.onclick=()=>{
    if(el.classList.contains('active'))state.alt=state.speed=''
    else [state.alt,state.speed]=el.dataset.cond.split('-')
    draw();$('overview').scrollIntoView()
  })
}
function timeline(m){
  const runs=m.individual.filter(r=>matches(m,'alt',r.alt)&&matches(m,'speed',r.speed)&&r.n)
  if(!runs.length){$('timeline').innerHTML='';return}
  $('timeline').innerHTML=title('Frame explorer','Elapsed time · orange intervals exceed 50 ms')+panel(
    '<div class="top">'+select('flight','Flight',runs.map(r=>[r.index,r.index+' · '+scenarioName(r)+' · '+num(r.fps)+' FPS']),runs.toSorted((a,b)=>b.loss-a.loss)[0].index)+
    '<span class="sub" id="duration"></span></div><div id="plot"></div><input type="range" id="cursor" min="0" aria-label="Inspect frame"><div id="point"></div>')
  function plot(){
    const r=traces[m.id].runs[+$('flight').value-1]
    const rows=r.frames,t=metrics(rows),top=Math.max(100,Math.ceil(t.max/20)*20),scale=164/top
    const x=ms=>52+ms*939/(t.sec*1000)
    let ms=0,svg='',xs=[]
    for(const n of new Set([0,50,top]))svg+='<path d="M52 '+(182-scale*n)+'H991" stroke="'+(n===50?'#d47b41':'#b7ccd4')+'" stroke-dasharray="4 5"/><text x="3" y="'+(186-scale*n)+'">'+n+'</text>'
    let good='',bad='',reduced=''
    for(const [d,,,,,,,,z] of rows){
      ms+=d;xs.push(ms)
      const part='M'+x(ms).toFixed(2)+' 182v-'+(scale*d).toFixed(2)
      if(d>50)bad+=part
      else good+=part
      if(z<1)reduced+='M'+x(ms-d)+' 189H'+x(ms)
    }
    svg+='<path d="'+good+'" stroke="#007d77"/><path d="'+bad+'" stroke="#c54e1c" stroke-width="1.5"/><path d="'+reduced+'" stroke="#7152ac" stroke-width="4"/><path id="needle" d="M0 7V193" stroke="#112f44" stroke-width="2"/><text x="52" y="206">0 s</text><text x="990" y="206" text-anchor="end">'+num(t.sec,2)+' s</text>'
    $('plot').innerHTML='<svg viewBox="0 0 1000 212" role="img" aria-label="Elapsed frame intervals in milliseconds">'+svg+'</svg>'
    $('duration').textContent=t.n+' frames · '+num(t.max)+' ms max · purple marks reduced resolution'
    const slider=$('cursor')
    slider.max=rows.length-1
    function hover(i){
      slider.value=i
      const f=rows[i]
      $('needle').setAttribute('transform','translate('+x(xs[i])+',0)')
      $('point').textContent=['Frame '+(i+1),num(xs[i]/1000,3)+' s',num(f[0])+' ms','Game '+num(f.slice(1,6).reduce((a,b)=>a+b))+' ms','Stream '+num(f[3])+' ms','GPU '+num(f[20])+' ms',f[6]+' draws',num(f[7],0)+' triangles',(f[13]??m.buffer[0])+'×'+(f[14]??m.buffer[1]),f[19]?'Shadow refresh':''].filter(Boolean).join(' · ')
    }
    slider.oninput=()=>hover(+slider.value)
    $('plot').onpointermove=e=>{
      const rect=$('plot').getBoundingClientRect(),pos=(e.clientX-rect.left)*1000/rect.width
      const i=xs.findIndex(t=>x(t)>=pos)
      hover(i<0?rows.length-1:i)
    }
    hover(rows.findIndex(r=>r[0]===t.max))
  }
  $('flight').onchange=plot
  plot()
}
function visuals(m,b){
  const sources=ledger.filter(h=>views.some(v=>v.id===h.id))
  const area=$('visual')
  area.innerHTML=title('Visual checks','Separate WebGL captures · select an image to enlarge')
  if(!sources.length){area.innerHTML+=panel('No paired views have been recorded.');return}
  const choices=opts(sources)
  area.innerHTML+=panel('<div class="flex">'+select('va','Before',choices,b.viewId??sources[0].id)+select('vb','After',choices,m.viewId&&m.viewId!==(b.viewId??sources[0].id)?m.viewId:sources.at(-1).id)+select('shot','Location',[...new Set(views.map(v=>v.label))],views[0].label)+'</div><div id="pair" class="two"></div><p class="sub">Views use the same starting pose and wall-clock schedule. Aircraft positions and traffic may differ. Images show the scene without the native HUD. No December 12 baseline screenshots were archived.</p>')
  const refresh=()=>{
    $('pair').innerHTML=['va','vb'].map(k=>{
      const v=views.find(v=>v.id===+$(k).value&&v.label===$('shot').value)
      return v?'<figure><img loading="lazy" style="aspect-ratio:16/9" tabindex="0" src="'+v.url+'" alt="'+esc(v.label)+' '+id(v.id)+'"><figcaption>'+id(v.id)+' · '+v.width+'×'+v.height+' · x '+num(v.x)+' · z '+num(v.z)+' · '+num(v.y)+' m</figcaption></figure>':'<p>View unavailable</p>'
    }).join('')
    $('pair').querySelectorAll('img').forEach(img=>{
      img.onclick=()=>{$('zoom').querySelector('img').src=img.src;$('zoom').showModal()}
      img.onkeydown=e=>{if(e.key==='Enter')img.click()}
    })
  }
  $('zoom').onclick=()=>$('zoom').close()
  for(const k of ['va','vb','shot'])$(k).onchange=refresh
  refresh()
}
function profileDetails(m){
  if(traces[m.id].atlas){
    const rows=traces[m.id].atlas
    return '<details open><summary>Window artwork comparison</summary>'+
      table('Layout|Panels|RGB mean absolute Δ|RMS Δ|Peak Δ|Alpha changes',rows.map(r=>[r.width+'×'+r.height,r.panels.length,num(r.mae,3),num(r.rms,3),r.max,r.alpha]))+
      '<small>Absolute differences in 8-bit channel values. Touch dimensions are simulated on the same browser. These measurements include a second texture render and pixel readback. Exclude their frame timing.</small>'+
      rows.map(r=>'<p>'+r.width+' px · '+r.cells.map(esc).join(' / ')+' · last panel has the largest mean difference</p><div class="two">'+
        ['before','after'].map(k=>'<figure><img loading="lazy" style="aspect-ratio:1" alt="'+k+' grain at '+r.width+' px" src="'+r[k]+'"><figcaption>'+k+'</figcaption></figure>').join('')+'</div>').join('')+'</details>'
  }
  if(m.startupProfile){
    const s=m.startupProfile
    return '<details open><summary>First draw and guided launch</summary>'+
      '<p>First draw '+num(s.first/1000,2)+' s · Synthetic launch to submission '+num(s.firstInput,1)+' ms</p>'+
      table('Stage|Elapsed ms|Since navigation ms',s.stages.map(r=>[esc(r.name),num(r.ms,1),num(r.end,1)]))+
      table('Nested work|Calls|Elapsed ms',Object.entries(s.terrain??{}).map(([name,row])=>[esc(name),num(row.n,0),num(row.ms,1)]))+
      '<small>Separate single-navigation diagnostic. Wall time includes scheduling and driver waits. Shader compilation and tile loading can overlap.</small></details>'
  }
  if(m.shadowPairs){
    const p=m.shadowPairs
    return '<details open><summary>Same-scene shadow comparison</summary>'+
      table('Order or flight|Resolved pairs|Faster compact|Original ms|Compact ms|Paired Δ ms|MAD ms|CPU Δ ms',
        p.rows.map(r=>[esc(r.label),r.n,r.wins,...[r.original,r.compact,r.change,r.mad,r.cpu].map(v=>num(v,2))]))+
      '<small>Median GPU timings and paired changes. MAD is the median absolute deviation of paired changes. '+
      p.total+' pairs attempted · '+p.disjoint+' disjoint resets · '+p.unresolved+' unresolved queries · '+p.mismatchedDraws+' draw mismatches. Extra refreshes make this a diagnostic only.</small>'+
      '<h3>Full shadow maps</h3>'+table('Flight|Map|Compared bytes|Differing bytes',p.images.map(r=>[esc(r.label),r.size.join('×'),num(r.bytes,0),num(r.mismatch,0)]))+'</details>'
  }
  if(m.passesProfile){
    const {refresh,ordinary,flights,stages,timer,disjoint,unresolved,groups}=m.passesProfile
    const row=(label,r)=>[esc(label),r.frames,r.slow,num(r.interval),num(r.shadowCpu),num(r.shadowGpu),r.shadowN,
      num(r.mainGpu),r.mainN,num(r.calls,0),num(r.triangles,0)]
    return '<details open><summary>Shadow refresh and main pass</summary>'+
      table('Flight|Frames|>50 ms|Interval ms|Shadow CPU ms|Shadow GPU ms|Samples|Main GPU ms|Samples|Shadow calls|Shadow triangles',
        [row('All refreshes',refresh),row('Ordinary frames',ordinary),...flights.map(f=>row(f.label,f.refresh))])+
      '<small>Per-flight rows show refresh frames. GPU timer '+(timer?'available':'unavailable')+
        ' · '+disjoint+' disjoint resets · '+unresolved+' unresolved. Main GPU timing starts after the shadow stage. CPU timings include driver waits.</small>'+
      '<h3>Time to first draw</h3>'+table('Stage end|Elapsed since previous stage (ms)',stages.map(s=>[esc(s.name),num(s.ms)]))+
      '<h3>Shadow geometry including warmup</h3>'+table('Group|Draws|Submitted triangles',
        Object.entries(groups).sort((a,b)=>b[1].triangles-a[1].triangles).map(([k,g])=>[esc(k),num(g.calls,0),num(g.triangles,0)]))+'</details>'
  }
  if(m.visibility)return '<details open><summary>Visibility samples</summary>'+
    table('View|GL queries|Unresolved|Zero samples|Tested triangles|In zero-sample draws|Instances|Outside*|Subpixel*|Fogged*',m.visibility.map(v=>[esc(v.label),v.queries,v.unresolved,v.failed,...[v.tested,v.zeroTriangles,v.instances,v.outside,v.subpixel,v.fogged].map(x=>num(x,0))]))+
    '<small>One main pass per view, opaque depth-writing draws of at least 500 triangles. GL samples measure passage at draw time. Asterisks mark estimates from transformed bounding spheres.</small></details>'
  if(!m.diagnostic)return ''
  const {timer,disjoint,unresolved,calls,samples}=m.diagnostic
  return '<details><summary>GPU queries and upload diagnostics</summary><p>Timer support '+(timer?'available':'unavailable')+
    ' · '+m.summary.gpuN+' measured samples · '+disjoint+' disjoint resets · '+unresolved+' unresolved</p>'+
    table('WebGL call|Count|Total ms|Peak ms',Object.entries(calls).map(([k,v])=>[esc(k),num(v.n,0),num(v.ms,2),num(v.peak,2)]))+
    '<p class="sub">Includes warmup after the first render. Calls may block on the driver. The draw sample below estimates triangle counts for one frame in each flight.</p>'+
    table('Flight|Largest sampled group|Estimated triangles|Draws',samples.map(s=>{
      const item=Object.entries(s.draws).sort((a,b)=>b[1].triangles-a[1].triangles)[0]
      return [esc(s.label),esc(item?.[0]),num(item?.[1].triangles,0),item?.[1].calls??'—']
    }))+'</details>'
}
function log(){
  $('log').innerHTML=title('Experiment log',experiments.length+' attempts · newest first')+experiments.toReversed().map(item=>{
    const m=find(item.id)
    if(item.failed)return panel('<div class="top"><h3>'+esc(label(item))+'</h3>'+tag(item)+'</div><small>'+esc(item.date)+' · incomplete · no timing score</small>'+
      '<p>'+esc(item.notes)+'</p><p class="sub">'+esc(item.tests)+' '+esc(item.visual)+'</p><details><summary>Attempt details</summary><p>Commit <code>'+esc(item.commit)+'</code><br>Game source <code>'+esc(item.tree)+'</code><br>Bundle <code>'+esc(item.bundle)+'</code></p></details>')
    const d=traces[m.id],s=m.summary
    return panel('<div class="top"><h3>'+esc(label(m))+'</h3>'+tag(m)+'</div><small>'+esc(m.date)+' · '+m.method+' · '+m.mode+' · '+s.flights+' flights · '+num(s.fps)+' FPS · '+num(s.loss)+' ms/s · '+num(s.startup,2)+' s startup</small>'+
      (m.errors.length?'<p class="bad">Excluded · '+esc(m.errors.join(', '))+'</p>':'')+
      '<p>'+esc(m.notes||'Awaiting review')+'</p><p class="sub">'+esc(m.tests||'Tests not recorded')+' '+esc(m.visual||'Visual checks not recorded')+'</p>'+
      profileDetails(m)+'<details><summary>Provenance and diagnostics</summary><p>'+esc(m.gpu)+'<br>'+esc(m.ua)+' · '+m.cores+' logical cores · DPR '+m.dpr+' · '+m.buffer.join('×')+'</p><p>'+esc(m.timeNote)+
      ' '+(d.host?'Available system memory reached '+num(Math.min(...d.host.freeBytes.map(r=>r[1]))/1048576,0)+' MiB. ':'')+
      'Long tasks including startup '+num(m.longTasks,0)+' · GPU samples '+s.gpuN+' · Browser events '+d.events.length+'</p>'+
      (m.systemSamples?'<p>Windows 3D engine observations · '+esc(m.systemSamples.samples.map(r=>r.time.slice(11,19)+' / ChatGPT '+num(r.ChatGPT)+'%').join(' · '))+'</p><small>'+esc(m.systemSamples.scope)+'</small>':'')+
      '<p>Commit <code>'+esc(m.commit)+'</code><br>Game source <code>'+esc(m.tree||'Unknown')+'</code><br>Bundle <code>'+esc(m.bundle)+'</code><br>Trace <code>'+esc(m.sha256)+'</code></p></details>'+
      '<div><button data-go="'+m.id+'">Inspect '+id(m.id)+'</button></div>')
  }).join('')
  $('log').querySelectorAll('[data-go]').forEach(h=>h.onclick=()=>{
    state=defaultSelection();active=+h.dataset.go;state.series=find(active).series;selectionChanged=false;draw();$('filters').scrollIntoView()
  })
}
function download(name,body,type){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([body],{type}));a.download='fly-ba-'+name;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('json').onclick=()=>download('history.json',JSON.stringify({history:ledger,experiments,traces}),'application/json')
$('csv').onclick=()=>{
  const rows=filtered.flatMap(m=>m.individual.filter(r=>matches(m,'alt',r.alt)&&matches(m,'speed',r.speed)).map(r=>({
    id:m.id,date:m.date,description:m.description,series:m.series,method:m.method,status:m.status,valid:m.comparable,mode:m.mode,gpuName:m.gpu,startup:m.summary.startup,...r
  })))
  const fields=[...new Set(rows.flatMap(r=>Object.keys(r)))]
  const cell=v=>'"'+(typeof v==='object'&&v?JSON.stringify(v):String(v??'')).replaceAll('"','""')+'"'
  download('flights.csv',[fields.join(','),...rows.map(r=>fields.map(k=>cell(r[k])).join(','))].join('\r\n'),'text/csv')
}
function draw(){
  controls()
  const m=filtered.find(r=>r.id===active),b=slice(find(against))
  if(!m){
    $('overview').innerHTML=panel('No captures match these filters. Reset to show the standard series.')
    $('subtitle').textContent='No matching captures'
    for(const k of ['trends','matrix','timeline','visual'])$(k).innerHTML=''
    return
  }
  overview(m,b);trends();scenarios(m,b);timeline(m);visuals(m,b)
}
log()
draw()
