import {aerialView,complete} from './stream-work'
import {mobileGraphics} from './flight-resolution'
import * as T from 'three'
import {riverside} from './dock-offices'
import {boulevard} from './corridors'
import {parkScenes,lakeScenes} from './park-scenes'
import {devotoScenes} from './devoto-culture'
import {theatreScenes} from './playhouses'
import {padua,sanAntonio} from './padua'
import {waterworks} from './waterworks'
import {ceci,palacioCeci} from './ceci'
import {inmaculada,parroquia} from './seminario'
import {parishes} from './patrimonio'
import {church} from './parishes'
import {neighborhoodHeritage} from './devoto-corners'
import type {Area} from './atlas'
import {casa,colon,eastPortico} from './civic-detail'
import {economics,providencia,uade} from './campus-landmarks'
import {claretianos,interchange,plazaConstitucion} from './constitucion'
import {Surfaces} from './city'
import {Batch,paint,panel} from './shapes'
import {dockside,legislature,postal} from './masonry'
import {icons,icon} from './monuments'
import {greenPlaces,garden,vaultGroups,crypts} from './gardens'
import {ironwork,portales} from './ironwork'
import {architecture,classic} from './architecture'
import {marketVaults} from './market-vaults'
import {marketArt} from './abasto-art'
import {sports,club} from './clubs'
import {offices,tower,type StructureKit} from './towers'
import type {Solid,State} from './flight'
import type {Excavation} from './excavation'
import type {ElevationGrid} from './terrain'
import {refineGrade} from './grade'

