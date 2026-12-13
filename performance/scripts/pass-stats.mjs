// Dashboard and offline summary share the same measured-window selection.
export function passStats(trace){
  const diag=trace.passes
  if(!diag)return
  function summarize(rows){
    const values=i=>rows.map(r=>r[i]).filter(Number.isFinite)
    const mean=a=>a.length?a.reduce((a,b)=>a+b,0)/a.length:null
    return {frames:rows.length,slow:rows.filter(r=>r[0]>50).length,interval:mean(values(0)),
      shadowN:values(27).length,shadowGpu:mean(values(27)),shadowCpu:mean(values(28)),
      calls:mean(values(29)),triangles:mean(values(30)),mainN:values(31).length,
      mainGpu:mean(values(31)),otherCpu:mean(values(32))}
  }
  const all=trace.runs.flatMap(r=>r.frames)
  const split=rows=>({refresh:summarize(rows.filter(r=>r[19]===1)),ordinary:summarize(rows.filter(r=>r[19]===0))})
  let start=0
  const stages=[...diag.startup,['First draw',trace.first]].map(([name,time])=>{
    const ms=time-start
    start=time
    return {name,ms}
  })
  return {...diag,stages,...split(all),flights:trace.runs.map(run=>({label:run.label,...split(run.frames)}))}
}
