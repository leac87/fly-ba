import * as T from 'three'
import {Batch, paint, panel, random} from './shapes'
import {OBELISK} from './flight'

function hedge(group:T.Group) {
  const B = new T.Shape()
  B.moveTo(0,0)
  B.lineTo(0,7)
  B.lineTo(3.8,7)
  B.bezierCurveTo(6.6,7,6.8,4.3,5.32,3.65)
  B.bezierCurveTo(7.12,3,6.95,0,4,0)
  B.closePath()
  for(const y of [1.44,4.13]){
    const hole=new T.Path()
    hole.moveTo(1.8,y)
    hole.lineTo(3.7,y)
    hole.bezierCurveTo(4.7,y,4.7,y+1.38,3.7,y+1.38)
    hole.lineTo(1.8,y+1.38)
    hole.closePath()
    B.holes.push(hole)
  }
  const A=new T.Shape()
  A.moveTo(6.4,0); A.lineTo(9.3,7); A.lineTo(12.2,7); A.lineTo(15.15,0)
  A.lineTo(12.78,0); A.lineTo(12.3,1.26); A.lineTo(9.15,1.26); A.lineTo(8.65,0); A.closePath()
  const hole=new T.Path()
  hole.moveTo(9.72,2.8);hole.lineTo(10.74,5.5);hole.lineTo(11.75,2.8);hole.closePath()
  A.holes.push(hole)
  const geo=new T.ExtrudeGeometry([B,A], {depth:1.25,bevelEnabled:true,bevelSegments:2,bevelSize:0.09,bevelThickness:0.1})
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:'#408b40'}))
  mesh.position.set(-8.4,0.8,36.5)
  mesh.scale.setScalar(1.12)
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
}

export function plaza(group:T.Group,b:Batch) {
  const rng=random(16)
  function island(rx:number,rz:number,y:number,color:string,z=0){
    b.add(disc,0,y/2,z,rx,y,rz,color)
  }
  const disc = new T.CylinderGeometry(1,1,1,64)
  island(20.8,59,0.32,'#f1e8d7')
  island(20.1,58.2,0.36,'#9dbc52')
  island(19.6,44,0.39,'#e3ddd1')
  island(17.4,36,0.4,'#f3e4ce')
  for (const s of [-1,1]){
    for(let i=0;i<22;i++){
      const a=Math.PI*i/22
      b.crown(s*18.7*Math.sin(a),0.6,Math.cos(a)*51,1.18,0.8,1.2,rng()>0.5?'#70a047':'#5d9643')
    }
    for(let j=0;j<8;j++) b.box(s*(7+j*1.42),0.43,0,0.07,0.08,25,'#cfbfae')
  }
  for(let i=0;i<4;i++) b.box(0,0.54+0.22*i,0,12-i*1.3,0.23,12-i*1.3,'#fff1d8')
  const shaft=62.1
  // Square shaft with a five-metre pyramidal cap and the four lookout openings.
  const stone=new T.MeshLambertMaterial({color:'#fff9e9',flatShading:true})
  const base=1.3
  function segment(y:number,h:number,top:number,bottom:number){
    const geo=new T.CylinderGeometry(top*Math.SQRT2,bottom*Math.SQRT2,h,4,1,false,Math.PI/4)
    const mesh=new T.Mesh(geo,stone)
    mesh.castShadow=mesh.receiveShadow=true
    mesh.position.set(0,y+h/2,0)
    group.add(mesh)
  }
  segment(base,shaft-base,2.15,3.48)
  segment(shaft,OBELISK-shaft,0.015,2.15)
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2, dx=Math.sin(a),dz=Math.cos(a)
    b.box(dx*2.224,60.33,dz*2.224,1.04,1.82,0.12,'#bbb5aa',a,-0.022)
    b.box(dx*2.30,60.32,dz*2.30,0.76,1.58,0.07,'#27394a',a,-0.022)
    b.box(dx*2.35,59.57,dz*2.35,0.98,0.1,0.16,'#fffbed',a)
    if(i===2) b.box(0,2.6,-3.48,1.25,2.62,0.14,'#7b6d59')
  }
  const text=paint(256,256,c=>{
    c.font='bold 22px Georgia';c.fillStyle='#b2a798';c.textAlign='center'
    ;['BUENOS AIRES','A LA REPÚBLICA','•','1536  –  1936'].forEach((line,i)=>c.fillText(line,128,50+i*32))
  })
  panel(group,text,0,10,3.32,4,4,0,-0.022)
  b.box(0,0.52,36.9,19,0.43,4,'#fdf3d8')
  hedge(group)

  const flagTex=paint(512,320,c=>{
    c.fillStyle='#66c5fc';c.fillRect(0,0,512,320)
    c.fillStyle='#fff';c.fillRect(0,107,512,106)
    c.fillStyle='#ffb922';c.translate(256,160)
    for(let i=0;i<28;i++){c.rotate(Math.PI/14);c.fillRect(-1.8,-39,3.6,40)}
    c.beginPath();c.arc(0,0,22,0,2*Math.PI);c.fill()
  })
  const flags:T.Mesh<T.PlaneGeometry>[]=[]
  for(const [x,z,h,w] of [[-13,20,26,10],[12,-21,26,10],[-53,64,22,9],[54,-70,22,9],[-52,-171,22,9],[52,185,22,9],[906,561,27,12],[978,546,37,10]]){
    b.column(x,h/2,z,0.13,h,'#f0efdf')
    b.oval(x,h,z,0.28,0.28,0.28,'#ffbb45')
    b.box(x,0.43,z,1.35,0.86,1.35,'#eeebda')
    const geo=new T.PlaneGeometry(w,w*0.625,18,4)
    geo.translate(w/2,-w*0.3125,0)
    const flag=new T.Mesh(geo,new T.MeshBasicMaterial({map:flagTex,side:T.DoubleSide}))
    flag.position.set(x,h-0.24,z)
    flag.rotation.y=2.78
    flags.push(flag)
    group.add(flag)
  }
  return (time:number)=>{
    flags.forEach((flag,i)=>{
      const p=flag.geometry.attributes.position
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),wave=x*0.75-time*3.65+i*0.41
        p.setZ(j,x*(Math.sin(wave)*0.115+Math.sin(wave*1.6)*0.036))
      }
      p.needsUpdate=true
    })
  }
}