export interface Structure {
  x:number;z:number;reach?:number;closeOnly?:boolean
  foundation?:number
  grade?:ElevationGrid
  draw:(kit:StructureKit,near:boolean)=>void
  finish?:(group:T.Group,near:boolean)=>void
}
function build(spec:Structure,solids:Solid[],near:boolean,cuts?:Excavation){
  const group=new T.Group(),b=new Batch(),tops=new Surfaces()
  b.foundation=spec.foundation
  const firstSolid=solids.length
  b.cuts=cuts
  const kit:StructureKit={
    solids,
    box:(...args)=>b.box(...args),
    column:(...args)=>b.column(...args),
    spire:(...args)=>b.spire(...args),
    oval:(x,y,z,w,h,d,tone,ry,rx,rz)=>b.oval(x,y,z,w,h,d,tone,ry,undefined,rx,rz),
    foliage:(...args)=>b.crown(...args),
    cap(p,y,tone){
      const path:T.Vector2[]=[]
      for(let i=0;i<p.length;i+=2)path.push(new T.Vector2(p[i]/4,p[i+1]/4))
      tops.polygon(path,y,tone)
    },
    logo(text,x,y,z,w,h,a,ink,art){
      if(art){
        panel(group,paint(art.width,art.height,art.draw),x,y,z,w,h,a,0,true)
        return
      }
      const arena=text==='movistar arena'
      const tex=paint(arena?2048:768,arena?216:192,c=>{
        if(arena){
          c.fillStyle=ink
          c.beginPath()
          c.moveTo(46,165)
          c.bezierCurveTo(-9,83,79,-31,126,66)
          c.bezierCurveTo(151,116,162,113,191,64)
          c.bezierCurveTo(241,-26,294,60,247,162)
          c.bezierCurveTo(222,216,201,186,210,156)
          c.bezierCurveTo(233,78,201,127,174,160)
          c.bezierCurveTo(136,209,100,130,92,109)
          c.bezierCurveTo(83,91,71,107,83,152)
          c.bezierCurveTo(90,181,63,192,46,165)
          c.fill()
          c.font='600 192px Arial, sans-serif'
          c.fillText('movistar',310,171,931)
          const advance=c.measureText('movistar').width
          c.font='400 192px Arial, sans-serif'
          c.fillText('arena',354+Math.min(931,advance),171,663)
          return
        }
        c.textAlign='center'
        c.font='900 192px Arial, sans-serif'
        c.fillStyle=ink
        c.fillText(text,384,164,741)
      })
      panel(group,tex,x,y,z,w,h,a,0,true)
    }
  }
  spec.draw(kit,near)
  if(spec.foundation!==undefined)for(let i=firstSolid;i<solids.length;i++)solids[i].foundation=spec.foundation
  spec.finish?.(group,near)
  if((cuts||spec.grade)&&tops.indices.length){
    const s={points:tops.vertices,colors:tops.colors,faces:tops.indices,
      uv:Array(tops.vertices.length/3*2).fill(0),finish:Array(tops.vertices.length/3).fill(0)}
    cuts?.apply(s,.56)
    // Very large club lawns span changes of grade. Unsplit diagonals
    // cover the pistes and even the tennis courts at the CeNARD.
    if(spec.grade)refineGrade(s,spec.grade)
    tops.indices=s.faces
  }
  if(tops.indices.length)tops.mount(group).name='Structure · Polygons'
  b.mount(group,!near)
  return group
}
function release(group:T.Group){
  group.removeFromParent()
  group.traverse(o=>{
    if(o instanceof T.InstancedMesh)o.dispose()
    else if(o instanceof T.Mesh){
      if(o.userData.unique)o.geometry.dispose()
      o.material.map?.dispose()
      o.material.dispose()
    }
  })
}
export function structures(parent:T.Group,solids:Solid[],cuts?:Excavation,areas:Area[]=[],grade?:ElevationGrid){
  return complete(structureSteps(parent,solids,cuts,areas,grade))
}
export function* structureSteps(parent:T.Group,solids:Solid[],cuts?:Excavation,areas:Area[]=[],grade?:ElevationGrid){
  const list:Structure[]=offices.map(({x,z},i)=>({x,z,draw:(kit,near)=>tower(i,kit,near)}))
  list.push({x:1492.35,z:-477.48,draw:riverside})
  list.push(...boulevard,...parkScenes,...devotoScenes,...theatreScenes,...lakeScenes(areas))
  list.push({...padua,draw:sanAntonio})
  for(const spec of waterworks)list.push({...spec,foundation:grade?.height(spec.x,spec.z)})
  list.push({...ceci,draw:palacioCeci,foundation:grade?.height(ceci.x,ceci.z)})
  list.push({...inmaculada,draw:parroquia,foundation:grade?.height(inmaculada.x,inmaculada.z)})
  for(const spec of neighborhoodHeritage)list.push({...spec,foundation:grade?.height(spec.x,spec.z)})
  for(const p of parishes)list.push({x:p.x,z:p.z,foundation:grade?.height(p.x,p.z),
    draw:(k,near)=>church(k,p,near)})
  list.push({x:1009,z:546,draw:casa,closeOnly:true},{x:-1006,z:623,draw:eastPortico,closeOnly:true},
    {x:-72,z:-301,draw:colon,closeOnly:true})
  list.push({x:-532,z:2229,draw:providencia},{x:-86,z:1478,draw:uade},{x:-1450,z:-502,draw:economics},
    {x:-74,z:2304,draw:claretianos},{x:-102,z:2584,draw:interchange},{x:-118,z:2470,reach:110,draw:plazaConstitucion})
  icons.forEach(({x,z},i)=>list.push({x,z,draw:(kit,near)=>icon(i,kit,near)}))
  greenPlaces.forEach(({x,z,reach},i)=>list.push({x,z,reach,draw:(kit,near)=>garden(i,kit,near)}))
  for(const {x,z,items} of vaultGroups)list.push({x,z,reach:-227,closeOnly:true,draw:kit=>crypts(kit,items,true)})
  portales.forEach(({x,z},i)=>list.push({x,z,draw:(kit,near)=>ironwork(i,kit,near)}))
  architecture.forEach(({x,z,id},i)=>list.push({x,z,draw:(kit,near)=>classic(i,kit,near),
    finish:id==='A41'?(group,near)=>near?marketArt(group):marketVaults(group):undefined}))
  sports.forEach(({x,z,id},i)=>list.push({x,z,grade,reach:id==='S26'?1210:id==='S25'||id==='S33'?630:115,draw:(kit,near)=>club(i,kit,near)}))
  list.push({x:1068,z:42,draw:postal},{x:639,z:678,draw:legislature},{x:1359,z:493,draw:dockside})
  const entries:{spec:Structure,base:T.Group,close:T.Group|null}[]=[]
  for(const spec of list){
    const base=spec.closeOnly?new T.Group():build(spec,solids,false,cuts)
    parent.add(base)
    entries.push({spec,base,close:null})
    yield
  }
  let previousX=Infinity,previousZ=Infinity,previousY=Infinity
  let airborne=false
  let queue:typeof entries=[]
  function update(s:State,snap:boolean){
    let changed=false
    if(snap||airborne!==aerialView(s,airborne,mobileGraphics)||Math.hypot(s.x-previousX,s.z-previousZ,s.y-previousY)>22){
      previousX=s.x;previousZ=s.z;previousY=s.y
      airborne=aerialView(s,airborne,mobileGraphics)
      queue=[]
      const range=(entry:typeof entries[number])=>Math.hypot(s.x-entry.spec.x,s.z-entry.spec.z,Math.max(0,s.y-45))-(entry.spec.reach||0)
      for(const e of entries){
        const d=range(e)
        e.base.visible=d<Math.min(6000,1700+s.y*5)
        if(!airborne&&!e.close&&d<336)queue.push(e)
        if(e.close&&(d>398||mobileGraphics&&airborne)){
          release(e.close)
          e.close=null;changed=true
        }
      }
      queue.sort((a,b)=>range(a)-range(b))
    }
    // Limit allocation spikes for clustered skylines like Catalinas Norte.
    for(let i=0;i<(snap?2:1)&&queue.length;i++){
      const e=queue.shift()!
      e.close=build(e.spec,solids,true,cuts)
      parent.add(e.close)
      changed=true
    }
    return changed
  }
  return update
}
