import * as T from 'three'
import {Batch, paint, random} from './shapes'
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
  const foliage=random(326)
  const leaves=paint(128,128,c=>{
    c.fillStyle='#426a38';c.fillRect(0,0,128,128)
    for(let i=0;i<4500;i++){
      c.fillStyle=foliage()>.5?'#759d42':'#305531'
      c.fillRect(foliage()*128,foliage()*128,1+foliage()*4,1+foliage()*3)
    }
  })
  leaves.wrapS=leaves.wrapT=T.RepeatWrapping;leaves.repeat.set(.29,.29)
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:leaves}))
  mesh.position.set(8.4,0.8,-55)
  mesh.rotation.y=Math.PI
  mesh.scale.setScalar(1.12)
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
}

export function plaza(group:T.Group,b:Batch) {
  const rng=random(16)
  // Corrientes forks around the small central island. The northern and
  // southern plazas are separated from it by the two carriageways.
  const disc=new T.CylinderGeometry(1,1,1,48)
  b.box(0,.19,0,34,.39,12.8,'#dfd3be')
  for(const s of [-1,1]){
    b.add(disc,17*s,.19,0,5.2,.38,6.4,'#ded3c2')
    b.box(s*16,.47,0,4,.29,8,'#749448')
    for(let i=0;i<8;i++)b.crown(s*(14.8+rng()*2.4),.9,rng()*7-3.5,1.2,.75,1.3,rng()<.5?'#688d42':'#5e752c')
    for(let j=0;j<10;j++){
      b.box(s*(5.4+j),.401,0,.025,.03,12.8,'#bcb09c')
      b.box(s*(6+j*.9),.84,-5.6,.091,.87,.091,'#4d5255')
    }
    b.ground(0,s*11.3,51,9,'#696970',.019)
    b.ground(0,s*8,46,.15,'#e6ddcc',.046)
    for(let i=0;i<11;i++) b.ground(s*20.2,s*(7.16+i*.79),3.9,.37,'#f1f0dc',.058)
    const contour=new T.Shape()
    contour.moveTo(-19,16);contour.lineTo(19,16)
    contour.lineTo(19,44);contour.bezierCurveTo(19,68,6,96,3,118)
    contour.lineTo(-3,118);contour.bezierCurveTo(-6,96,-19,68,-19,44);contour.closePath()
    const garden=new T.Mesh(new T.ShapeGeometry(contour),new T.MeshLambertMaterial({color:'#8ba653',side:T.DoubleSide}))
    garden.position.y=.24;garden.rotation.x=-Math.PI/2;garden.scale.y=-s
    garden.receiveShadow=true;group.add(garden)
    b.box(0,.16,s*31,39,.34,30,'#dfd4c4')
    b.add(disc,0,.185,s*40,15,.37,15,'#d8c9b2')
    b.ground(0,s*24,30,.19,'#ad9e90',.385)
    for(const side of [-1,1]){
      // Follow the taper of the lawn and converge at the bus platforms.
      const path=new T.Shape()
      path.moveTo(16,45)
      path.bezierCurveTo(16,67,5.2,92,1,118)
      path.lineTo(2.95,118)
      path.bezierCurveTo(7,92,18.2,67,18.2,45);path.closePath()
      const walk=new T.Mesh(new T.ShapeGeometry(path),new T.MeshLambertMaterial({color:'#e7d8bc',side:T.DoubleSide}))
      walk.rotation.x=-Math.PI/2;walk.scale.set(side,-s,1);walk.position.y=.304;walk.receiveShadow=true
      group.add(walk)
      b.ground(side*5.45,s*75,1.45,26.2,'#d1b582',.33,-s*side*.437)
      b.ground(side*4.86,s*75,1.3,26.1,'#e9c784',.351,s*side*.389)
      for(let j=0;j<16;j++){
        b.crown(side*(3+rng()*(9-j*.47)),.46,(61+j*2.4)*s,1.04,.37,1.21,rng()>.5?'#819643':'#767f39')
      }
      for(let i=0;i<13;i++) {
        const a=i*.111
        b.box(side*15.32*Math.cos(a),.69,s*(40+15.3*Math.sin(a)),.48,.73,1.72,'#c6bcb1',-side*s*a)
      }
      // Raked lighting towers framing the paved forecourts.
      const x=side*15.7,z=s*29
      for(let i=0;i<8;i++){
        b.box(x-side*i*i*.046,1.22+i*1.9,z,.34,2.08,.35,'#afb5ae',0,0,side*i*.046)
        if(i>2){
          b.box(x-side*i*i*.046,1.84+i*1.9,z,.53,.58,1.38,'#485059')
          b.box(x-side*(i*i*.046+.31),1.84+i*1.9,z,.15,.45,1.26,'#efedd8')
        }
      }
    }
    for(let i=0;i<32;i++){
      const x=(rng()-.5)*26,z=s*(18+rng()*23)
      b.box(x,.74,z,.41,.81,.31,'#454949')
      b.box(x,1.42,z,.53,.72,.34,['#d2e5eb','#e08054','#56778d','#ede3ce','#5b5656'][i%5])
      b.oval(x,1.93,z,.19,.23,.2,'#9c6f52')
    }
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
  // Recessed dedication on the south face, represented at flight scale.
  for(let j=0;j<9;j++){
    const y=11.5-j*.28
    b.box(0,y,3.53-y*.022,[2.1,1.8,2.61,2.27,1.75,2.14,2.67,1.47,1.12][j],.09,.026,'#c6baa9')
  }
  b.box(0,0.52,-55.7,19,0.43,4,'#d8ceac')
  hedge(group)

  const flagTex=paint(512,320,c=>{
    c.fillStyle='#66c5fc';c.fillRect(0,0,512,320)
    c.fillStyle='#fff';c.fillRect(0,107,512,106)
    c.fillStyle='#ffb922';c.translate(256,160)
    for(let i=0;i<28;i++){c.rotate(Math.PI/14);c.fillRect(-1.8,-39,3.6,40)}
    c.beginPath();c.arc(0,0,22,0,2*Math.PI);c.fill()
  })
  const flags:T.Mesh<T.PlaneGeometry>[]=[]
  for(const [x,z,h,w] of [[-12,-46,26,10],[906,561,27,12],[978,557.5,36,10]]){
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

