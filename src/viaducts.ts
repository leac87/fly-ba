import * as T from 'three'
import type {Atlas} from './atlas'
import {sector} from './survey'
import {Batch} from './shapes'
import type {Solid} from './flight'
import type {Sign} from './fronts'
import {RAMP,BRIDGE,BANK,URBAN,BAJO,TUNNEL,BOTH,bakeLinks,driveAt,laneAt,type Link,type RoadPoint} from './motor'
import {riverBridges} from './river-bridges'
import {mouth,portals} from './subte'
import {Excavation} from './excavation'

const pale='#c3beb1',granite='#aca99e',shadow='#686a68',alloy='#858987',cream='#ebe6d4',tarmac='#54585c'
const orange='#ecc564',ink='#292e36',steel='#566069'
const fin=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
type Coord=[number,number,number]
class Deck{
  pos:number[]=[]
  color:number[]=[]
  faces:number[]=[]
  tint=new T.Color()
  quad(a:Coord,b:Coord,c:Coord,d:Coord,color:string){
    const i=this.pos.length/3
    this.tint.set(color)
    const {r,g,b:blue}=this.tint
    this.pos.push(...a,...b,...c,...d)
    for(let j=0;j<4;j++)this.color.push(r,g,blue)
    this.faces.push(i,i+1,i+2,i,i+2,i+3)
  }
  mount(group:T.Group){
    if(!this.pos.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.color,3))
    g.setIndex(this.faces)
    g.computeVertexNormals()
    const m=new T.Mesh(g,fin)
    m.castShadow=m.receiveShadow=true
    group.add(m)
  }
}

