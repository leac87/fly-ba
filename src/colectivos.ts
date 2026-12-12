import * as T from 'three'
import {julioGrade,julioPavement} from './nueve'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {network,positions,type Service,type BusView,type Coach} from './bus-service'
import {paint} from './shapes'
import type {State} from './flight'
import type {LandingTraffic} from './landing-traffic'

const ivory='#f0efe8',glass='#233c50',black='#181f29',silver='#b2b9bc',gold='#f3c757',red='#bb2029'
const palette:Record<string,string>={
  red:'#bc283b',blue:'#285896',green:'#24734d',brown:'#79503e',yellow:'#ecbc33',gray:'#8f9ca2',
  white:ivory,teal:'#229493',black:'#21252c'
}
// Illustrative local and national fleet finishes. The relation colour
// can refer to the branch board rather than the actual vehicle.
const familiar:Record<number,string>={
  12:'#abb5bb',15:'#318453',29:'#1e426f',39:'#633729',45:'#318052',59:'#2b664c',60:'#e4ae39',67:'#a92532',68:'#276592',
  132:'#335c9c',152:'#315897'
}
export function livery(s:Service){
  const color=familiar[s[1]]||palette[s[3]]||s[3]
  return {lower:s[4]?red:color,band:color,accent:s[1]===152||s[1]===60||s[1]===59?red:s[4]?ivory:gold}
}
function build(render:(box:(x:number,y:number,z:number,w:number,h:number,d:number,color?:string,angle?:number)=>void,
  wheel:(x:number,y:number,z:number,r:number,w:number,color:string)=>void)=>void){
  const parts:T.BufferGeometry[]=[]
  const add=(g:T.BufferGeometry,x:number,y:number,z:number,c:string)=>{
    const color=new T.Color(c),values=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<values.length;i+=3)color.toArray(values,i)
    g.setAttribute('color',new T.BufferAttribute(values,3))
    parts.push(g.translate(x,y,z))
  }
  render((x,y,z,w,h,d,c='#ffffff',a=0)=>add(new T.BoxGeometry(w,h,d).rotateZ(a),x,y,z,c),
    (x,y,z,r,w,c)=>add(new T.CylinderGeometry(r,r,w,14).rotateZ(Math.PI*.5),x,y,z,c))
  return mergeGeometries(parts)
}

