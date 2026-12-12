import * as T from 'three'
import {ypfElevation} from './ypf-777.ts'

// Use the game's local frame API directly. This adapter is only for
// interchange and preview. The game uses its own geometry batching.
export function buildElevation(){
  const rows=[]
  ypfElevation({box:(...params)=>rows.push(params)},true)
  const block=new T.BoxGeometry()
  const p=block.attributes.position,n=block.attributes.normal
  const vertices=rows.length*p.count
  const pos=new Float32Array(vertices*3),normal=new Float32Array(vertices*3)
  const color=new Float32Array(vertices*3)
  const Element=vertices>65535?Uint32Array:Uint16Array
  const index=new Element(rows.length*block.index.count)
  let i=0,k=0
  const v=new T.Vector3(),tint=new T.Color()
  const e=new T.Euler()
  for(const [x,y,z,w,h,d,c,rx=0,rz=0] of rows){
    const start=i/3
    tint.set(c)
    e.set(rx,0,rz)
    for(let a=0;a<p.count;a++){
      v.set(w*p.getX(a),h*p.getY(a),d*p.getZ(a)).applyEuler(e)
      pos[i]=x+v.x;pos[i+1]=y+v.y;pos[i+2]=z+v.z
      v.fromBufferAttribute(n,a).applyEuler(e).toArray(normal,i)
      tint.toArray(color,i)
      i+=3
    }
    for(let a=0;a<block.index.count;a++)index[k++]=start+block.index.array[a]
  }
  const g=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(index,1))
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('normal',new T.BufferAttribute(normal,3))
  g.setAttribute('color',new T.BufferAttribute(color,3))
  g.computeBoundingBox()
  block.dispose()
  return g
}