type Feature={link:Link;d:number;kind:'board'|'gate'|'light'|'pier';side:number;legend:string}
type Local={solids:Solid[];pieces:[Link,number][];items:Feature[]}
type Network={trees:TreeClearance;roads:Link[];architecture:T.Group;chunks:{x:number;z:number;g:T.Group}[];local:Map<string,Local>;excavate:Excavation;skip:Set<number>;minor:Set<number>}
// Trees geocoded to a nearby parcel or inferred from an older photo can
// grow straight through a newer deck. Give low shrubs under bridges room.
class TreeClearance{
  grid=new Map<number,[Link,number][]>()
  constructor(roads:Link[]){
    for(const r of roads){
      if(r.flags&TUNNEL)continue
      const margin=r.width/2+5
      for(let k=1;k<r.p.length;k++){
        const a=r.p[k-1],b=r.p[k]
        for(let i=Math.floor((Math.min(a.x,b.x)-margin)/40);i<=Math.floor((Math.max(a.x,b.x)+margin)/40);i++)
          for(let j=Math.floor((Math.min(a.z,b.z)-margin)/40);j<=Math.floor((Math.max(a.z,b.z)+margin)/40);j++){
            const key=i*2048+j
            if(!this.grid.has(key))this.grid.set(key,[])
            this.grid.get(key)!.push([r,k])
          }
      }
    }
  }
  clear(x:number,z:number,h:number){
    const list=this.grid.get(Math.floor(x/40)*2048+Math.floor(z/40))
    if(!list)return true
    for(const [r,k] of list){
      const a=r.p[k-1],b=r.p[k],dx=b.x-a.x,dz=b.z-a.z
      const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)))
      const y=a.y+t*(b.y-a.y)
      if(y>h+2.15)continue
      const radius=r.width/2+(y<2?.24:Math.min(3.8,h*.217))
      if((x-a.x-dx*t)**2+(z-a.z-dz*t)**2<radius*radius)return false
    }
    return true
  }
}
function housingBlocks(x:number,z:number,w:number,d:number,h:number,a:number,k:number,
    place:(x:number,z:number,w:number,d:number,h:number,seed:number)=>void){
  const nx=Math.max(1,Math.min(6,Math.round(w/16))),nz=Math.max(1,Math.min(6,Math.round(d/16)))
  const c=Math.cos(a),s=Math.sin(a)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    if(i*j>0&&i<nx-1&&j<nz-1)continue
    const u=w*((i+.5)/nx-.5),v=d*((j+.5)/nz-.5),seed=k+i*71+j*19+i*j
    const high=Math.min(h,3.38+(seed%11)*.18+(seed%3===1?2.81:0))
    place(x+u*c+v*s,z-u*s+v*c,w/nx-.09,d/nz-.09,high,seed)
  }
}
const cache=new WeakMap<Atlas,Network>()
export function motorNetwork(atlas:Atlas){
  const known=cache.get(atlas)
  if(known)return known
  const data=atlas.motor
  const roads=data?bakeLinks(data):[]
  const local=new Map<string,Local>()
  const add=(x:number,z:number)=>{
    const k=sector(x,z)
    if(!local.has(k))local.set(k,{solids:[],pieces:[],items:[]})
    return local.get(k)!
  }
  function feature(link:Link,d:number,kind:Feature['kind'],side=1,legend=''){
    const q=driveAt(link,d),s=add(q.x,q.z)
    s.items.push({link,d,kind,side,legend})
    if(kind==='pier'){
      s.solids.push({x:q.x,z:q.z,w:link.width>10?2.88:1.36,d:1.6,h:q.y-1,rotation:q.yaw})
    }else if(kind==='board'||kind==='gate'){
      s.solids.push({x:q.x,z:q.z,w:link.width+.85,d:1.26,h:q.y+(kind==='board'?8.31:6.68),rotation:q.yaw,minY:q.y+5.38})
    }
  }
  if(data){
    for(const [i,d] of data.piers)feature(roads[i],d*.1,'pier')
    for(const [i,d,side,text] of data.boards)feature(roads[i],d*.1,'board',side,text)
    for(const [i,d] of data.gates)feature(roads[i],d*.1,'gate')
  }
  for(const r of roads){
    if(!(r.flags&TUNNEL))for(let d=21;d<r.length-10;d+=42){
      if(r.osm===28739006&&Math.abs(d-515)<53||r.osm===262962972||r.osm===262962977)continue
      feature(r,d,'light')
    }
    for(let i=1;i<r.p.length;i++){
      const a=r.p[i-1],b=r.p[i]
      const x=(a.x+b.x)/2,z=(a.z+b.z)/2
      const s=add(x,z)
      s.pieces.push([r,i])
      if(r.flags&TUNNEL||Math.max(a.y,b.y)<1.26)continue
      // Short collision sections leave open space for low flight under decks.
      const count=Math.ceil((b.d-a.d)/10)
      for(let k=0;k<count;k++){
        const t=(k+.5)/count,h=a.y+(b.y-a.y)*t
        const fill=r.flags&BANK&&!(r.flags&BRIDGE)
        s.solids.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,w:r.width,d:(b.d-a.d)/count,
          h:h+.87,rotation:Math.atan2(b.x-a.x,b.z-a.z),minY:fill?0:h-1.29})
      }
    }
  }
  const architecture=riverBridges(roads,o=>add(o.x,o.z).solids.push(o))
  const housing=new Set(atlas.fringe?.housing)
  for(const [idx,[cx,cz,w,d,a,h]] of (atlas.fringe?.buildings||[]).entries()){
    if(atlas.port?.skip.includes(idx))continue
    const x=cx*.5,z=cz*.5,rotation=a*.001
    if(housing.has(idx)){
      housingBlocks(x,z,w*.5,d*.5,h*.25,rotation,Math.abs(cx*23+cz*43),
        (x,z,w,d,h)=>add(x,z).solids.push({x,z,w,d,h,rotation}))
    }else add(x,z).solids.push({x,z,w:w*.5,d:d*.5,h:h*.25,rotation})
  }
  const chunks:Network['chunks']=[]
  const network={roads,local,architecture,chunks,trees:new TreeClearance(roads),excavate:new Excavation(roads),skip:new Set(data?.skip),minor:new Set(data?.minor)}
  for(const p of portals(atlas))if(!p.lift)network.excavate.add(mouth(p))
  cache.set(atlas,network)
  return network
}
function at(p:RoadPoint,u:number,h:number):Coord{return [p.x+p.nx*u,p.y+h,p.z+p.nz*u]}

