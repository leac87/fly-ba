import {surfaceData,surfaceGeometry,type SurfaceData} from './surface-data'
import * as T from 'three'
import {Surfaces} from './city'
import {use} from './elevations'
import {paint,random} from './shapes'
import type {Batch} from './shapes'
import type {RoofShape} from './roof-profile'
import {roofTriangles} from './roof-mesh'

// Modulate the nine aerial colour classes. The survey records colour,
// not roof construction, so infer the texture from colour and land use.
const slab=0,tile=1,sheet=2
const finish:T.MeshLambertMaterial[]=[]
function roofing(mode:number){
  if(finish[mode])return finish[mode]
  const r=random(10461+mode)
  const tex=paint(512,512,c=>{
    function rect(x:number,y:number,w:number,h:number,value:number){
      c.fillStyle='rgb('+[value,value,value].join(',')+')'
      c.fillRect(x,y,w,h)
    }
    rect(0,0,512,512,232)
    if(mode===tile){
      for(let j=0;j<512;j+=32)for(let i=0;i<512;i+=16){
        const value=Math.round(246-24*r())
        rect(i,j,16,32,value)
        rect(i,j,2,32,value-40)
        rect(i+2,j,2,32,value-15)
        rect(i+6,j,4,32,255)
        rect(i+11,j,3,32,value-24)
        rect(i,j,16,2,139)
        rect(i,j+2,16,2,201)
        rect(i+3,j+30,9,2,254)
      }
    }else if(mode===sheet){
      for(let x=0;x<512;x+=32){
        const value=Math.round(254-r()*24)
        rect(x,0,32,512,value)
        for(let k=0;k<32;k+=8){
          rect(x+k,0,2,512,value-46)
          rect(x+k+3,0,3,512,255)
        }
        for(let y=16;y<512;y+=64){
          rect(x+2,y,2,2,102);rect(x+26,y,2,2,109)
        }
      }
      for(let j=0;j<512;j+=256){
        rect(0,j,512,3,167);rect(0,j+3,512,2,255)
      }
      // Glazed bands over warehouse bays.
      rect(96,45,65,171,126)
      for(let x=99;x<157;x+=20)for(let y=48;y<213;y+=33){
        c.fillStyle=r()<.5?'#a5beca':'#b7d0d7'
        c.fillRect(x,y,18,30)
        rect(x,y+29,18,2,244)
      }
    }else{
      for(let j=0;j<512;j+=64)for(let i=0;i<512;i+=64){
        rect(i,j,64,64,Math.round(251-15*r()))
        rect(i,j,1,64,196);rect(i,j,64,1,196)
      }
      for(let j=0;j<512;j+=256){
        rect(0,j,512,3,153);rect(j,0,3,512,152)
        rect(0,j+3,512,2,255);rect(j+3,0,2,512,255)
      }
      for(let i=0;i<380;i++){
        const x=r()*512,y=r()*512
        const radius=2+r()*Math.min(35,x,y,512-x,512-y)
        const stain=c.createRadialGradient(x,y,0,x,y,radius)
        stain.addColorStop(0,'#5a4d3723');stain.addColorStop(1,'#735f4400')
        c.fillStyle=stain;c.fillRect(x-radius,y-radius,2*radius,2*radius)
      }
      for(let i=0;i<4;i++){
        const x=45+402*r(),y=53+395*r()
        rect(x-3,y-3,21,21,199);rect(x,y,15,15,116)
        for(let j=1;j<15;j+=3)rect(x+j,y,1.5,15,198)
      }
    }
    for(let k=0;k<12586;k++){
      c.fillStyle=k%2?'#56413014':'#ffffff3b'
      c.fillRect(r()*512,r()*512,1.7,1.45)
    }
  })
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  return finish[mode]=new T.MeshLambertMaterial({map:tex,vertexColors:true})
}

