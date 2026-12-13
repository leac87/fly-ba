import stops from './courtyard-views.json' with {type:'json'}
import type {Destination} from './atlas.ts'

export const courtyardViews=stops.flatMap(({id,area,label,corner,target,air,street},index)=>{
  const [x,z]=target
  const make=(side:boolean)=>{
    const [u,v,yaw,pitch]=side?street:air
    const eye=side?1.75:air[4],lookout=side?id+'C':id
    const note=lookout+' · '+area+' · '+(side?'Street corner':eye+' m')
    const item:Destination={x:side?u:x,z:side?v:z,label,note,eye,yaw,lookout,view:[u,v,yaw,pitch]}
    return {id:lookout,area,corner,primary:index<48,side,item}
  }
  return [make(false),make(true)]
})
const byCode=new Map(courtyardViews.map(p=>[p.id,p.item]))
export function courtyardLink(id:string){
  return byCode.get(id.toUpperCase())
}
export function courtyardSearch(q:string,fold:(s:string)=>string){
  if(/^pm\d\dc?$/.test(q)){
    const place=courtyardLink(q)
    if(place)return [place]
  }
  const match=q.match(/^(?:pulmones(?: de manzana)?|patios de manzana|courtyards)(?: (esquinas|calle|street))?(?: (?:de |en )?(.+))?$/)
  if(!match)return
  const [,street,term]=match
  const exact=term&&courtyardViews.some(p=>fold(p.area)===term)
  return courtyardViews.filter(p=>p.side===!!street&&(!term?p.primary:exact?fold(p.area)===term:
    term.split(' ').every(part=>fold(p.area+' '+p.item.label).includes(part)))).map(p=>p.item)
}