const doorways=[-4.97,.11,5.13]
function body(){
  return build((b,wheel)=>{
    b(0,.44,0,2.246,.426,11.63,black)
    b(0,2.133,0,2.579,1.23,12.043,'#466476')
    // Tinted glazing with the driver, headrests and passengers in shadow.
    b(0,2.448,6.024,2.469,.137,.014,'#354d60')
    b(0,1.667,6.024,2.491,.18,.02,glass)
    b(.659,1.886,6.034,.622,.323,.015,'#24394a')
    b(.652,2.139,6.035,.271,.317,.015,'#3a464b')
    b(.652,2.279,6.039,.29,.103,.013,'#1f3038')
    b(.642,1.882,6.045,.439,.049,.016,black)
    b(-.766,1.82,6.036,.057,.459,.023,'#ada05c')
    b(-.766,1.964,6.048,.19,.246,.018,black)
    b(-.766,1.981,6.063,.144,.153,.022,'#8abfb2')
    b(0,2.893,0,2.639,.33,12.059,ivory)
    b(0,3.076,0,2.495,.112,11.987,ivory)
    b(0,3.245,-1.6,1.803,.264,3.24,silver)
    for(let i=0;i<8;i++)b(0,3.383,-2.92+i*.16,1.25,.036,.077,'#556072')
    b(0,3.195,2.83,1.03,.136,1.102,silver)
    for(const side of [-1,1]){
      const x=side*1.294
      for(let i=-5;i<=5;i++)b(x,2.096,i*1.012,.047,1.145,.082,black)
      b(x,2.405,0,.034,.044,12.053,black)
      for(let k=-5;k<5;k++){
        const z=(k+.5)*1.012
        if(side<0&&doorways.some(d=>Math.abs(z-d)<.78))continue
        b(x,1.826,z,.014,.474,.961,'#385265')
        b(x,2.559,z,.017,.245,.965,'#365369')
        b(side*1.304,1.764,z,.015,.211,.66,'#243e52')
        if(k%3!==1){
          b(side*1.308,1.874,z,.015,.269,.456,'#2a4355')
          b(side*1.309,2.079,z+.034,.015,.246,.226,'#243c49')
          b(side*1.31,2.203,z+.014,.015,.091,.203,'#243c49')
        }
      }
      b(x,1.542,0,.079,.093,12.061,ivory)
      b(x,.506,0,.079,.058,12.063,silver)
      for(const z of [-3.56,3.606]){
        wheel(1.169*side,.472,z,.476,.316,black)
        wheel(1.318*side,.472,z,.302,.058,silver)
        wheel(1.35*side,.472,z,.146,.036,'#475265')
        for(let k=0;k<8;k++)wheel(1.355*side,.472+.221*Math.cos(k*Math.PI/4),z+.221*Math.sin(k*Math.PI/4),.027,.021,black)
      }
      for(let j=-2;j<=2;j++)b(x,.675,1.8*j,.086,.076,.155,'#ffac46')
      b(side*1.111,.947,6.035,.302,.169,.084,'#fff6c9')
      b(side*1.126,.747,6.035,.254,.094,.079,black)
      b(side*1.096,.762,-6.03,.195,.57,.101,red)
      b(side*1.096,.902,-6.087,.145,.091,.032,'#ff942b')
      b(side*1.131,2.23,6.012,.069,1.162,.056,black)
      b(side*1.403,2.705,5.86,.425,.049,.081,black)
      b(side*1.558,2.501,5.86,.116,.421,.2,black)
      b(side*1.558,2.493,5.749,.092,.367,.042,silver)
      b(side*.5,1.738,6.048,.931,.039,.037,black,-.185)
      b(side*.52,1.655,6.055,.362,.04,.04,black,.624)
      b(0,.466,6.028*side,2.57,.182,.113,ivory)
      b(0,.7,6.064*side,.474,.136,.046,'#ebece0')
      b(0,.752,6.092*side,.47,.031,.014,'#345285')
      b(0,1.492,6.029*side,2.576,.136,.061,ivory)
    }
    b(0,2.773,6.044,2.525,.526,.104,black)
    b(0,1.986,6.042,.062,1.032,.042,black)
    b(0,1.096,6.029,1.106,.318,.059,'#28323a')
    for(const s of [-1,1]){
      b(.799*s,1.078,6.054,.288,.096,.042,'#b7c5c4',.18*s)
      b(1.215*s,1.165,6.052,.096,.201,.056,'#fdaf3f')
      b(.579*s,.536,6.096,.331,.061,.018,black)
    }
    b(-.854,.644,6.065,.329,.116,.035,black)
    for(let k=0;k<4;k++)b(0,.986+k*.067,6.067,1.031,.023,.037,silver)
    for(let j=0;j<7;j++)b(0,.92+j*.081,-6.043,1.74,.046,.068,black)
    for(const z of doorways){
      b(-1.311,1.492,z,.087,2.273,1.29,black)
      b(-1.356,1.773,z,.009,1.421,1.089,'#263846')
      b(-1.363,2.212,z,.012,.364,1.035,'#415565')
      b(-1.379,1.593,z-.244,.034,1.538,.032,'#d8b24f')
      if(z>0){
        b(-1.383,1.547,z-.244,.025,.286,.208,'#142333')
        b(-1.399,1.588,z-.244,.01,.13,.153,'#79c7ce')
      }
      b(-1.376,.757,z,.027,.06,.985,'#c79941')
      for(const s of [-1,1])b(-1.371,1.53,z+s*.494,.053,1.97,.046,gold)
      b(-1.362,.504,z,.064,.091,1.142,gold)
      b(-1.364,.631,z,.063,.111,1.112,silver)
      b(-1.357,2.575,z,.042,.044,1.124,'#f3edcd')
    }
    for(let k=0;k<10;k++)b(1.324,.801,-2.706+k*.089,.04,.257,.043,black)
  })
}
function door(){
  return build(b=>{
    for(const z of doorways){
      b(-1.402,1.501,z,.042,2.157,.612,black)
      b(-1.43,1.872,z,.021,1.243,.497,'#426077')
      b(-1.43,.872,z,.021,.623,.497,'#344e62')
      b(-1.451,1.133,z,.015,.047,.51,silver)
    }
  })
}