export function viaducts(group:T.Group,atlas:Atlas){
  const batches=new Map<string,{deck:Deck;b:Batch}>()
  const {roads,local,architecture,chunks,trees}=motorNetwork(atlas)
  chunks.length=0
  group.add(architecture)
  function region(x:number,z:number){
    const k=sector(x*.25,z*.25)
    if(!batches.has(k))batches.set(k,{deck:new Deck(),b:new Batch()})
    return batches.get(k)!
  }
  for(const r of roads){
    const f=r.flags,w=r.width/2
    const ramp=!!(f&RAMP),tunnel=!!(f&TUNNEL),bajo=!!(f&BAJO),city=!!(f&URBAN)
    for(let i=1;i<r.p.length;i++){
      const a=r.p[i-1],b=r.p[i]
      const {deck}=region(a.x,a.z)
      const low=Math.min(a.y,b.y),high=Math.max(a.y,b.y)
      const covered=tunnel||low<.25
      const raised=high>1.12,fill=!!(f&BANK)&&!(f&BRIDGE)
      const slab=city?1.11:ramp?.94:1.32
      function ribbon(u:number,y:number,v:number,h:number,tint:string){
        deck.quad(at(a,u,y),at(a,v,h),at(b,v,h),at(b,u,y),tint)
      }
      ribbon(-w,0,w,0,tunnel?'#353837':bajo?'#646566':tarmac)
      if(raised&&!fill)ribbon(w,-slab,-w,-slab,shadow)
      if(tunnel){
        const va=at(a,-w,0),vb=at(b,-w,0),vc=at(a,w,0),vd=at(b,w,0)
        va[1]=vb[1]=vc[1]=vd[1]=.071
        deck.quad(va,vc,vd,vb,shadow)
      }
      if(f&BOTH)ribbon(-.084,.043,.084,.043,orange)
      const start=!!(r.branch&1)&&a.d<19,finish=!!(r.branch&2)&&r.length-b.d<19
      const open=start||finish||a.junction||b.junction
      for(const side of [-1,1]){
        const edge=w*side
        if(covered||raised){
          const left=at(a,edge+.012*side,fill?-a.y:-slab)
          const right=at(b,edge+.012*side,fill?-b.y:-slab)
          const top=at(a,edge,.04),far=at(b,edge,.04)
          if(covered){
            left[1]=Math.min(a.y-.12,-.33);right[1]=Math.min(b.y-.12,-.33)
            top[1]=Math.max(.99,top[1]);far[1]=Math.max(.99,far[1])
          }
          deck.quad(left,top,far,right,covered?'#a8a598':fill?'#948b78':granite)
          if(covered){
            const u=at(a,edge+side*.34,0),v=at(b,edge+side*.34,0)
            u[1]=top[1];v[1]=far[1]
            deck.quad(top,far,v,u,cream)
            deck.quad(u,v,at(b,edge+side*.34,-b.y-.05),at(a,edge+side*.34,-a.y-.05),alloy)
          }
        }
        if(open||tunnel)continue
        const line=edge-side*(ramp?.487:.719)
        ribbon(line-.081,.033,line+.081,.033,side<0&&!city?'#efca6e':'#dad8ce')
        if(!raised&&!covered&&ramp)continue
        // Concrete parapet, angled base and continuous coping.
        const y=city?.69:.82
        ribbon(edge-side*.302,0,edge-side*.136,y,granite)
        ribbon(edge-side*.136,y,edge+.04*side,y,pale)
        ribbon(edge+.04*side,y,edge+.04*side,-.035,alloy)
      }
    }
  }
  for(const {items} of local.values())for(const item of items){
    if(item.kind==='light')continue
    const {link:r,d,kind}=item,q=driveAt(r,d),w=r.width
    const {b}=region(q.x,q.z)
    const box=(u:number,y:number,width:number,h:number,depth:number,tint:string)=>
      b.box(q.x-u*q.dz,y,q.z+u*q.dx,width,h,depth,tint,q.yaw)
    if(kind==='pier'){
      const top=q.y-1.13,span=w>10?2.88:1.36
      box(0,top*.5,span,top,1.54,granite)
      box(0,.477,span+.81,.86,2.27,pale)
      box(0,top-.93,span+1.16,1.102,1.798,granite)
      box(0,top-.424,w*.78,1.021,2.133,pale)
    }else{
      for(const side of [-1,1])box(side*(w/2+.038),q.y+3.17,.237,6.32,.27,steel)
      box(0,q.y+6.12,w+.479,.341,.464,alloy)
      if(kind==='gate'){
        box(0,q.y+5.68,w+.456,.233,.351,ink)
        box(0,q.y+6.446,w+.461,.12,.352,cream)
      }
    }
  }
  // Lower-detail massing on the opposite banks, batched by region to keep
  // these out of the draw list from the interior of the city.
  const roofs=['#ac7356','#987760','#b2b5ae','#87949b','#9b978c','#c3bdb0','#d3cfbc']
  const wall=['#c8baaa','#c9c3b8','#ba9883','#9c9c94','#dfd8c9']
  const housing=new Set(atlas.fringe?.housing)
  for(const [idx,[cx,cz,width,depth,angle,h4]] of (atlas.fringe?.buildings||[]).entries()){
    if(atlas.port?.skip.includes(idx))continue
    const x=cx*.5,z=cz*.5,w=width*.5,d=depth*.5,h=h4*.25,a=angle*.001
    const {b}=region(x,z)
    const k=Math.abs(cx*23+cz*43),warehouse=w*d>623&&h<16
    const top=roofs[warehouse?2+k%4:k%roofs.length]
    if(housing.has(idx)){
      // Break the colour and height of large inferred residential roofs
      // into short street frontages. Leave mapped warehouses intact.
      housingBlocks(x,z,w,d,h,a,k,(px,pz,pw,pd,high,seed)=>{
        b.box(px,high*.5-.178,pz,pw,high+.442,pd,roofs[seed%roofs.length],a)
      })
      continue
    }
    b.box(x,h*.5-.176,z,w,h+.46,d,wall[k%wall.length],a)
    b.box(x,h+.14,z,w+.22,.28,d+.22,top,a)
    if(warehouse){
      for(const s of [-1,1])b.box(x+s*w*.236*Math.cos(a),h+.29,z-s*w*.236*Math.sin(a),.97,.21,d*.9,'#dad8d1',a)
    }else if(h>13&&w>6&&d>6){
      b.box(x,h+.995,z,w*.32,1.83,d*.46,granite,a)
      for(let y=3.71;y<h-.48;y+=3.18)b.box(x,y,z,w+.08,1.186,d+.08,'#61717d',a)
    }
  }
  const green=['#789448','#697d42','#54794d','#899b57','#627e41']
  for(const [u,v,h] of atlas.fringe?.trees||[]){
    if(!trees.clear(u*.5,v*.5,h))continue
    const x=u*.5,z=v*.5,{b}=region(x,z),r=h*.308
    b.box(x,h*.32,z,.236,h*.68,.231,'#745b47')
    b.crown(x,h*.714,z,r,r*1.12,r,green[Math.abs(u+v)%green.length],x)
  }
  for(const [id,{deck,b}] of batches){
    const [i,j]=id.split('_').map(Number)
    const g=new T.Group()
    deck.mount(g);b.mount(g)
    chunks.push({x:(i+.5)*1536,z:(j+.5)*1536,g})
    group.add(g)
  }
}

