import * as T from 'three'
import {pools,jetPoint} from './fountains.ts'
import type {State} from './flight.ts'

// Highlights along each ballistic stream, and a shorter spray after impact.
// A single reusable point buffer suffices for whichever plaza is nearest.
export function fountains(scene:T.Group){
  const limit=Math.max(...pools.map(p=>p.arcs.length))*24
  const values=new Float32Array(3*limit)
  const geometry=new T.BufferGeometry()
  const points=new T.BufferAttribute(values,3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',points)
  const drops=new T.Points(geometry,new T.PointsMaterial({color:'#e6fcff',size:.081,sizeAttenuation:true,
    transparent:true,opacity:.83,depthWrite:false}))
  drops.visible=false
  drops.frustumCulled=false
  scene.add(drops)
  return (time:number,s:State)=>{
    const pool=pools.find(p=>Math.hypot(s.x-p.x,s.z-p.z,s.y)<143)
    drops.visible=!!pool
    if(!pool)return
    let n=0
    for(const [i,arc] of pool.arcs.entries()){
      const speed=1/Math.sqrt(8*arc[6]/9.81)
      for(let j=0;j<12;j++){
        const t=(time*speed+(j+i*.2281)/12)%1
        const [x,y,z]=jetPoint(arc,t)
        const a=2.394*(12*i+j),r=.024+.032*t*t
        values[n++]=x+r*Math.cos(a);values[n++]=y;values[n++]=z+r*Math.sin(a)
        const u=(2.14*time+.174*i+j*.3978)%1
        const bounce=.178+.049*(j%5)
        values[n++]=arc[3]+.54*u*Math.cos(a)
        values[n++]=arc[4]+4*bounce*u*(1-u)
        values[n++]=arc[5]+.54*u*Math.sin(a)
      }
    }
    geometry.setDrawRange(0,n/3)
    points.needsUpdate=true
  }
}