// UVs follow the longest roof edge at physical scale, including where
// the manzana runs diagonally. Three shared materials per loaded sector.
export class Roofs{
  private groups=[slab,tile,sheet].map(()=>({surface:new Surfaces(),uv:[] as number[]}))
  hip({points,faces}:RoofShape,height:number,color:string){
    const {surface,uv}=this.groups[tile],tone=new T.Color(color)
    // Duplicate vertices at the fold to retain a crisp face normal. Tile
    // courses run parallel to each eave, even along the returns of an L.
    for(const face of faces){
      const [x,,z]=points[face[0]],[u,,v]=points[face[1]]
      const d=Math.hypot(u-x,v-z),dx=(u-x)/d,dz=(v-z)/d
      const start=surface.vertices.length/3
      for(const n of face){
        const [a,y,b]=points[n]
        surface.vertices.push(a,height+y,b)
        surface.colors.push(tone.r,tone.g,tone.b)
        const cross=(a-x)*dz-(b-z)*dx
        uv.push(((a-x)*dx+(b-z)*dz)/6.4,Math.hypot(cross,y)/6.4)
      }
      for(const [a,b,c] of roofTriangles(points,face))surface.indices.push(start+a,start+c,start+b)
    }
  }
  add(path:T.Vector2[],height:number,color:string,kind:number,sample:number,holes?:T.Vector2[][]){
    let span=0,dx=1,dz=0
    for(let i=0,j=path.length-1;i<path.length;j=i++){
      const x=path[i].x-path[j].x,z=path[i].y-path[j].y
      const length=x*x+z*z
      if(length>span){dx=x;dz=z;span=length}
    }
    const mode=kind===use.industry&&span>=144?sheet:sample===1&&height<24?tile:slab
    const {surface,uv}=this.groups[mode]
    surface.polygon(path,height,color,holes)
    const scale=1/(Math.sqrt(span||1)*(mode===sheet?16:mode===tile?6.4:9.6))
    for(const p of path)uv.push((p.x*dx+p.y*dz)*scale,(p.y*dx-p.x*dz)*scale)
    if(holes)for(const ring of holes)for(const p of ring)uv.push((p.x*dx+p.y*dz)*scale,(p.y*dx-p.x*dz)*scale)
  }
  pack(){
    return this.groups.map(({surface,uv})=>surface.indices.length?
      surfaceData(surface.vertices,surface.colors,uv,surface.indices):null)
  }
  static mount(g:T.Group,founded:boolean,parts:(SurfaceData|null)[]){
    parts.forEach((part,mode)=>{
      if(!part)return
      const mesh=new T.Mesh(surfaceGeometry(part),roofing(mode))
      mesh.receiveShadow=mesh.castShadow=true
      mesh.userData.unique=true
      mesh.userData.founded=founded
      g.add(mesh)
    })
  }
}

// Timber fascia, gutters and ceramic ridge caps. The renderer batches
// these with the other close details instead of allocating per-house meshes.
export function tileTrim(b:Batch,{points,faces,ridgeColor}:RoofShape,h:number){
  const cap=ridgeColor??'#c87852'
  for(const f of faces){
    const [x,,z]=points[f[0]],[u,,v]=points[f[1]]
    const d=Math.hypot(u-x,v-z),yaw=Math.atan2(z-v,u-x)
    b.box((x+u)/2,h-.032,(z+v)/2,d+.04,.143,.166,ridgeColor??'#724434',yaw)
    if(d>=1.25)b.box((x+u)/2-(v-z)/d*.091,h-.069,(z+v)/2+(u-x)/d*.091,d,.082,.113,'#877e70',yaw)
    for(let i=0;i<f.length;i++){
      const j=f[(i+1)%f.length]
      if(f[i]>j||i===0)continue
      const [x,y,z]=points[f[i]],[u,t,v]=points[j]
      const l=Math.hypot(x-u,z-v)
      if(l<.24)continue
      b.box((x+u)/2,h+(y+t)/2+.035,(z+v)/2,Math.hypot(l,t-y)+.056,.112,.167,
        cap,Math.atan2(z-v,u-x),0,Math.atan2(t-y,l))
    }
  }
}