export function highwayDetails(b:Batch,atlas:Atlas,cell:string,signs:Sign[]){
  const portion=motorNetwork(atlas).local.get(cell)
  if(!portion)return
  for(const [r,i] of portion.pieces){
    const p=r.p[i-1],end=r.p[i]
    if(r.flags&TUNNEL)continue
    const w=r.width/2
    // Longitudinal paint is placed on the same slope as its carriageway.
    for(let n=Math.ceil(p.d/11);n*11<end.d;n++){
      const d=n*11
      if(d<1.92||d>r.length-1.92)continue
      const q=driveAt(r,d)
      for(let k=1;k<r.lanes;k++){
        if(r.flags&BOTH&&k===r.lanes/2)continue
        const off=(laneAt(r,k-1)+laneAt(r,k))*.5
        b.box(q.x-off*q.dz,q.y+.04,q.z+off*q.dx,.142,.024,3.91,'#e9e5db',q.yaw,q.slope)
      }
    }
    if(Math.min(p.y,end.y)>3.53&&!(r.flags&BANK)){
      const a=Math.atan2(end.x-p.x,end.z-p.z),d=end.d-p.d
      const v=driveAt(r,p.d+d*.5),height=r.flags&RAMP?1.062:1.47
      for(const side of [-1,1]){
        const off=side*w*.673
        b.box(v.x-off*v.dz,v.y-height,v.z+off*v.dx,.564,.67,d+.17,shadow,a,v.slope)
        b.box(v.x-off*v.dz,v.y-height-.331,v.z+off*v.dx,.881,.156,d+.19,granite,a,v.slope)
      }
    }else if(p.y<-.6&&end.y<-.6){
      for(let d=Math.ceil(p.d/5)*5;d<end.d;d+=5)for(const side of [-1,1]){
        const q=driveAt(r,d,side*w),h=-q.y+.94
        b.box(q.x,q.y+h*.5,q.z,.278,h,.18,alloy,q.yaw)
      }
    }
  }
  for(const {kind,link:r,d,side,legend} of portion.items){
    const q=driveAt(r,d),w=r.width
    const box=(u:number,y:number,v:number,bx:number,h:number,bz:number,tint:string)=>
      b.box(q.x-u*q.dz+v*q.dx,q.y+y,q.z+u*q.dx+v*q.dz,bx,h,bz,tint,q.yaw)
    if(kind==='pier'){
      for(const side of [-1,1]){
        const u=side*(w>10?1.48:.71)
        box(u,-q.y*.5-.63,0,.124,q.y-1.553,1.035,pale)
        box(u,-2.117,0,.593,.413,1.8,alloy)
      }
      continue
    }
    if(kind==='light'){
      const u=w*.5-.059
      if(q.y<-1.12){
        box(u-.26,4.28,0,.691,.114,1.49,cream)
        box(-u+.26,4.28,0,.691,.114,1.49,cream)
      }else{
        const h=r.flags&RAMP?7.12:9.76
        box(u,h/2,0,.104,h,.105,steel)
        box(u,h*.4,0,.166,h*.77,.166,alloy)
        box(u-.915,h,0,1.974,.107,.119,steel)
        box(u-1.78,h-.104,0,1.23,.154,.49,cream)
      }
      continue
    }
    if(kind==='gate'){
      for(let j=0;j<r.lanes;j++){
        const u=laneAt(r,j)
        box(u,6.05,-.434,.96,.507,.477,ink)
        box(u,6.05,-.688,.356,.255,.052,'#87cabe')
      }
      continue
    }
    const span=Math.min(w+.376,Math.max(4.47,legend.length*.361+1.66))
    const u=(w-span)*.415*side
    box(u,6.823,-.393,span+.102,2.056,.243,steel)
    box(u,6.823,-.54,span+.071,1.978,.09,cream)
    for(const s of [-1,1])box(u+s*span*.306,6.831,-.162,.106,2.15,.18,alloy)
    const lines=legend.split(' · ')
    signs.push({x:q.x-u*q.dz-.624*q.dx,y:q.y+6.823,z:q.z+u*q.dx-.624*q.dz,
      a:q.yaw+Math.PI,width:span,h:1.911,name:lines[0],subtitle:lines[1],theme:'#146049',ink:'#fdf9e9',exit:side})
  }
}

