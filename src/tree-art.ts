import * as T from 'three'
import {paint,random,type Batch} from './shapes.ts'

// All groves use the same bark and leaf sheets. Leaves are cut out in the
// depth pass as well as in the colour pass. No camera-facing planes.
type Ctx=CanvasRenderingContext2D
function brush(c:Ctx){
  const oval=(x:number,y:number,w:number,h:number,a:number,style:string)=>{
    c.fillStyle=style;c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fill()
  }
  const line=(x:number,y:number,u:number,v:number,w:number,color:string)=>{
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  return {oval,line}
}

export function barkSheet(c:Ctx){
  const rand=random(10191),{line,oval}=brush(c)
  for(let t=0;t<4;t++){
    c.save();c.translate(t*192,0);c.beginPath();c.rect(0,0,192,768);c.clip()
    c.fillStyle=['#ebe7e1','#e5e1d6','#ece9dc','#e5dbcf'][t]
    c.fillRect(0,0,192,768)
    if(t===1){
      // Pale, flaking plate-like patches on plátanos.
      const notes=['#fff9e5','#dcdcc2','#f4ebc8','#908d78','#bcb297','#fcf9eb']
      for(let i=0;i<342;i++){
        let x=rand()*192,y=rand()*768
        const r=rand()*12+2,note=notes[Math.floor(rand()*6)]
        for(let j=0;j<5;j++){
          oval(x,y,r,r*1.28,rand()*3,note)
          x+=(rand()-.5)*r*1.9;y-=rand()*r
        }
      }
    }else if(t===2){
      for(let k=0;k<465;k++){
        const x=rand()*192,y=rand()*768
        oval(x,y,2,1.7,0,'#695f4d')
        oval(x,y-1,1.45,.75,0,'#f7f2b5')
      }
    }else if(t===3){
      for(let i=0;i<56;i++){
        const y=i*14
        line(-1,y,193,y,2.4,'#726455')
        line(-1,y+2,193,y+2,1.76,'#fffaea')
        for(let k=-1;k<13;k++){
          const x=(k+.5*(i%2))*16
          line(x,y+1,x+8,y+13,1.2,'#978779')
          line(x+16,y+1,x+8,y+13,1.3,'#978779')
        }
      }
    }
    for(let i=0;i<(t===0?850:152);i++){
      let x=rand()*192,y=rand()*810-21
      const d=4+rand()*(t===0?27:11),w=rand()*2+.26
      for(let k=0;k<4;k++){
        const a=x+rand()*4-2
        line(x+w,y,a+w,y+d,w,'#fff9df7a')
        line(x,y,a,y+d,w,t===0?'#55463a61':'#5b4f402e')
        x=a;y+=d
      }
    }
    for(let j=0;j<1850;j++){
      c.fillStyle=rand()<.6?'#32291d42':'#fffdf063'
      c.fillRect(rand()*192,rand()*768,.48+rand(),rand()*3.6)
    }
    c.restore()
  }
}

export function leafSheet(c:Ctx){
  const rand=random(45023),{oval,line}=brush(c)
  c.lineCap='round'
  // A folded spray of small peripheral limbs. Keep the outermost leaf
  // clusters discrete, with some open sky between the branch tips.
  for(let k=0;k<15;k++){
    const theta=k*2.399+.21*rand(),r=k<4?.44:.86+rand()*.14
    const x=255+181*r*Math.sin(theta),y=254+181*r*Math.cos(theta)
    line(256,363,x,y,4.5,'#6e614aff')
    line(256,363,x,y,1.55,'#cab17f')
    for(let n=0;n<14;n++){
      const phi=n*2.399+rand()*.77,d=rand()*40
      const u=x+d*Math.sin(phi),v=y+d*Math.cos(phi)
      line(x,y,u,v,1.43,'#92845f')
      const value=Math.floor(149+41*rand()+45*(1-v/512))
      oval(u,v,12+rand()*16,12+rand()*11,rand()*3,'rgb('+value+','+value+','+Math.round(value*.89)+')')
      for(let j=0;j<20;j++){
        const a=rand()*6.28,l=rand()*30
        const X=u+Math.sin(a)*l,Y=v+Math.cos(a)*l
        const light=rand()-.27
        oval(X,Y,rand()*6.1+3.6,rand()*2.72+2.23,a+rand(),light<0?'#686d5dba':light<.38?'#d8e4c8':'#fffce9')
      }
    }
  }
  // Two palm fronds. One continuous rachis with long, spaced leaflets
  // and one fan blade split into radial fingers.
  c.save();c.translate(512,0)
  for(let k=0;k<51;k++){
    const f=k/51,y=459-f*445,r=(.29+.71*Math.sin(Math.PI*f))*(103-36*f)
    for(const side of [-1,1]){
      const d=r*(.76+rand()*.24)
      c.fillStyle=k%2?'#f9f9de':'#ccd99b'
      c.beginPath();c.moveTo(127,y);c.quadraticCurveTo(128+side*d*.6,y-25,128+side*d,y-50+rand()*17)
      c.quadraticCurveTo(128+side*d*.72,y-16,127,y+10);c.fill()
    }
  }
  line(128,511,128,6,4.4,'#e0ce86')
  c.translate(256,0)
  line(127,512,128,226,6,'#dfcf8c')
  for(let i=-18;i<=18;i++){
    const theta=i*.077,r=201+rand()*23
    c.fillStyle=i%2?'#fffbc6':'#ced89f'
    c.beginPath();c.moveTo(128,255)
    for(const [a,d] of [[theta-.069,r*.77],[theta,r],[theta+.048,r*.65]]){
      c.lineTo(128+Math.sin(a)*d*.54,250-Math.cos(a)*d)
    }
    c.fill()
  }
  c.restore()
}

// Fold each fan of twigs in three dimensions. The fourth surface closes
// the horizontal view through a crown when climbing or looking down.
function branchMesh(){
  const xyz:number[]=[],uv:number[]=[],faces:number[]=[]
  for(let j=0;j<4;j++){
    const alpha=j*1.047,sa=Math.sin(alpha),ca=Math.cos(alpha)
    const start=xyz.length/3
    for(const [u,v] of [[-1,1],[1,1],[1,-1],[-1,-1],[0,0]]){
      const d=u===0?.32:-.11
      if(j===3)xyz.push(u*.97,d+.21*v,v)
      else xyz.push(u*ca+sa*d,v*.915+u*.085,-u*sa+ca*d)
      uv.push((.5+.499*u)*.5,.5+.499*v)
    }
    for(let k=0;k<4;k++)faces.push(start+4,start+(k+1)%4,start+k)
  }
  return sheetMesh(xyz,uv,faces)
}
function palmMesh(fan:boolean){
  const xyz:number[]=[],uv:number[]=[],faces:number[]=[]
  for(let j=0;j<=5;j++){
    const t=j/5
    for(const s of [-1,1]){
      xyz.push(s,t*(1.42-1.57*t),t)
      uv.push((fan?.875:.625)+s*.124,.002+t*.996)
    }
    const i=j*2
    if(j)faces.push(i-2,i,i-1,i-1,i,i+1)
  }
  return sheetMesh(xyz,uv,faces)
}
function sheetMesh(xyz:number[],uv:number[],faces:number[]){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}

function stemShape(slot:number,shape:number[][],sides:number){
  const xyz:number[]=[],uv:number[]=[],faces:number[]=[]
  for(const [j,[y,r]] of shape.entries()){
    for(let k=0;k<=sides;k++){
      const angle=k*2*Math.PI/sides
      xyz.push(r*Math.sin(angle),y,r*Math.cos(angle))
      uv.push((slot+.026+.948*k/sides)/4,y)
      const i=xyz.length/3-1
      if(j&&k)faces.push(i-sides-2,i-sides-1,i,i-sides-2,i,i-1)
    }
  }
  return sheetMesh(xyz,uv,faces)
}
const taper=[[0,1.22],[.15,1.02],[.59,.79],[1,.43]]
export const trunks=[
  stemShape(0,taper,7),stemShape(1,taper,8),
  stemShape(2,[[0,1.03],[.17,1.25],[.4,1.44],[.69,.94],[1,.56]],9),
  stemShape(3,[[0,1.21],[.2,1],[1,.72]],8)
]
export const twigs=branchMesh(),fanPalm=palmMesh(true),pinnatePalm=palmMesh(false)
let bark:T.MeshLambertMaterial|undefined,foliage:T.MeshLambertMaterial|undefined
export function trunkMaterial(){
  return bark??=new T.MeshLambertMaterial({map:paint(768,768,barkSheet),side:T.DoubleSide})
}
export function sprayMaterial(){
  return foliage??=new T.MeshLambertMaterial({map:paint(1024,512,leafSheet),side:T.DoubleSide,alphaTest:.37})
}

// A planter follows the slab under it. Share the existing leaf texture,
// but never apply the terrain displacement shader a second time.
let planted:T.MeshLambertMaterial|undefined
export function sprig(b:Batch,x:number,y:number,z:number,w:number,h:number,d:number,color:string,a:number){
  if(!planted){
    // The headless frontage audits collect transforms without a canvas.
    const map=typeof document==='undefined'?null:sprayMaterial().map
    planted=new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.37})
    planted.userData.founded=true
  }
  b.add(twigs,x,y,z,w,h,d,color,a,0,0,planted)
}
