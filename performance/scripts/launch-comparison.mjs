// The command-line validator and the offline report use the same estimators.
// Adjacent visits must be one A and one B, regardless of launch order.
export function launchComparison(launches){
  const median=xs=>{
    const v=xs.toSorted((x,y)=>x-y)
    return (v[Math.floor((v.length-1)/2)]+v[Math.floor(v.length/2)])/2
  }
  const round=n=>Number(n.toFixed(2))
  if(!launches.length||launches.length%2)throw Error('Expected complete launch pairs')
  for(let i=0;i<launches.length;i+=2){
    if([launches[i].arm,launches[i+1].arm].sort().join('')!=='AB')throw Error('Unbalanced launch pair')
  }
  return ['first','atlas','grain','input','fps'].map(key=>{
    const arm=name=>launches.filter(row=>row.arm===name).map(row=>row[key])
    const a=arm('A'),b=arm('B')
    if(![...a,...b].every(n=>Number.isFinite(n)&&n>0))throw Error('Missing launch metric '+key)
    const delta=b.map((v,i)=>v-a[i]),d=median(delta)
    return {key,A:round(median(a)),B:round(median(b)),changePct:round(100*(median(b)/median(a)-1)),
      pairedChange:round(d),pairedMAD:round(median(delta.map(v=>Math.abs(v-d)))),wins:delta.filter(v=>key==='fps'?v>0:v<0).length}
  })
}
