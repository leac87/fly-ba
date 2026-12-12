// Cut the ground triangles along open motorway trenches. Covered sections
// keep their original street deck. The same clipper is used by the paving
// and the diagnostic renderer without a stencil buffer or extra render pass.
import {TUNNEL,type Link} from './motor.ts'

type Point=[number,number]
type Vertex=[number,number,number,number,number] // x, z, height and UV
type Hole={loop:Point[];left:number;right:number;top:number;bottom:number}
type Surface={points:number[];faces:number[];uv:number[];colors:number[];finish:number[]}
const cross=(a:Point,b:Point,v:Vertex)=>(b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0])

function outside(polygon:Vertex[],hole:Hole,parts:Vertex[][]){
  // For a convex clip volume retain the outside piece of each successive
  // half plane. A separating edge rejects the entire hole in the common case.
  const L=hole.loop
  for(let k=0;k<4;k++){
    if(polygon.every(v=>cross(L[k],L[(k+1)%4],v)<=.00001)){parts.push(polygon);return}
  }
  for(let k=0;k<4&&polygon.length>=3;k++){
    const a=L[k],b=L[(k+1)%4]
    const keep:Vertex[]=[],rest:Vertex[]=[]
    let previous=polygon[polygon.length-1],d=cross(a,b,previous)
    for(const v of polygon){
      const e=cross(a,b,v)
      if((d<0)!==(e<0)){
        const fraction=d/(d-e)
        const pt=previous.map((x,i)=>x+fraction*(v[i]-x)) as Vertex
        keep.push(pt);rest.push(pt)
      }
      if(e<0)keep.push(v)
      else rest.push(v)
      d=e;previous=v
    }
    if(keep.length>=3)parts.push(keep)
    polygon=rest
  }
}

const span=96
export class Excavation{
  grid=new Map<number,Hole[]>()
  count=0
  left=Infinity;right=-Infinity;top=Infinity;bottom=-Infinity
  constructor(roads:Link[]){
    for(const r of roads){
      if(r.flags&TUNNEL)continue
      for(let k=1;k<r.p.length;k++){
        const a=r.p[k-1],b=r.p[k]
        if(Math.min(a.y,b.y)>.254)continue
        const w=r.width*.5+.086
        const loop:Point[]=[[a.x-a.nx*w,a.z-a.nz*w],[b.x-b.nx*w,b.z-b.nz*w],[b.x+b.nx*w,b.z+b.nz*w],[a.x+a.nx*w,a.z+a.nz*w]]
        this.add(loop)
      }
    }
  }
  add(loop:Point[]){
    const x=loop.map(p=>p[0]),z=loop.map(p=>p[1])
    const h={loop,left:Math.min(...x),right:Math.max(...x),top:Math.min(...z),bottom:Math.max(...z)}
    this.left=Math.min(this.left,h.left);this.right=Math.max(this.right,h.right)
    this.top=Math.min(this.top,h.top);this.bottom=Math.max(this.bottom,h.bottom)
    this.count++
    for(let i=Math.floor(h.left/span);i<=Math.floor(h.right/span);i++)for(let j=Math.floor(h.top/span);j<=Math.floor(h.bottom/span);j++){
      const key=i*2048+j
      if(!this.grid.has(key))this.grid.set(key,[])
      this.grid.get(key)!.push(h)
    }
  }
  overlaps(x:number,z:number,w:number,d:number){
    const left=x-w,right=x+w,top=z-d,bottom=z+d
    if(right<this.left||left>this.right||bottom<this.top||top>this.bottom)return false
    for(let i=Math.floor(left/span);i<=Math.floor(right/span);i++)
      for(let j=Math.floor(top/span);j<=Math.floor(bottom/span);j++){
        const list=this.grid.get(i*2048+j)
        if(list)for(const h of list)if(right>=h.left&&left<=h.right&&bottom>=h.top&&top<=h.bottom)return true
      }
    return false
  }
  apply(s:Surface,maxY=.39){
    if(!this.count)return
    const p=s.points,f=s.faces
    const vertex=(i:number):Vertex=>[p[i*3],p[i*3+2],p[i*3+1],s.uv[i*2],s.uv[i*2+1]]
    const result:number[]=[]
    let last=0
    for(let n=0;n<f.length;n+=3){
      const a=f[n],b=f[n+1],c=f[n+2]
      const x=p[a*3],z=p[a*3+2],u=p[b*3],v=p[b*3+2],i=p[c*3],j=p[c*3+2]
      const left=Math.min(x,u,i),right=Math.max(x,u,i),top=Math.min(z,v,j),bottom=Math.max(z,v,j)
      if(right<this.left||left>this.right||bottom<this.top||top>this.bottom)continue
      // A bridge marked by the street dataset may itself form a cover.
      if(p[a*3+1]>maxY)continue
      const ix=Math.floor(left/span),iz=Math.floor(top/span),jx=Math.floor(right/span),jz=Math.floor(bottom/span)
      if(ix===jx&&iz===jz&&!this.grid.has(ix*2048+iz))continue
      // Skip the distant shore polygon, whose bounding box covers the river.
      if((jx-ix+1)*(jz-iz+1)>2300)continue
      let holes:Set<Hole>|undefined
      for(let m=ix;m<=jx;m++)for(let l=iz;l<=jz;l++){
        const list=this.grid.get(m*2048+l)
        if(!list)continue
        for(const h of list){
          if(right<h.left||left>h.right||top>h.bottom||bottom<h.top)continue
          ;(holes??=new Set()).add(h)
        }
      }
      if(!holes)continue
      let polygons=[[vertex(a),vertex(b),vertex(c)]]
      for(const hole of holes){
        const next:Vertex[][]=[]
        for(const poly of polygons)outside(poly,hole,next)
        polygons=next
        if(!polygons.length)break
      }
      for(;last<n;last++)result.push(f[last])
      last=n+3
      for(const poly of polygons){
        const start=p.length/3
        for(const [x,z,y,u,v] of poly){
          p.push(x,y,z);s.uv.push(u,v);s.finish.push(s.finish[a])
          s.colors.push(s.colors[a*3],s.colors[a*3+1],s.colors[a*3+2])
        }
        for(let k=2;k<poly.length;k++)result.push(start,start+k-1,start+k)
      }
    }
    if(last){
      for(;last<f.length;last++)result.push(f[last])
      s.faces=result
    }
  }
}

