import * as T from 'three'

// Only the immutable primitive templates in shapes.ts opt in. A flat-shaded
// box has 24 vertices because the normals and UVs split at the edges. The
// opaque depth shader only needs its eight positions, even on sloped terrain.
// Reuse existing position slots and preserve every triangle in source order.
export const shadowIndices=new WeakMap<T.BufferGeometry,T.BufferAttribute>()
export function indexShadowPositions(g:T.BufferGeometry){
  const p=g.getAttribute('position'),index=g.index
  const slots=new Map<string,number>()
  const count=index?.count??p.count
  const indices=new Uint16Array(count)
  if(p.count>65535)return
  for(let i=0;i<count;i++){
    const j=index?index.getX(i):i
    const key=p.getX(j)+','+p.getY(j)+','+p.getZ(j)
    const slot=slots.get(key)
    if(slot===undefined)slots.set(key,j)
    indices[i]=slot??j
  }
  if(slots.size<p.count)shadowIndices.set(g,new T.BufferAttribute(indices,1))
}
