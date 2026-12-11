import * as T from 'three'
import {type Solid} from './flight'
import {Batch,paint,panel,random} from './shapes'
import {Walls} from './facades'
import {landmarks} from './landmarks'

export type Survey=Record<'buildings'|'park'|'pavement'|'street'|'tree',number[][]>
export async function loadCity():Promise<Survey>{
  const res=await fetch('/city.bin')
  if(!res.ok||!res.body)throw Error('Could not load city survey')
  return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()
}

class Surfaces {
  vertices:number[]=[]
  colors:number[]=[]
  indices:number[]=[]
  polygon(p:T.Vector2[],y:number,color:string){
    const faces=T.ShapeUtils.triangulateShape(p,[])
    const start=this.vertices.length/3,c=new T.Color(color)
    for(const pt of p){
      this.vertices.push(pt.x,y,pt.y)
      this.colors.push(c.r,c.g,c.b)
    }
    for(const [a,b,d] of faces)this.indices.push(start+a,start+d,start+b)
  }
  mount(group:T.Group){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.vertices,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    geo.setIndex(this.indices)
    geo.computeVertexNormals()
    const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
    m.receiveShadow=m.castShadow=true
    group.add(m)
  }
}
function outline(p:number[],start=0){
  const result:T.Vector2[]=[]
  for(let i=start;i<p.length;i+=2)result.push(new T.Vector2(p[i]/2,p[i+1]/2))
  return result
}

const roofs=['#b9a994','#ab9d92','#d1b698','#adb2b1','#d0c4b2','#b27558','#c5bcb2','#bb9c83','#949694','#9b7962']
export function blocks(group:T.Group,b:Batch,solids:Solid[],data:Survey){
  const walls=new Walls(),surfaces=new Surfaces(),rng=random(575)
  const pick=<V>(list:V[])=>list[Math.floor(rng()*list.length)]
  for(const p of data.pavement)surfaces.polygon(outline(p),0.13,'#c3b8a9')
  for(const p of data.park)surfaces.polygon(outline(p),0.255,'#88a953')
  for(const p of data.buildings){
    const h=p[0]*0.5, style=p[1],path=outline(p,2)
    const bounds=new T.Box2().setFromPoints(path),center=bounds.getCenter(new T.Vector2())
    const x=center.x,z=center.y
    const w=bounds.max.x-bounds.min.x,d=bounds.max.y-bounds.min.y
    const area=-T.ShapeUtils.area(path)
    if(area<3)continue
    const detailed=Math.abs(z-Math.min(Math.max(0,x*.55),620))<625&&x>-550
    const tint=0.8+rng()*0.30
    const roof=style>=8&&style<=10?'#9eacb3':pick(roofs)
    surfaces.polygon(path,h,roof)
    solids.push({x,z,w,d,h,rotation:0,outline:p})
    for(let i=0;i<path.length;i++){
      const a=path[i],e=path[(i+1)%path.length]
      const len=a.distanceTo(e)
      if(len<0.2)continue
      const cx=(a.x+e.x)/2, cz=(a.y+e.y)/2
      const ry=Math.atan2(a.y-e.y,e.x-a.x)
      if(h<=4||len<1.25){
        b.box(cx,h/2,cz,len,h,0.16,roof,ry)
        continue
      }
      const columns=Math.ceil(len/42)
      const tiers=Math.ceil(h/55)
      for(let j=0;j<columns;j++){
        const p1=a.clone().lerp(e,j/columns),p2=a.clone().lerp(e,(j+1)/columns)
        for(let k=0;k<tiers;k++)walls.wall(p1.x,p1.y,p2.x,p2.y,h/tiers,style,tint,k*h/tiers)
      }
      if(!detailed||len<5||h<9)continue
      const trim=style>=8&&style<=10?'#a7b9ba':'#eedeca'
      b.box(cx,h+0.1,cz,len+0.36,0.64,0.55,trim,ry)
      if(area>160&&len>9&&h>=15){
        b.box(cx,4,cz,len,0.35,0.85,trim,ry)
        if(style<=3||style===13) b.box(cx,h-1.7,cz,len,0.52,0.57,trim,ry)
        if((style===6||style===5||style===15)&&len>12&&h<55){
          const n=Math.round(h/3.25)
          for(let j=2;j<n;j++)b.box(cx,h*j/n,cz,len,0.32,0.95,trim,ry)
        }
      }
    }
    if(detailed&&area>100&&area/(w*d)>0.64&&h>8){
      const width=Math.min(w*0.38,9),depth=Math.min(d*0.36,9)
      const hh=1.6+rng()*2.4
      b.box(x,h+hh/2,z,width,hh,depth,'#c7baa3')
      b.box(x,h+hh,z,width+0.2,0.26,depth+0.2,'#ece5ce')
      if(rng()<0.35)b.column(x,h+hh+0.83,z,1.42,1.74,pick(['#827d72','#9caba8','#73757b']))
      if(rng()<0.12) b.column(x,h+hh+4,z,0.086,8,'#5b6269')
      if(area>460)for(let j=0;j<3;j++)b.box(x+w*0.28,h+0.66,z-2+j*2.5,1.85,1.25,2,'#cbcabe')
    }
  }
  surfaces.mount(group)
  walls.mount(group)

  for(const [x,z,y,w,angle,title,bg,fg] of [
    [-76,54,47,24,1.22,'Corrientes','#dc2a46','#fff3cb'],
    [-78,-20,36,17,1.18,'BUENOS AIRES','#ffda27','#292c38'],
    [70,-22,36,16,-1.35,'REPÚBLICA','#23517a','#fff7de'],
    [70,20,43,21,-1.83,'OBELISCO','#ee5039','#ffffff'],
    [-85,-103,36,21,1.34,'TEATRO','#1d2b40','#fcc35c']
  ] as const){
    const tex=paint(768,240,c=>{
      c.fillStyle=bg;c.fillRect(0,0,768,240)
      c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
      c.font=title==='Corrientes'?'italic bold 143px Georgia':'900 134px Arial'
      c.fillText(title,384,130,706)
      c.fillRect(30,24,708,4);c.fillRect(30,212,708,4)
    })
    const h=w*0.325
    b.box(x,y,z,w+0.64,h+0.45,0.54,'#344352',angle)
    panel(group,tex,x+0.29*Math.sin(angle),y,z+0.29*Math.cos(angle),w,h,angle,0,true)
    for(const s of [-1,1]) b.box(x+s*w*0.29*Math.cos(angle),y-h*0.72,z-s*w*0.29*Math.sin(angle),0.39,5.8,0.39,'#42505d')
  }
  return landmarks(group,b,solids)
}

