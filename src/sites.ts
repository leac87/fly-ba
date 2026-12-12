import airfields from './approaches.json' with {type:'json'}
import rows from './catalog.json' with {type:'json'}
import {simplify,type Destination} from './atlas.ts'

export type Ground=[string,number,number,number,number,number]
export type Landmark={id:string,x:number,z:number,label:string,alias?:string,ring?:number[],
  box?:[number,number,number,number,number],height?:number,levels?:number,courts?:Ground[]}
export const sites=rows as Landmark[]
export const collections:Record<string,string>={A:'Architecture',B:'Towers & offices',S:'Sports',L:'Landmarks'}
export const grounds=sites.filter(s=>s.id>='S01'&&s.id<='S20')
export function destinations(picks:Destination[]){
  return sites.map(site=>{
    const {x,z,id,label,alias}=site
    const pick=picks.find(p=>p.label===label||id==='B09'&&p.label==='Salesforce')
    const item:Destination=pick?{...pick}:{x,z,label,note:collections[id[0]]}
    const approach: {street?:number[],yaw:number}=airfields[id as keyof typeof airfields]
    if(approach.street&&!pick?.view&&id!=='B09')item.view=approach.street as Destination['view']
    if(id==='A08')item.view=[1033.5,39.9,1.508,.454]
    if(id==='A13')item.view=[644.4,706,-.793,.462]
    if(id==='B09')item.view=[1599.7,645.9,1.615,.27]
    item.yaw??=approach.yaw
    if(id>='S01'&&id<='S20'){
      const angle=site.courts![0][3]
      item.view=[x,z,id==='S02'?-.95-angle:1.11-angle,.148]
      if(!pick&&alias)item.note=alias.split(' · ').at(-1)!
    }
    const index=simplify([label,alias,id].join(' '))
    return {item,id,index}
  })
}
export function matchSites(list:ReturnType<typeof destinations>,q:string,category:string){
  const key=simplify(q)
  return list.filter(({index,id})=>(!category||category===id[0])&&(!key||index.includes(key)))
    .sort((a,b)=>Number(simplify(b.item.label)===key)-Number(simplify(a.item.label)===key)).map(r=>r.item)
}