const tile=320,row=128
function lettering(routes:Service[]){
  const columns=8,rows=Math.ceil(routes.length/columns)
  const map=paint(columns*tile,rows*row,c=>{
    routes.forEach((route,i)=>{
      const {band,accent}=livery(route)
      const num=String(route[1]),to=route[2].toLocaleUpperCase('es')
      c.save()
      c.translate(i%columns*tile,Math.floor(i/columns)*row)
      c.fillStyle=black;c.fillRect(0,0,tile,row)
      c.textBaseline='middle';c.textAlign='center'
      c.fillStyle='#ffba40';c.font='900 58px Arial'
      c.fillText(num,56,34,99)
      c.font='bold 36px Arial';c.fillText(to,212,34,200)
      c.fillStyle=ivory;c.fillRect(0,66,tile,62)
      c.fillStyle=band;c.fillRect(1,68,318,56)
      c.fillStyle=accent
      for(const y of [70,118])c.fillRect(0,y,320,4)
      c.fillStyle=black;c.font='italic 900 51px Arial'
      c.fillText(num,163,100,117)
      c.fillStyle='#fff8e4';c.fillText(num,160,98,117)
      // Painted twin curls, small diamond tips and pinstripes.
      for(const side of [-1,1]){
        c.save();c.translate(160,97);c.scale(side,1)
        c.strokeStyle=gold;c.lineWidth=2.6;c.beginPath()
        c.moveTo(56,10);c.bezierCurveTo(83,6,94,-24,137,-9)
        c.bezierCurveTo(157,-1,128,18,121,4);c.bezierCurveTo(118,-3,133,-5,132,3)
        c.moveTo(85,10);c.lineTo(110,10)
        c.stroke()
        c.restore()
      }
      c.restore()
    })
  })
  const g=new T.BufferGeometry(),xyz=new Float32Array(100*4*4*3),uv=new Float32Array(100*4*4*2)
  const indices:number[]=[]
  for(let k=0;k<400;k++)indices.push(4*k,4*k+1,4*k+2,4*k,4*k+2,4*k+3)
  const points=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
  const coords=new T.BufferAttribute(uv,2).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',points);g.setAttribute('uv',coords);g.setIndex(indices)
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({map}))
  mesh.frustumCulled=false
  let count=0
  const offsets=new Map(routes.map((r,i)=>[r[0],i]))
  function write(route:Service,m:T.Matrix4){
    const i=offsets.get(route[0])!,a=i%columns,b=Math.floor(i/columns)
    function panel(x:number,y:number,z:number,dx:number,dz:number,h:number,badge:boolean){
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        const l=x+(u-.5)*dx,w=z+(u-.5)*dz,e=m.elements
        const p=(count++)*3
        xyz[p]=e[12]+l*e[0]+w*e[8];xyz[p+1]=e[13]+y+h*(v-.5);xyz[p+2]=e[14]+l*e[2]+w*e[10]
        const k=p/3*2
        uv[k]=(a+(3+u*(tile-6))/tile)/columns
        uv[k+1]=1-(b+((badge?68:3)+55*(1-v))/row)/rows
      }
    }
    panel(0,2.768,6.103,2.443,0,.451,false)
    panel(0,2.222,-6.064,-2.39,0,.435,false)
    panel(-1.354,1.071,1.823,0,2.099,.462,true)
    panel(1.354,1.071,1.823,0,-2.099,.462,true)
  }
  return {mesh,write,finish(){
    g.setDrawRange(0,count*1.5);points.needsUpdate=true;coords.needsUpdate=true
    count=0
  }}
}

