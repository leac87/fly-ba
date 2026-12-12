import * as T from 'three'
import type {Batch} from './shapes'
import type {Atlas} from './atlas'
import type {Sign} from './fronts'
import type {State} from './flight'
import {lineColors,portals,raisedPad,type Access} from './subte.ts'

const steel='#333e40',silver='#a7b1b3',ink='#172024',yellow='#fed443',china='#e1dccd'
const half=Math.PI/2
const top=.255,run=5.58,count=19,rise=.17,start=-2.79
const handrail=Math.atan2(-rise,run/count)
const length=Math.hypot(run,count*rise)
export function entrance(b:Batch,signs:Sign[],p:Access){
  const {x,z,station,angle,lines,mechanical,mixed,lift}=p
  const a=lift?p.a:angle
  const dx=Math.cos(a),dz=-Math.sin(a),tint=lineColors[lines[0]]
  const sx=(u:number,v:number)=>x+dx*u-dz*v,sz=(u:number,v:number)=>z+dz*u+dx*v
  function box(u:number,y:number,v:number,w:number,h:number,d:number,c:string,rz=0){
    b.box(sx(u,v),y,sz(u,v),w,h,d,c,a,0,rz)
  }
  function board(u:number,y:number,v:number,w:number,h:number,rot:number,icon:Sign['icon'],name=station){
    signs.push({x:sx(u,v),z:sz(u,v),y,a:a+rot,width:w,h,name,subtitle:lines,icon,
      theme:icon==='subte'?(p.id==='U105'?'#fffdf4':'#ffce28'):
        icon==='direction'&&p.exit?'#ab2930':ink,ink:'#fff'})
  }
  if(lift){
    // Tinted shaft with sliding doors, seal, call station and position display.
    box(0,1.872,0,2.07,3.36,1.87,'#365766')
    for(const side of [-1,1]){
      for(const j of [-1,0,1]){
        box(j,1.87,side*.94,.079,3.34,.098,silver)
        box(side*1.034,1.87,j*.897,.092,3.34,.081,steel)
      }
      for(const h of [.43,1.51,2.61,3.24]){
        box(0,h,side*.955,2.08,.049,.059,steel)
        box(side*1.047,h,0,.052,.049,1.9,steel)
      }
      for(const j of [-1,1])box(side*1.051,2.08,j*.443,.024,.974,.809,'#6997a2')
      box(side*.304,1.422,1.018,.594,2.31,.074,'#97a4a7')
      box(side*.304,1.579,1.062,.517,1.524,.022,'#23404b')
      box(side*.304,1.68,1.076,.479,1.207,.01,'#42636e')
      box(side*.643,1.406,1.033,.082,2.4,.121,china)
      box(side*.815,1.418,1.006,.209,2.39,.15,'#607a80')
      box(side*1.095,2.979,0,.132,.513,1.845,ink)
      board(side*1.167,2.979,0,1.827,.503,side*half,'station')
    }
    box(0,.149,0,2.224,.543,2.002,steel)
    box(0,.258,1.169,1.59,.062,.35,silver)
    box(.813,1.316,1.118,.163,.382,.05,steel)
    box(.813,1.355,1.15,.095,.083,.021,yellow)
    box(0,2.555,1.071,.341,.169,.085,ink)
    board(0,2.555,1.119,.287,.143,0,'lift','PB')
    box(0,2.979,1.019,2.115,.57,.183,ink)
    board(0,2.979,1.118,2.092,.561,0,'station')
    box(0,3.516,0,2.298,.223,2.097,steel)
    box(0,3.642,0,2.19,.047,2.021,silver)
    box(0,3.352,1.026,2.181,.061,.092,tint)
    box(0,1.908,-.985,2.092,2.977,.082,'#627b80')
    board(0,2.979,-1.035,2.05,.542,Math.PI,'station')
    return
  }
  // The ground, blocks and sidewalk slabs have a matching 6.14 × 1.715 m
  // rectangular cut. Seal the treads on four sides all the way to the landing.
  const legacy=lines[0]==='A'||lines[0]==='C'
  const dark=legacy?'#253f39':steel
  box(-3.161,-1.572,0,.253,3.642,1.897,ink)
  box(-3.079,.209,0,.605,.093,1.853,'#b6ac99')
  box(3.104,-1.596,0,.125,3.675,1.875,'#20272b')
  box(2.96,-3.052,0,.58,.129,1.73,'#5d605e')
  box(2.95,-.022,0,.43,.362,1.734,ink)
  box(2.703,-.179,0,.079,.094,1.489,'#ffedbd')
  // Lit tile return on the half-landing. The line band meets both walls.
  box(3.033,-1.541,0,.02,2.885,1.68,'#797b77')
  for(let j=1;j<=12;j++){
    const c=j===1?tint:j<=6?'#bdbbb0':j<11?'#928f86':'#656463'
    box(3.014,.13-.244*j,0,.025,.229,1.668,c)
  }
  for(let k=-1;k<=1;k++)box(2.997,-1.515,k*.456,.012,2.911,.012,'#86857e')
  box(2.979,-.787,0,.052,.449,1.606,ink)
  board(2.947,-.787,0,1.591,.424,-half,'station')
  box(2.956,-.532,0,.105,.053,1.61,'#fff8da')
  box(2.886,-2.08,0,.071,.068,1.553,silver)
  for(const v of [-.665,.665])box(2.943,-2.108,v,.106,.108,.038,steel)
  for(const side of [-1,1]){
    const v=.917*side
    box(0,-1.555,v,6.27,3.62,.137,'#9f998d')
    box(0,.331,v,6.355,.216,.167,'#b4a995')
    box(0,.447,v,6.38,.042,.173,'#dbd4bb')
    // Rows of vitreous tiles, service stripe and border joints.
    for(let j=0;j<14;j++){
      const y=.13-.244*j
      box(0,y,side*.847,6.106,.232,.024,j===1?tint:j>9?'#666768':j>5?'#998e80':china)
    }
    for(let j=-6;j<=6;j++)box(j*.468,-1.401,side*.833,.013,3.245,.008,'#a19d8b')
    box(-.1,-1.33,side*.828,length,.07,.027,tint,handrail)
    box(0,.84+top-rise*count/2,side*.772,length,.051,.067,silver,handrail)
    for(const j of [-8,-4,0,4,8])
      box(j*run/count,.815+top-rise*(j+count/2),side*.801,.061,.124,.104,steel)
    for(const h of [.524,1.11,1.274])box(0,h,v,6.275,.059,.072,dark)
    for(let i=-15;i<=15;i++){
      box(i*.201,.883,v,.026,.815,.034,dark)
      if(legacy)box(i*.201,1.045,v,.053,.054,.053,'#65786b',Math.PI/4)
    }
    for(const u of [-3.12,0,3.12]){
      box(u,.922,v,.089,1.116,.109,dark)
      for(const h of [.51,1.31])box(u,h,v,.138,.103,.14,steel)
    }
    box(-3.121,1.993,v,.151,3.548,.159,dark)
    for(const t of [-.046,.046])box(-3.205,2,v+t,.027,3.32,.027,legacy?'#809079':'#70797a')
    for(const h of [.421,1.334,3.71])box(-3.12,h,v,.22,.091,.236,steel)
  }
  // Tactile approach paving and stair nosings.
  const green=raisedPad(p)
  const pad=green?.103:0
  if(green){
    box(-4.23,.183,0,2.103,.313,2.343,'#c4b397')
    for(const v of [-1,1])box(-4.23,.345,v*1.12,2.12,.033,.092,'#ddd1bb')
    for(const u of [-4.96,-4.52,-4.08])box(u,.342,0,.014,.008,2.172,'#948978')
  }
  box(-3.543,.087+pad,0,.783,.321,1.977,'#a79984')
  box(-3.565,.252+pad,0,.39,.038,1.657,'#d7ae58')
  for(const u of [-3.693,-3.564,-3.436])for(let j=-7;j<=7;j++)
    box(u,.278+pad,j*.102,.046,.015,.046,'#edd28d')
  for(let j=-4;j<=4;j++)box(3.126,.872,j*.206,.037,.81,.035,dark)
  box(3.126,1.278,0,.076,.08,1.906,dark)
  for(const y of [3.13,3.569])box(-3.12,y,0,.112,.069,1.865,dark)
  for(const face of [-1,1])board(-3.12+face*.081,3.358,0,1.027,1.027,face*half,'subte')
  // Main line and connections across the street-facing rail, with a
  // destination band visible directly above the first step.
  box(.601,.922,p.side*.966,4.413,.586,.114,ink)
  board(.601,.922,p.side*1.031,4.384,.569,p.side===1?0:Math.PI,'station')
  box(-3.122,2.57,0,.147,.492,1.903,ink)
  board(-3.204,2.57,0,1.856,.456,-half,'direction',p.to)
  board(-3.041,2.57,0,1.856,.456,half,'direction','Salida')
  box(-3.112,2.302,0,.15,.051,1.775,tint)
  if(!mechanical||mixed){
    const v=mixed?-.431:0,width=mixed?.744:1.653
    for(let j=0;j<count;j++){
      const u=start+(j+.5)*run/count,y=top-rise*(j+1)
      box(u,y-.118,v,run/count+.003,.236,width,j<4?'#9b9486':j<10?'#827c71':'#625f5d')
      box(u+run/count*.5-.031,y+.008,v,.058,.017,width-.005,j<2||j===count-1?'#f1c84d':'#c7bda6')
    }
  }
  if(mechanical){
    const v=mixed?.39:0,w=mixed?.694:1.191
    box(-2.756,.215,v,.542,.091,w,'#848e8b')
    box(-2.543,.267,v,.097,.016,w,'#e5b342')
    box(0,top-rise*count*.5-.38,v,length,.449,w+.224,ink,handrail)
    for(const side of [-1,1]){
      const off=v+side*(w*.5+.036)
      box(0,top-rise*count*.5+.316,off,length+.125,1.006,.104,'#758a8c',handrail)
      box(0,top-rise*count*.5+.901,off,length+.118,.088,.095,ink,handrail)
      box(0,top-rise*count*.5+.838,off,length+.124,.042,.117,silver,handrail)
      box(-2.964,.703,off,.34,.887,.121,silver)
      box(-3.031,1.113,off,.28,.087,.127,ink)
      box(-3.136,.736,off,.023,.11,.079,p.exit?'#ea6654':'#63c787')
    }
  }
}

