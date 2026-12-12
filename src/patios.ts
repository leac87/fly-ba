import * as T from 'three'
import type {Batch} from './shapes'
import type {Surfaces} from './city'
import type {Solid} from './flight'
import {walkCourts,courtyardColors} from './patio-data'
import {trunks,trunkMaterial,sprayMaterial,twigs} from './tree-art'

// Garden sizes and wall heights are illustrative. Only unobstructed,
// paired cadastral edges can carry a dividing wall.
export function patios(cell:string,encoded:string,paving:Surfaces,b:Batch,solids:Solid[],
  trees:number[][],omit:(x:number,z:number)=>boolean){
  walkCourts(cell,encoded,(kind,coords)=>{
    const [x,z,u,v]=coords
    const seed=Math.abs(Math.round(x*20)*103+Math.round(z*20)*71)
    if(kind===0){
      const length=Math.hypot(x-u,z-v),ry=Math.atan2(z-v,u-x)
      const cx=(x+u)/2,cz=(z+v)/2
      if(omit(cx,cz))return
      const height=1.74+seed%5*.09
      const wall=['#b19b81','#a1755b','#9e8b7e','#c5bba5','#bfac96'][seed%5]
      const n=Math.ceil(length/6)
      for(let j=0;j<n;j++){
        const pos=(j+.5)/n
        const a=x+(u-x)*pos,d=z+(v-z)*pos
        b.box(a,height*.5,d,length/n+.014,height,.15,wall,ry)
        b.box(a,height,d,length/n+.026,.102,.205,'#d3c1a7',ry)
      }
      solids.push({x:cx,z:cz,w:length,d:.15,h:height+.051,rotation:ry})
      return
    }
    if(kind>=8){
      // A large existing tree already represents this patch of green.
      if(omit(x,z)||trees.some(t=>(t[0]/2-x)**2+(t[1]/2-z)**2<8))return
      if(kind===9){
        b.add(trunks[0],x,0,z,.15,3.16,.15,'#896a50',seed,0,0,trunkMaterial())
        const mat=sprayMaterial()
        b.add(twigs,x,2.96,z,1.76,1.72,1.65,seed%2?'#617c3e':'#69874d',seed,0,0,mat)
        b.add(twigs,x+.49,3.76,z-.18,1.47,1.34,1.48,'#83a451',seed*.1,.27,0,mat)
        b.add(twigs,x-.68,3.31,z+.44,1.32,1.3,1.33,'#7c9848',seed*.73,-.21,0,mat)
      }else{
        b.crown(x,.72,z,1.14,.76,1.13,'#5f7c40',seed)
        b.crown(x-.35,1.02,z+.25,.76,.68,.83,'#8da44c',seed*.17)
      }
      return
    }
    const path=[]
    for(let i=0;i<coords.length;i+=2)path.push(new T.Vector2(coords[i],coords[i+1]))
    if(!omit(x,z))paving.polygon(path,.152,courtyardColors[kind])
  })
}
