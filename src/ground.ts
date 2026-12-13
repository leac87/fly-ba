import * as T from 'three'
import {complete} from './stream-work'
import {julioAsphalt,julioPavement} from './nueve'
import {diagonalCrossing} from './diagonal'
import type {Atlas} from './atlas'
import {refineGrade} from './grade'
import {playfields} from './fields'
import {cutouts,roofFaces} from './cutouts'
import {motorNetwork,viaducts} from './viaducts'
import type {Excavation} from './excavation'
import {parkedCar} from './parked'
import {trafficLane} from './bus-service'
import {sector} from './survey'
import {roadProfile,type Profile} from './roadProfile'
import {joinedProfiles,junctionTrim,type Arm} from './road-joins'
import paths from './path-curbs.json'
import {eachBank} from './estuary'
import {cabildoCrossing} from './belgrano'
import {boedoSidewalk,pavementDetail,sidewalkStyle} from './vereda'
import {fitTreeBeds,treeBedArt,type TreeBed} from './tree-beds'
import {Batch,random,paint} from './shapes'

const pi=Math.PI
const pavement:Record<number,Record<number,number[]>>=paths
// Closed centre lines, unlike the survey's other athletics surfaces.
// The Rosedal and Plaza Irlanda paths must leave their gardens visible.
const circuits:Record<number,[number,string,number]>={
  990:[3.31,'#ce885d',1],862:[2.63,'#ad9f88',1],
  1474:[7.32,'#b97259',6],13:[6.26,'#a09f97',1],
  1852:[2.45,'#b67558',2],1957:[2.37,'#b87a5b',2]
}
export type Segment=Profile & {crossStart:number;crossEnd:number;x:number;z:number;dx:number;dz:number;length:number;id:number;type:number;dir:number;cycle:number;first:boolean;last:boolean;number:number;endNumber:number;lightAtStart:boolean;lightAtEnd:boolean}

let treeSheet:T.Texture|undefined
export function treeBedTexture(){
  return treeSheet??=paint(768,512,c=>treeBedArt(c,random(1691)))
}

