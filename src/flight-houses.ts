import {yardLeaves} from './yard-leaves.ts'
import fitted from './flight-houses.json' with {type:'json'}
import type {Atlas,Front} from './atlas.ts'
import type {Displays} from './displays.ts'
import {house,streetPaint,type Tag} from './houses.ts'
import {curbAccess} from './curb-access.ts'
import {devotoHouses} from './villa-trim.ts'
import {gardenSample} from './garden-planting.ts'
import {random,type Batch} from './shapes.ts'

// Four fitted rows per hexadecimal digit. Only rows that actually reach
// house() in the street pass are included. All geometry comes from the same
// city tile, including any shifted wall, garage-only return or measured yard.
export const residentialCells:Record<string,(string|number)[]>=fitted
const skipNumber:Tag=()=>{}
export function* flightHouses(b:Batch,atlas:Atlas,cell:string,rows:Front[],trees:number[][],panes:Displays){
  const group=residentialCells[cell]
  if(!group)return
  const [count,mask]=group
  if(rows.length!==count||typeof mask!=='string')throw Error('Rebuild the residential flight index for '+cell)
  const access=curbAccess(trees)
  let n=0
  for(let i=0;i<rows.length;i++){
    if(!(parseInt(mask[i>>2],16)&(1<<(i&3))))continue
    if(++n%16===0)yield
    const [u,v,theta,w4,kind,number,site,,h4,corner,lot,flags=0,,home=0,depth=0]=rows[i]
    if(kind!==1||site>=0)throw Error('Outdated dwelling in '+cell+' row '+i)
    const x=u*.25,z=v*.25,a=theta*.001,dx=Math.cos(a),dz=-Math.sin(a)
    const w=Math.min(26,w4*.25-.23),villa=devotoHouses[lot]
    const rng=random((u*883+v*91)|0)
    panes.foundation=b.foundation=atlas.elevation?.height(x,z)
    // Keep the shared window planes, masonry, sills, eaves, garage rails,
    // porch and fence. Thin bars, handles and mail slots wait until landing.
    house(w,number,flags,streetPaint(rng()),corner,rng,
      (s,y,t,width,h,d,color,rx,rz)=>{
        if(width<=0||h<=0||d<=0)return
        if(width<.151&&h<.62||width<.081&&d<.086||h<.074&&width<.82)return
        if(d<.055&&width<.4)return
        b.box(x+s*dx-t*dz,y,z+s*dz+t*dx,width,h,d,color,a,rx,rz)
      },
      (s,y,t,width,h,finish,alt)=>{
        if(width>.16&&h>.101)panes.add(x+s*dx-t*dz,y,z+s*dz+t*dx,a,width,h,finish,alt)
      },skipNumber,
      {access,x,z,dx,dz,home,wall:h4/4,yard:depth/10,surface:depth?gardenSample(cell,i):0,villa,lot,low:true,
        plant:depth||villa||x< -10600?(s,y,t,width,h,d,color)=>{
          yardLeaves(b,true,x+s*dx-t*dz,y,z+s*dz+t*dx,width,h,d,color,a)
        }:undefined})
  }
}
