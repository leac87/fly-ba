import * as T from 'three'
import type {Atlas,Tile} from './atlas.ts'
import {SIZE,key,unpack} from './survey.ts'
import {airBlock,type AirBlock,type OmitVolume} from './air-block.ts'
import type {State} from './flight.ts'

// Above the near roofs and below the citywide view, individual houses still
// occupy several pixels. Budget the ring by ground distance, with a smaller
// footprint on touch devices. Share these thresholds with the scenery audit.
export function districtRange(y:number,mobile=false){
  const ceiling=mobile?1780:2520
  if(y<82||y>=ceiling)return 0
  const cruise=(mobile?1090:1780)*(.62+.38*T.MathUtils.smoothstep(y,90,780))
  return Math.round(cruise*(1-.43*T.MathUtils.smoothstep(y,ceiling*.74,ceiling)))
}

export function districtMaterial(mobile=false){
  const reach={value:0},climb={value:1},eye={value:new T.Vector2()}
  const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  // Roof caps are open below. Front and back faces must cast on the next
  // roof, and the shadow pass must use the same height as the beauty pass.
  mat.shadowSide=T.DoubleSide
  const deform:T.Material['onBeforeCompile']=shader=>{
    Object.assign(shader.uniforms,{airReach:reach,airClimb:climb,airEye:eye})
    shader.vertexShader=`
      attribute float airSpan;
      uniform float airReach,airClimb;
      uniform vec2 airEye;
      varying vec4 blockPoint;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 world=(modelMatrix*vec4(position,1.)).xyz;
      float plant=step(128.,airSpan);
      float h=.5*(airSpan-plant*128.);
      float roof=1.-smoothstep(9.,15.,h);
      // Match the persistent skyline at the outer edge. Ease small houses
      // into the painted roofs individually instead of dropping whole tiles.
      float dist=length(world.xz-airEye);
      float band=1.-smoothstep(airReach*.66,airReach,dist);
      float shrink=max(plant,roof)*(1.-band*airClimb);
      transformed.y-=16.*(h+.36)*shrink;
      blockPoint=vec4(world,plant);
    `)
  }
  depth.customProgramCacheKey=()=>'district-depth'
  depth.onBeforeCompile=deform
  mat.customProgramCacheKey=()=>'district-survey'
  mat.onBeforeCompile=function(shader,renderer){
    deform.call(this,shader,renderer)
    // Flat shading uses screen derivatives. Bias the shadow lookup up, as
    // there is no per-vertex normal attribute in these compact buffers.
    shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
    shader.fragmentShader='varying vec4 blockPoint;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 face=inverseTransformDirection(normal,viewMatrix);
      if(blockPoint.w<.5 && abs(face.y)<.15){
        vec2 bay=vec2(dot(blockPoint.xz,vec2(face.z,-face.x)),blockPoint.y)/3.25;
        vec2 w=fwidth(bay);
        vec2 a=abs(fract(bay)-.5);
        vec2 mask=1.-smoothstep(vec2(.305,.277)-.5*w,vec2(.305,.277)+.5*w+vec2(.001),a);
        float aperture=mix(mask.x*mask.y,.335,smoothstep(.28,.9,max(w.x,w.y)));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.091,.152,.206),aperture*.75);
      }
    `)
  }
  return {mat,depth,eye:eye.value,update(y:number){
    reach.value=districtRange(y,mobile)
    const ceiling=mobile?1780:2520
    climb.value=1-T.MathUtils.smoothstep(y,ceiling*.72,ceiling)
    return reach.value
  }}
}
export function districtMesh(id:string,block:AirBlock,mat:T.MeshLambertMaterial){
  const [i,j]=id.split('_').map(Number)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(block.positions,3))
  g.setAttribute('color',new T.BufferAttribute(block.colors,3,true))
  g.setAttribute('airSpan',new T.BufferAttribute(block.span,1))
  g.setIndex(new T.BufferAttribute(block.index,1))
  const m=new T.Mesh(g,mat)
  m.userData.founded=true
  m.position.set(i*SIZE,0,j*SIZE)
  m.scale.set(.25,.0625,.25)
  m.updateMatrix()
  m.matrixAutoUpdate=false
  return m
}

export type ReadAir=(id:string)=>Promise<AirBlock|undefined>|undefined

export function districts(parent:T.Group,atlas:Atlas,survey:Set<string>,hide:(id:string)=>void,
    omit:OmitVolume,mobile:boolean,read?:ReadAir){
  const {mat,depth,eye,update}=districtMaterial(mobile)
  let changed=false
  const active=new Map<string,T.Mesh>()
  const loading=new Set<string>(),failed=new Map<string,number>()
  const ready=new Map<string,AirBlock|Tile>()
  let order:string[]=[],wanted=new Set<string>()
  let foreground:{has(id:string):boolean}=new Set()
  let task:{id:string;job:ReturnType<typeof airBlock>}|undefined
  function refresh(s:State,distance:(id:string)=>number,near:{has(id:string):boolean},priority:(id:string)=>number){
    foreground=near
    eye.set(s.x,s.z)
    const radius=update(s.y),scored:{id:string;score:number}[]=[]
    if(radius>0){
      for(let i=Math.floor((s.x-radius)/SIZE);i<=Math.floor((s.x+radius)/SIZE);i++){
        for(let j=Math.floor((s.z-radius)/SIZE);j<=Math.floor((s.z+radius)/SIZE);j++){
          const id=key(i,j)
          if(!survey.has(id)||distance(id)>radius)continue
          // Fill the view in front of the nose first after a map jump.
          const dx=(i+.5)*SIZE-s.x,dz=(j+.5)*SIZE-s.z
          const forward=dx*Math.sin(s.yaw)-dz*Math.cos(s.yaw)
          scored.push({id,score:priority(id)-.32*forward+(near.has(id)?radius:0)})
        }
      }
    }
    order=scored.sort((a,b)=>a.score-b.score).map(item=>item.id)
    wanted=new Set(order)
    for(const [id,m] of active){
      if(!radius||distance(id)>radius+132){
        m.removeFromParent();m.geometry.dispose();active.delete(id)
      }else m.visible=!near.has(id)
    }
    for(const id of ready.keys())if(!wanted.has(id))ready.delete(id)
    if(task&&!wanted.has(task.id))task=undefined
  }
  function hideNear(id:string){
    const m=active.get(id)
    if(m)m.visible=false
  }
  async function request(id:string){
    loading.add(id)
    try{
      // If inline workers are unavailable, build incrementally on the main
      // thread. A jump can retire the request while a fetch is in flight.
      const block=await read?.(id)
      if(!block&&!wanted.has(id))return
      const result=block??await unpack<Tile>(id)
      if(wanted.has(id))ready.set(id,result)
    }catch(error){
      failed.set(id,performance.now())
      console.warn('Keeping skyline at '+id,error)
    }finally{loading.delete(id)}
  }
  function mount(id:string,block:AirBlock){
    const m=districtMesh(id,block,mat)
    active.set(id,m)
    m.visible=!foreground.has(id)
    m.castShadow=m.receiveShadow=true
    m.customDepthMaterial=depth
    if(m.visible)changed=true
    parent.add(m)
    hide(id)
  }
  function step(deadline:number,busy:(id:string)=>boolean){
    if(task&&busy(task.id))task=undefined
    // Keep two reads in flight, leaving the worker available for collision geometry.
    for(const id of order){
      if(loading.size>=2||loading.size+ready.size>=4)break
      if(active.has(id)||loading.has(id)||ready.has(id)||task?.id===id||busy(id))continue
      if(failed.has(id)&&performance.now()-failed.get(id)!<10000)continue
      void request(id)
    }
    if(performance.now()>=deadline)return
    if(!task)for(const [id,result] of ready){
      ready.delete(id)
      if(busy(id))continue
      if(!Array.isArray(result)){
        mount(id,result)
        if(performance.now()>=deadline)return
        continue
      }
      task={id,job:airBlock(result,atlas,id,omit)}
      break
    }
    while(task&&performance.now()<deadline){
      const output=task.job.next()
      if(output.done){
        mount(task.id,output.value)
        task=undefined
      }
    }
  }
  function shadows(s:State){
    eye.set(s.x,s.z)
    const result=changed
    changed=false
    return result
  }
  return {refresh,step,hideNear,shadows,has:(id:string)=>active.has(id)}
}
