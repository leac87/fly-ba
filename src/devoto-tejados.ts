import records from './devoto-fachadas.json' with {type:'json'}
import survey from './devoto-cubiertas.json' with {type:'json'}
import homes from './devoto-jardines.json' with {type:'json'}
import type {RoofShape} from './roof-profile.ts'

type Cap={cell:string;n:number;key:number[];left:number;right:number;front:number;rear:number;height:number;rise:number}
type Fit={up?:number[];roof?:Cap;pitch?:number;volume?:{front:number;width:number;depth:number;height:number}}
type Plan=typeof records[number]
type Section={base:number;key:number[];shape:RoofShape;tint:string}
const cells=new Map<string,Map<number,Section>>()
const fits:Record<string,Fit>=survey
export const casaPlans=new Map(records.map(r=>[r.id,r]))
export const houseProfile=(id:string)=>fits[id]
export function streetCap(cell:string,n:number,row:number[]){
  const p=cells.get(cell)?.get(n)
  if(p&&row[0]===p.base*4&&row[3]===p.key[0]&&row[4]===p.key[1])return p
}
export function roofTint(p:Plan){
  const d=p.details
  return d.includes('slate')?'#555b66':d.includes('greenTile')?'#78857b':
    d.includes('mansard')?'#625951':d.includes('terracotta')?'#aa634a':d.includes('tiled')?'#b36242':'#985344'
}
// Place the folded planes inside the original roof. Keep the underlying
// slab around it, particularly on irregular outlines or a deep terrace.
// Every facet starts along its low edge for heightOnRoof and roofing UVs.
type Addition={id:string;x:number;z:number;h:number;w:number;d:number;outline:number[]
  corners:number[][];roof?:RoofShape;tint:string;bottom:number}
const additions=new Map<string,Addition[]>()
export const upperRooms=(cell:string)=>additions.get(cell)
for(const p of homes){
  const info=fits[p.id],r=info?.roof,room=info?.volume
  if(!r&&!room)continue
  const {left,right,front,rear,rise}=r??{left:-room!.width/2,right:room!.width/2,
    front:room!.front,rear:room!.front+room!.depth,rise:info.pitch??0}
  const model=casaPlans.get(p.id)!
  const c=Math.cos(p.t*.001),s=Math.sin(p.t*.001)
  const at=(u:number,v:number,h=0)=>[p.x+u*c-v*s,h,p.z-u*s-v*c]
  const inset=Math.min((right-left)*.32,(rear-front)*(model.details.includes('hip')?.412:.153))
  const ridge=front+(rear-front)*(model.details.includes('mansard')?.284:.47)
  const corners=[at(left,front),at(right,front),at(right,rear),at(left,rear)]
  const points=[...corners,at(right-inset,ridge,rise),at(left+inset,ridge,rise)]
  const shape:RoofShape={points,rise,ridgeColor:roofTint(model),faces:[[0,1,4,5],[1,2,4],[2,3,5,4],[3,0,5]]}
  if(r){
    if(!cells.has(r.cell))cells.set(r.cell,new Map())
    cells.get(r.cell)!.set(r.n,{shape,key:r.key,base:r.height,tint:roofTint(model)})
  }
  if(room){
    const [x,,z]=at(0,(front+rear)*.5)
    const w=Math.abs(c)*room.width+Math.abs(s)*room.depth
    const d=Math.abs(s)*room.width+Math.abs(c)*room.depth
    if(!additions.has(p.cell))additions.set(p.cell,[])
    const outline=[2*room.height,16,...corners.flatMap(([u,,v])=>[u*2,v*2])]
    additions.get(p.cell)!.push({id:p.id,x,z,h:room.height,w,d,outline,corners,bottom:p.h,
      roof:rise?shape:undefined,tint:rise?roofTint(model):'#c6b8aa'})
  }
}

// Cover the default upper windows only on the wall measured behind the annex.
const recessed=homes.flatMap(p=>{
  const upper=fits[p.id]?.up
  if(!upper)return []
  const [u,w,d]=upper,a=p.t*.001,c=Math.cos(a),s=Math.sin(a)
  return [{x:p.x+u*c-d*s,z:p.z-u*s-d*c,a,w,c,s}]
})
export function recessedFace(x:number,z:number,a:number,len:number){
  return recessed.some(p=>{
    const dx=x-p.x,dz=z-p.z
    if(Math.abs(dx)>18||Math.abs(dz)>18||Math.abs(dx*p.s+dz*p.c)>.45||Math.cos(a-p.a)<.99)return false
    const d=dx*p.c-dz*p.s
    return Math.min(len/2,d+p.w/2)-Math.max(-len/2,d-p.w/2)>len*.68
  })
}
