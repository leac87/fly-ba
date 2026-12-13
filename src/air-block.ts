import * as T from 'three'
import {metroClearance} from './metrobus.ts'
import type {Atlas,Tile} from './atlas.ts'
import {decode,SIZE} from './survey.ts'
import {facades,roofs} from './skyline.ts'
import {cutouts,roofFaces} from './cutouts.ts'
import {roofPaint,roofShape} from './roof-profile.ts'
import {roofTriangles} from './roof-mesh.ts'
import {foundationDepth} from './terrain.ts'
import {crownSize,forms,treeFamily,treeProfiles,fittedTrunks} from './tree-forms.ts'
import {canopySpread} from './devoto-planting.ts'
import {streetCap,upperRooms} from './devoto-tejados.ts'
import {riverVolume} from './barrio-river.ts'
import {walkGardens,bounds,gardenColors,waterColors,leaves as crownPaint} from './courtyard-survey.ts'

const soils=gardenColors.map(c=>new T.Color(c)),pools=waterColors.map(c=>new T.Color(c))
const foliage=crownPaint.map(c=>new T.Color(c)),coping=new T.Color('#ebdec6')

const walls=facades.map(c=>new T.Color(c))
const terrace=roofs.map(c=>new T.Color(c))
const finishes=roofPaint.map(c=>new T.Color(c||0))
// Match the flowering jacarandas in the near tree models and roof maps.
const leaves=forms.map(f=>new T.Color(f.leaf).multiplyScalar(.83))
export type OmitVolume=(p:number[],x:number,z:number,height:number,atlas:Atlas)=>boolean
export type AirBlock={positions:Int16Array;colors:Uint8Array;span:Uint8Array;index:Uint16Array|Uint32Array}

