import {type Atlas,type Tile,decode} from './atlas'
import {ElevationGrid} from './terrain'
import {airBlock} from './air-block'
import {buildingSteps,sectorSeed,replacedSection} from './sectors'
import {complete} from './stream-work'

let atlas:Atlas
// Preserve the shared height grid, rail index and material lookup tables
// across jobs. Tile-specific metadata can be released after each reply.
self.onmessage=async ({data})=>{
  if(data.init){
    atlas=data.init
    if(atlas.elevation)Object.setPrototypeOf(atlas.elevation,ElevationGrid.prototype)
    return
  }
  const {id,url,inline,layer,air}=data
  try{
    const stream=inline?new Blob([decode(inline)]).stream():(await fetch(url)).body
    if(!stream)throw Error('Empty block '+id)
    const tile:Tile=await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).json()
    Object.assign(atlas,layer)
    if(air){
      const block=complete(airBlock(tile,atlas,id,replacedSection))
      self.postMessage({id,block},{transfer:Object.values(block).map(a=>a.buffer as ArrayBuffer)})
      return
    }
    const shell=complete(buildingSteps(tile,atlas,sectorSeed(id),id))
    const transfer:ArrayBuffer[]=[]
    for(const part of [shell.walls,...shell.roofs]){
      if(part)for(const a of [part.p,part.c,part.t,part.index,part.normals])transfer.push(a.buffer as ArrayBuffer)
    }
    self.postMessage({id,tile,shell},{transfer})
  }catch(e){
    self.postMessage({id,error:String(e)})
  }
}
