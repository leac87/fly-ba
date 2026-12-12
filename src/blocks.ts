import BlockWorker from './block-worker?worker&inline'
import {unpack,type Tile,type Atlas} from './atlas'
import {withBuildings,type BuildingData} from './sectors'

type Reply={id:string;tile:Tile;shell:BuildingData;error?:string}

// One persistent worker keeps geometry production independent of both
// frame rate and input handling. Only send data needed by buildingSteps.
// Requests for a given id are coalesced by the sector manager.
export function blockReader(atlas:Atlas){
  let worker:Worker|undefined
  const pending=new Map<string,(result:Promise<Tile>|Tile)=>void>()
  function fallback(reason:string){
    console.warn('Using incremental scenery builder',reason)
    worker?.terminate()
    worker=undefined
    for(const [id,resolve] of pending)resolve(unpack<Tile>(id))
    pending.clear()
  }
  try{
    worker=new BlockWorker()
    worker.onerror=e=>{e.preventDefault();fallback(e.message)}
    worker.onmessageerror=()=>fallback('Unreadable worker reply')
    worker.onmessage=({data}:{data:Reply})=>{
      const {id,tile,shell,error}=data
      if(error){fallback(error);return}
      pending.get(id)?.(withBuildings(tile,shell))
      pending.delete(id)
    }
    const {grounds,trackside,elevation,motor,schools,schoolFacades}=atlas
    worker.postMessage({init:{grounds,trackside:trackside&&{skip:trackside.skip},elevation,motor:!!motor,schools,schoolFacades}})
  }catch(e){fallback(String(e))}
  return (id:string)=>{
    if(!worker)return unpack<Tile>(id)
    const layer:Partial<Atlas>={}
    for(const key of ['walls','homeLifts','homeHints','rooftops','schoolWings','lightwells'] as const){
      const value=atlas[key]?.[id]
      Object.assign(layer,{[key]:value===undefined?undefined:{[id]:value}})
    }
    const inline=document.getElementById('metro-'+id)?.textContent
    const url=inline?undefined:new URL('/metro/'+id+'.bin',location.href).href
    return new Promise<Tile>(resolve=>{
      pending.set(id,resolve)
      try{worker!.postMessage({id,inline,url,layer})}catch(e){fallback(String(e))}
    })
  }
}
