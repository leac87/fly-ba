import {clubWalls} from './clubes.ts'
import {marketWalls} from './mercados.ts'
import {coffeeWalls} from './cafeterias.ts'
import {cornerWalls} from './corner-houses.ts'
import type {Atlas,Destination} from './atlas.ts'
import {mansoStore} from './manso-shops.ts'
import stops from './barrio-sites.json' with {type:'json'}
import neighbours from './block-fronts.json' with {type:'json'}
import residences from './barrio-rows.json' with {type:'json'}
import type {Elevation} from './barrio-elevations.ts'

// Keep the ordinary P code and approach. F opens a wider street composition.
export type FrontageStudy=typeof stops[number]
export type BlockStudy=FrontageStudy&{anchor:string;profile:Elevation&{sign?:string;details:string[]}}
export const blockStudies=neighbours as BlockStudy[]
export const rowStudies=residences as BlockStudy[]
export const rowCells=new Map<string,BlockStudy[]>()
const strips=new Map<string,BlockStudy[]>()
const walks=new Map<string,BlockStudy[]>()
for(const p of rowStudies){
  if(!rowCells.has(p.cell))rowCells.set(p.cell,[])
  rowCells.get(p.cell)!.push(p)
  if(!strips.has(p.anchor))strips.set(p.anchor,[])
  strips.get(p.anchor)!.push(p)
  if(!walks.has(p.barrio))walks.set(p.barrio,[])
  walks.get(p.barrio)!.push(p)
}
export const frontageStudies=stops
type Frontage=FrontageStudy|BlockStudy
const residential=new Map<string,Frontage>(),shops=new Map<number,Frontage>()
const byCode=new Map<string,FrontageStudy>()
const numbered=new Map<string,FrontageStudy[]>()
const byCell=new Map<string,Frontage[]>()
for(const p of [...stops,...blockStudies,...rowStudies]){
  if(p.site<0)residential.set(p.parcel,p)
  else shops.set(p.site,p)
  byCode.set(p.id,p)
  // A long wall can have its centroid across the streaming boundary.
  for(let i=Math.floor((p.x-64)/384);i<=Math.floor((p.x+64)/384);i++)
    for(let j=Math.floor((p.z-64)/384);j<=Math.floor((p.z+64)/384);j++){
      const key=i+'_'+j
      if(!byCell.has(key))byCell.set(key,[])
      byCell.get(key)!.push(p)
    }
}
// Within a street, follow the wall's tangent from left to right. Street
// numbers alone cannot order two shops sharing the same door number.
function offset(p:BlockStudy){
  const start=byCode.get(p.anchor)!,t=start.angle*.001
  return (p.x-start.x)*Math.cos(t)-(p.z-start.z)*Math.sin(t)
}
const blocks=[...blockStudies].sort((a,b)=>a.anchor===b.anchor?offset(a)-offset(b):a.anchor<b.anchor?-1:1)
export function nextOnBlock(data:Atlas,id:string){
  if(id.startsWith('PH')){
    if(id.endsWith('A'))return frontageLink(data,id.slice(0,-1))
    const p=byCode.get(id)
    if(!p)return
    const row=walks.get(p.barrio)!
    if(row.length<2)return frontageLink(data,id+'A')
    return frontageView(data,row[(row.findIndex(q=>q.id===id)+1)%row.length])
  }
  const p=blocks.find(item=>item.id===id)
  if(!p)return
  const same=blocks.filter(item=>item.anchor===p.anchor),index=same.indexOf(p)
  return frontageView(data,same[index+1]??byCode.get(p.anchor)!)
}

export function frontageStudy(site:number,parcel:string,road:number,x:number,z:number):Frontage|undefined{
  const p=site<0?residential.get(parcel):shops.get(site)
  return p&&p.parcel===parcel&&p.road===road&&Math.abs(p.x-x)<.025&&Math.abs(p.z-z)<.025?p:undefined
}

// The F models replace whole short walls. Q models use uncoveredWall
// even on a short slab, so the adjacent interval retains its own trim.
export function studiedEdge(cell:string){
  const list=byCell.get(cell)
  if(!list&&!wallRuns.has(cell))return
  return (x:number,z:number,dx:number,dz:number,length:number)=>{
    if(!list)return false
    for(const p of list){
      if('profile' in p||!p.height||p.height>10||length>p.width+2.6)continue
      const t=p.angle*.001,c=Math.cos(t),s=Math.sin(t),u=x-p.x,v=z-p.z
      if(dx*c-dz*s>length*.992&&Math.abs(u*s+v*c)<.64&&
        Math.abs(u*c-v*s)+length*.5<p.width*.5+1.35)return true
    }
    return false
  }
}

