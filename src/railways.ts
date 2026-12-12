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
    let pier=-1e3
    for(let i=4;i<p.length;i+=4){
      if(p[i]<start)continue
      const at=(p[i]+p[i-4])*.5
      const {x,z,dx,dz,y,yaw,slope}=railPoint(r,at)
      const {b}=chunk(x,z)
      const length=p[i]-p[i-4]
      const raised=y>.71
      if(raised){
        const depth=Math.min(1.27,y-.24)
        b.box(x,y-depth/2-.116,z,4.38,depth,length+.29,concrete,yaw,slope)
        if(at-pier>23&&y>2.03){
          b.box(x,(y-1.2)*.5,z,1.573,y-1.146,1.742,'#9d978a',yaw)
          b.box(x,y-1.769,z,3.83,.663,1.81,concrete,yaw)
          pier=at
        }
      }
      b.box(x,y-.132,z,3.343,.231,length+.117,'#928675',yaw,slope)
      for(const k of [-1,1]){
        b.box(x+k*dz*.771,y+.049,z-k*dx*.771,.093,.151,length+.1,rail,yaw,slope)
        if(raised)b.box(x+k*dz*2.098,y+.18,z-k*dx*2.098,.199,.726,length+.17,rim,yaw,slope)
      }
    }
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

  for(const stop of railStops(routes)){
    const {d,loc,length,side,angle,route,item,name}=stop
    const {b,g}=chunk(loc.x,loc.z)
    const sign=paint(768,156,c=>{
      c.fillStyle='#155293';c.fillRect(0,0,768,156)
      c.fillStyle='#f8f7e9';c.textAlign='center'
      c.font='bold 78px Arial';c.fillText(name,384,96,721)
      c.fillStyle='#70c8ed';c.fillRect(0,132,768,24)
    })
    // A second name board on the fascia is visible from below the viaduct.
    if(loc.y>2){
      const palermo=name==='Palermo'&&route.line==='San Martín'
      const lateral=palermo?14:2.27,along=palermo?8:0
      const x=loc.x-side*loc.dz*lateral-along*loc.dx,z=loc.z+side*loc.dx*lateral-along*loc.dz
      const y=palermo?4.88:loc.y-.592
      if(palermo){
        b.box(x+1.87*loc.dz,3.05,z-1.87*loc.dx,14.05,5.876,3.58,concrete,angle)
        b.box(x,4.205,z,14.81,.269,1.949,metal,angle)
        for(let i=-3;i<=3;i++){
          b.box(x+loc.dx*i*1.71,2.122,z+loc.dz*i*1.71,1.562,3.611,.152,'#304150',angle)
          b.box(x+loc.dx*i*1.71,1.236,z+loc.dz*i*1.71,1.61,.165,.312,rim,angle)
        }
      }
      b.box(x,y,z,5.706,1.175,.193,rail,angle)
      const plate=panel(g,sign,x+Math.sin(angle)*.111,y,z+Math.cos(angle)*.111,5.67,1.117,angle,0,true)
      plate.material.transparent=false
    }
    // Segmented platform follows curved station tracks.
    const spans=Math.ceil(length/11),size=length/spans
    for(let j=0;j<spans;j++){
      const p=railPoint(route,d-length/2+(j+.5)*size)
      const offset=side*3.961
      const x=p.x+offset*p.dz,z=p.z-offset*p.dx
      const y=p.y+.937
      b.box(x,y-.529,z,4.019,1.05,size+.127,concrete,p.yaw,p.slope)
      b.box(x-side*p.dz*1.699,y+.031,z+side*p.dx*1.699,.31,.038,size+.113,'#d1ad39',p.yaw,p.slope)
      if(p.y>1.329){
        b.box(x,p.y*.5,z,.769,p.y,1.402,concrete,p.yaw)
        b.box(x+side*p.dz*1.874,y+.462,z-side*p.dx*1.874,.127,1.043,size+.139,metal,p.yaw,p.slope)
      }
      if(j>=spans*.21&&j<=spans*.76){
        b.box(x,y+3.538,z,4.374,.263,size+.265,'#758486',p.yaw,p.slope)
        b.box(x,y+3.289,z,4.426,.204,.139,metal,p.yaw)
        b.box(x+side*p.dz*1.249,y+1.674,z-side*p.dx*1.249,.157,3.366,.178,rail,p.yaw)
        if(j%2===0){
          b.box(x,y+.45,z,.553,.155,2.512,'#795a47',p.yaw)
          for(const k of [-.92,.92])b.box(x+p.dx*k,y+.236,z+p.dz*k,.399,.438,.151,metal,p.yaw)
        }
        if(p.y<2&&j%4===1){
          const bx=x+.181*side*p.dz,bz=z-.181*side*p.dx
          b.box(bx,y+1.63,bz,.266,2.25,2.252,rail,p.yaw)
          b.box(bx-side*p.dz*.142,y+1.67,bz+side*p.dx*.142,.044,1.79,2.041,'#d0d6ca',p.yaw)
          for(let k=-4;k<=4;k++)b.box(bx-side*p.dz*.176,y+1.67+k*.148,bz+side*p.dx*.176,.027,.053,1.746,k===4?'#1e5e84':'#909ea6',p.yaw)
        }
      }
    }
    for(const h of [0,-.35,.35]){
      const p=h===0?loc:railPoint(route,d+length*h)
      if(h&&Math.abs(d+length*h-d-stop.offset)<9)continue
      const x=h===0?item.x:p.x+4.16*side*p.dz,z=h===0?item.z:p.z-4.16*side*p.dx
      const a=h===0?angle:p.yaw-side*pi/2
      for(const k of [-1,1])b.box(x+k*p.dx*1.68,p.y+1.943,z+k*p.dz*1.68,.073,2.079,.072,rail,p.yaw)
      b.box(x,p.y+3.124,z,4.069,.841,.146,rail,a)
      for(const side of [-1,1]){
        const plate=panel(g,sign,x+side*Math.sin(a)*.083,p.y+3.124,z+side*Math.cos(a)*.083,4.043,.817,side>0?a:a+pi,0,true)
        plate.material.transparent=false
      }
    }
  }
  for(const {g,b} of groups.values())b.mount(g)
  const matrix=new T.Matrix4(),rotation=new T.Euler(0,0,0,'YXZ')
  return (time:number,state:State)=>{
    const reach=2210+Math.min(state.y*3,4500)
    for(const group of groups.values())group.g.visible=Math.hypot(state.x-group.x,state.z-group.z)<reach
    for(const {train,cycle,count,index,r,start} of services){
      let drawn=0
      for(let n=0;n<count;n++){
        const t=time+cycle.duration*((n+.347+index*.177)/count)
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
}

