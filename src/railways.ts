import * as T from 'three'
import {Batch} from './shapes'
import {railBeds} from './rail-beds'
import {stationScenes} from './rail-stations'
import type {Segment} from './ground'
import {railPoint,trainCycle,type Railway,type Trackside} from './track'
import type {State} from './flight'

const pi=Math.PI
const rail='#505760',rim='#bac4bf',concrete='#b2ab9e',metal='#838888'
const trains:Record<string,string>={
  'Belgrano Norte':'#9d3634','Urquiza':'#ba763b','Sarmiento':'#2e79ad','Mitre':'#4292bf',
  'San Martín':'#2c698e','Roca':'#509bc7','Belgrano Sur':'#4485ac'
}
const tyre=new T.CylinderGeometry(1,1,1,12)
function carriages(tint:string){
  const g=new T.Group(),b=new Batch()
  const light='#e4e7da',dark='#263541',rubber='#272930'
  b.box(0,.68,0,2.62,.78,17.12,'#393f43')
  b.box(0,1.7,0,2.99,1.46,18.14,light)
  b.box(0,2.9,0,2.945,1.22,18.068,tint)
  b.box(0,3.611,0,2.836,.316,17.826,light)
  b.box(0,3.8,0,2.471,.236,17.783,rim)
  for(const dir of [-1,1]){
    b.box(dir*1.495,1.47,0,.043,.57,18.039,tint)
    b.box(dir*1.495,1.151,0,.054,.094,18.075,'#fab943')
    for(let j=-5;j<=5;j++){
      const v=j*1.552
      if(j===0||Math.abs(j)===4){
        b.box(dir*1.513,2.23,v,.069,2.213,1.354,'#cbd2ce')
        for(const k of [-1,1])b.box(dir*1.552,2.732,v+k*.344,.052,.825,.502,dark)
        b.box(dir*1.556,2.265,v,.039,2.262,.035,rail)
      }else{
        b.box(dir*1.488,2.844,v,.098,1.036,1.354,dark)
        b.box(dir*1.544,3.064,v,.029,.034,1.355,metal)
      }
    }
    for(const off of [-5.89,5.89]){
      b.box(0,4.052,off,1.843,.342,2.881,metal)
      for(const t of [-.84,.84])b.add(tyre,dir*1.176,.465,off+t,.444,.213,.444,rubber,0,0,pi/2)
    }
    b.box(0,2.129,dir*9.032,2.734,2.302,.332,tint)
    b.box(0,2.799,dir*9.223,2.359,.936,.065,dark)
    b.box(0,.986,dir*9.032,2.707,.362,.419,rubber)
    for(let k=-3;k<=3;k++)b.box(k*.35,1.568,dir*9.213,.154,.712,.039,'#edd5a4',0,0,-.378)
    for(const u of [-.88,.88])b.box(u,2.178,dir*9.218,.25,.153,.074,'#fff0c8')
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
      for(let k=0;k<geom.index!.count;k++)idx.push(base+geom.index!.getX(k))
    }
    obj.dispose()
  }
  const geo=new T.BufferGeometry()
  for(const [name,data] of [['position',pos],['normal',norm],['color',color]] as const)geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
  geo.setIndex(idx)
  return geo
}

export function railways(city:T.Group,routes:Railway[],data:Trackside|undefined,streets:Map<string,Segment[]>){
  const groups=new Map<string,{x:number;z:number;g:T.Group;b:Batch}>()
  function chunk(x:number,z:number){
    const u=Math.floor(x/960),v=Math.floor(z/960),k=u+'/'+v
    if(!groups.has(k)){
      const g=new T.Group()
      city.add(g);groups.set(k,{x:(u+.5)*960,z:(v+.5)*960,g,b:new Batch()})
    }
    return groups.get(k)!
  }
  if(data)railBeds(data,[...new Set([...streets.values()].flat())],chunk)
  const stations=stationScenes(city,routes)
  const shade=new T.MeshLambertMaterial({vertexColors:true})
  const coaches=new Map<string,T.BufferGeometry>()
  const services=routes.map((r,index)=>{
    const p=r.path
    // Two Mitre branches share the trunk through Belgrano R.
    const start=r.relation===2790166?9348:0
    const type=trains[r.line]||'#295488'
    if(!coaches.has(type))coaches.set(type,carriages(type))
    const train=new T.InstancedMesh(coaches.get(type)!,shade,48)
    train.frustumCulled=false;train.receiveShadow=true
    train.instanceMatrix.setUsage(T.DynamicDrawUsage)
    city.add(train)
    const cycle=trainCycle(r)
    const count=Math.max(1,Math.ceil(p.at(-4)!/2960))
    return {train,cycle,count,index,r,start}
  })

  for(const {g,b} of groups.values())b.mount(g)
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
    const at=leg?leg.start+leg.run-10.12:Math.sqrt(2*Math.max(0,d-32)/.85)
    offset=at-time
  }
  function update(time:number,state:State){
    const reach=2210+Math.min(state.y*3,4500)
    stations(state,reach)
    for(const group of groups.values())group.g.visible=Math.hypot(state.x-group.x,state.z-group.z)<reach
    for(const {train,cycle,count,index,r,start} of services){
      let drawn=0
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
          train.setMatrixAt(drawn++,matrix)
        }
      }
      train.count=drawn;train.visible=drawn>0;train.instanceMatrix.needsUpdate=true
    }
  }
  return Object.assign(update,{focus})
}