// Cache the union once. Residential corners also draw their own upper
// floors when the streets switch to the lower cost flight renderer.
const wallRuns=new Map<string,(Pick<FrontageStudy,'x'|'z'|'width'|'height'|'angle'>&{id?:string})[]>()
for(const [cell,rows] of byCell)wallRuns.set(cell,rows.filter((p):p is BlockStudy=>'profile' in p))
for(const [cell,walls] of cornerWalls)wallRuns.set(cell,[...(wallRuns.get(cell)??[]),...walls])
for(const p of [...coffeeWalls,...marketWalls,...clubWalls])wallRuns.set(p.cell,[...(wallRuns.get(p.cell)??[]),p])

// A shop often occupies only a few metres of a long apartment block.
// Compute the intervals of the original slab still needing balconies.
// All distances are measured along the edge relative to its midpoint.
export function uncoveredWall(cell:string,x:number,z:number,dx:number,dz:number,length:number,flight=false){
  const list=wallRuns.get(cell)
  if(!list)return
  const half=length*.5
  let runs:[number,number][]|undefined
  for(const p of list){
    if(p.height<4||flight&&p.id&&!p.id.startsWith('PH'))continue
    const c=Math.cos(p.angle*.001),s=Math.sin(p.angle*.001)
    if(dx*c-dz*s<length*.992)continue
    const u=p.x-x,v=p.z-z
    const along=(u*dx+v*dz)/length,depth=(u*dz-v*dx)/length
    const projected=p.id==='Q144'&&Math.abs(depth-2.54)<.11
    if(Math.abs(depth)>.64&&!projected)continue
    const left=along-p.width*.5-.115,right=along+p.width*.5+.115
    if(Math.min(half,right)-Math.max(-half,left)<.54)continue
    const next:[number,number][]=[]
    for(const [l,r] of runs??[[-half,half]]){
      if(r<=left||l>=right){next.push([l,r]);continue}
      if(left-l>=2.1)next.push([l,left])
      if(r-right>=2.1)next.push([right,r])
    }
    runs=next
  }
  return runs
}
export function frontageView(data:Atlas,p:FrontageStudy):Destination{
  const shop=p.site>=0
  const name=shop?mansoStore(data,p.site)?.name??data.places[p.site]?.[3]:undefined
  const [x,z,yaw,pitch]=p.view
  return {x:p.x,z:p.z,yaw,view:[x,z,yaw,pitch],lookout:p.id,label:name||p.address,
    note:[p.id,p.barrio,shop?p.address:p.id==='PH500'?'River View':'Casa',p.id==='F25L'?'Gráfica Los Incas':''].filter(Boolean).join(' · '),
    ...(name?{site:p.site}:{})}
}
// Along the street, a couple of metres shift can clear an intervening
// apartment tower. These offsets are depth, tangent and eye height in m.
const approaches:Record<string,[number,number,number]>={
  PH021:[12,-19,17],PH038:[18,21,26],PH045:[9.5,-16,4],PH052:[10.3,23,3.5],
  PH082:[12,17,24],PH130:[9,-17,4.3],PH148:[9,-26,17],PH257:[8.5,-15,4.1],
  PH279:[10,-20,5.7],PH337:[6,-17,15],PH365:[7.2,-9,11],PH367:[7,-9,10],
  PH462:[9,26,5],PH500:[132,-26,39]
}
// The oblique views follow the actual street tangent, with one launch per
// strip. Keep the aircraft target at the centre of the row when flying in.
function aboveRow(list:BlockStudy[]):Destination{
  const p=list[0],end=list.at(-1)!,tower=p.id==='PH500'
  const x=tower?1722:(p.x+end.x)*.5,z=tower?357:(p.z+end.z)*.5
  const length=Math.hypot(p.x-end.x,p.z-end.z)+(p.width+end.width)*.5
  const top=Math.max(...list.map(r=>r.height))
  const a=tower?.038:p.angle*.001,c=Math.cos(a),s=Math.sin(a)
  const [d,u,eye]=approaches[p.id]??[Math.min(25,Math.max(10,length*.292,top+.8)),
    Math.max(8,length*.32),Math.max(12,top+7,length*.311)]
  const dx=u*c+d*s,dz=d*c-u*s,yaw=Math.atan2(-dx,dz)
  const pitch=Math.atan2((tower?49:top*.49)-eye,Math.hypot(dx,dz))
  const tail=list.length>1?'–'+end.address.split(' ').at(-1):''
  return {x,z,yaw,eye,view:[x+dx,z+dz,yaw,pitch],lookout:p.id+'A',
    label:tower?'Torres River View':p.address+tail,note:p.id+'A · '+p.barrio+' · '+Number(eye.toFixed(1))+' m'}
}
export const aboveRows=Array.from(strips.values(),aboveRow)
export function frontageLink(data:Atlas,code:string):Destination|undefined{
  if(/^ph\d{3}a$/i.test(code))return aboveRows.find(p=>p.lookout===code.toUpperCase())
  const p=byCode.get(code.toUpperCase())
  if(p)return frontageView(data,p)
}
export function frontageSearch(data:Atlas,q:string,fold:(s:string)=>string){
  if(/^hedonist(?: chocolate(?: store)?)?$/.test(q)&&mansoStore(data,42403))return [frontageLink(data,'Q299')!]
  if(q==='madero store'&&mansoStore(data,9890))return [frontageLink(data,'Q300')!]
  if(/ \d{1,5}$/.test(q)){
    if(!numbered.size)for(const p of byCode.values()){
      const key=fold(p.address),list=numbered.get(key)
      if(list)list.push(p)
      else numbered.set(key,[p])
    }
    const match=numbered.get(q)
    if(match)return match.map(p=>frontageView(data,p))
  }
  if(q==='grafica los incas'||q==='su imprenta'){
    const item=frontageLink(data,'F25L')
    if(item?.site!==undefined&&data.places[item.site]?.[3]==='Su Imprenta')return [item]
  }
  if(/^(?:f\d\dl?|q\d{3}|ph\d{3}a?)$/.test(q)){
    const item=frontageLink(data,q)
    return item?[item]:[]
  }
  const air=q.match(/^casas desde arriba(?: (.*))?$/)
  if(air){
    const words=(air[1]||'').split(' ')
    return aboveRows.filter(p=>words.every(w=>fold(p.label+' '+p.note).includes(w)))
  }
  if(/^(?:torres? )?river view$/.test(q))return [frontageLink(data,'PH500A')!,frontageLink(data,'PH500')!]
  const homes=q.match(/^(?:casas de barrio|casas|residencias)(?: (.*))?$/)
  if(homes){
    const term=homes[1]||'',area=term&&rowStudies.some(p=>fold(p.barrio)===term)
    const matches=rowStudies.filter(p=>{
      if(!term)return true
      if(area)return fold(p.barrio)===term
      const text=fold([p.barrio,p.address,p.id,p.id==='PH500'?'River View':''].join(' '))
      return term.split(' ').every(w=>text.includes(w))
    })
    if(matches.length)return matches.map(p=>frontageView(data,p))
  }
  const walk=q.match(/^cuadras(?: (.*))?$/)
  if(walk){
    const term=walk[1]||'',area=term&&blocks.some(p=>fold(p.barrio)===term)
    return blocks.filter(p=>{
      if(!term)return true
      if(area)return fold(p.barrio)===term
      if(/^f\d\dl?$/.test(term))return p.anchor===term.toUpperCase()
      const text=fold([p.barrio,p.address,mansoStore(data,p.site)?.name??data.places[p.site]?.[3]].join(' '))
      return term.split(' ').every(w=>text.includes(w))
    }).map(p=>frontageView(data,p))
  }
  const route=q.match(/^(fachadas?|frentes de barrio|barrio facades)(?: (.*))?$/)
  if(!route)return
  let term=route[2]||''
  // Preserve the railway route's existing Spanish search alias.
  if(term==='ferroviarias')return
  const filter=term.match(/^(locales|negocios|tiendas|casas)(?: (.*))?$/)
  if(filter)term=filter[2]||''
  const area=term&&stops.some(r=>fold(r.barrio)===term)
  return stops.filter(p=>{
    if(!term&&!filter)return p.site<0
    if(filter&&((filter[1]==='casas')!==(p.site<0)))return false
    if(area)return fold(p.barrio)===term
    const words=fold([p.barrio,p.address,data.places[p.site]?.[3],p.id==='F25L'?'Gráfica Los Incas':''].join(' '))
    return term.split(' ').every(w=>words.includes(w))
  }).map(p=>frontageView(data,p))
}
