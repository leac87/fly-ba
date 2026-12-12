import type {Atlas,Front} from './atlas.ts'
import {homePlan} from './houses.ts'
import {random} from './shapes.ts'
import {use} from './elevations.ts'

// Both the upper story and the close-up door need the same physical plane.
// Resolve the sparse shifts before subdividing rows into commercial bays.
export function housingRows(rows:Front[],atlas:Atlas,cell:string){
  const hints=atlas.homeHints?.[cell],lift=atlas.homeLifts?.[cell]
  let next=0
  if(hints&&hints.length!==rows.length)throw Error('Residential profiles and frontage order disagree for '+cell)
  if(!hints&&!lift)return rows
  return rows.map((r,i)=>{
    if(lift?.[next]!==i&&(!hints||hints[i]==='0'))return r
    const copy=r.slice() as Front
    if(lift?.[next]===i){
      if(r[4]!==1||r[6]>=0)throw Error('Stale residential alignment in '+cell)
      copy[0]+=lift[next+1]*.04*Math.sin(r[2]*.001)
      copy[1]+=lift[next+1]*.04*Math.cos(r[2]*.001)
      next+=2
    }
    copy[13]=hints?parseInt(hints[i],36):0
    return copy
  })
}

type Entry={x:number;z:number;dx:number;dz:number;half:number;finish:number}
const bin=(x:number,z:number)=>Math.floor(x/20)*4096+Math.floor(z/20)
export function upperHouses(rows:Front[],atlas:Atlas,cell:string){
  const slots=new Map<number,Entry[]>()
  for(const [u,v,a,w,kind,,site,,h,corner,,flags=0,,info=0] of housingRows(rows,atlas,cell)){
    if(!h||w<7)continue
    const x=u*.25,z=v*.25,dx=Math.cos(a*.001),dz=-Math.sin(a*.001)
    const half=Math.min(w*.125,13)
    let finish=0
    if(kind===1&&site<0){
      const rng=random((u*883+v*91)|0)
      rng() // First draw sets the paint in layoutFrontages.
      const plan=homePlan(flags,info,h*.25,w*.25-.23,corner,rng())
      switch(plan.style){
        case 'portico':finish=info&4?18:19;break
        case 'patio':finish=24;break
        case 'chalet':finish=25;break
        case 'ladrillo':finish=20;break
        case 'mosaico':finish=26;break
        case 'bandas':finish=27;break
        case 'hall':finish=21;break
      }
    }
    const id=bin(x,z),bucket=slots.get(id)
    if(bucket)bucket.push({x,z,dx,dz,half,finish})
    else slots.set(id,[{x,z,dx,dz,half,finish}])
  }
  return (x:number,z:number,dx:number,dz:number,length:number,kind:number)=>{
    if(length<2.1||length>26.5||!(kind===use.house||kind===use.apartments||kind===use.listed))return 0
    const id=bin(x,z),half=length*.5
    let best=0,style=0
    for(let i=id-4096;i<=id+4096;i+=4096)for(let j=i-1;j<=i+1;j++){
      const bucket=slots.get(j)
      if(!bucket)continue
      for(const f of bucket){
        if(dx*f.dx+dz*f.dz<.978)continue
        const depth=(f.z-z)*dx-(f.x-x)*dz
        if(depth<-.38||depth>2.72)continue
        const u=(f.x-x)*dx+(f.z-z)*dz
        const span=Math.min(half,u+f.half)-Math.max(-half,u-f.half)
        // Respect mixed-use buildings, including shops on the same plane.
        if(!f.finish&&span>.65&&Math.abs(depth)<.82)return 0
        if(span<length*.64)continue
        const score=span/length-.139*Math.abs(depth)
        if(score>best){style=f.finish;best=score}
      }
    }
    return style&&kind===use.listed?19:style
  }
}
