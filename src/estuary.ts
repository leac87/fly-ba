import * as T from 'three'
import {Batch,paint,random} from './shapes.ts'

// Plan coordinates in the public layer are decimetres. Rings are oriented
// with open water to the left, including the island's interior boundary.
export interface Port{
  rings:number[][];ways:number[];areas:number[];skip:number[]
  yards:number[];cranes:number[][];piers:number[][];moles:number[][];ships:number[][]
}
export function basin(rings:number[][]){
  const points=rings.map(row=>{
    const p:T.Vector2[]=[]
    for(let k=0;k<row.length;k+=2)p.push(new T.Vector2(row[k]*.1,row[k+1]*.1))
    return p
  })
  const faces=T.ShapeUtils.triangulateShape(points[0],points.slice(1))
  const flat=points.flat()
  const pos:number[]=[],uv:number[]=[],idx:number[]=[]
  for(const p of flat){
    pos.push(p.x,.354,p.y)
    uv.push((p.x*.93-p.y*.37)/46,(p.y*.93+p.x*.37)/24)
  }
  for(const [i,j,k] of faces)idx.push(i,k,j)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

export function estuary(parent:T.Group,port:Port){
  const rng=random(73142)
  const map=paint(512,512,c=>{
    c.fillStyle='#568588';c.fillRect(0,0,512,512)
    for(let k=0;k<11500;k++){
      const x=rng()*512,y=rng()*512,w=rng()**2*28+2
      c.fillStyle=rng()<.55?'#153e4f3b':rng()>.04?'#b3dad22f':'#f8ffe886'
      c.fillRect(x,y,w,1.28)
      if(x+w>512)c.fillRect(x-512,y,w,1.28)
    }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  const material=new T.MeshPhongMaterial({map,shininess:56,specular:'#6b888c'})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 basinPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nbasinPoint=position.xz;')
    shader.fragmentShader='varying vec2 basinPoint;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      // Two directions of wind and a soft transition to the silty estuary.
      vec2 p=basinPoint;
      vec2 q=vec2(-vMapUv.x*.59+vMapUv.y*.13,vMapUv.y*1.43+vMapUv.x*.18);
      vec3 ripple=texture2D(map,q).rgb;
      float interior=1.-smoothstep(48.,190.,abs(p.x-1460.-p.y*.044));
      interior*=smoothstep(-645.,-395.,p.y)*(1.-smoothstep(2050.,2380.,p.y));
      float south=smoothstep(2890.,3640.,p.y);
      vec3 base=mix(vec3(.187,.26,.245),vec3(.072,.214,.239),interior);
      base=mix(base,vec3(.103,.166,.151),south);
      float shine=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),3.);
      diffuseColor.rgb=base+(diffuseColor.rgb+ripple-vec3(.18,.46,.48))*.49
        +vec3(.08,.16,.22)*shine;
    `)
  }
  const mesh=new T.Mesh(basin(port.rings),material)
  mesh.receiveShadow=true
  parent.add(mesh)
  return (time:number)=>map.offset.set(.0061*time,.0127*time)
}

// The same oriented edge list supplies stone caps and the near railings.
// Ignore the artificial closure far out at sea.
export function eachBank(port:Port,visit:(x:number,z:number,u:number,v:number,kind:number)=>void){
  for(const r of port.rings)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
    const x=r[j]*.1,z=r[j+1]*.1,u=r[i]*.1,v=r[i+1]*.1
    if(x>4700||x< -8560||z< -9000||z>11580||Math.hypot(u-x,v-z)>2100)continue
    const px=(x+u)*.5,pz=(z+v)*.5
    const central=pz> -510&&pz<2260&&Math.abs(px-1460-pz*.044)<89
    const south=pz>3100&&pz<5120&&px>300&&px<2910
    const portside=px> -910&&pz< -535&&pz> -3820&&px<2530||pz>2250&&pz<3960&&px>1620
    visit(x,z,u,v,central?1:south?2:portside?3:0)
  }
}
type Run=[number,number,number,number,number,number]
const runs=new WeakMap<Port,Map<string,Run[]>>()
function banks(port:Port){
  const prev=runs.get(port)
  if(prev)return prev
  const cells=new Map<string,Run[]>()
  eachBank(port,(x,z,u,v,kind)=>{
    const d=Math.hypot(u-x,v-z)
    if(kind===0||d<3.3)return
    const dx=(u-x)/d,dz=(v-z)/d,n=Math.ceil(d/61)
    for(let i=0;i<n;i++){
      const cx=x+dx*d*(i+.5)/n,cz=z+dz*d*(i+.5)/n
      const k=Math.floor(cx/384)+'_'+Math.floor(cz/384)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k)!.push([cx,cz,dx,dz,d/n,kind])
    }
  })
  runs.set(port,cells)
  return cells
}

// z coordinates on the west bank where the museum gangways meet
// the cap. These short openings must not remove a whole run of railing.
function access(x:number,z:number,dz:number,len:number,kind:number){
  let spans=[[-len*.5,len*.5]]
  if(kind!==1)return spans
  const breaks=[[-534,18],[228,14],[546-(x-1484)*.044,6],[998,14],[1648,14]]
  if(x<1450)breaks.push([136.47,1.54],[674.88,1.54])
  for(const [centre,r] of breaks){
    if(Math.abs(z-centre)>r+len*.5*Math.abs(dz))continue
    if(Math.abs(dz)<.001)return []
    const mid=(centre-z)/dz,extent=r/Math.abs(dz)
    spans=spans.flatMap(([a,b])=>[[a,Math.min(mid-extent,b)],[Math.max(mid+extent,a),b]])
      .filter(([a,b])=>b-a>.21)
  }
  return spans
}

export function quayDetails(b:Batch,port:Port|undefined,cell:string){
  if(!port)return
  for(const [x,z,dx,dz,len,kind] of banks(port).get(cell)||[]){
    const a=Math.atan2(-dz,dx)
    function box(u:number,y:number,v:number,w:number,h:number,d:number,t:string){
      b.box(x+dx*u-dz*v,y,z+dz*u+dx*v,w,h,d,t,a)
    }
    function post(u:number,y:number,v:number,r:number,h:number,t:string){
      b.column(x+dx*u-dz*v,y,z+dz*u+dx*v,r,h,t)
    }
    const metal='#394344',timber='#604c3a'
    const walk=kind===1||kind===2&&x<2590&&z>3740&&z<4875
    const spans=access(x,z,dz,len,kind)
    if(walk){
      for(const [start,end] of spans){
        const width=end-start
        for(const y of [.819,1.122,1.467])box((start+end)*.5,y,-.414,width+.071,.046,.056,metal)
        const n=Math.ceil(width/2.26)
        for(let k=0;k<=n;k++){
          const t=start+.093+(width-.186)*k/n
          box(t,.92,-.415,.071,1.173,.083,metal)
          box(t,.474,-.415,.143,.126,.156,'#52514b')
        }
      }
      if(kind===1&&len>7&&Math.abs(dz)>.94){
        for(const v of [-1.46,-2.91])box(0,.278,v,len,.068,.059,'#594f44')
        for(let t=-len/2+.3;t<len/2;t+=.81)box(t,.253,-2.18,.172,.048,1.91,'#837365')
      }
    }
    const n=Math.max(1,Math.round(len/(walk?13.1:20)))
    for(let j=0;j<n;j++){
      const t=len*((j+.5)/n-.5)
      if(!spans.some(([a,b])=>t>=a+.58&&t<=b-.58))continue
      for(const side of [-1,1])box(t+side*.29,.581,.182,.274,.854,.294,timber)
      box(t,.744,.309,.97,.104,.217,metal)
      post(t,.628,-.798,.173,.445,metal)
      box(t,.852,-.798,.572,.139,.314,'#505553')
      if(kind===3||j%2===1){
        box(t,.591,.476,1.188,.412,.26,'#262d32')
        for(const side of [-1,1])box(t+side*.41,.677,.618,.098,.296,.071,'#434746')
      }
    }
  }
}
