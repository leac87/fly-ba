import * as T from 'three'
import type {Atlas,Skyline} from './atlas.ts'
import {decode,key,SIZE} from './survey.ts'
import {airportSky} from './aep-frame.ts'
import {complete} from './stream-work.ts'
import {cutouts,roofFaces} from './cutouts.ts'

export const roofs=['#bab1a3','#b36548','#88a8b6','#84945c','#e0dcd0','#9e9083','#cba888','#cfc4b2','#bbae9e']
export const facades=['#ded4bd','#ecd3b8','#dcd7c9','#cbbcaa','#d6ccc3','#dfac88','#d6d7cf','#b7c6cd','#81a3b6','#93aab8','#6096ad','#ece2cd','#cd9176','#decba2','#d8d6c8','#e2dbce','#bca892']
const palette=facades.map(c=>new T.Color(c))
const roofColors=roofs.map(c=>new T.Color(c))

// Match visible floor spacing at distance, then integrate window colour
// below one pixel. Both the oriented low rises and the stepped towers use it.
function skylineMaterial(stepped:boolean){
  const mat=new T.MeshLambertMaterial({vertexColors:stepped})
  mat.customProgramCacheKey=()=>stepped?'stepped-tower':'oriented-low-rise'
  const pattern=stepped?
    'cityBay=vec3(uv,abs(normal.y));':
    `float span=abs(normal.x)>.5?length(instanceMatrix[2].xyz):length(instanceMatrix[0].xyz);
    cityBay=vec3(uv.x*max(1.,floor(span/3.25+.5)),uv.y*max(1.,floor(instanceMatrix[1].y/3.25+.5)),abs(normal.y));`
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 cityBay;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n'+pattern)
    shader.fragmentShader='varying vec3 cityBay;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 w=fwidth(cityBay.xy);
      vec2 a=abs(fract(cityBay.xy)-.5);
      vec2 mask=1.-smoothstep(vec2(.305,.277)-.5*w,vec2(.305,.277)+.5*w+vec2(.001),a);
      float aperture=mix(mask.x*mask.y,.335,smoothstep(.28,.9,max(w.x,w.y)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.091,.152,.206),aperture*.75*(1.-cityBay.z));
      diffuseColor.rgb*=1.-cityBay.z*.13;
    `)
  }
  return mat
}

// Heights and coordinates are quarter metres relative to this sector.
// Bind the compact integer attributes directly and scale the whole mesh.
export function extrusion(data:string,courts?:Record<number,number[][]>,low?:number[]){
  const towers=new Int16Array(decode(data).buffer)
  const rows=low?new Int16Array(towers.length+low.length):towers
  if(low){rows.set(towers);rows.set(low,towers.length)}
  const pos:number[]=[],uv:number[]=[],colors:number[]=[],normal:number[]=[],idx:number[]=[]
  let peaks=0,high=0,tall=0,mid=0
  function point(x:number,h:number,z:number,nx:number,ny:number,nz:number,u:number,v:number,c:T.Color,light=1){
    pos.push(x,h,z)
    normal.push(Math.round(nx*127),Math.round(ny*127),Math.round(nz*127))
    colors.push(Math.round(c.r*255*light),Math.round(c.g*255*light),Math.round(c.b*255*light))
    uv.push(u,v)
  }
  for(let n=0;n<rows.length;){
    const raw=courts?.[n]
    const peak=rows[n],h=rows[n+1],base=rows[n+2],style=rows[n+3],roof=rows[n+4],count=rows[n+5]
    if(count<3||n+6+count*2>rows.length||h<=base)throw Error('Invalid skyline ring')
    n+=6
    const outline:T.Vector2[]=[],cap=pos.length/3
    for(let i=0;i<count;i++,n+=2){
      const x=rows[n],z=rows[n+1]
      outline.push(new T.Vector2(x,z))
      point(x,h,z,0,1,0,0,0,roofColors[roof])
    }
    const holes=raw?cutouts(raw,1):[]
    for(const ring of holes)for(const p of ring)point(p.x,h,p.y,0,1,0,0,0,roofColors[roof])
    for(const [a,b,c] of roofFaces(outline,holes))idx.push(cap+a,cap+c,cap+b)
    const levels=Math.max(1,Math.round((h-base)/12.5))
    const tint=palette[style]
    for(let r=-1;r<holes.length;r++)for(let i=0,ring=r<0?outline:holes[r],j=ring.length-1;i<ring.length;j=i++){
      const {x,y:z}=ring[j],{x:u,y:v}=ring[i]
      const length=Math.hypot(u-x,v-z)
      if(length<.01)continue
      const nx=(z-v)/length,nz=(u-x)/length,k=pos.length/3
      const bays=Math.max(1,Math.round(length/13))
      point(x,h,z,nx,0,nz,0,levels,tint)
      point(x,base,z,nx,0,nz,0,0,tint,base?.89:.56)
      point(u,base,v,nx,0,nz,bays,0,tint,base?.89:.56)
      point(u,h,v,nx,0,nz,bays,levels,tint)
      idx.push(k,k+1,k+2,k+2,k+3,k)
    }
    if(peak>=144)high=idx.length
    if(peak>=200)peaks=idx.length
    if(peak>=100)tall=idx.length
    if(peak>=52)mid=idx.length
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Int16BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Int8BufferAttribute(normal,3,true))
  g.setAttribute('uv',new T.Uint16BufferAttribute(uv,2))
  g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  g.setIndex(idx)
  g.computeBoundingSphere()
  return {g,high,peaks,tall,mid,all:idx.length}
}

export function skyline(group:T.Group,atlas:Atlas,far:Skyline,replacedSkyline?:(x:number,z:number)=>boolean){
  return complete(skylineSteps(group,atlas,far,replacedSkyline))
}
export function* skylineSteps(group:T.Group,atlas:Atlas,far:Skyline,replacedSkyline?:(x:number,z:number)=>boolean){
  const boxes=new Map<string,T.InstancedMesh>(),towers=new Map<string,T.Mesh>()
  const cube=new T.BoxGeometry(),transform=new T.Matrix4(),scale=new T.Vector3()
  const low=skylineMaterial(false),tall=skylineMaterial(true)
  for(const [i,j,layer] of far){
    yield
    const cell=key(i,j),source=atlas.horizon?.[cell]
    const fit=source&&decode(source[0])
    const courts=source&&atlas.courtRows?.[cell]
    let replaced=0
    const mesh=new T.InstancedMesh(cube,low,fit?fit.length/3:layer.length/7)
    let high=0,mid=0,count=0,k=0
    for(let n=0;n<layer.length;n+=7){
      const h=layer[n]/4,x=layer[n+1],z=layer[n+2]
      if(fit&&h>=25)continue
      const angle=fit?fit[k++]*Math.PI/510:0
      const w=fit?fit[k++]/2:layer[n+3],d=fit?fit[k++]/2:layer[n+4]
      if(courts&&courts[0][replaced]===n){replaced++;continue}
      if(!w||!d||replacedSkyline?.(x,z)||airportSky(x,z))continue
      if(h>=28)high++
      if(h>=13)mid++
      transform.makeRotationY(angle).scale(scale.set(w,h,d)).setPosition(x,h/2,z)
      mesh.setMatrixAt(count,transform)
      mesh.setColorAt(count++,palette[layer[n+5]])
    }
    if(fit&&k!==fit.length)throw Error('Skyline and survey disagree')
    if(count){
      mesh.count=count
      mesh.userData={high,mid,all:count}
      mesh.boundingSphere=new T.Sphere(new T.Vector3((i+.5)*SIZE,46,(j+.5)*SIZE),360)
      mesh.visible=false
      mesh.matrixAutoUpdate=false
      group.add(mesh);boxes.set(cell,mesh)
    }
    if(source&&(source[1]||courts)){
      const {g,high,peaks,tall:towersOnly,mid,all}=extrusion(source[1],atlas.skyCourts?.[cell],courts?.[1])
      const m=new T.Mesh(g,tall)
      m.scale.setScalar(.25)
      m.position.set(i*SIZE,0,j*SIZE)
      m.userData={high,peaks,towersOnly,mid,all}
      m.visible=false
      m.updateMatrix()
      m.matrixAutoUpdate=false
      group.add(m);towers.set(cell,m)
    }
  }
  function hide(id:string){
    const a=boxes.get(id),b=towers.get(id)
    if(a)a.visible=false
    if(b)b.visible=false
  }
  function refresh(height:number,range:number,distance:(id:string)=>number,loaded:{has(id:string):boolean}){
    for(const [id,m] of boxes){
      const d=distance(id)
      m.count=height>2450||d>2900?m.userData.high:height>1100||d>1480?m.userData.mid:m.userData.all
      m.visible=m.count>0&&!loaded.has(id)&&d<range
    }
    for(const [id,m] of towers){
      const d=distance(id)
      const count=d>8800?m.userData.peaks:d>5660?m.userData.high:
        height>2450||d>2900?m.userData.towersOnly:height>1100||d>1480?m.userData.mid:m.userData.all
      m.visible=count>0&&!loaded.has(id)&&d<range
      m.geometry.setDrawRange(0,count)
    }
  }
  return {hide,refresh}
}
