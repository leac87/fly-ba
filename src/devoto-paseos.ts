import type {Destination} from './atlas.ts'
import {devotoHomes,centreOfRow,type DevotoHome} from './devoto-gardens.ts'
import overhead from './devoto-azoteas.json' with {type:'json'}
import angles from './devoto-angles.json' with {type:'json'}

const views:Record<string,number[]>={...angles,...overhead}
function destination(p:DevotoHome,id:string):Destination{
  const [x,z,yaw,pitch,eye]=views[id]
  const block=id.endsWith('A'),mid=block?centreOfRow(p):p
  let label=p.address
  if(block){
    const end=devotoHomes.filter(q=>q.group===p.group).at(-1)!
    label+='–'+end.address.split(' ').at(-1)
  }
  return {x:mid.x,z:mid.z,yaw,eye,lookout:id,view:[x,z,yaw,pitch],label,
    note:id+' · Villa Devoto · '+(eye>2?eye+' m':p.depth?'Antejardín':'Casa')}
}
export const villaDoors=devotoHomes.map(p=>destination(p,p.id))
export const villaBlocks=devotoHomes.filter(p=>views[p.id+'A']).map(p=>destination(p,p.id+'A'))
export const villaRoofs=devotoHomes.map(p=>destination(p,p.id+'R'))
const links=new Map([...villaDoors,...villaBlocks,...villaRoofs].map(p=>[p.lookout!,p]))
export function villaLink(id:string){return links.get(id.toUpperCase())}
export function nextVillaDoor(id:string){
  if(id.endsWith('A')||id.endsWith('R'))return villaLink(id.slice(0,-1))
  const i=villaDoors.findIndex(p=>p.lookout===id)
  if(i<0)return
  const next=villaDoors[(i+1)%villaDoors.length]
  return villaLink(next.lookout+'A')??next
}
export function villaSearch(q:string,fold:(s:string)=>string){
  const roofs=q.match(/^(?:tejados|techos) de (?:villa )?devoto(?: (.+))?$/)
  if(roofs)return villaRoofs.filter(p=>!roofs[1]||fold(p.label).includes(roofs[1]))
  if(/^dv\d{3}[ar]?$/.test(q)){
    const p=villaLink(q)
    if(p)return [p]
  }
  const route=q.match(/^(jardines (?:de )?(?:villa )?devoto|(?:villa )?devoto desde arriba)(?: (.+))?$/)
  if(route){
    const list=route[1].endsWith('arriba')?villaBlocks:villaDoors
    return list.filter(p=>!route[2]||fold(p.label).includes(route[2]))
  }
  if(/ \d{4}$/.test(q)){
    const entries=villaDoors.filter(p=>fold(p.label)===q)
    if(entries.length)return entries
  }
}
