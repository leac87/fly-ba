import * as T from 'three'
import type {Atlas,Skyline,Tile} from './atlas'
import {airBlock} from './air-block'
import {hasCustomFront} from './corrientes'
import {districtMaterial,districtMesh} from './districts'
import {localHit,type State,type Solid} from './flight'
import {roadDetails,terrain} from './ground'
import {metroLanes} from './metrobus-lanes'
import {metroPlatforms} from './metrobus-scene'
import {roofShape} from './roof-profile'
import {Batch} from './shapes'
import {skyline} from './skyline'
import {assemble,complete,flightPriority} from './stream-work'
import {decode,unpack,sector,key,SIZE} from './survey'
import type {TerrainData} from './terrain'

export type LaunchPack={atlas:Atlas,heights:TerrainData,tiles:Record<string,Tile>,far:Skyline}

// The same quarter-metre footprints are used for the first flight and
// the normal district meshes. Retain their collision outlines until the
// full near layer is ready, including inner courtyards and pitched roofs.
export function neighborhood({atlas,tiles,far}:LaunchPack){
  const group=new T.Group()
  const roads=terrain(group,atlas,true)
  const solids:Solid[]=[]
  const {mat,depth,eye,update}=districtMaterial()
  // Keep every roof visible throughout the first kilometre of flight.
  update(800)
  let disposed=false
  function* add(id:string,tile:Tile,near?:boolean){
    const roofs=atlas.rooftops?.[id],tones=roofs&&decode(roofs[0])
    const obstacles:Solid[]=[]
    let index=-1
    const block=yield* airBlock(tile,atlas,id,(row,x,z,h)=>{
      index++
      const foreground=Math.abs(x)<150&&z>-235&&z<280||h>32
      if(near!==undefined&&near!==foreground||hasCustomFront(x,z))return true
      const outline=[h*2,row[1]]
      let w=0,d=0
      for(let i=3;i<row.length;i+=2){
        outline.push(row[i]/2,row[i+1]/2)
        w=Math.max(w,Math.abs(row[i]/2-2*x))
        d=Math.max(d,Math.abs(row[i+1]/2-2*z))
      }
      const courts=atlas.lightwells?.[id]?.[index]?.map(p=>[0,0,...p.map(v=>v*.5)])
      const roof=!courts&&roofs&&tones![index]>=32?roofShape(row,roofs[1][index]):undefined
      obstacles.push({x,z,w,d,h,rotation:0,outline,courts,roof,foundation:atlas.elevation!.height(x,z)})
      return false
    })
    if(disposed)return
    solids.push(...obstacles)
    const mesh=districtMesh(id,block,mat)
    mesh.receiveShadow=mesh.castShadow=true
    mesh.customDepthMaterial=depth
    group.add(mesh)
  }
  const b=new Batch()
  for(const [id,tile] of Object.entries(tiles)){
    complete(add(id,tile,true))
    metroLanes(b,id)
    metroPlatforms(b,id)
    roadDetails(b,roads.get(id)??[],id,undefined,undefined,'paint')
  }
  const markings=new T.Group()
  b.mount(markings)
  group.add(markings)
  const backdrop=skyline(group,atlas,far)
  const loaded=new Set(Object.keys(tiles))
  backdrop.refresh(39,2000,()=>0,loaded)
  const pending=new Set<string>()
  const nearby=new Map<string,{x:number,z:number}>()
  for(const [i,j] of far)if(Math.max(Math.abs(i+.5),Math.abs(j+.5))<4)
    nearby.set(key(i,j),{x:(i+.5)*SIZE,z:(j+.5)*SIZE})
  async function fetchBlock(id:string){
    pending.add(id)
    try{
      const [rows]=await unpack<Tile>(id,'high')
      if(disposed)return
      await assemble(add(id,[rows,[],[]]))
      if(disposed)return
      const paint=new Batch()
      metroLanes(paint,id)
      metroPlatforms(paint,id)
      roadDetails(paint,roads.get(id)??[],id,undefined,undefined,'paint')
      paint.mount(markings)
      backdrop.hide(id)
      loaded.add(id)
      pending.delete(id)
    }catch(error){
      console.warn('Waiting for the full city at '+id,error)
      setTimeout(()=>pending.delete(id),3000)
    }
  }
  let next=0
  // Cover early turns and acceleration while the citywide layers download.
  function ready(s:State){
    eye.set(s.x,s.z)
    const now=performance.now()
    if(s.time>.5&&now>=next&&pending.size<2){
      next=now+250
      const priority=flightPriority(s,(id,x,z)=>{
        const cell=nearby.get(id)!
        return Math.hypot(Math.max(0,Math.abs(cell.x-x)-SIZE/2),Math.max(0,Math.abs(cell.z-z)-SIZE/2))
      })
      const candidates=[...nearby.keys()].filter(id=>!loaded.has(id)&&!pending.has(id))
        .map(id=>({id,d:priority(id)})).sort((a,b)=>a.d-b.d)
      for(const {id,d} of candidates)if(d<340&&pending.size<2)void fetchBlock(id)
    }
    const lead=Math.max(35,.15*s.speed)
    return loaded.has(sector(s.x+Math.sin(s.yaw)*lead,s.z-Math.cos(s.yaw)*lead))
  }
  async function extend(){
    for(const [id,tile] of Object.entries(tiles))await assemble(add(id,tile,false))
  }
  function dispose(){
    disposed=true
    group.removeFromParent()
    depth.dispose()
    group.traverse(node=>{
      if(node instanceof T.InstancedMesh)node.dispose()
      // Batch primitives and their materials are shared by the live city.
      if(node instanceof T.Mesh&&node.parent!==markings){
        node.geometry.dispose()
        node.material.map?.dispose()
        node.material.dispose()
      }
    })
  }
  return {group,ready,extend,roads,collision:localHit(solids,atlas.elevation),dispose}
}
