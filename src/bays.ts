import type {Atlas,Front} from './atlas'
import {activeListing} from './atlas.ts'

type Bay={
  row:Front;x:number;z:number;c:number;s:number;half:number
  u:number;order:number;parent:number
}
function isCampus(p:Atlas['places'][number]){
  return p[5]===1||/^(school|kindergarten|college|university)$/.test(p[2])
}
function commonFace(a:Bay,b:Bay){
  if(a.c*b.c+a.s*b.s<.978)return false
  const x=b.x-a.x,z=b.z-a.z
  return Math.abs(x*(a.s+b.s)+z*(a.c+b.c))<1.58
    &&Math.abs(x*(a.c+b.c)-z*(a.s+b.s))<2*(a.half+b.half+.038)
}
function cut(bay:Bay,shift:number,width:number){
  const r=bay.row.slice() as Front
  if(r[14])r[14]=undefined
  r[0]+=shift*bay.c*4;r[1]-=shift*bay.s*4;r[3]=width*4
  return r
}

// Adjacent source records can each claim the full width of one cadastral
// wall. Share its available span in street order. Coordinates in the
// directory and the original parcel and door records remain unchanged.
export function fitBays(rows:Front[],atlas:Atlas){
  const identified:Bay[]=[],unmarked:Bay[]=[]
  for(const row of rows){
    const [x,z,t,w,,,id]=row
    const p=atlas.places[id]
    if(atlas.redirects?.[id]!==undefined||p&&(!activeListing(p)||p[2]==='attraction'||p[2]==='fuel'))continue
    const half=Math.min(p?(isCampus(p)?18.23:14.23):26.23,w/4)*.5
    const bay={row,x:x/4,z:z/4,c:Math.cos(t*.001),s:Math.sin(t*.001),half,u:0,order:0,parent:identified.length}
    // Supplemental names decorate surviving survey windows. A late
    // tenant match must never move an already fitted neighbouring shop.
    if(p&&p[5]<5)identified.push(bay)
    else unmarked.push(bay)
  }
  if(!identified.length)return rows
  const grid=new Map<number,Bay[]>()
  function neighbors(b:Bay,fn:(v:Bay)=>void){
    const i=Math.floor(b.x/24),j=Math.floor(b.z/24)
    for(let x=i-1;x<=i+1;x++)for(let z=j-1;z<=j+1;z++){
      const q=grid.get(x*4096+z)
      if(q)for(const other of q)if(commonFace(b,other))fn(other)
    }
  }
  function root(i:number){
    while(i!==identified[i].parent)i=identified[i].parent
    return i
  }
  for(const b of identified){
    neighbors(b,other=>{
      const i=root(b.parent),j=root(other.parent)
      if(i!==j)identified[j].parent=i
    })
    const key=Math.floor(b.x/24)*4096+Math.floor(b.z/24)
    if(!grid.has(key))grid.set(key,[])
    grid.get(key)!.push(b)
  }
  const groups=new Map<number,Bay[]>()
  for(const b of identified){
    const k=root(b.parent)
    if(!groups.has(k))groups.set(k,[])
    groups.get(k)!.push(b)
  }
  const changes=new Map<Front,Front|null>()
  for(const group of groups.values()){
    if(group.length===1)continue
    const {x,z,c,s}=group[0]
    let start=Infinity,end=-Infinity
    for(const b of group){
      const p=atlas.places[b.row[6]]
      b.u=(b.x-x)*c-(b.z-z)*s
      // Use the original point to order tied positions within the same metre.
      b.order=b.u+.45*Math.tanh(((p[0]-b.x)*c-(p[1]-b.z)*s)/4)
      start=Math.min(start,b.u-b.half)
      end=Math.max(end,b.u+b.half)
    }
    group.sort((a,b)=>a.order-b.order||a.row[6]-b.row[6])
    const min=Math.min(2.79,(end-start)/group.length)
    let left=start
    for(let i=0;i<group.length;i++){
      const b=group[i],next=group[i+1]
      const ideal=next?(b.u+b.half+next.u-next.half)*.5:end
      const right=Math.max(left+min,Math.min(end-(group.length-i-1)*min,ideal))
      const pitch=b.c*c+b.s*s
      if(pitch<.84){left=right;continue}
      const width=Math.min(right-left,2*b.half)
      const center=Math.max(left+width/2,Math.min(right-width/2,b.u))
      const shift=(center-b.u)/pitch
      changes.set(b.row,cut(b,shift,width))
      b.x+=shift*b.c;b.z-=shift*b.s;b.half=width*.5
      left=right
    }
  }
  // Duplicated generic cladding would otherwise obscure the resolved windows.
  for(const b of unmarked){
    let left=-b.half,right=b.half
    neighbors(b,q=>{
      const u=(q.x-b.x)*b.c-(q.z-b.z)*b.s
      if(u+q.half<=left||u-q.half>=right)return
      if(u>(right+left)/2)right=u-q.half
      else left=u+q.half
    })
    if(right-left<2*b.half-.08)changes.set(b.row,right-left<1.57?null:cut(b,(left+right)*.5,right-left))
  }
  return changes.size?rows.map(r=>changes.get(r)===undefined?r:changes.get(r)).filter((r):r is Front=>!!r):rows
}
