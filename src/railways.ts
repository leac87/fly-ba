import * as T from 'three'
import {complete} from './stream-work'
import {Batch} from './shapes'
import {railBeds} from './rail-beds'
import {stationScenes} from './rail-stations'
import type {Segment} from './ground'
import {railPoint,trainCycle,type Railway,type Trackside} from './track'
import type {State,Solid} from './flight'

const pi=Math.PI
const rail='#505760',rim='#bac4bf',metal='#838888'
const trains:Record<string,string>={
  'Belgrano Norte':'#9d3634','Urquiza':'#c4a74c','Sarmiento':'#2e79ad','Mitre':'#4292bf',
  'San Martín':'#2c698e','Roca':'#509bc7','Belgrano Sur':'#4485ac'
}
const tyre=new T.CylinderGeometry(1,1,1,12)
function carriages(r:Railway,cab:boolean){
  const g=new T.Group(),b=new Batch()
  const norte=r.line==='Belgrano Norte',tosh=r.line==='Urquiza'
  const engine=cab&&(norte||r.line==='San Martín')
  const tint=trains[r.line]||'#307fb0',light=tosh?'#c1c2bc':norte?'#e9d3a5':'#e6ebea'
  const dark='#243542',rubber='#293137',skirt=norte?'#8a3430':tosh?'#797d7b':tint
  const gauge=(r.gauge??1676)/2000
  const scale=norte||r.line==='Belgrano Sur'?.92:tosh?.965:1
  const gap=(gauge+.037)/scale
  b.box(0,.736,0,2.685,.53,17.91,'#383b3c')
  b.box(0,.54,0,1.89,.731,6.58,'#545556')
  b.box(0,1.655,0,2.986,1.35,18.12,light)
  b.box(0,2.852,0,2.976,1.251,18.064,tosh?light:tint)
  b.box(0,3.538,0,2.91,.267,17.998,norte?tint:light)
  b.box(0,3.743,0,2.636,.165,17.86,rim)
  for(const off of [-5.89,5.89]){
    b.box(0,3.929,off,1.917,.289,2.811,metal)
    for(let i=-3;i<=3;i++)b.box(0,4.083,off+i*.281,1.58,.043,.123,'#5f6869')
    b.box(0,.473,off,2*gap+.35,.419,2.686,dark)
    for(const t of [-.84,.84]){
      b.add(tyre,0,.408,off+t,.124,2*gap+.3,.124,rubber,0,0,pi/2)
      for(const k of [-1,1])b.add(tyre,k*gap,.408,off+t,.414,.146,.414,rubber,0,0,pi/2)
    }
  }
  for(const dir of [-1,1]){
    const x=dir*1.5
    b.box(x,1.347,0,.043,.69,18.067,skirt)
    b.box(x,1.745,0,.057,tosh?.253:.104,18.053,tosh?'#e3b847':norte?'#f2d296':'#64b8da')
    b.box(x,1.883,0,.059,tosh?.066:.068,18.075,tosh?'#ad3126':'#e9b348')
    if(tosh)for(let k=0;k<4;k++)b.box(x,2.008+k*.068,0,.045,.038,17.931,'#929795')
    for(let j=-5;j<=5;j++){
      const v=j*1.552
      if(engine&&j<4){
        b.box(x,2.623,v,.047,1.342,1.513,j%3===0?light:skirt)
        if(j<2){
          b.box(x*1.019,2.834,v,.061,.834,1.365,'#434d55')
          for(let h=-2;h<3;h++)b.box(x*1.028,2.837+h*.162,v,.041,.042,1.366,metal)
        }
      }else if(j===0||Math.abs(j)===4){
        b.box(dir*1.514,2.234,v,.069,2.241,1.358,tosh?'#a2aaaa':norte?'#be4132':'#cdd7d7')
        for(const k of [-1,1])b.box(dir*1.554,2.733,v+k*.343,.051,.851,.493,dark)
        b.box(dir*1.556,2.258,v,.039,2.254,.035,rail)
        b.box(dir*1.564,1.117,v,.129,.071,1.362,metal)
      }else{
        b.box(dir*1.488,2.791,v,.098,1.045,1.37,rubber)
        b.box(dir*1.542,2.794,v,.024,.953,1.269,'#314754')
        b.box(dir*1.559,3.071,v,.028,.151,1.247,'#527689')
        if(tosh||norte)b.box(dir*1.568,2.948,v,.019,.043,1.287,metal)
      }
    }
    if(!cab||dir<0){
      b.box(0,2.011,dir*9.12,1.68,2.29,.49,rubber)
      b.box(0,2.139,dir*9.26,.968,1.988,.275,metal)
      b.box(0,2.732,dir*9.401,.697,.613,.035,dark)
      continue
    }
    const face=tosh?'#e5b332':norte?'#ae3026':'#157bb0'
    b.box(0,2.082,9.041,2.842,2.593,.421,face)
    b.box(0,2.855,9.176,2.685,1.284,.333,engine?light:dark)
    b.box(0,3.521,9.026,2.799,.247,.446,light)
    b.box(0,3.668,9.005,2.568,.109,.365,metal)
    b.box(0,.819,9.127,2.775,.311,.437,rubber)
    b.box(0,1.304,9.271,2.717,.612,.124,'#b53428')
    for(let k=-3;k<=3;k++)b.box(k*.362,1.306,9.345,.17,.646,.038,'#f3e4cb',0,0,-.495)
    for(const k of [-1,1]){
      b.box(k*.623,2.862,9.351,1.126,.798,.076,'#243542')
      b.box(k*.623,3.096,9.395,1.074,.166,.021,'#466372')
      b.box(k*.741,2.706,9.416,.034,.677,.014,rail,0,0,.684*k)
      b.box(k*1.053,1.964,9.281,.455,.237,.157,rubber)
      for(const off of [-.081,.081])b.oval(k*1.053+off,1.961,9.362,.068,.068,.04,'#fff1c6')
      b.box(k*1.414,2.564,9.19,.058,1.956,.115,light)
    }
    b.box(0,1.034,9.39,.468,.435,.342,rubber)
    b.box(0,3.483,9.281,1.16,.238,.182,dark)
    for(let k=-4;k<=4;k++)b.box(k*.087,3.485,9.383,.056,.087,.024,'#f1b653')
    if(engine){
      b.box(0,4.039,0,1.991,.486,7.27,metal)
      for(let j=-2;j<=2;j++)b.column(0,4.328,j*1.284,.55,.124,rail)
    }
  }
  // Collapse local instances once. All cars of this livery share the same geometry.
  b.mount(g)
  const pos:number[]=[],norm:number[]=[],color:number[]=[],idx:number[]=[]
  const m=new T.Matrix4(),n=new T.Matrix3(),v=new T.Vector3(),c=new T.Color()
  for(const obj of g.children){
    if(!(obj instanceof T.InstancedMesh))continue
    const geom=obj.geometry
    for(let i=0;i<obj.count;i++){
      obj.getMatrixAt(i,m);obj.getColorAt(i,c);n.getNormalMatrix(m)
      const base=pos.length/3
      for(let k=0;k<geom.attributes.position.count;k++){
        v.fromBufferAttribute(geom.attributes.position,k).applyMatrix4(m);pos.push(v.x,v.y,v.z)
        v.fromBufferAttribute(geom.attributes.normal,k).applyNormalMatrix(n);norm.push(v.x,v.y,v.z)
        color.push(c.r,c.g,c.b)
      }
      const index=geom.index
      if(index)for(let k=0;k<index.count;k++)idx.push(base+index.getX(k))
      else for(let k=0;k<geom.attributes.position.count;k++)idx.push(base+k)
    }
    obj.dispose()
  }
  const geo=new T.BufferGeometry()
  for(const [name,data] of [['position',pos],['normal',norm],['color',color]] as const)geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
  geo.setIndex(idx)
  return geo.scale(scale,1,1)
}

