import outdoor from './gardens.json' with {type:'json'}
import airfields from './approaches.json' with {type:'json'}
import rows from './catalog.json' with {type:'json'}
import {simplify,type Destination} from './atlas.ts'

export type Ground=[string,number,number,number,number,number]
export type Landmark={id:string,x:number,z:number,label:string,alias?:string,ring?:number[],
  box?:[number,number,number,number,number],height?:number,levels?:number,courts?:Ground[]}
export const sites=rows as Landmark[]
export const collections:Record<string,string>={A:'Architecture',B:'Towers & offices',S:'Sports',L:'Landmarks'}
export const grounds=sites.filter(s=>s.id>='S01'&&s.id<='S20')
const viewpoints:Record<string,Destination['view']>={
  L01:[0,-51,Math.PI,.483],L02:[-996,-2475,-.708,.294],L03:[-2574,-3859,.018,.276],
  L04:[743,-1192,.644,.491],L05:[1390,535,1.684,.195],L06:[2122,3895,3.071,.325],
  L07:[1547,4034,-1.311,.131],L08:[797,562.5,1.546,.117],L09:[851,560.8,-1.565,.408],
  L10:[923,580,-.121,.187],L11:[-2934,-3333,1.226,.364],L12:[-846,615,-1.631,.188],
  L13:[2181,1581,1.312,.169],L14:[481,-939,-1.141,.191],L15:[-647,-2045,-.305,.256],
  L16:[-843,-1884,-1.183,.151],L17:[-6714,-2154,-2.371,.101],
  L18:[-2391,-3328,2.114,.16],L19:[-3261,-2473,.748,.158],L20:[-3132,-3911,-.415,.124],
  L22:[-5043,29,1.378,.018],L34:[-6689,7183,2.813,.464],
  L36:[-3476,-2691,-2.815,.144],L39:[-6015,-5144,.181,.069],L41:[799,1916,.311,.037],
  L45:[-2427,547,1.432,.119],L46:[-813,625,-1.465,.092]
}
export function destinations(picks:Destination[]){
  return sites.map(site=>{
    const {x,z,id,label,alias}=site
    const pick=picks.find(p=>p.label===label||id==='B09'&&p.label==='Salesforce')
    const item:Destination=pick?{...pick}:{x,z,label,note:collections[id[0]]}
    const approach: {street?:number[],yaw:number}=airfields[id as keyof typeof airfields]
    if(approach.street&&!pick?.view&&id!=='B09')item.view=approach.street as Destination['view']
    if(id==='A08')item.view=[1033.5,39.9,1.508,.454]
    if(id==='A13')item.view=[644.4,706,-.793,.462]
    if(id==='A09')item.view=[-1192,-504,-2.54,.417]
    if(id==='A22')item.view=[243.3,1.8,-.032,.321]
    if(id==='A23')item.view=[-139,-514,-.215,.429]
    if(id==='A24')item.view=[-640.5,5,3.103,.41]
    if(id==='A25')item.view=[-237,597,3.132,.359]
    if(id==='A27')item.view=[-875.4,-2327,.647,.197]
    if(id==='A31')item.view=[-949.6,-2195,.418,.224]
    if(id==='A38')item.view=[1621,4086.5,-1.306,.219]
    if(id==='A39')item.view=[1339,-1182,-1.118,.197]
    if(id==='A41')item.view=[-2694,-92,-.124,.463]
    if(id==='A48')item.view=[-375,-1601,.709,.411]
    if(id==='A49')item.view=[-578,-1784,.742,.408]
    if(id==='B09')item.view=[1599.7,645.9,1.615,.27]
    const park=outdoor[id as keyof typeof outdoor] as {view?:number[]}|undefined
    item.view=viewpoints[id]??park?.view as Destination['view']??item.view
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
