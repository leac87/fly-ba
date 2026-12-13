export function pairStats(d){
  const pairs=d.pairs.filter(p=>[p.original.gpu,p.compact.gpu].every(Number.isFinite))
  const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null
  const med=a=>{
    const v=a.toSorted((x,y)=>x-y),k=Math.floor(v.length/2)
    return v.length?v.length%2?v[k]:(v[k-1]+v[k])/2:null
  }
  function summary(label,set){
    const deltas=set.map(p=>p.compact.gpu-p.original.gpu)
    return {label,n:set.length,wins:deltas.filter(d=>d<0).length,
      original:med(set.map(p=>p.original.gpu)),compact:med(set.map(p=>p.compact.gpu)),
      change:med(deltas),mean:mean(deltas),mad:med(deltas.map(v=>Math.abs(v-med(deltas)))),
      cpu:med(set.map(p=>p.compact.cpu-p.original.cpu))}
  }
  return {timer:d.timer,unresolved:d.unresolved,disjoint:d.disjoint,total:d.pairs.length,
    mismatchedDraws:[...d.pairs,...d.images].filter(p=>!p.original.calls||p.original.calls!==p.compact.calls||
      !p.original.triangles||p.original.triangles!==p.compact.triangles).length,
    images:d.images.map(({label,size,mismatch,bytes,nonwhite})=>({label,size,mismatch,bytes,nonwhite})),
    rows:[summary('Both orders',pairs),...['original','compact'].map(k=>summary(k+' first',pairs.filter(p=>p.first===k))),
      ...[...new Set(d.pairs.map(p=>p.flight))].map(f=>summary(f+' · '+d.pairs.find(p=>p.flight===f).label,pairs.filter(p=>p.flight===f)))]}
}
