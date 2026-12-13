import type {Batch} from './shapes.ts'
import type {Solid} from './flight.ts'
import type {Atlas} from './atlas.ts'
import {bancos} from './bancos.ts'
import {officePlan} from './banco-front.ts'

// Extend only the shallow roof areas seen above the measured section.
// Span and direction follow the street bay. Heights and depths are estimates.
const blocks=new Map<string,Block[]>()
type Block={x:number;z:number;a:number;w:number;h:number;d:number;wall:string;roof:string}
function add(cell:string,p:Block){
  if(!blocks.has(cell))blocks.set(cell,[])
  blocks.get(cell)!.push(p)
}
for(const p of bancos){
  if(!p.seen||p.h>=officePlan(p).crown-.16||p.site===29284)continue
  const d=p.site===29450?4.7:p.site===29301?7.66:p.site===26793?6.04:p.site===29448?7.74:p.site===2320?6.4:
    p.site<0?3.42:5.11
  add(p.cell,{x:p.x,z:p.z,a:p.a,w:p.w-.083,h:officePlan(p).crown-.025,d,
    wall:p.site===16925?'#878689':p.site===-103?'#9a563d':'#c8c0b2',roof:'#aaa295'})
}
add('-32_-6',{x:-12141.14,z:-2105.33,a:-2.549,w:25.84,h:7.5,d:5.54,wall:'#dbd6c9',roof:'#938c82'})
add('-35_1',{x:-13176.9,z:444.43,a:.58,w:8.08,h:8.041,d:5.94,wall:'#41434a',roof:'#68686a'})
export function bankVolumes(b:Batch,atlas:Atlas,cell:string,solids:Solid[]){
  const buildings=blocks.get(cell)
  if(!buildings)return
  for(const p of buildings){
    const {w,d,h,a}=p,x=p.x-Math.sin(a)*d*.5,z=p.z-Math.cos(a)*d*.5
    const foundation=atlas.elevation?.height(p.x,p.z)
    b.foundation=foundation
    b.box(x,h*.5,z,w,h,d,p.wall,a)
    b.box(x,h+.027,z,w+.043,.067,d+.061,p.roof,a)
    for(const side of [-1,1]){
      b.box(x+side*Math.cos(a)*w*.488,h+.124,z-side*Math.sin(a)*w*.488,.133,.201,d,p.wall,a)
    }
    solids.push({x,z,w,d,h,rotation:a,foundation})
  }
  b.foundation=undefined
}