export function colectivos(group:T.Group,routes:Service[]){
  const service=network(routes)
  const material=new T.MeshLambertMaterial({vertexColors:true})
  function fleet(g:T.BufferGeometry){
    const obj=new T.InstancedMesh(g,material,100)
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    obj.frustumCulled=false
    obj.receiveShadow=true
    obj.count=0
    group.add(obj)
    return obj
  }
  const shell=fleet(body())
  // Keep the roof, glazing and livery beyond the range of the door signs.
  const far=fleet(build(b=>{
    b(0,.43,0,2.25,.44,11.63,black)
    b(0,2.133,0,2.579,1.23,12.043,'#365369')
    b(0,2.893,0,2.639,.33,12.059,ivory)
    b(0,3.076,0,2.495,.112,11.987,ivory)
    b(0,3.245,-1.6,1.803,.264,3.24,silver)
    for(const z of [-3.56,3.606])b(0,.472,z,2.64,.87,.94,black)
  }))
  const paintwork=fleet(build(b=>b(0,.983,0,2.608,1.094,12.018)))
  const stripe=fleet(build(b=>{
    b(0,2.855,0,2.65,.177,12.067)
    b(0,1.38,0,2.653,.119,12.069)
  }))
  const edge=fleet(build(b=>b(0,1.286,0,2.653,.054,12.072)))
  const leaves=door(),left=fleet(leaves),right=fleet(leaves)
  const meshes=[shell,paintwork,stripe,edge,left,right,far]
  const colours=new Map(routes.map(r=>{
    const p=livery(r)
    return [r[0],[new T.Color(p.lower),new T.Color(p.band),new T.Color(p.accent)]]
  }))
  const letters=lettering(routes)
  letters.mesh.visible=false
  group.add(letters.mesh)
  const m=new T.Matrix4(),open=new T.Matrix4()
  let visit:BusView|undefined,epoch=0,previous=0
  function focus(target:BusView|undefined,time:number){visit=target;epoch=time}
  function update(time:number,s:State,inView?:(x:number,y:number,z:number,r:number)=>boolean,scout=false,landing?:LandingTraffic){
    let drawn=0,close=0
    far.count=0
    const local:Coach[]=[]
    const dt=Math.max(0,Math.min(.1,time-previous))
    previous=time
    const candidates=s.y<695?positions(service,time,s.x,s.z,860,visit,time-epoch,dt):[]
    if(landing){
      const moves=candidates.map(p=>landing.avoid(p.bus,p.x,.17,p.z,p.angle,10,true))
      landing.resolve()
      for(const [i,move] of moves.entries()){
        if(!move)continue
        const p=candidates[i]
        p.x=move.x;p.z=move.z;p.angle=move.angle
        p.bus.waiting=move.hold
      }
    }
    for(const p of candidates){
      const {x,z,angle,trip}=p
      const dx=s.x-x,dz=s.z-z
      const sin=Math.sin(angle),cos=Math.cos(angle)
      if(scout&&s.y<3.45&&Math.abs(dx*sin+dz*cos)<6.28&&Math.abs(dx*cos-dz*sin)<1.46)continue
      // Keep off-screen buses in the traffic simulation.
      local.push(p)
      if(inView&&!inView(x,1.8,z,7))continue
      const i=drawn++
      const juramento=Math.abs(x+6651)<113&&Math.abs(z+4964)<104
      const ground=juramento?.293:julioPavement(x,z)?julioGrade(z)+.067:.173
      m.makeRotationY(angle).setPosition(x,ground,z)
      paintwork.setMatrixAt(i,m);stripe.setMatrixAt(i,m);edge.setMatrixAt(i,m)
      const [lower,band,accent]=colours.get(trip.route[0])!
      paintwork.setColorAt(i,lower);stripe.setColorAt(i,band);edge.setColorAt(i,accent)
      if(inView&&dx*dx+dz*dz+s.y*s.y>250**2){
        far.setMatrixAt(far.count++,m)
        continue
      }
      const near=close++
      shell.setMatrixAt(near,m)
      const shift=.31+.561*p.open
      left.setMatrixAt(near,open.copy(m).setPosition(x-shift*sin,ground,z-shift*cos))
      right.setMatrixAt(near,open.copy(m).setPosition(x+shift*sin,ground,z+shift*cos))
      if(dx*dx+dz*dz<205**2&&s.y<134)letters.write(trip.route,m)
    }
    shell.count=left.count=right.count=close
    paintwork.count=stripe.count=edge.count=drawn
    for(const mesh of meshes){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    }
    letters.finish()
    letters.mesh.visible=letters.mesh.geometry.drawRange.count>0
    return local
  }
  return {focus,update}
}