export function railways(city:T.Group,routes:Railway[],data:Trackside|undefined,streets:Map<string,Segment[]>,solids:Solid[]){
  return complete(railwaySteps(city,routes,data,streets,solids))
}
export function* railwaySteps(city:T.Group,routes:Railway[],data:Trackside|undefined,streets:Map<string,Segment[]>,solids:Solid[]){
  const groups=new Map<string,{x:number;z:number;g:T.Group;b:Batch}>()
  function chunk(x:number,z:number){
    const u=Math.floor(x/960),v=Math.floor(z/960),k=u+'/'+v
    if(!groups.has(k)){
      const g=new T.Group()
      city.add(g);groups.set(k,{x:(u+.5)*960,z:(v+.5)*960,g,b:new Batch()})
    }
    return groups.get(k)!
  }
  if(data)yield* railBeds(data,[...new Set([...streets.values()].flat())],chunk)
  const stations=stationScenes(city,routes,solids)
  const shade=new T.MeshLambertMaterial({vertexColors:true})
  const coaches=new Map<string,T.BufferGeometry>()
  function serviceMeshes(r:Railway,index:number){
    const p=r.path
    // Two Mitre branches share the trunk through Belgrano R.
    const start=r.relation===2790166?9348:0
    function stock(cab:boolean){
      const key=r.line+(cab?'/front':'/car')
      if(!coaches.has(key))coaches.set(key,carriages(r,cab))
      const mesh=new T.InstancedMesh(coaches.get(key)!,shade,cab?16:48)
      mesh.name=(cab?'Cab ':'Cars ')+r.relation
      mesh.frustumCulled=false;mesh.receiveShadow=true
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      city.add(mesh)
      return mesh
    }
    const train=stock(false),front=stock(true)
    const cycle=trainCycle(r)
    const count=Math.max(1,Math.ceil(p.at(-4)!/2960))
    return {train,front,cycle,count,index,r,start}
  }
  const services:ReturnType<typeof serviceMeshes>[]=[]
  for(const [i,route] of routes.entries()){
    yield
    services.push(serviceMeshes(route,i))
  }
  for(const {g,b} of groups.values()){
    yield
    b.mount(g)
  }
  const matrix=new T.Matrix4(),rotation=new T.Euler(0,0,0,'YXZ')
  let service:number|undefined,offset=0
  function focus(target:[number,number]|undefined,time:number){
    service=target?.[0]
    const selected=services.find(s=>s.r.relation===service)
    if(!target||!selected)return
    const {cycle}=selected,d=target[1]
    const leg=cycle.legs.find(p=>Math.abs(p.to-d)<.01)
    // Bring the leading car into view just before the scheduled stop. At
    // a terminus, show the outgoing train leaving the buffer stops.
    const at=leg?leg.start+leg.run-10.12:Math.sqrt(2*Math.max(0,d-39)/.85)
    offset=at-time
  }
  function update(time:number,state:State){
    const reach=2210+Math.min(state.y*3,4500)
    stations(state,reach)
    for(const group of groups.values())group.g.visible=Math.hypot(state.x-group.x,state.z-group.z)<reach
    for(const {train,front,cycle,count,index,r,start} of services){
      let drawn=0,heads=0
      for(let n=0;n<count;n++){
        const t=service===r.relation?time+offset+cycle.duration*n/count:time+cycle.duration*((n+.347+index*.177)/count)
        const distance=cycle.position(t)
        if(distance<start)continue
        const lead=railPoint(r,distance)
        if(Math.hypot(lead.x-state.x,lead.z-state.z)>reach-420)continue
        for(let j=-2;j<=2;j++){
          const d=distance+j*18.91
          if(d<0||d>r.path.at(-4)!)continue
          const p=railPoint(r,d),u=railPoint(r,d-7.4),v=railPoint(r,d+7.4)
          rotation.set(-Math.atan2(v.y-u.y,14.8),Math.atan2(v.x-u.x,v.z-u.z),0)
          matrix.makeRotationFromEuler(rotation).setPosition(p.x,p.y+.113,p.z)
          if(j===2)front.setMatrixAt(heads++,matrix)
          else train.setMatrixAt(drawn++,matrix)
        }
      }
      front.count=heads;front.visible=heads>0;front.instanceMatrix.needsUpdate=true
      train.count=drawn;train.visible=drawn>0;train.instanceMatrix.needsUpdate=true
    }
  }
  return Object.assign(update,{focus})
}

