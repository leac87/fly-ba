import type * as T from 'three'
import type {Batch} from './shapes'
import {Sheet,mountPaving} from './ground'
import {walkGardens} from './courtyard-survey'
import {paintGarden} from './garden-courts'
import type {Solid} from './flight'
import {courtyardColors} from './patio-data'
import {inDevoto} from './devoto-planting'
import {trunks,trunkMaterial,sprayMaterial,twigs} from './tree-art'

// Garden sizes and wall heights are illustrative. Only unobstructed,
// paired cadastral edges can carry a dividing wall.
export function patios(cell:string,encoded:string,group:T.Group,b:Batch,solids:Solid[],
  trees:number[][],omit:(x:number,z:number)=>boolean){
  const paving=new Sheet()
  walkGardens(cell,encoded,(kind,coords,plan)=>{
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
        if(inDevoto(x,z)){
          // Keep the assigned garden point. Lemon, loquat and ornamental
          // crowns vary between courtyards. The species are illustrative.
          const r=1.67+(seed%13)*.058,cy=3.21+(seed%9)*.226
          const mat=sprayMaterial(),tone=['#416334','#52713a','#69864a','#4e7042','#3f6445'][seed%5]
          b.add(trunks[0],x,0,z,.146,cy,.146,'#836348',seed,0,0,trunkMaterial())
          b.add(twigs,x,cy,z,r,r*.956,r,tone,seed,.11,0,mat)
          b.add(twigs,x-.494,cy+r*.647,z+.28,r*.771,r*.733,r*.8,'#74974a',seed*.06,.31,0,mat)
          b.add(twigs,x+.815,cy-.124,z-.342,r*.787,r*.674,r*.88,seed%4?'#688743':'#8d9f54',seed*.11,-.291,0,mat)
          return
        }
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
    if(omit(x,z))return
    if(plan)paintGarden(b,paving,coords,plan,omit)
    else paving.polygon(coords,.152,courtyardColors[kind],1,2)
  })
  mountPaving(group,paving)
}
