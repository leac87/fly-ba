import {roadProfile} from './roadProfile.ts'

// Use only the original measurements on both sides of a gap. Never let
// an inferred width become evidence for the next block down the street.
export function joinedProfiles(roads:number[][],profiles:number[][]){
  const neighbors=new Map<number,number[]>()
  const key=(x:number,z:number)=>x*65536+z
  function register(k:number,i:number){
    if(!neighbors.has(k))neighbors.set(k,[])
    neighbors.get(k)!.push(i)
  }
  for(let i=0;i<roads.length;i++){
    const row=roads[i],n=row.length
    if(row[1]!==1&&row[1]!==2)continue
    register(key(row[6],row[7]),i)
    register(key(row[n-2],row[n-1]),i)
  }
  const result=profiles.slice()
  for(let i=0;i<roads.length;i++){
    const row=roads[i],n=row.length,p=profiles[i]
    if(!p||row[1]!==1&&row[1]!==2)continue
    for(let j=6;j<n-2;j+=2){
      const k=(j-6)*2
      if(p[k]&&p[k+1])continue
      const a=row[j],b=row[j+1],u=row[j+2],v=row[j+3]
      const len=Math.hypot(u-a,v-b)
      if(len<4||len>320)continue
      const dx=(u-a)/len,dz=(v-b)/len
      // Keep the direction of the target road, even if the other survey
      // line is digitised backwards. Avoid forks and conflicting lanes.
      function beside(end:boolean){
        const x=end?u:a,z=end?v:b
        const internal=end?j+4<n:j>6
        let match:number[]|undefined
        for(const r of internal?[i]:neighbors.get(key(x,z))||[]){
          if(!internal&&r===i)continue
          const other=roads[r]
          if(other[0]!==row[0]||other[1]!==row[1]||other[5]!==row[5])continue
          const from=internal?(end?j+2:j):other[6]===x&&other[7]===z?6:other.length-2
          const to=internal?from+(end?2:-2):from===6?8:from-2
          const m=(Math.min(from,to)-6)*2,f=profiles[r]
          if(!f?.[m]||!f[m+1]||p[k+3]&&f[m+3]&&p[k+3]!==f[m+3])continue
          const sx=other[to]-x,sz=other[to+1]-z,d=Math.hypot(sx,sz)
          if(d<14||(sx*dx+sz*dz)*(end?1:-1)<.992*d)continue
          const same=(to>from)===end
          if((same?other[4]:-other[4])!==row[4])continue
          if(match)return
          match=[f[m+(same?0:1)],f[m+(same?1:0)],f[m+3]]
        }
        return match
      }
      const start=beside(false),end=beside(true)
      if(!start||!end||start[2]&&end[2]&&start[2]!==end[2])continue
      const proposed=[0,0]
      for(let side=0;side<2;side++){
        const l=start[side],r=end[side],curb=p[k+side]
        const tolerance=Math.min(10,Math.max(5,Math.min(l,r)*.16))
        if(Math.abs(l-r)>tolerance||curb&&Math.max(Math.abs(curb-l),Math.abs(curb-r))>tolerance)break
        proposed[side]=curb||Math.round((l+r)/2)
      }
      if(!proposed[1]||!roadProfile(row[1],proposed).measured)continue
      if(result[i]===p)result[i]=p.slice()
      result[i][k]=proposed[0]
      result[i][k+1]=proposed[1]
    }
  }
  return result
}

export type Arm={id:number;type:number;dx:number;dz:number;width:number;center:number;length:number}

// Trim minor paving beneath the through avenue. Return the setback for
// each outside edge, measured along the minor street from the junction.
// The half metre overlap hides the small offsets between adjacent surveys.
export function junctionTrim(arms:Arm[]|undefined,id:number,dx:number,dz:number,center:number,half:number){
  if(!arms||arms.length<3)return
  for(const a of arms){
    if(a.type!==2||a.id===id)continue
    const cross=a.dx*dz-a.dz*dx
    if(Math.abs(cross)<.5)continue
    const b=arms.find(t=>t.id===a.id&&t.type===2&&t.dx*a.dx+t.dz*a.dz<-.998)
    if(!b)continue
    const edge=Math.min(a.width+a.center*Math.sign(cross),b.width-b.center*Math.sign(cross))
    if(edge<2||Math.abs(a.width-b.width)>2)continue
    const dot=a.dx*dx+a.dz*dz
    const depth=(u:number)=>(edge-.55-Math.sign(cross)*dot*u)/Math.abs(cross)
    const offsets=[center+half,center-half]
    const cuts=offsets.map(u=>Math.max(-.85,depth(u)))
    // Beyond a short through arm the avenue can turn abruptly. Trim
    // only if the full cut lies over its two straight approach ribbons.
    if(offsets.some((u,i)=>{
      const along=dot*cuts[i]-cross*u
      return along>a.length||along< -b.length
    }))continue
    return cuts
  }
}