// Use the dominant edge of each block to orient the paving joints.
// Encoded channels carry asphalt grain, sidewalk tile and natural variation.
function paving(){
  const noise=random(1520)
  const tex=paint(512,512,c=>{
    const pixels=c.createImageData(512,512)
    const tiles=Array.from({length:256},()=>noise()*20)
    for(let j=0;j<512;j++)for(let i=0;i<512;i++){
      const k=(j*512+i)*4
      const t=tiles[(j>>5)*16+(i>>5)]
      const u=i%32,v=j%32
      const d=Math.min(u,v)
      const grain=(noise()+noise()+noise()-1.5)*27
      pixels.data[k]=195+grain+(noise()>.997?45:0)
      pixels.data[k+1]=(d===0?122:d===1?165:d===2?235:u%8===0||v%8===0?182:207)-t+grain*.4
      pixels.data[k+2]=194+grain*.86+12*Math.cos(i*pi/32)*Math.sin(j*pi/32)
      pixels.data[k+3]=255
    }
    c.putImageData(pixels,0,0)
  },true)
  tex.colorSpace=T.NoColorSpace
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  // RGB packs three seamless paving patterns at a common 6.4 m repeat.
  // The sett rows are offset by half a stone on alternate courses.
  const stones=paint(1024,1024,c=>{
    const pixels=c.createImageData(1024,1024)
    const tones=Array.from({length:48*32},()=>noise()*51)
    for(let j=0;j<1024;j++)for(let i=0;i<1024;i++){
      const k=(j*1024+i)*4,grain=(noise()+noise()-1)*21
      const y=Math.floor(j/16),x=(i+(y%2)*16)%1024
      const u=x%32,v=j%16
      const edge=Math.min(u,31-u,v,15-v)
      const tone=tones[y%48*32+Math.floor(x/32)]+grain
      pixels.data[k]=edge<1?112+grain:edge<2?(u<2||v<2?216:142)+.5*tone:164+tone
      pixels.data[k+1]=(i%512<3||j%512<3?116:i%512<5||j%512<5?225:185+8*Math.floor(i/512))+grain
      pixels.data[k+2]=(Math.min(i%32,j%32)<2?112:i%8===0||j%8===0?165:194)+grain*.65
      pixels.data[k+3]=255
    }
    c.putImageData(pixels,0,0)
  },true)
  stones.colorSpace=T.NoColorSpace
  stones.wrapS=stones.wrapT=T.RepeatWrapping
  stones.anisotropy=4
  const beds=treeBedTexture()
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:tex})
  const poolClock={value:0}
  mat.onBeforeRender=()=>{poolClock.value=performance.now()*.001}
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float finish; varying float surface;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsurface=finish;')
    shader.uniforms.pavingBlocks={value:stones}
    shader.uniforms.treePits={value:beds}
    shader.uniforms.poolClock=poolClock
    shader.fragmentShader='uniform float poolClock; uniform sampler2D pavingBlocks; uniform sampler2D treePits; varying float surface;\n'+pavementDetail+'\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 grain = texture2D(map,vMapUv).rgb;
      vec2 grainWidth=fwidth(vMapUv);
      float texel = surface < 0.5 ? grain.r : (surface < 1.5 ? grain.g : grain.b);
      if(surface>12.5){
        // Lawn tones at three scales. Use world UVs across adjacent plots.
        vec2 p=vMapUv;
        float clumps=texture2D(map,p*.156).b-.76;
        float patches=texture2D(map,p*.041+vec2(.31,.47)).b-.76;
        texel=.747+(grain.b-.76)*.84+clumps*1.33+patches*1.69;
        diffuseColor.rgb*=1.+vec3(1.7,.48,-1.2)*patches;
      }else if(surface>11.5){
        // Buff aggregate with stone edging on the narrow footpaths.
        // Use one strip and fade the joints before they alias in flight.
        vec2 p=vMapUv*6.4,aa=grainWidth*6.4;
        float inset=.95-abs(p.y);
        float rim=1.-smoothstep(.122-aa.y,.126+aa.y,inset);
        float seam=abs(fract(p.x/.78+.5)-.5)*.78;
        float joint=1.-smoothstep(.006,.015+aa.x,seam);
        float nearWeight=1.-smoothstep(.016,.126,max(aa.x,aa.y));
        texel=.755+(grain.r-.76)*.91+rim*(.066-joint*.29*nearWeight);
        texel-=.22*nearWeight*(1.-smoothstep(.004,.015+aa.y,abs(inset-.125)));
      }else if(surface>10.5){
        diffuseColor.rgb*=texture2D(treePits,vMapUv).rgb;
        texel=.76;
      }else if(surface>7.5||abs(surface-1.)<.5||abs(surface-5.)<.5){
        texel=.76;
        if(dot(vViewPosition,vViewPosition)<6400.){
          float weight=1.-smoothstep(41.,80.,length(vViewPosition));
          texel=mix(.76,vereda(vMapUv,surface,grain,grainWidth),weight);
        }
      }else if(surface>6.5){
        float cut=sin(vMapUv.x*3.53);
        float bands=smoothstep(-.12,.12,cut)-.5;
        texel=.76+.36*(grain.b-.76)+.116*bands*(1.-smoothstep(350.,1250.,length(vViewPosition)));
      }else if(surface>5.5){
        // Two waves riding over a tiled floor. Fade the fine bright
        // crests before they turn into flicker at cruising altitude.
        vec2 uv=vMapUv*6.4;
        float t=poolClock;
        vec2 ripple=sin(uv*vec2(6.1,8.3)+uv.yx*2.4+vec2(t,-t)*1.2);
        vec2 crossWave=cos(uv*vec2(11.3,7.7)-uv.yx*6.4+1.3*ripple.yx+vec2(-t,t)*.74);
        float web=1.-smoothstep(.03,.29,abs(.5*ripple.x+.6*crossWave.y+.37*crossWave.x));
        float fade=1.-smoothstep(36.,186.,length(vViewPosition));
        texel=.747+grain.b*.023+fade*(.19*web+.043*crossWave.x+.037*ripple.y-.032);
        diffuseColor.rgb+=vec3(.021,.037,.038)*max(0.,1.-normalize(vViewPosition).y);
      }else if(surface>2.5){
        vec3 paving = texture2D(pavingBlocks,vMapUv).rgb;
        texel=surface<3.5?paving.r:surface<4.5?paving.g:paving.b;
      }
      diffuseColor.rgb *= 1.0 + (texel-.76) * (surface>2.5?1.37:surface < 1.5 ? 1.2 : .62);
    `)
  }
  return mat
}

// Triangulate once, grouped into chunks so the frustum excludes distant districts.
export class Sheet{
  points:number[]=[]
  colors:number[]=[]
  faces:number[]=[]
  uv:number[]=[]
  finish:number[]=[]
  dx=1;dz=0;pattern=0
  tint=new T.Color()
  vertex(x:number,z:number,y:number){
    this.points.push(x,y,z)
    this.uv.push((x*this.dx+z*this.dz)*.15625,(z*this.dx-x*this.dz)*.15625)
    this.finish.push(this.pattern)
    this.colors.push(this.tint.r,this.tint.g,this.tint.b)
  }
  polygon(coords:number[],height:number,color:string,scale=.5,finish?:number,islands?:number[][]){
    if(coords.length<6)return
    const pts:T.Vector2[]=[]
    this.pattern=finish??(height===.102?1:2)
    let longest=0
    this.dx=1;this.dz=0
    if(this.pattern===1||this.pattern===5||this.pattern>=7&&this.pattern!==13)for(let k=0,j=coords.length-2;k<coords.length;j=k,k+=2){
      const dx=coords[k]-coords[j],dz=coords[k+1]-coords[j+1]
      const len=Math.hypot(dx,dz)
      if(len>longest){longest=len;this.dx=dx/len;this.dz=dz/len}
    }
    this.tint.set(color)
    const start=this.points.length/3
    for(let j=0;j<coords.length;j+=2){
      const x=coords[j]*scale,z=coords[j+1]*scale
      pts.push(new T.Vector2(x,z))
      this.vertex(x,z,height)
    }
    const holes=islands?cutouts(islands,.25):[]
    for(const ring of holes)for(const p of ring)this.vertex(p.x,p.y,height)
    for(const [a,b,c] of roofFaces(pts,holes))this.faces.push(start+a,start+c,start+b)
  }
  strip(x:number,z:number,u:number,v:number,w:number,height:number,color:string,finish?:number,
    near?:number[],far?:number[]){
    const len=Math.hypot(u-x,v-z)
    if(len<.15)return
    this.pattern=finish??(color==='#c5b4a4'||color==='#d8c9b0'?1:0)
    this.dx=(u-x)/len;this.dz=(v-z)/len
    this.tint.set(color)
    const start=this.points.length/3
    const a=(v-z)/len*w/2,b=(x-u)/len*w/2
    // Seed long narrow ribbons with regular cross-sections. Refining
    // their two original diagonals would create very thin triangles.
    const n=len>57&&w<32?Math.ceil(len/44):1
    // The road centre line extends 85 cm beyond each survey endpoint.
    // At a slant the two edges reach the avenue at different distances.
    const t0=near?near[0]+.85:0,t1=near?near[1]+.85:0
    const t2=far?far[1]+.85:0,t3=far?far[0]+.85:0
    this.vertex(x-a+t0*this.dx,z-b+t0*this.dz,height)
    this.vertex(x+a+t1*this.dx,z+b+t1*this.dz,height)
    for(let i=1;i<=n;i++){
      const cx=x+(u-x)*i/n,cz=z+(v-z)*i/n,j=start+2*i
      const l=t0-(t0+t2)*i/n,r=t1-(t1+t3)*i/n
      this.vertex(cx-a+l*this.dx,cz-b+l*this.dz,height)
      this.vertex(cx+a+r*this.dx,cz+b+r*this.dz,height)
      this.faces.push(j-2,j+1,j-1,j-2,j,j+1)
    }
    if(this.pattern===12)for(let i=0;i<=n;i++){
      this.uv[2*start+4*i+1]=w/12.8
      this.uv[2*start+4*i+3]=-w/12.8
    }
  }
  bed({x,z,dx,dz,w,d,variant,level}:TreeBed){
    const y=level===2 ? .358 : .261
    this.pattern=11
    this.tint.set('#ffffff')
    const base=this.points.length/3
    const corners=[[-1,-1],[-1,1],[1,1],[1,-1]]
    for(const [u,v] of corners){
      this.vertex(x+(w*dx*u-d*dz*v)/2,z+(w*dz*u+d*dx*v)/2,y)
      this.uv[this.uv.length-2]=(variant%3+.5+.492*u)/3
      this.uv[this.uv.length-1]=1-(Math.floor(variant/3)+.5+.492*v)/2
    }
    this.faces.push(base,base+1,base+2,base,base+2,base+3)
    // Raised planteras get a vertical concrete edge. For a recessed pit
    // only draw the shadow line, leaving the solid pavement underneath.
    if(level===1||!level)return
    this.pattern=0
    this.tint.set(level===2?'#8c8176':'#463929')
    for(let n=0;n<4;n++){
      const k=this.points.length/3
      for(const [j,step] of [[n,0],[n+1,0],[n+1,1],[n,1]]){
        const [u,v]=corners[j%4]
        const scale=level===2 ? 1 : step ? .783 : .887
        this.vertex(x+scale*(w*dx*u-d*dz*v)/2,z+scale*(w*dz*u+d*dx*v)/2,
          level===2?(step?y:.226):y+.005)
      }
      this.faces.push(k,k+1,k+3,k+1,k+2,k+3)
    }
  }
  mesh(mat:T.Material){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.points,3))
    // Pavement uses a fixed palette, unit normals and byte-sized finish IDs.
    // Keep world coordinates and the continuous paving UVs at full precision.
    const rgb=new Uint8Array(this.colors.length)
    for(let i=0;i<rgb.length;i++)rgb[i]=Math.round(this.colors[i]*255)
    g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('finish',new T.Uint8BufferAttribute(this.finish,1))
    g.setIndex(this.faces)
    g.computeVertexNormals()
    const normals=g.getAttribute('normal').array
    const packed=new Int8Array(normals.length)
    for(let i=0;i<packed.length;i++)packed[i]=Math.round(normals[i]*127)
    g.setAttribute('normal',new T.BufferAttribute(packed,3,true))
    const mesh=new T.Mesh(g,mat)
    mesh.receiveShadow=true
    return mesh
  }
}

let pavementMaterial:T.MeshLambertMaterial|undefined
export function mountPaving(parent:T.Group,sheet:Sheet){
  if(!sheet.points.length)return
  const mesh=sheet.mesh(pavementMaterial??=paving())
  mesh.userData.unique=true
  parent.add(mesh)
}
export function sidewalkEnabled(p:number[]){
  const x=p[0]*.1,z=p[1]*.1
  return !(julioPavement(x,z,2)||cabildoCrossing(x,z))
}
export function raisedSidewalks(parent:T.Group,walks:number[][],cuts?:Excavation,grid?:Atlas['elevation'],trees:number[][]=[],inlets?:import('./inlets').Inlet[]){
  if(!walks?.length)return
  const sheet=new Sheet()
  const streets:number[][]=[]
  for(const p of walks){
    if(!sidewalkEnabled(p))continue
    streets.push(p)
    const boedo=boedoSidewalk(p)
    if(boedo){
      sheet.polygon(boedo.tiles,.239,'#9b6959',.1,8)
      sheet.polygon(boedo.curb,.239,'#a7a39d',.1,5)
    }else{
      const {tint,finish}=sidewalkStyle(p[0],p[1])
      sheet.polygon(p,.239,tint,.1,finish)
    }
    // Joined slabs at sidewalk height with a worn border, vertical curb
    // faces and a thin gutter that follows the survey's corner radii.
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const x=p[j]/10,z=p[j+1]/10,u=p[i]/10,v=p[i+1]/10
      const length=Math.hypot(x-u,z-v)
      if(length<.12)continue
      const id=sheet.points.length/3
      sheet.pattern=0
      sheet.tint.set('#898479')
      sheet.vertex(x,z,.053);sheet.vertex(u,v,.053)
      sheet.vertex(u,v,.239);sheet.vertex(x,z,.239)
      sheet.faces.push(id,id+1,id+2,id,id+2,id+3)
      sheet.strip(x,z,u,v,.104,.244,'#aca497')
    }
  }
  fitTreeBeds(streets,trees,bed=>sheet.bed(bed),inlets)
  if(sheet.points.length){
    cuts?.apply(sheet)
    if(grid)refineGrade(sheet,grid)
    mountPaving(parent,sheet)
  }
}

export function terrain(group:T.Group,data:Atlas,local=false){
  return complete(terrainSteps(group,data,local))
}
export function* terrainSteps(group:T.Group,data:Atlas,local=false){
  const sheets=new Map<number,Sheet>()
  const streets=new Map<string,Segment[]>()
  const sheet=(x:number,z:number)=>{
    const id=Math.floor(x/768)*100+Math.floor(z/768)
    if(!sheets.has(id))sheets.set(id,new Sheet())
    return sheets.get(id)!
  }
  const motor=motorNetwork(data)
  yield
  if(!local)viaducts(group,data)
  yield
  // Local tiles allow the open cuts to continue through the backing surface
  // while keeping the covered portions of the tunnels intact.
  const base=new Sheet()
  const backing=new Map<number,Sheet>()
  function floor(x:number,z:number,w:number,d:number){
    let part=base
    if(w===384&&d===384){
      const key=Math.floor(x/2304)*100+Math.floor(z/2304)
      if(!backing.has(key))backing.set(key,new Sheet())
      part=backing.get(key)!
    }
    part.polygon([x,z,x+w,z,x+w,z+d,x,z+d],-.45,'#687176',1,0)
  }
  const minX=-16128,maxX=4992,minZ=-10368,maxZ=12672
  if(local)floor(-2304,-2304,4608,4608)
  else{
    floor(-36000,-31000,62000,31000+minZ)
    floor(-36000,maxZ,62000,31000-maxZ)
    floor(-36000,minZ,36000+minX,maxZ-minZ)
    floor(maxX,minZ,26000-maxX,maxZ-minZ)
    for(let x=minX;x<maxX;x+=384)for(let z=minZ;z<maxZ;z+=384)floor(x,z,384,384)
  }
  // Include the 9 de Julio backing on the same cut pass as the sidewalks.
  for(let x=-90;x<66;x+=12)for(let z=-1212;z<1779;z+=12)
    sheet(x,z).strip(x+6,z,x+6,Math.min(1779,z+12),12,-.03,'#59636b')
  julioAsphalt((p,y,tint)=>sheet(p[0],p[1]).polygon(p,y,tint,1,0))
  // Roads and land use immediately outside the municipal survey. The
  // shore and the surveyed city remain above this contextual layer.
  for(const [kind,...path] of data.fringe?.areas||[]){
    const color=['#a49c8c','#87a064','#577f83','#a5a29b'][kind]
    sheet(path[0]/2,path[1]/2).polygon(path,[-.094,.027,.072,-.07][kind],color)
  }
  for(const [width,...path] of data.fringe?.paths||[]){
    const rail=width===36
    for(let i=2;i<path.length;i+=2){
      const x=path[i-2]/2,z=path[i-1]/2,u=path[i]/2,v=path[i+1]/2
      const batch=sheet(x,z)
      if(!rail)batch.strip(x,z,u,v,width/10+5.3,.032,'#afa799',1)
      batch.strip(x,z,u,v,width/10,rail?.091:.064,rail?'#857864':'#626668')
    }
  }
  yield
  const port=data.port,submerged=new Set(port?.ways),basins=new Set(port?.areas)
  if(port)eachBank(port,(x,z,u,v,kind)=>{
    const strip=sheet(x,z)
    const l=Math.hypot(u-x,v-z)
    if(l<.2)return
    const dx=(u-x)/l,dz=(v-z)/l
    // Offset the cap onto land so the water stays open. Leave natural
    // coastline and the western river bends without a concrete curb.
    if(!kind)return
    strip.strip(x+dz*.324,z-dx*.324,u+dz*.324,v-dx*.324,.886,.413,kind===1?'#bfa987':'#928c7e',2)
    strip.strip(x-dz*.13,z+dx*.13,u-dz*.13,v+dx*.13,.248,.393,'#474a3c',0)
    if(kind===1)strip.strip(x+dz*1.736,z-dx*1.736,u+dz*1.736,v-dx*1.736,3.52,.242,'#a59582',3)
  })
  // La Plata's shore includes dock basins and the irregular edges of the reserve.
  for(const [way,[kind,...p]] of data.ways.entries()){
    if(kind==='rail'&&data.trackside)continue
    if(motor.minor.has(way)||submerged.has(way)||port&&kind==='shore')continue
    if(kind==='shore'){
      sheet(0,0).polygon([...p,-24000,-36000,47000,-36000,47000,35000],-.18,'#669ba7')
      continue
    }
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2]/2,z=p[i-1]/2,u=p[i]/2,v=p[i+1]/2
      if(julioPavement(x,z))continue
      const s=sheet(x,z)
      if(kind==='rail'){
        s.strip(x,z,u,v,3.5,.29,'#938b7c')
        const d=Math.hypot(x-u,z-v)
        if(d>0)for(const k of [-.76,.76]){
          const dx=(v-z)*k/d,dz=(x-u)*k/d
          s.strip(x+dx,z+dz,u+dx,v+dz,.21,.313,'#524d48')
        }
      }else if(kind==='bridge')s.strip(x,z,u,v,9,.65,'#64676a')
      else if(kind==='cycleway')s.strip(x,z,u,v,2.4,.242,'#7f9882')
      else if(kind==='path'||kind==='pedestrian'){
        const intervals=kind==='path'?pavement[way]?.[i]:undefined
        if(!intervals)s.strip(x,z,u,v,kind==='path'?1.9:5,.27,'#d8c9b0',kind==='path'?12:1)
        else for(let j=0;j<intervals.length;j+=2){
          const a=intervals[j]/10000,b=intervals[j+1]/10000
          s.strip(x+(u-x)*a,z+(v-z)*a,x+(u-x)*b,z+(v-z)*b,1.9,.27,'#d8c9b0',12)
        }
      }
      else if(kind==='river')s.strip(x,z,u,v,16,.324,'#547b7b')
    }
  }
  // Narrow backing strips on mapped routes outside the survey carriageway.
  // Only crossings of the park layer need to render above road height.
  for(const [t,x,z,u,v] of data.busways||[]){
    if(julioPavement((x+u)/20,(z+v)/20))continue
    const length=Math.hypot(x-u,z-v)
    const dx=.73*(u-x)/length,dz=.73*(v-z)/length
    sheet(x/10,z/10).strip(x/10-dx,z/10-dz,u/10+dx,v/10+dz,3.59,t===2?.194:.114,'#5c636a',0)
  }
  // The Riachuelo and port basins are multipolygon relations. Their outlines
  // are independent of the narrow linear waterways in the street layer.
  if(!port)for(const [id,...ring] of data.motor?.water||[]){
    const river=id===3961476
    sheet(ring[0]*.25,ring[1]*.25).polygon(ring,.352,river?'#567c7a':'#508993',.25,2)
    for(let j=0,k=ring.length-2;j<ring.length;k=j,j+=2){
      const x=ring[k]*.25,z=ring[k+1]*.25,u=ring[j]*.25,v=ring[j+1]*.25
      if(river&&x< -5490)continue
      const strip=sheet(x,z)
      strip.strip(x,z,u,v,river?.97:1.135,.388,river?'#8a9280':'#ada698')
    }
  }
  let n=0
  for(const p of data.blocks){
    if(++n%400===0)yield
    if(julioPavement(p[0]/2,p[1]/2,3)&&p.every((x,i)=>i%2||Math.abs(x)<172))continue
    sheet(p[0]/2,p[1]/2).polygon(p,.102,'#b3aa9b')
  }
  for(const [kind,...p] of data.trackside?.cover||[]){
    sheet(p[0]/2,p[1]/2).polygon(p,.107+kind*.003,['#a19983','#8d9f5e','#80945d','#9c8c73'][kind])
  }
  for(const p of data.parks){
    if(++n%400===0)yield
    const x=p[0]/2,z=p[1]/2
    if(julioPavement(x,z))continue
    sheet(x,z).polygon(p,.185,'#89a958',.5,13)
  }
  for(const rows of Object.values(data.courtFloors||{}))for(const [type,...ring] of rows){
    if(type===4)continue
    sheet(ring[0]/4,ring[1]/4).polygon(ring,type===3?.245:.191,
      ['#cfc1a8','#bc856d','#887d71','#82a059'][type],.25,type===3?2:1)
  }
  const terraces=new Sheet()
  for(const [idx,[kind,sport,,...p]] of data.areas.entries()){
    if(++n%100===0)yield
    if(basins.has(idx))continue
    if(data.fields&&(data.fields.events[idx]||(idx===1431||idx===1432)&&sport==='field_hockey'&&p.length===8))continue
    const x=p[0]/2,z=p[1]/2
    if(kind==='stadium'||kind==='water'&&x>1320&&x<1620&&z>-440&&z<2300)continue
    const s=sheet(x,z)
    if(kind==='track'&&circuits[idx]){
      const [width,col,lanes]=circuits[idx]
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        const a=p[j]/2,b=p[j+1]/2,c=p[i]/2,d=p[i+1]/2
        const len=Math.hypot(c-a,d-b)
        if(len<.15)continue
        const dx=(c-a)/len,dz=(d-b)/len
        const pad=Math.min(.15*len,width*.161)
        s.strip(a-dx*pad,b-dz*pad,c+dx*pad,d+dz*pad,width,.252,col)
        for(let line=1;line<lanes;line++){
          const off=(line/lanes-.5)*width
          s.strip(a-dz*off,b+dx*off,c-dz*off,d+dx*off,.086,.265,'#e7dece')
        }
      }
      continue
    }
    const islands=data.islands?.[idx]
    if(islands){
      s.polygon(p,.337,'#4e8997',.5,2,islands)
      for(const island of islands){
        s.polygon(island,.211,'#78974d',.25,2)
        for(let i=0,j=island.length-2;i<island.length;j=i,i+=2){
          const a=island[j]*.25,b=island[j+1]*.25,c=island[i]*.25,d=island[i+1]*.25
          s.strip(a,b,c,d,.83,.346,'#658263',2)
          s.strip(a,b,c,d,.43,.361,'#939363',2)
        }
      }
      continue
    }
    const plan=data.basins?.[idx]
    if(plan){
      const [height,u,v,...ring]=plan
      const foundation=height?(data.elevation?.height(u/8,v/8)??0):0
      const target=height?terraces:s
      target.polygon(ring,.381+height*.25+foundation,['#3eb6c8','#47bdc6','#49b5ce'][idx%3],.25,6)
      continue
    }
    const tone=kind==='water'?'#4e8997':kind==='swimming_pool'?'#4cbec7':kind==='wood'?'#729957':kind==='track'?'#c38167':sport==='tennis'?'#ba7652':sport==='basketball'?'#b38661':'#679755'
    s.polygon(p,kind==='water'?.337:kind==='pitch'?.329:.216,tone)
    if(kind==='pitch'){
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)
        s.strip(p[j]/2,p[j+1]/2,p[i]/2,p[i+1]/2,.2,.35,'#f4f2dc')
    }
  }
  const turf=sheet(-3200,-5000)
  turf.strip(-3994,-5916,-1861,-4318,192,.112,'#8d9d57')
  // Find actual intersections. Exclude overpasses, bends and name-only
  // changes.
  yield
  const profiles=joinedProfiles(data.roads,data.profiles||[])
  const junctions=new Map<string,Arm[]>()
  for(const [ri,[id,type,,,,,...p]] of data.roads.entries()){
    if(ri%1000===0)yield
    if(type>2||motor.skip.has(ri))continue
    for(const index of [0,p.length-2]){
      const next=index===0?2:index-2
      const u=p[index],v=p[index+1],dx=p[next]-u,dz=p[next+1]-v
      const d=Math.hypot(dx,dz)
      if(!d)continue
      const place=u+'/'+v
      if(!junctions.has(place))junctions.set(place,[])
      const profile=roadProfile(type,profiles[ri],index===0?0:2*(index-2))
      junctions.get(place)!.push({id,type,dx:dx/d,dz:dz/d,width:profile.width/2,length:d/2,
        center:index===0?profile.center:-profile.center})
    }
  }
  const spans=new Batch(),covers=new Set(data.motor?.covers)
  if(data.fields)playfields(data.fields,data.areas,spans,sheet)
  const signalized=new Set(data.signals.map(([x,z])=>x+'/'+z))
  for(const [ri,[id,type,low,high,dir,cycle,...p]] of data.roads.entries()){
    if(ri%400===0)yield
    if(motor.skip.has(ri))continue
    const n=data.names[id]
    for(let j=2;j<p.length;j+=2){
      const x=p[j-2]/2,z=p[j-1]/2,u=p[j]/2,v=p[j+1]/2
      const length=Math.hypot(u-x,v-z)
      if(length<.5||type<3&&julioPavement((x+u)/2,(z+v)/2)||n.includes('MUJER')&&x>1260)continue
      const dx=(u-x)/length,dz=(v-z)/length
      const profile=roadProfile(type,profiles[ri],(j-2)*2)
      const {width:w,center,surface}=profile
      const s=sheet(x,z)
      const ax=x-dz*center,az=z+dx*center,bx=u-dz*center,bz=v+dx*center
      const cross=(a:number,b:number)=>junctions.get(2*a+'/'+2*b)?.find(other=>other.id!==id&&Math.abs(dx*other.dx+dz*other.dz)<.7)?.width||0
      const raised=type===3||type===4
      const h=raised?.72:type===2?.142:type===1?.122:.114
      // Paved avenues such as Corrientes use the same tile pattern as the
      // footway. Keep the carriageway distinct even without raised curbs.
      const color=surface===2?'#807973':surface===3?'#93908c':surface===4&&type===2?'#706e6c':
        surface===4||type===0?'#b1a08a':raised?'#646570':'#5c636a'
      if(covers.has(ri)){
        // Cross-street decks must survive the open-trench cut below them.
        const cx=(ax+bx)/2,cz=(az+bz)/2,angle=Math.atan2(dx,dz)
        spans.box(cx,-.324,cz,w+3.55,.809,length+.69,'#9c9b92',angle)
        spans.box(cx,.108,cz,w+.14,.057,length+.55,color,angle)
        for(const side of [-1,1]){
          const u=side*(w*.5+.79),k=side*(w*.5+1.54)
          spans.box(cx-u*dz,.149,cz+u*dx,1.574,.17,length+.47,'#b5ad9d',angle)
          spans.box(cx-k*dz,.644,cz+k*dx,.225,.96,length+.14,'#bdb9ad',angle)
          spans.box(cx-k*dz,1.167,cz+k*dx,.183,.13,length+.14,'#777d79',angle)
        }
      }
      const material=surface===2?3:surface===3?4:surface===4?5:type===0?1:0
      const trim=type<2&&length>6
      const near=trim&&j===2?junctionTrim(junctions.get(2*x+'/'+2*z),id,dx,dz,center,w*.5+.09):undefined
      const far=trim&&j===p.length-2?junctionTrim(junctions.get(2*u+'/'+2*v),id,-dx,-dz,-center,w*.5+.09):undefined
      // Keep the original backing for a very short connector that is
      // contained partly or entirely within the two intersections.
      const head=near?Math.max(...near):0,tail=far?Math.max(...far):0
      const fits=head+tail<length-1
      s.strip(ax-dx*.85,az-dz*.85,bx+dx*.85,bz+dz*.85,w+.18,h,color,material,
        fits?near:undefined,fits?far:undefined)
      if((type===2&&!dir&&w>8)||raised)s.strip(ax,az,bx,bz,.16,h+.018,'#e0c582')
      if(cycle&&type!==0&&!raised)s.strip(ax+dz*(w/2-.84),az-dx*(w/2-.84),bx+dz*(w/2-.84),bz-dx*(w/2-.84),1.48,.164,'#548877')
      const seg:Segment={...profile,x,z,dx,dz,length,id,type,dir,cycle,first:j===2,last:j===p.length-2,number:low||high,endNumber:high,
        crossStart:Math.max(cross(x,z),head),crossEnd:Math.max(cross(u,v),tail),
        lightAtStart:j===2&&signalized.has(2*x+'/'+2*z),lightAtEnd:j===p.length-2&&signalized.has(2*u+'/'+2*v)}
      const keys=new Set<string>()
      for(let k=0;k<=Math.ceil(length/100);k++){
        const d=Math.min(length,k*100)
        keys.add(sector(x+dx*d,z+dz*d))
      }
      for(const k of keys){
        if(!streets.has(k))streets.set(k,[])
        streets.get(k)!.push(seg)
      }
    }
  }
  spans.mount(group,true,true,960,320)
  yield
  const mat=local?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):pavementMaterial??=paving()
  if(terraces.points.length){
    // topography patches the street material in place. The elevated
    // water already includes the same flat foundation as its host.
    const raised=mat.clone()
    raised.onBeforeCompile=mat.onBeforeCompile
    raised.onBeforeRender=mat.onBeforeRender
    const mesh=terraces.mesh(raised)
    mesh.userData.founded=true
    group.add(mesh)
  }
  const foundations=new Set([base,...backing.values()])
  for(const surface of [...foundations,...sheets.values()]){
    yield
    const floor=foundations.has(surface)
    motor.excavate.apply(surface)
    if(data.elevation)refineGrade(surface,data.elevation,floor)
    const mesh=surface.mesh(mat)
    mesh.renderOrder=floor?11:10
    mesh.matrixAutoUpdate=false
    if(surface!==base){
      mesh.geometry.computeBoundingSphere()
      mesh.userData.pavement=true
    }
    group.add(mesh)
    // Don't retain the CPU-side triangle lists while processing other tiles.
    surface.points=[];surface.faces=[];surface.uv=[];surface.finish=[];surface.colors=[]
  }
  return streets
}

export function roadDetails(b:Batch,roads:Segment[],key:string,buses?:Atlas['buses'],occupied?:(x:number,z:number,car:boolean)=>boolean,
    pass:'paint'|'fixtures'|'all'='all'){
  const lane=buses&&trafficLane(buses)
  for(const road of roads){
    const {dx,dz,length,type,first,last,id,lightAtStart,lightAtEnd,dir,width,lanes,center}=road
    const x=road.x-dz*center,z=road.z+dx*center
    if(cabildoCrossing(x+dx*length*.5,z+dz*length*.5))continue
    const rng=random(Math.round(x*14+z*9)+id)
    const a=Math.atan2(dx,dz)
    const high=type>=3,y=high?.78:.17
    const fits=(d:number)=>sector(x+d*dx,z+d*dz)===key
    if(pass!=='fixtures'&&type>0&&length>20)for(let d=10;d<length-8;d+=8){
      if(!fits(d))continue
      if(road.surface===2||road.surface===4||width<6)continue
      for(let lane=1;lane<lanes;lane++){
        const off=width*(lane/lanes-.5)
        if(!dir&&Math.abs(off)<.01&&(type===2||high))continue
        b.ground(x+d*dx+dz*off,z+d*dz-dx*off,.11,3.9,'#e2ded3',y,a)
      }
    }
    if(high||type===0||length<22)continue
    for(const end of [0,1]){
      if(end===0&&!first||end===1&&!last)continue
      if(key==='0_0'&&diagonalCrossing(road.x+dx*length*end,road.z+dz*length*end))continue
      const crossing=end===0?road.crossStart:road.crossEnd
      if(!crossing&&!((end===0?lightAtStart:lightAtEnd)))continue
      const setback=Math.min(length*.45,Math.max(5.3,(crossing||4)+2.13))
      const d=end===0?setback:length-setback
      if(!fits(d))continue
      const u=x+d*dx,v=z+d*dz
      if(pass!=='fixtures')for(let i=.48;i<width-.12;i+=1.04){
        const off=i-width*.5
        b.ground(u+dz*off,v-dx*off,.47,3.13,'#f0eee1',.215,a)
      }
      if((end===0?lightAtStart:lightAtEnd)&&(dir===0||dir===(end?1:-1))){
        const side=end===0?-1:1,edge=width*.5+.54
        if(pass!=='fixtures'&&length>setback*2+6){
          // Only paint the approaching carriageway on two-way avenues.
          const off=dir===0?side*width*.25:0
          const w=width*(dir===0?.5:1)-.42
          if(w>1)b.ground(u-side*dx*2.26-dz*off,v-side*dz*2.26+dx*off,w,.38,'#f0eee1',.215,a)
        }
        if(pass==='paint')continue
        const stem=edge-(type===2?3.81:2.64)
        const facing=a+(side===1?pi:0)
        // Slide the generated signal along its own curb when the mast
        // would cut through a sign, a door sightline or a stair opening.
        const shift=[0,1.45,2.6,3.85,5.1,6.35].find(s=>
          s+setback<length*.65&&!occupied?.(u+side*(dz*edge-dx*s),v-side*(dx*edge+dz*s),false))??0
        const sx=u-side*dx*shift,sz=v-side*dz*shift
        const cx=sx+side*dz*stem,cz=sz-side*dx*stem
        b.column(sx+side*dz*edge,2.94,sz-side*dx*edge,.088,5.9,'#495257')
        b.box(sx+side*dz*(edge+stem)*.5,5.79,sz-side*dx*(edge+stem)*.5,edge-stem+.29,.132,.14,'#444b50',a)
        b.box(cx,5.03,cz,.54,1.54,.39,'#262f34',a)
        // The sunshades project above each lens. Cross streets get opposite phases.
        const green=Math.abs(dx)>.707
        for(let i=0;i<3;i++){
          const y=5.49-i*.46
          b.box(cx-side*dx*.27,y+.187,cz-side*dz*.27,.422,.045,.31,'#20282b',a)
          b.oval(cx-side*dx*.211,y,cz-side*dz*.211,.153,.153,.055,i===0&&!green?'#f74931':i===2&&green?'#4cd6a2':'#11181d',facing)
        }
      }
    }
    if(pass==='paint')continue
    if(!road.measured&&(type===1||type===2))for(const side of [-1,1]){
      const off=side*(width/2+.09),m=length*.5
      if(fits(m)){
        const u=x+dx*m+dz*off,v=z+dz*m-dx*off
        b.box(u,.134,v,.23,.19,length-13,'#a49c8d',a)
        b.box(u-dz*side*.22,.14,v+dx*side*.22,.28,.018,length-13,'#495057',a)
      }
    }
    // Move generated fixtures along their original kerb. A parking space
    // needs a longer gap than a post and must still clear every bus lane.
    for(let d=16;d<length-8;d+=30){
      const side=rng()<.5?-1:1
      if(!fits(d))continue
      const off=(width/2+.62)*side
      const px=x+dx*d+dz*off,pz=z+dz*d-dx*off
      const space=(x:number,z:number,car:boolean)=>{
        const offsets=car?[0,4,-4,7,10]:[0,2,-2,4,-4,6,-6]
        return offsets.find(q=>{
          if(q!==0&&(d+q<=(car?11:9)||d+q>=length-(car?11:8)||!fits(d+q)))return false
          const u=x+dx*q,v=z+dz*q
          return !occupied?.(u,v,car)&&!(car&&lane?.(u,v,dx,dz))
        })
      }
      const shift=space(px,pz,false)
      if(shift!==undefined){
        const u=px+dx*shift,v=pz+dz*shift
        b.column(u,3.75,v,.085,7.5,'#63675f')
        b.box(u-dz*side,7.45,v+dx*side,2.26,.088,.13,'#646960',a)
        b.box(u-2*dz*side,7.42,v+2*dx*side,.89,.17,.41,'#dedacf',a)
      }
      if(rng()>.43&&width>(!dir?9.1:6.1)&&(!road.cycle||side<0)){
        const off=side*(width/2-1.09)
        const u=x+dx*d+dz*off,v=z+dz*d-dx*off
        const color=['#b94e45','#d6dad8','#22303d','#a4afb5','#576f83','#f1eddb'][Math.floor(rng()*6)]
        const bay=space(u,v,true)
        if(bay===undefined)continue
        const variant=Math.abs(Math.round(u*35+v*83))%10
        parkedCar(b,u+dx*bay,v+dz*bay,a+((dir||-side)<0?pi:0),color,variant<5?0:variant<9?1:2)
      }
    }
  }
}

