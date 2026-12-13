import {decode} from './survey.ts'

// One parcel-use code per section. Edge values follow the actual clockwise
// ring, beginning with the edge from its first vertex to the second.
export const use={unknown:0,house:1,apartments:2,industry:3,office:4,civic:5,garage:6,listed:7}
export const edge={open:0,boundary:1,street:2,recessed:3}
export type Elevation={homes?:Uint8Array;school?:number;bytes:Uint8Array;offset:number;kind:number;levels:number}
export function elevations(encoded?:string){
  const bytes=encoded?decode(encoded):undefined
  let start=0
  return {
    read(row:number[]):Elevation|undefined{
      if(!bytes)return
      const offset=start+1,header=bytes[start]
      start=offset+Math.ceil((row.length-3)/8)
      return {bytes,offset,kind:header>>5,levels:header&31}
    },
    check(){
      if(bytes&&bytes.length!==start)throw Error('Wall survey and footprint order disagree')
    }
  }
}
export function exposure(p:Elevation|undefined,i:number){
  return p?(p.bytes[p.offset+(i>>2)]>>((i&3)*2))&3:edge.open
}
export function floors(h:number,p?:Elevation){
  if(p?.levels)return p.levels
  const pitch=p?.kind===use.listed?3.89:p?.kind===use.industry?4.92:p?.kind===use.apartments?2.91:3.22
  return Math.max(1,Math.round(h/pitch))
}
export function finish(style:number,role:number,kind:number,h:number){
  const seed=style*17+style%3
  if(role===edge.boundary)return seed%5===0?17:16
  if(kind===use.listed)return seed%2===0?18:19
  if(kind===use.industry)return 22
  if(kind===use.garage)return 23
  if(kind===use.apartments&&h>5){
    if(seed%6===1&&h<14)return 18
    if(seed%5===2&&h<22)return 14
    return seed%4===0?20:21
  }
  if(kind===use.office&&h>=18)return 8+seed%3
  if(kind===use.house&&style>7)return seed%3===0?20:seed%4
  return style
}
export function bays(length:number,style:number){
  const spacing=style===22?4.41:style===18||style===19||style===24?2.86:style===21?3.36:3.15
  return Math.max(1,Math.round(length/spacing))
}
