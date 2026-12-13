import type {Atlas,Front} from './atlas.ts'
import {homePlan,houseStyle,streetPaint,houseMaterials} from './houses.ts'
import {Color} from 'three'
import {devotoHouses} from './villa-trim.ts'
import {random} from './shapes.ts'
import {use} from './elevations.ts'

// Both the upper story and the close-up door need the same physical plane.
// Resolve the sparse shifts before subdividing rows into commercial bays.
export function housingRows(rows:Front[],atlas:Atlas,cell:string){
  const hints=atlas.homeHints?.[cell],lift=atlas.homeLifts?.[cell]
  let next=0
  if(hints&&hints.length!==rows.length)throw Error('Residential profiles and frontage order disagree for '+cell)
  if(!hints&&!lift)return rows
  const adjusted=rows.map((r,i)=>{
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
  return joinResidentialWalls(adjusted)
}

// A split cadastral edge can be listed twice with the same number. Only a
// blank return (role 1) may be absorbed. A numbered entrance, an independent
// garage and a return around a corner must each retain their own position.
export function joinResidentialWalls(rows:Front[]){
  const lots=new Map<string,number[]>()
  for(let i=0;i<rows.length;i++){
    const f=rows[i]
    if((f[13]??0)>>3===1&&f[8]&&f[4]===1&&f[6]<0&&f[10])lots.set(f[10],[])
  }
  if(!lots.size)return rows
  for(let i=0;i<rows.length;i++){
    const f=rows[i]
    if(f[4]===1&&f[6]<0&&f[8])lots.get(f[10])?.push(i)
  }
  const removed=new Set<number>()
  let out:Front[]|undefined
  for(const indices of lots.values()){
    if(indices.length<2)continue
    const blank=(i:number)=>Number((rows[i][13]??0)>>3===1)
    indices.sort((a,b)=>blank(a)-blank(b)||rows[b][3]-rows[a][3])
    for(const i of indices){
      if(removed.has(i))continue
      const a=(out||rows)[i],c=Math.cos(a[2]*.001),s=Math.sin(a[2]*.001)
      let left=-a[3]/8,right=-left
      for(const j of indices){
        const b=rows[j]
        if(i===j||!blank(j)||removed.has(j)||a[5]!==b[5]||a[7]!==b[7]||a[8]!==b[8])continue
        const turn=(a[2]-b[2])*.001
        if(Math.cos(turn)<.997)continue
        const x=(b[0]-a[0])*.25,z=(b[1]-a[1])*.25
        const u=x*c-z*s,half=b[3]*.125
        if(Math.abs(x*s+z*c)+half*Math.abs(Math.sin(turn))>.34)continue
        if(Math.min(right,u+half)-Math.max(left,u-half)<.24)continue
        const l=Math.min(left,u-half),r=Math.max(right,u+half)
        if(r-l>26.23)continue
        left=l;right=r;removed.add(j)
      }
      if(left!==-a[3]/8||right!==a[3]/8){
        out??=rows.slice()
        const copy=out[i]=a.slice() as Front
        copy[0]+=2*(left+right)*c;copy[1]-=2*(left+right)*s
        copy[3]=4*(right-left)
        copy[14]=undefined
      }
    }
  }
  return removed.size?(out||rows).filter((_,i)=>!removed.has(i)):rows
}

type Entry={x:number;z:number;dx:number;dz:number;half:number;finish:number;paint?:Color}
// Plaster colours baked into the four upperArt tiles. Correct the hue in
// linear light and keep part of the original tint on glass and blinds.
const ground=['#e1c59f','#e7d9bf','#c5c3b4','#dadbd3'].map(hex=>new Color(hex))
const swatches=ground.map(()=>new Map<string,Color>())
function wash(style:number,paint:string){
  const cache=swatches[style-24]
  let shade=cache.get(paint)
  if(!shade){
    const base=ground[style-24]
    const scale=(a:number,b:number)=>Math.min(1.26,.38+.62*a/b)
    shade=new Color(paint)
    shade.setRGB(scale(shade.r,base.r),scale(shade.g,base.g),scale(shade.b,base.b))
    cache.set(paint,shade)
  }
  return shade
}
const bin=(x:number,z:number)=>Math.floor(x/20)*4096+Math.floor(z/20)
export function upperHouses(rows:Front[],atlas:Atlas,cell:string){
  const slots=new Map<number,Entry[]>()
  for(const [u,v,a,w,kind,,site,,h,corner,lot,flags=0,,info=0] of housingRows(rows,atlas,cell)){
    if(!h||w<7)continue
    const x=u*.25,z=v*.25,dx=Math.cos(a*.001),dz=-Math.sin(a*.001)
    const half=Math.min(w*.125,13)
    let finish=0
    let paint:Color|undefined
    if(kind===1&&site<0){
      const rng=random((u*883+v*91)|0)
      const base=streetPaint(rng())
      const plan=homePlan(flags,info,h*.25,w*.25-.23,corner,rng())
      const villa=devotoHouses[lot],style=houseStyle(plan,villa)
      switch(style){
        case 'portico':finish=info&4?18:19;break
        case 'patio':finish=24;break
        case 'chalet':finish=25;break
        case 'ladrillo':finish=20;break
        case 'mosaico':finish=26;break
        case 'bandas':finish=27;break
        case 'hall':finish=21;break
      }
      if(finish>=24&&h>=20.64){
        const coat=houseMaterials(x,z,style,plan.lobby,villa,base,rng)
        paint=wash(finish,coat.color)
      }
    }
    const id=bin(x,z),bucket=slots.get(id)
    const entry={x,z,dx,dz,half,finish,paint}
    if(bucket)bucket.push(entry)
    else slots.set(id,[entry])
  }
  return (x:number,z:number,dx:number,dz:number,length:number,kind:number,coat?:{paint?:Color})=>{
    if(coat)coat.paint=undefined
    if(length<2.1||length>26.5||!(kind===use.house||kind===use.apartments||kind===use.listed))return 0
    const id=bin(x,z),half=length*.5
    let best=0,style=0
    let paint:Color|undefined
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
        if(score>best){style=f.finish;best=score;paint=f.paint}
      }
    }
    if(coat&&kind!==use.listed)coat.paint=paint
    return style&&kind===use.listed?19:style
  }
}
