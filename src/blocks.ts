import BlockWorker from './block-worker?worker&inline'
import {unpack,type Tile,type Atlas} from './atlas'
import {withBuildings,type BuildingData} from './sectors'
import type {AirBlock} from './air-block'

type Reply={block?:AirBlock;id:string;tile:Tile;shell:BuildingData;error?:string}

// One persistent worker keeps geometry production independent of both
// frame rate and input handling. Send only the layers needed for each view.
// Requests for a given id are coalesced by the sector manager.
export function blockReader(atlas:Atlas){
  let worker:Worker|undefined
  const districts=new Map<string,(result?:AirBlock)=>void>()
  const pending=new Map<string,(result:Promise<Tile>|Tile)=>void>()
  function fallback(reason:string){
    console.warn('Using incremental scenery builder',reason)
    worker?.terminate()
    worker=undefined
    for(const [id,resolve] of pending)resolve(unpack<Tile>(id))
    pending.clear()
    for(const done of districts.values())done()
    districts.clear()
  }
  try{
    worker=new BlockWorker()
    worker.onerror=e=>{e.preventDefault();fallback(e.message)}
    worker.onmessageerror=()=>fallback('Unreadable worker reply')
    worker.onmessage=({data}:{data:Reply})=>{
      const {id,tile,shell,error}=data
      if(error){fallback(error);return}
      if(data.block){
        districts.get(id)?.(data.block)
        districts.delete(id)
        return
      }
      pending.get(id)?.(withBuildings(tile,shell))
      pending.delete(id)
    }
    const {grounds,trackside,elevation,motor,schools,schoolFacades,fields,treeBanks,islandTrees}=atlas
    worker.postMessage({init:{grounds,trackside:trackside&&{skip:trackside.skip},elevation,motor:!!motor,schools,schoolFacades,treeBanks,islandTrees,
      fields:fields&&{crowns:fields.crowns,exclude:fields.exclude}}})
  }catch(e){fallback(String(e))}
  function message(id:string,air:boolean){
    const layer:Partial<Atlas>={}
    const keys=air?['rooftops','lightwells','groves','treeCurbs','treeRows','patios'] as const:
      ['walls','homeLifts','homeHints','rooftops','schoolWings','lightwells'] as const
    for(const key of keys){
      const value=atlas[key]?.[id]
      Object.assign(layer,{[key]:value===undefined?undefined:{[id]:value}})
    }
    const inline=document.getElementById('metro-'+id)?.textContent
    const url=inline?undefined:new URL('/metro/'+id+'.bin',location.href).href
    try{worker!.postMessage({id,inline,url,layer,air})}catch(e){fallback(String(e))}
  }
  function air(id:string){
    if(!worker)return
    return new Promise<AirBlock|undefined>(resolve=>{
      districts.set(id,resolve)
      message(id,true)
    })
  }
  function near(id:string){
    if(!worker)return unpack<Tile>(id)
    return new Promise<Tile>(resolve=>{
      pending.set(id,resolve)
      message(id,false)
    })
  }
  return {near,air}
}