// One mesh per sector. A roof edge and the top and bottom of a wall need
// only three points in this view. Face normals are reconstructed per pixel.
// The relative horizontal coordinates keep the survey's quarter-metre grid.
// The extra vertical precision preserves the ridge and the level foundation.
export function* airBlock(tile:Tile,atlas:Atlas,id:string,omit:OmitVolume):Generator<void,AirBlock>{
  const [i,j]=id.split('_').map(Number),ox=i*SIZE*4,oz=j*SIZE*4
  const survey=atlas.rooftops?.[id],tones=survey&&decode(survey[0])
  if(tones&&tones.length!==tile[0].length)throw Error('Roof survey mismatch at '+id)
  const wells=atlas.lightwells?.[id]
  const sites:number[]=[],colors:number[]=[],span:number[]=[],index:number[]=[]
  let height=0
  function vertex(x:number,y:number,z:number,t:T.Color,gain=1){
    sites.push(x-ox,Math.round(y*16),z-oz)
    colors.push(Math.round(255*t.r*gain),Math.round(255*t.g*gain),Math.round(255*t.b*gain))
    span.push(height)
  }
  for(let n=0;n<tile[0].length;n++){
    if(n%48===0)yield
    const row=tile[0][n],h=row[0]*.25
    let l=Infinity,r=-Infinity,b=Infinity,f=-Infinity
    for(let k=3;k<row.length;k+=2){
      const x=row[k],z=row[k+1]
      l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,z);f=Math.max(f,z)
    }
    const x=(l+r)/8,z=(b+f)/8
    if(omit(row,x,z,h,atlas))continue
    const base=atlas.elevation?.height(x,z)??0,top=base+h
    const bottom=base-foundationDepth((r-l)*.25,(f-b)*.25)
    const code=tones?.[n]??0,paint=finishes[code&31]
    const roof=code&31?paint:terrace[row[2]]
    const cap=span.length,raw=wells?.[n],holes=raw?cutouts(raw,1):[]
    const path:T.Vector2[]=[]
    height=Math.min(127,Math.max(1,Math.round(2*h)))
    for(let k=3;k<row.length;k+=2)path.push(new T.Vector2(row[k],row[k+1]))
    if(!raw&&code>=32&&survey){
      const hip=roofShape(row,survey[1][n])
      for(const [u,y,v] of hip.points)vertex(Math.round(u*4),top+y,Math.round(v*4),roof,.92)
      for(const face of hip.faces)for(const [a,b,c] of roofTriangles(hip.points,face))
        index.push(cap+face[a],cap+face[c],cap+face[b])
    }else{
      for(const p of path)vertex(p.x,top,p.y,roof,.9)
      for(const hole of holes)for(const p of hole)vertex(p.x,top,p.y,roof,.9)
      for(const [a,b,c] of roofFaces(path,holes))index.push(cap+a,cap+c,cap+b)
      const raised=!raw&&streetCap(id,n,row)
      if(raised){
        const offset=span.length,tint=new T.Color(raised.tint)
        const {points,faces}=raised.shape
        for(const [u,y,v] of points)vertex(Math.round(u*4),top+y,Math.round(v*4),tint,.92)
        for(const face of faces)for(const [a,b,c] of roofTriangles(points,face))
          index.push(offset+face[a],offset+face[c],offset+face[b])
      }
    }
    const tint=walls[id==='4_0'&&riverVolume(row[3],row[4],h)?3:row[1]]
    for(let m=-1;m<holes.length;m++){
      const ring=m<0?path:holes[m],start=span.length
      for(let k=0;k<ring.length;k++){
        const p=ring[k],u=start+k*2,v=start+((k+1)%ring.length)*2
        vertex(p.x,top,p.y,tint,m<0?.94:.76)
        vertex(p.x,bottom,p.y,tint,.47)
        index.push(u,u+1,v+1,v+1,v,u)
      }
    }
  }
  yield
  for(const room of upperRooms(id)??[]){
    const {x,z,h,bottom,corners,roof}=room
    const base=atlas.elevation?.height(x,z)??0,cap=span.length
    height=Math.round(2*h)
    const paint=new T.Color(room.tint)
    for(const [u,y,v] of roof?.points??corners)vertex(Math.round(u*4),base+h+y,Math.round(v*4),paint,.92)
    if(roof){
      for(const face of roof.faces)for(const [a,b,c] of roofTriangles(roof.points,face))
        index.push(cap+face[a],cap+face[c],cap+face[b])
    }else index.push(cap,cap+1,cap+2,cap,cap+2,cap+3)
    for(let j=0;j<4;j++){
      const [u,,v]=corners[j],[r,,t]=corners[(j+1)%4]
      const k=span.length
      for(const [a,b] of [[u,v],[r,t]]){
        vertex(Math.round(a*4),base+h,Math.round(b*4),walls[16],.91)
        vertex(Math.round(a*4),base+bottom,Math.round(b*4),walls[16],.62)
      }
      index.push(k,k+1,k+3,k+3,k+2,k)
    }
  }
  // Keep mature canopies at their own census coordinates. Match the
  // relocated trees at the quays and the clear areas of playing fields.
  const banks=atlas.treeBanks?.[id],off=atlas.fields?.exclude[id]
  const measurements=treeProfiles(atlas.groves?.[id],tile[2].length)
  const fits=fittedTrunks(atlas.treeRows?.[id],atlas.treeCurbs?.[id])
  // A cluster of trees can share one address pin. Draw the original
  // point once, followed by only those siblings with their own fitted
  // pavement positions, matching the rules used by the near builder.
  const pins=new Set<number>()
  const ring=[0,1,2,3,4].map(n=>[Math.cos(n*2*Math.PI/5),Math.sin(n*2*Math.PI/5)])
  let trees=0
  for(const rows of [tile[2],tile[4],atlas.fields?.crowns[id],atlas.islandTrees?.[id]]){
    if(!rows)continue
    for(const [n,[u,v,h,type]] of rows.entries()){
      if(++trees%96===0)yield
      if(rows===tile[2]){
        const pin=u*131072+v
        if(pins.has(pin)&&!fits.has(n))continue
        pins.add(pin)
      }
      if(h<4)continue
      if((rows===tile[2]||rows===tile[4])&&off?.some(([x,z])=>u===x&&v===z))continue
      const bank=rows===tile[2]?banks?.find(p=>p[0]===u&&p[1]===v):undefined
      if(bank&&bank.length!==4)continue
      const move=rows===tile[2]?fits.get(n):undefined
      const a=move?move[0]*2:bank?bank[2]:u,b=move?move[1]*2:bank?bank[3]:v
      if(metroClearance(a/2,b/2,.8))continue
      const group=treeFamily(type,rows===tile[2]?measurements?.[n]:0)
      const {width:radius,depth}=crownSize(h,group,.5)
      const width=radius*canopySpread(a*.5,b*.5,group,h)
      const x=Math.round(a*2),z=Math.round(b*2),r=(group===4||group===20?Math.min(3.41,h*.43):width)*4
      const base=atlas.elevation?.height(x*.25,z*.25)??0
      const tint=leaves[group],k=span.length
      height=128+Math.min(127,Math.round(2*h))
      vertex(x,base+h,z,tint)
      vertex(x,base+h-depth*1.93,z,tint,.32)
      for(let n=0;n<5;n++){
        vertex(x+Math.round(ring[n][0]*r),base+h-depth,z+Math.round(ring[n][1]*r),tint,.85)
        const p=k+2+n,q=k+2+(n+1)%5
        index.push(k,q,p,k+1,p,q)
      }
    }
  }
  yield
  const courtyards=atlas.patios?.[id]
  if(courtyards){
    // The ground texture under the intermediate flight mesh otherwise
    // shows through as one blank slab between all the houses of a block.
    function patch(path:number[],tint:T.Color,y:number){
      const start=span.length
      height=1
      const ring=[]
      for(let k=0;k<path.length;k+=2){
        const x=Math.round(path[k]*4),z=Math.round(path[k+1]*4)
        ring.push(new T.Vector2(x,z))
        vertex(x,(atlas.elevation?.height(x*.25,z*.25)??0)+y,z,tint,.94)
      }
      for(const [a,b,c] of roofFaces(ring,[]))index.push(start+a,start+c,start+b)
    }
    function canopy(x:number,z:number,r:number,h:number,tint:T.Color){
      const base=atlas.elevation?.height(x,z)??0,k=span.length
      height=128+Math.min(127,Math.ceil(h*2))
      const px=Math.round(x*4),pz=Math.round(z*4)
      vertex(px,base+h,pz,tint)
      vertex(px,base+.23,pz,tint,.38)
      for(let n=0;n<5;n++){
        vertex(px+Math.round(ring[n][0]*r*4),base+h*.58,pz+Math.round(ring[n][1]*r*4),tint,.76)
        const p=k+2+n,q=k+2+(n+1)%5
        index.push(k,q,p,k+1,p,q)
      }
    }
    walkGardens(id,courtyards,(kind,path,plan)=>{
      if(kind===0)return
      if(kind>=8){
        canopy(path[0],path[1],kind===9?1.91:1.18,kind===9?5.16:1.62,foliage[kind===9?6:2])
        return
      }
      patch(path,soils[plan?.tone??kind],.198)
      if(!plan)return
      for(const p of plan.parts){
        if(p.kind>=14)canopy(p.x,p.z,p.w,p.d,foliage[p.kind-14])
        else if(p.kind<4){
          patch(bounds(p),coping,.265)
          patch(bounds(p,.18),pools[p.kind],.341)
        }else patch(bounds(p),soils[p.kind-4],.275)
      }
    })
    yield
  }
  return {positions:new Int16Array(sites),colors:new Uint8Array(colors),span:new Uint8Array(span),
    index:span.length>65535?new Uint32Array(index):new Uint16Array(index)}
}