// Only moving treads in nearby access shafts are instanced. Two level comb
// plates cover the ends as a step returns out of view beneath the landing.
export function escalators(group:T.Group,atlas:Atlas){
  const entries=portals(atlas).filter(p=>p.mechanical)
  const geometry=new T.BoxGeometry()
  const steps=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({color:'#646a6a'}),entries.length*count)
  const edges=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({color:'#d9ac44'}),entries.length*count)
  steps.name='Subte · Escalones'
  edges.name='Subte · Bordes'
  group.add(steps,edges)
  steps.frustumCulled=edges.frustumCulled=false
  steps.receiveShadow=edges.receiveShadow=true
  const m=new T.Matrix4(),scale=new T.Vector3()
  return (clock:number,s:Pick<State,'x'|'z'|'y'>)=>{
    let n=0
    if(s.y<500)for(const p of entries){
      if((p.x-s.x)**2+(p.z-s.z)**2>535**2)continue
      const dx=Math.cos(p.angle),dz=-Math.sin(p.angle)
      const width=p.mixed?.693:1.184,v=p.mixed?.39:0
      const phase=((p.exit||p.key%2?1:-1)*clock*1.41+p.key*.316)%1
      for(let j=0;j<count;j++){
        const f=j+(1-phase)%1
        const u=start+(f+.5)*run/count
        const y=top-(f+1)*rise
        const x=p.x+u*dx-v*dz,z=p.z+u*dz+v*dx
        m.makeRotationY(p.angle).scale(scale.set(run/count+.002,.25,width)).setPosition(x,y-.125,z)
        steps.setMatrixAt(n,m)
        const t=run/count*.5-.024
        m.makeRotationY(p.angle).scale(scale.set(.039,.014,width)).setPosition(x+t*dx,y+.005,z+t*dz)
        edges.setMatrixAt(n,m)
        n++
      }
    }
    for(const mesh of [steps,edges]){
      mesh.count=n
      if(n){
        mesh.instanceMatrix.clearUpdateRanges()
        mesh.instanceMatrix.addUpdateRange(0,16*n)
        mesh.instanceMatrix.needsUpdate=true
      }
    }
  }
}
