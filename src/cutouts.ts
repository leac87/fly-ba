import * as T from 'three'
import type {Batch} from './shapes'
import type {Solid} from './flight'
import {floors,use} from './elevations.ts'

// Both survey layers store counterclockwise interior rings. In XZ this
// points a wall's front face into the court, opposite to the street wall.
export function cutouts(raw:number[][],unit:number){
  return raw.map(row=>{
    const ring:T.Vector2[]=[]
    for(let i=0;i<row.length;i+=2)ring.push(new T.Vector2(row[i]*unit,row[i+1]*unit))
    return ring
  })
}

// A horizontal bridge in earcut can land on a collinear edge of a long
// concave well. Retry on the perpendicular axis if triangles overlap.
// The quarter-metre grid makes all area comparisons exact in either axis.
export function roofFaces(path:T.Vector2[],holes:T.Vector2[][]){
  const faces=T.ShapeUtils.triangulateShape(path,holes)
  if(!holes.length)return faces
  const points=[...path,...holes.flat()]
  let left=Math.abs(T.ShapeUtils.area(path))
  for(const ring of holes)left-=Math.abs(T.ShapeUtils.area(ring))
  for(const [i,j,k] of faces){
    const a=points[i],b=points[j],c=points[k]
    left-=.5*Math.abs((a.x-b.x)*(c.y-b.y)-(c.x-b.x)*(a.y-b.y))
  }
  if(left===0)return faces
  const turn=(p:T.Vector2[])=>p.map(q=>new T.Vector2(-q.y,q.x))
  return T.ShapeUtils.triangulateShape(turn(path),holes.map(turn))
}

// Detail the return sides of the actual opening. Shallow coping on
// narrow shafts, deeper slab edges and drains on the long elevations.
export function innerTrim(b:Batch,o:Solid,flight=false){
  if(!o.courts)return
  const {h,elevation}=o
  const levels=floors(h,elevation),flats=elevation?.kind===use.apartments
  const tint=elevation?.kind===use.listed?'#d4c1a7':'#d9d2c5'
  for(const p of o.courts)for(let i=2,j=p.length-2;i<p.length;j=i,i+=2){
    const dx=(p[i]-p[j])*.5,dz=(p[i+1]-p[j+1])*.5
    const len=Math.hypot(dx,dz)
    if(len<(flight?2.1:.4))continue
    const a=Math.atan2(-dz,dx),u=(p[i]+p[j])*.25,v=(p[i+1]+p[j+1])*.25
    b.box(u,h+.11,v,len+.05,.27,.23,tint,a)
    if(flight||len<2.4)continue
    b.box(u,h+.262,v,len+.08,.055,.31,'#f2eee0',a)
    b.box(u,h-.135,v,len,.14,.22,'#796d5e',a)
    const x=dx/len,z=dz/len
    if(len>=6.5){
      const pipes=Math.ceil(len/17)
      for(let k=0;k<pipes;k++){
        const d=(k+.08)*len/pipes-len*.5
        b.box(u+x*d-z*.08,h*.5,v+z*d+x*.08,.13,h,.135,'#a29b8e',a)
      }
    }
    if(!flats||len<8.5)continue
    for(let f=1;f<levels;f++){
      const y=f*h/levels
      b.box(u-z*.167,y,v+x*.167,len,.164,.436,tint,a)
      b.box(u-z*.373,y+.059,v+x*.373,len,.093,.049,'#a99d8e',a)
    }
  }
}
