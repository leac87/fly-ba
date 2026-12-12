import * as T from 'three'
import {Batch,paint,random} from './shapes'
import type {Segment} from './ground'
import type {Trackside} from './track'

// Tie spacing is independent of segment length. Each strip shares a repeat
// texture. The rails are solid objects with the correct inside spacing.
function roadbed(gauge:number){
  const map=paint(384,768,c=>{
    const r=random(gauge)
    c.fillStyle='#887e70';c.fillRect(0,0,384,768)
    const rock=['#534f49','#a99d83','#736864','#74665c','#6b6660','#c1b498','#93897a']
    for(let i=0;i<23400;i++){
      c.fillStyle=rock[Math.floor(r()*rock.length)]
      c.fillRect(r()*384,r()*768,1+r()*6,1+r()*5)
    }
    for(let j=0;j<12;j++){
      const y=64*j+19
      c.fillStyle='#524d46';c.fillRect(44,y+3,299,28)
      c.fillStyle=j%3===2?'#a59887':'#afa695';c.fillRect(46,y,292,26)
      c.fillStyle='#ccc4b2';c.fillRect(46,y,292,3)
      c.fillStyle='#7c7367';c.fillRect(46,y+22,292,4)
      for(const k of [-1,1]){
        const x=192+k*(gauge+69)*.054
        c.fillStyle='#554a43';c.fillRect(x-18,y+3,36,20)
        for(const i of [-1,1]){
          c.fillStyle='#927058';c.fillRect(x+11*i-4,y+6,9,14)
          c.fillStyle='#484948';c.fillRect(x+11*i-2,y+10,5,5)
        }
      }
    }
  })
  map.wrapT=T.RepeatWrapping
  return new T.MeshLambertMaterial({map})
}

type Zone={b:Batch;g:T.Group}
export function railBeds(data:Trackside,streets:Segment[],chunk:(x:number,z:number)=>Zone){
  const mats=new Map<number,T.Material>()
  const sheets=new Map<Zone,Map<number,{pos:number[];uv:number[];idx:number[]}>>()
  // Group the crossing streets by cell to avoid planting columns in lanes.
  const bins=new Map<number,Segment[]>()
  const hash=(u:number,v:number)=>u*2000+v
  for(const road of streets){
    const {x,z,dx,dz,length}=road
    const u=x+dx*length,v=z+dz*length
    for(let i=Math.floor((Math.min(x,u)-20)/100);i<=Math.floor((Math.max(x,u)+20)/100);i++){
      for(let j=Math.floor((Math.min(z,v)-20)/100);j<=Math.floor((Math.max(z,v)+20)/100);j++){
        const k=hash(i,j)
        if(!bins.has(k))bins.set(k,[])
        bins.get(k)!.push(road)
      }
    }
  }
  function street(x:number,z:number){
    return bins.get(hash(Math.floor(x/100),Math.floor(z/100)))?.some(r=>{
      const a=x-r.x,b=z-r.z,t=Math.min(r.length,Math.max(0,a*r.dx+b*r.dz))
      return Math.hypot(a-r.dx*t+r.dz*r.center,b-r.dz*t-r.dx*r.center)<r.width*.5+1.53
    })
  }
  for(const path of data.tracks){
    const gauge=path[1],half=(gauge+69)/2000
    let run=0,pier=-18
    for(let j=5;j<path.length;j+=3){
      const x=path[j-3]/10,z=path[j-2]/10,y=path[j-1]/100
      const u=path[j]/10,v=path[j+1]/10,h=path[j+2]/100
      const a=(x+u)*.5,b=(z+v)*.5,H=(h+y)*.5
      const l=Math.hypot(x-u,z-v)
      if(l<.1)continue
      const dx=(u-x)/l,dz=(v-z)/l,yaw=Math.atan2(dx,dz),slope=-Math.atan2(h-y,l)
      const cell=chunk(a,b)
      if(!sheets.has(cell))sheets.set(cell,new Map())
      const group=sheets.get(cell)!
      if(!group.has(gauge))group.set(gauge,{pos:[],uv:[],idx:[]})
      const {pos,uv,idx}=group.get(gauge)!,i=pos.length/3
      const width=gauge===1000?1.54:1.77
      for(const k of [-1,1]){
        pos.push(x+k*dz*width-.038*dx,y-.049,z-k*dx*width-.038*dz,u+k*dz*width+.038*dx,h-.049,v-k*dx*width+.038*dz)
        uv.push((k+1)/2,run/7.56,(k+1)/2,(run+l)/7.56)
        cell.b.box(a+k*dz*half,H+.028,b-k*dx*half,.069,.151,l+.055,'#666563',yaw,slope)
      }
      idx.push(i,i+1,i+2,i+1,i+3,i+2)
      run+=l
      if(H<.485)continue
      const depth=Math.min(1.29,H-.155)
      cell.b.box(a,H-.094-depth/2,b,4.31,depth,l+.143,'#aaa699',yaw,slope)
      for(const k of [-1,1]){
        cell.b.box(a+k*dz*1.984,H-.477,b-k*dx*1.984,.46,1.173,l+.184,'#d1ccc1',yaw,slope)
        cell.b.box(a+k*dz*2.209,H-.44,b-k*dx*2.209,.06,.091,l+.128,'#837f73',yaw,slope)
      }
      if(H>2.2&&run-pier>18&&!street(a,b)){
        cell.b.box(a,(H-1.07)*.5,b,1.365,H-1.092,1.9,'#aaa699',yaw)
        cell.b.box(a,H-1.523,b,3.81,.57,2.04,'#b2ab9e',yaw)
        cell.b.box(a,.412,b,1.72,.883,2.19,'#918e85',yaw)
        pier=run
      }
    }
  }
  for(const [cell,group] of sheets)for(const [gauge,{pos,uv,idx}] of group){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    if(!mats.has(gauge))mats.set(gauge,roadbed(gauge))
    const mesh=new T.Mesh(geo,mats.get(gauge))
    mesh.receiveShadow=true
    cell.g.add(mesh)
  }
}

