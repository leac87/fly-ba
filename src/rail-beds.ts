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

function yardDetail(data:Trackside,chunk:(x:number,z:number)=>Zone){
  const steel='#44494c',tyre='#2d3437'
  for(const [u,v,a] of data.buffers){
    const x=u*.1,z=v*.1,yaw=a*.001,c=Math.cos(yaw),s=Math.sin(yaw)
    const {b}=chunk(x,z)
    for(const k of [-.72,.72]){
      b.box(x+k*c,.851,z-k*s,.167,1.171,.187,steel,yaw)
      b.box(x+k*c+.55*s,.805,z-k*s+.55*c,.14,1.583,.169,steel,yaw,-.834)
    }
    b.box(x,1.351,z,2.281,.367,.25,'#a03c31',yaw)
    b.box(x,1.357,z,.831,.386,.263,'#efe4cb',yaw)
  }
  for(const [id,style,...line] of data.parked){
    const r=random(id+731),car=style===2||style===3
    for(let i=0;i<line.length;i+=3){
      const x=line[i]*.1,z=line[i+1]*.1,a=line[i+2]*.001,c=Math.cos(a),s=Math.sin(a)
      const {b}=chunk(x,z)
      const box=(u:number,y:number,v:number,w:number,h:number,d:number,col:string)=>b.box(x+u*c+v*s,y,z+v*c-u*s,w,h,d,col,a)
      const length=car?18.15:14.07
      box(0,1.277,0,2.688,.381,length,steel)
      for(const k of [-1,1])box(0,.841,k*(length/2-2.32),2.19,.766,3.34,tyre)
      if(car){
        const band=style===2?'#317bb0':'#b77236'
        box(0,2.729,0,2.862,2.616,length,'#cecfc5')
        box(0,4.144,0,2.594,.241,length-.147,'#a9b4b3')
        for(const k of [-1,1]){
          box(0,4.36,k*5.77,1.95,.214,2.6,'#818f94')
          box(k*1.438,2.018,0,.051,.657,length,band)
          for(let j=-5;j<=5;j++)box(k*1.442,3.16,j*1.58,.054,1.071,1.34,'#324853')
        }
      }else{
        const dark=style===1?'#794e3c':style===4?'#787264':'#843f2c'
        const tint=style===0?['#93543d','#944735','#ac6847'][Math.floor(r()*3)]:
          style===1?['#41627b','#ae7456','#8f4939','#888773'][Math.floor(r()*4)]:'#978b6f'
        const h=style===1?2.489:1.816
        box(0,1.443+h/2,0,2.691,h,13.08,tint)
        box(0,1.456+h,0,2.795,.157,13.18,dark)
        if(style!==1)box(0,1.541+h,0,2.414,.056,12.793,'#524942')
        for(let j=-5;j<=5;j++)box(0,1.412+h/2,j*1.232,2.788,h,.113,dark)
      }
    }
  }
}

// Rail inserts follow the direction of each track. A road can have
// several separately mapped crossing nodes in quick succession.
function crossings(data:Trackside,chunk:(x:number,z:number)=>Zone,roads:(x:number,z:number)=>Segment[]){
  const done:{x:number;z:number}[]=[]
  const posts:{x:number;z:number;a:number;gate:boolean}[]=[]
  for(const [X,Z,A,gate] of data.cross){
    const x=X*.1,z=Z*.1,a=A*.001,s=Math.sin(a),c=Math.cos(a)
    let closest=9,best:Segment|undefined
    for(const road of roads(x,z)){
      const {dx,dz,length}=road
      if(Math.abs(s*dz-c*dx)<.48)continue
      const t=Math.max(0,Math.min(length,(x-road.x)*dx+(z-road.z)*dz))
      const dist=Math.hypot(x-road.x-t*dx,z-road.z-t*dz)
      if(dist<closest){closest=dist;best=road}
    }
    if(!best)continue
    const {b}=chunk(x,z),{dx,dz,width,center}=best
    const depth=(width+1.61)/Math.abs(s*dz-c*dx)
    b.box(x,.308,z,3.198,.103,depth,'#645f56',a)
    for(const k of [-1,1])b.box(x+k*1.43*c,.334,z-k*1.43*s,.103,.068,depth,'#8e8877',a)
    for(const k of [-1,1]){
      const right=k*width*.5+center+k*.624
      const yaw=Math.atan2(dx*k,dz*k)
      posts.push({x:x+dz*right+k*dx*5.6,z:z-dx*right+k*dz*5.6,a:yaw,gate:!!gate})
    }
  }
  for(const {x,z,a,gate} of posts){
    if(done.some(p=>Math.hypot(x-p.x,z-p.z)<4.4))continue
    if(data.cross.some(([u,v])=>Math.hypot(x-u*.1,z-v*.1)<3.8))continue
    done.push({x,z})
    const {b}=chunk(x,z)
    const c=Math.cos(a),s=Math.sin(a)
    b.column(x,1.92,z,.063,3.69,'#555958')
    for(const k of [-1,1]){
      b.box(x,3.37,z,1.64,.214,.104,'#b83a2a',a,0,k*.592)
      b.box(x,3.37,z,1.46,.124,.115,'#f2ecdd',a,0,k*.592)
      b.box(x+k*.229*c,2.655,z-k*.229*s,.432,.411,.296,'#303438',a)
      b.oval(x+k*.229*c+s*.165,2.655,z-k*.229*s+c*.165,.133,.133,.044,'#7f2a22',a)
    }
    if(gate){
      const X=x+.478*c,Z=z-.478*s
      b.box(X,.727,Z,.483,1.164,.535,'#777d7a',a)
      for(let j=0;j<9;j++)b.box(X,1.216+j*.557,Z,.117,.561,.092,j%2?'#f2ecdd':'#b44131',a)
    }
  }
}

export function* railBeds(data:Trackside,streets:Segment[],chunk:(x:number,z:number)=>Zone){
  const mats=new Map<number,T.Material>()
  const sheets=new Map<Zone,Map<number,{pos:number[];uv:number[];idx:number[]}>>()
  // Group the crossing streets by cell to avoid planting columns in lanes.
  const bins=new Map<number,Segment[]>()
  const hash=(u:number,v:number)=>u*2000+v
  let built=0
  for(const road of streets){
    if(++built%1400===0)yield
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
  yardDetail(data,chunk)
  if(streets.length)crossings(data,chunk,(x,z)=>bins.get(hash(Math.floor(x/100),Math.floor(z/100)))||[])
  const electric=new Set(data.wire)
  for(const path of data.tracks){
    yield
    const overhead=electric.has(path[0])
    let pole=-20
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
      if(overhead){
        cell.b.box(a,H+5.426,b,.033,.036,l+.047,'#373f40',yaw,slope)
        cell.b.box(a,H+6.209,b,.038,.043,l+.047,'#414849',yaw,slope)
        cell.b.box(a,H+5.808,b,.036,.784,.033,'#565754',yaw)
        if(run-pole>38&&!street(a,b)){
          const X=a+dz*2.479,Z=b-dx*2.479
          cell.b.box(X,H+3.446,Z,.151,6.961,.211,'#595f5f',yaw)
          cell.b.box(a+dz*1.069,H+6.369,b-dx*1.069,2.911,.139,.125,'#646967',yaw)
          cell.b.box(a+dz*1.508,H+5.813,b-dx*1.508,2.279,.075,.103,'#777773',yaw,0,-.483)
          cell.b.box(a+dz*.46,H+5.531,b-dx*.46,1.19,.083,.086,'#656766',yaw)
          pole=run
        }
      }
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
    yield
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

