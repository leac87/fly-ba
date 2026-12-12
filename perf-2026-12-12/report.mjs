import fs from 'node:fs'
process.chdir(import.meta.dirname)
const d=JSON.parse(fs.readFileSync('trace.json')), runs=d.runs
const sum=a=>a.reduce((x,y)=>x+y,0), f=x=>x.toFixed(1),avg=a=>sum(a)/a.length
function stats(frames){
const t=frames.map(r=>r[0]).sort((a,b)=>a-b),n=t.length,ms=sum(t),q=p=>t[Math.ceil(n*p)-1],over=x=>t.filter(v=>v>x).length
return {n,sec:ms/1000,fps:1000*n/ms,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),slow:over(50),hang:over(100),loss:1000*sum(t.map(v=>Math.max(0,v-50)))/ms,mean:k=>avg(frames.map(r=>r[k]))}
}
const all=runs.flatMap(r=>r.frames),a=stats(all)
const cells=runs.slice(0,9).sort((a,b)=>a.alt-b.alt||a.speed-b.speed).map(({alt,speed})=>{
const pair=runs.filter(r=>r.alt===alt&&r.speed===speed)
return {alt,speed,label:alt+' m · '+speed+' km/h',pair,...stats(pair.flatMap(r=>r.frames))}
})
console.table(cells.map(({pair,mean,...c})=>({...c,fps:f(c.fps),loss:f(c.loss),passes:pair.map(r=>f(stats(r.frames).fps)).join('/')})))
console.log(a,d.events)
if(runs.length!==18||cells.some(c=>c.pair.length!==2)||runs.some(r=>r.crash||stats(r.frames).sec<6||r.frames.some(v=>v.length!==13||v[12]||v[10]!==r.alt||Math.abs(v[11]*3.6-r.speed)>.01||v[8]!==1)))throw Error('Check trace')
const worst=cells.toSorted((x,y)=>y.loss-x.loss)[0],best=cells.toSorted((x,y)=>y.fps-x.fps)[0]
const table=(labels,rows)=>'<div class=scroll><table><thead><tr>'+labels.split('|').map(l=>'<th>'+l+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const grid=(key,title,color)=>`<article><h3>${title}</h3><div class=grid><small>Altitude</small>${[36,198,800].map(v=>'<small>'+v+' km/h</small>').join('')}${cells.map((c,i)=>(i%3?'':'<small>'+c.alt+' m</small>')+'<strong style="background:rgba('+color+','+(.06+.64*c[key]/Math.max(...cells.map(v=>v[key])))+')">'+f(c[key])+'</strong>').join('')}</div></article>`
const stages=['Flight + HUD','Viewport','Stream update','Scene + survey','Render call']
const profile=frames=>stages.map((_,i)=>stats(frames).mean(i+1))
const csv=['alt_m,speed_kmh,frames,seconds,fps,p50_ms,p95_ms,p99_ms,max_ms,over50,over100,excess_ms_per_s,pass1_fps,pass2_fps',...cells.map(c=>[c.alt,c.speed,c.n,c.sec,c.fps,c.p50,c.p95,c.p99,c.max,c.slow,c.hang,c.loss,...c.pair.map(r=>stats(r.frames).fps)].join(','))].join('\n')
fs.writeFileSync('summary.csv',csv)
const html=`<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Fly BA · Performance baseline · 12 Dec 2026</title>
<style>
*{box-sizing:border-box}body{background:#edf2f4;color:#142d3d;margin:0;font:16px/1.5 system-ui;font-variant-numeric:tabular-nums}main{max-width:1150px;margin:auto;padding:3vw}header{background:#102d41;color:white;padding:clamp(20px,4vw,48px);border-radius:18px}h1{font-size:clamp(32px,5vw,62px);letter-spacing:-.05em;line-height:1.06;margin:22px 0 10px}header p{color:#bcd4df}b{color:#76e4cf;letter-spacing:.13em;font-size:13px}h2{margin:36px 0 8px;letter-spacing:-.035em}h3{margin:0 0 16px}p{max-width:86ch}section,.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,390px),1fr));gap:16px}.cards{grid-template-columns:repeat(4,1fr);border-top:1px solid #446070;padding-top:16px;margin-top:26px;color:#bcd4df}.cards strong{display:block;color:white;font-size:30px}article,.scroll{background:white;border-radius:14px;padding:20px;overflow:auto;margin:8px 0}small{font-size:13px;color:#496576}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;align-items:center;text-align:center}.grid strong{padding:14px 0;border-radius:6px;font-size:20px}table{width:100%;font-size:14px;white-space:nowrap;border-collapse:collapse}th,td{text-align:right;padding:9px;border-bottom:1px solid #e0e9ed}th{color:#486476}td:first-child,th:first-child{text-align:left;font-weight:650}tr:hover{background:#edf7f6}a,select{display:inline-block;color:#075c62;font-weight:600;padding:9px;background:white;border-radius:6px;border:1px solid #bed3d7}svg{width:100%;display:block}code{overflow-wrap:anywhere}summary{cursor:pointer;font-weight:bold}@media(max-width:680px){.cards{grid-template-columns:1fr 1fr}article,.scroll{padding:12px}}@media print{*{print-color-adjust:exact}article,.scroll{break-inside:avoid}td,th{padding:4px;font-size:10px}}
</style><main><header><b>FLY BA　 /　 12 DEC 2026　 /　 BUENOS AIRES</b><h1>Flight performance baseline</h1><p>Internal browser　·　Intel Iris Xe　·　1280 × 720　·　18 flights　·　${a.n.toLocaleString('en-US')} frames over ${f(a.sec)} seconds</p>
<div class=cards>${[[f(a.fps),'Average FPS'],[f(a.p95)+' ms','95th percentile'],[a.slow,'Frames over 50 ms'],[f(a.loss)+' ms','Excess delay per second']].map(([v,l])=>'<div><strong>'+v+'</strong>'+l+'</div>').join('')}</div></header>
<h2>Where flight feels uneven</h2>
<p><strong>${worst.label}</strong> lost the most time to long frames at ${f(worst.loss)} ms per second. Its longest frame lasted ${f(worst.max)} ms. The highest throughput was <strong>${f(best.fps)} FPS</strong> at ${best.label}.</p>
<section>${grid('fps','Average FPS　↑','42,188,166')}${grid('loss','Excess delay in ms per second　↓','255,142,74')}</section>
<p>Deeper shading means a larger value. Each frame contributes only the time beyond 50 ms to excess delay. A 130 ms interval adds 80 ms. This measures the severity and frequency of interruptions together.</p>
<h2>Frame pacing</h2><p>Across all flights, 19 intervals exceeded 100 ms. P99 reached 79.8 ms and the longest interval was 372.8 ms. At 39 m and 36 km/h, the average fell from 51.6 to 15.5 FPS between passes. Treat this as a noisy baseline.</p><p>Each row pools both passes. P50, P95, P99 and peak are in milliseconds. The last columns count long frames.</p>
${table('Altitude · speed|Frames|FPS A|FPS B|P50|P95|P99|Peak|>50|>100',cells.map(c=>[c.label,c.n,...c.pair.map(r=>f(stats(r.frames).fps)),...[c.p50,c.p95,c.p99,c.max].map(f),c.slow,c.hang]))}
<article><select aria-label="Flight trace" id=pick>${runs.map((r,i)=>'<option value="'+i+'" '+(r===worst.pair.toSorted((a,b)=>stats(b.frames).loss-stats(a.frames).loss)[0]?'selected':'')+'>'+r.alt+' m · '+r.speed+' km/h · Pass '+(i<9?'A':'B')+'</option>').join('')}</select>
<div id=plot></div><small id=caption></small></article>
<h2>Variation across the session</h2><article>
<div style="display:flex;align-items:end;height:175px;gap:1%;border-bottom:1px solid #ddd">${runs.map((r,i)=>{const z=stats(r.frames);return '<div title="'+r.alt+' m · '+r.speed+' km/h · '+f(z.fps)+' FPS" style="flex:1;text-align:center;background:'+(i<9?'#7ed5c8':'#92b9e6')+';height:'+z.fps*100/Math.max(...runs.map(q=>stats(q.frames).fps))+'%;font-size:clamp(9px,1.5vw,14px)">'+Math.round(z.fps)+'</div>'}).join('')}</div>
<p>Average FPS in capture order, from pass A in teal to pass B in blue. Hover for the flight settings.</p>
<p>At 1,000 m and 36 km/h the two passes ran back to back. Both showed frequent stalls, but the adjacent runs share the same system conditions. Retest this combination at separate points in the next session.</p></article><h2>Where frame time goes</h2><p>On frames over 50 ms, 48.4 ms on average fell outside the timed sections, compared with 8.3 ms on shorter frames. Investigate browser scheduling and GPU waits before changing scenery detail.</p><p>Mean milliseconds per frame inside each timed section. The render call includes CPU submission and possible driver waits. The remaining interval includes browser scheduling and untimed work. These probes cannot isolate GPU execution.</p>
${table('Frame group|'+stages.join('|')+'|Remaining',['All','≤50 ms','>50 ms'].map((l,i)=>{const z=all.filter(v=>!i||(i===1?v[0]<=50:v[0]>50)),p=profile(z);return [l,...[...p,avg(z.map(r=>r[0]))-sum(p)].map(v=>v.toFixed(2))]}))}
${table('Altitude · speed|Draws/frame|Triangles/frame|Stream ms|Scene ms|Render ms',cells.map(c=>[c.label,Math.round(c.mean(6)),Math.round(c.mean(7)).toLocaleString('en-US'),...[3,4,5].map(k=>f(c.mean(k)))]))}

<h2>How to compare the next build</h2>
<article><h3>Repeat the same flight conditions</h3>
<p>Start at x = 17, z = −176 near the Obelisco and fly south along Avenida 9 de Julio in chase view. Hold height above terrain and speed constant with neutral controls, normal physics steps, collision checks and the game’s 100 ms simulation cap. Each flight lasts 8 seconds including 1.5 seconds of warmup. The second pass reverses the first pass order in the same session.</p>
<p>Use excess delay per second and P95 as primary smoothness measures alongside FPS. Compare both passes at each setting. Repeat the session before interpreting small changes. Faster flights cover different scenery and cached assets carry over. Two short passes cannot separate speed from location, session load or cache effects.</p>
<p>Samples measure wall time between animation callbacks using performance.now(). FPS equals frames divided by measured seconds. Percentiles use nearest rank. Frame pacing approximates perceived smoothness. Display presentation, input latency, visual pop-in and human ratings were outside this test.</p>
<details open><summary>Capture details and provenance</summary>
<p>One local navigation took ${(d.first/1000).toFixed(2)} s to return from the first render call, including ${(d.init/1000).toFixed(2)} s before the frame loop. Startup is excluded from the matrix. All recorded frames used scale 1 with adaptive resolution enabled. No crashes or hidden samples. Browser events recorded: ${d.events.length}.</p>
<p>${d.gpu}<br>${d.ua}<br>${d.cores} logical processors · DPR ${d.dpr} · ${d.size.join(' × ')} CSS pixels · ${d.buffer.join(' × ')} drawing buffer</p>
<p>Recovery checkout at 953df1d with local changes. Vite production bundle with in-memory timing probes. Bundle SHA-256 <code>${d.bundle}</code></p>
<p>Run <code>node perf-2026-12-12/run.mjs</code> from the repository root and open <code>http://127.0.0.1:5168/</code> in the internal browser at the same size. Save future captures separately. JSON frame fields in order are interval, flight, viewport, stream, scene, render (all ms), calls, triangles, scale, z, height, m/s and hidden.</p></details>
<a download="fly-ba-2026-12-12.csv" href="data:text/csv;charset=utf-8,${encodeURIComponent(csv)}">Summary CSV</a> <a id=raw download="fly-ba-2026-12-12.json">Raw frames JSON</a></article></main>
<script>
const data=${JSON.stringify(d)}, select=document.querySelector('#pick')
document.querySelector('#raw').href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
function draw(){
const rows=data.runs[+select.value].frames,peak=Math.max(...rows.map(r=>r[0])),top=Math.max(100,Math.ceil(peak/50)*50),total=rows.reduce((t,r)=>t+r[0],0)
let t=0,s='<svg viewBox="0 0 960 230" role="img" aria-label="Frame intervals in milliseconds over elapsed time">'
for(const v of new Set([0,50,100,top])){
const y=200-175*v/top
s+='<path d="M55 '+y+'H945" stroke="'+(v===50?'#e48247':'#d6e2e7')+'" stroke-dasharray="5 3"/><text x="4" y="'+(y+5)+'">'+v+'</text>'
}
for(const [v] of rows){
t+=v
s+='<path stroke="'+(v>50?'#d45b17':'#008d85')+'" stroke-width="1.6" d="M'+(55+890*t/total)+' 200v-'+(175*v/top)+'"><title>'+Math.round(t)+' ms elapsed · '+v.toFixed(1)+' ms</title></path>'
}
document.querySelector('#plot').innerHTML=s+'<text x="55" y="223">0 s</text><text x="940" text-anchor="end" y="223">'+(total/1000).toFixed(2)+' s</text></svg>'
document.querySelector('#caption').textContent=rows.length+' frames · '+(rows.length*1000/total).toFixed(1)+' FPS · '+peak.toFixed(1)+' ms peak · Orange marks intervals over 50 ms.'
}
select.onchange=draw;draw()
</script></html>`
fs.writeFileSync('index.html',html)


