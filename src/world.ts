import {openingCamera,cameraPullback} from './opening'
import * as T from 'three'
import {installBoxTest} from './batch-visibility'
import {FlightResolution,mobileGraphics,pixelRatio,scoutNear} from './flight-resolution'
import {entranceChase,FlightView} from './flight-view'
import {topography} from './topography'
import type {buildCity,City} from './citywide'
import {colectivos} from './colectivos'
import {corrientes} from './corrientes'
import {stairCuts} from './subte'
import {avenue,traffic} from './streets'
import {Batch,random} from './shapes'
import {neighborhood,type LaunchPack} from './launch'
import {assemble,complete} from './stream-work'
import type {Relief} from './scans'
import type {Atlas,Skyline} from './atlas'
import {plaza} from './plaza'
import {LandingTraffic} from './landing-traffic'
import {trafficEffects} from './traffic-effects'
import {airplane} from './plane'
import {approach,initial,type State,type Solid} from './flight'

// Keep the original metres per shadow texel over the nearby blocks.
const flightShadow={left:-710,right:710,top:530,bottom:-530}
const districtShadow=mobileGraphics?{left:-830,right:830,top:640,bottom:-640}:{left:-1400,right:1400,top:1070,bottom:-1070}
const streetShadow={left:-111,right:111,top:111,bottom:-111}
const flightShadowSize=mobileGraphics?1024:2048
function atmosphere(scene:T.Scene){
  const sky=new T.Group()
  const dome=new T.Mesh(new T.SphereGeometry(24600,40,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 pos;
    void main(){ pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec3 pos;
    void main(){
      vec3 v=normalize(pos);
      float y=clamp(v.y,0.,1.);
      vec3 horizon=vec3(0.60,0.742,0.838);
      horizon+=vec3(.24,.16,.075)*smoothstep(.0,.049,y);
      vec3 c=mix(horizon,vec3(.066,.481,.93),1.-exp(-y*9.));
      c=mix(c,vec3(.022,.225,.66),smoothstep(.035,.57,y));
      float glow=max(0.,dot(v,normalize(vec3(-0.76,.43,-.47))));
      c+=vec3(.6,.425,.23)*pow(glow,10.)+vec3(.9)*smoothstep(.998,.999,glow);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }))
  // Let foreground depth reject hidden sky and pavement fragments.
  dome.renderOrder=12
  sky.add(dome)
  const rng=random(99),cloud=new Batch(),clouds=new T.Group()
  const puff=new T.IcosahedronGeometry(1,1)
  const cloudMat=new T.ShaderMaterial({
    vertexShader:`varying float exposure;
      void main(){
        exposure=.64+dot(normal,vec3(-.21,.25,.09))+instanceMatrix[3].y*.0002;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying float exposure;
      void main(){
        vec3 col=mix(vec3(.57,.73,.89),vec3(1.,.992,.957),smoothstep(.33,.86,exposure));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
  const nearClouds=[[Math.PI-.29,.157,79],[Math.PI+.245,.103,52],[Math.PI+.48,.218,89],[Math.PI-.025,.068,27],[Math.PI-.64,.211,109]]
  for(let i=-nearClouds.length;i<63;i++){
    const d=1420+rng()*790
    const [a,level,size]=i<0?nearClouds[-i-1]:[i*2.4,i%3?.055+rng()*.284:.45+rng()*.38,25+rng()*68]
    const h=d*level
    if(i>=0&&Math.abs(Math.sin(a))<.7&&Math.cos(a)<0&&h/d<.43)continue
    const cx=Math.sin(a)*d, cz=-Math.cos(a)*d
    for(let j=-4;j<=4;j++){
      const offset=j*size*0.48
      const r=size*(1-Math.abs(j)*0.164)*(0.55+rng()*0.6)
      cloud.add(puff,cx+Math.cos(a)*offset,h+0.58*r,cz+Math.sin(a)*offset,
        r*1.26,r*0.87,r,'#ffffff',-a,0,0,cloudMat)
    }
    cloud.add(puff,cx,h-size*0.13,cz,2.43*size,size*0.138,size,'#ffffff',-a,0,0,cloudMat)
  }
  cloud.mount(clouds,false,false,mobileGraphics?1300:0,1)
  sky.add(clouds)
  scene.add(sky)
  scene.fog=new T.FogExp2('#c5dcec',0.00118)
  scene.add(new T.HemisphereLight('#e0efff','#f5e6ed',1.67))
  const sun=new T.DirectionalLight('#fff2dc',3.11)
  sun.position.set(800-1060,1600,305-953)
  sun.target.position.set(800,0,305)
  scene.add(sun.target)
  sun.castShadow=true
  sun.shadow.mapSize.set(flightShadowSize,flightShadowSize)
  Object.assign(sun.shadow.camera,{near:10,far:4040,...flightShadow})
  sun.shadow.bias=-0.000046
  sun.shadow.normalBias=0.13
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(sun)
  return {sky,sun,clouds}
}

function textures(group:T.Object3D,view?:T.Frustum){
  const maps=new Set<T.Texture>()
  group.traverseVisible(node=>{
    if(!(node instanceof T.Mesh)||!node.material.map?.isCanvasTexture||maps.has(node.material.map))return
    if(view&&node.frustumCulled){
      node.updateWorldMatrix(true,false)
      if(!view.intersectsObject(node))return
    }
    maps.add(node.material.map)
  })
  return maps
}

export function flightRenderer(canvas:HTMLCanvasElement){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.debug.checkShaderErrors=import.meta.env.DEV
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  // Reuse the shadow map until the surrounding sectors change.
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  const camera=new T.PerspectiveCamera(54,1,0.54,28000)
  const scene=new T.Scene(),city=new T.Group()
  const {sky,sun,clouds}=atmosphere(scene)
  const plane=airplane()
  city.add(plane.shadow)
  scene.add(city,plane.pivot)
  scene.matrixAutoUpdate=city.matrixAutoUpdate=false
  renderer.compile(plane.pivot,camera,scene)
  renderer.getContext().flush()
  for(const map of textures(plane.pivot))renderer.initTexture(map)
  return {renderer,canvas,camera,scene,city,sky,sun,clouds,plane}
}

export function world(viewport:ReturnType<typeof flightRenderer>,data:Atlas,pack?:LaunchPack){
  const {renderer,canvas,camera,scene,city,sky,sun,clouds,plane}=viewport
  let elevation=data.elevation!
  const setTerrain=topography(elevation)
  const height=(x:number,z:number)=>elevation.height(x,z)
  const fog=scene.fog as T.FogExp2
  const solids:Solid[]=[]
  const batch=new Batch()
  batch.cuts=stairCuts(data)
  const signs=new T.Group()
  const screens=corrientes(city,batch,solids,pack?signs:city)
  const finishStreets=avenue(batch)
  const flags=plaza(city,batch)
  const drivers=new LandingTraffic()
  const signals=trafficEffects(city,drivers)
  const roads=new Map<string,import('./ground').Segment[]>()
  const vehicles=traffic(city,roads)
  let bus:ReturnType<typeof colectivos>|undefined
  function startBuses(routes:NonNullable<Atlas['buses']>){
    bus??=colectivos(city,routes)
  }
  if(!pack)startBuses(data.buses!)
  let full:City
  batch.mount(city,true,true,288,1500)
  setTerrain(city)
  if(pack){
    renderer.compile(scene,camera)
    renderer.getContext().flush()
    for(const map of textures(city))renderer.initTexture(map)
  }
  let local=pack&&neighborhood(pack)
  if(local){
    city.add(local.group)
    for(const [id,segments] of local.roads)roads.set(id,segments)
    renderer.compile(local.group,camera,scene)
    for(const program of renderer.info.programs??[])program.getUniforms()
  }

  const quality=new FlightResolution()
  let native=1,scale=1
  // A live drawing-buffer resize can stall until all GPU work finishes.
  // Keep it allocated and stretch only the bottom-left viewport instead.
  function setViewport(){
    const w=Math.floor(innerWidth*native*scale),h=Math.floor(innerHeight*native*scale)
    renderer.setViewport(0,0,w/native,h/native)
    renderer.setScissor(0,0,w/native,h/native)
    renderer.setScissorTest(scale!==1)
    canvas.style.transformOrigin='bottom left'
    canvas.style.transform=scale===1?'':`scale(${canvas.width/w},${canvas.height/h})`
  }
  function resize(){
    native=pixelRatio(innerWidth,innerHeight,window.devicePixelRatio)
    renderer.setDrawingBufferSize(innerWidth,innerHeight,native)
    setViewport()
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<1?63:54
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize',resize)
  async function finishSigns(){
    const blocks=local?.extend()
    for(const map of textures(signs)){
      renderer.initTexture(map)
      await new Promise<void>(done=>setTimeout(done,0))
    }
    city.add(signs)
    await blocks
    renderer.shadowMap.needsUpdate=true
  }
  async function expand(build:typeof buildCity,atlas:Atlas,far:Skyline,reliefs:Relief[],current:()=>State){
    const job=build(renderer,atlas,far,reliefs,finishStreets)
    const next=local?await assemble(job):complete(job)
    if(local)await assemble(setTerrain.steps(next.city))
    else setTerrain(next.city)
    const programs=renderer.compileAsync(next.city,camera,scene)
    const from=current()
    const x=from.x,z=from.z
    if(local)await next.stream.warm(from,true)
    await Promise.all([programs,next.survey.ready])
    if(local){
      await assemble((function*(){
        // Compile doesn't transfer canvas textures. Stage the visible ones
        // on the same GPU while the player still sees the opening blocks.
        for(const map of textures(next.city,view)){
          renderer.initTexture(map)
          yield
        }
        for(const program of renderer.info.programs??[]){
          program.getUniforms()
          yield
        }
      })())
      const now=current()
      if(Math.hypot(x-now.x,z-now.z)>180)await next.stream.warm(now,true)
      setTerrain.replace(atlas.elevation!)
      elevation=atlas.elevation!
      local.dispose()
      local=undefined
    }
    roads.clear()
    for(const [key,segments] of next.roads)roads.set(key,segments)
    scene.add(next.city)
    full=next
    renderer.shadowMap.needsUpdate=true
  }
  const chaseView=new FlightView(),reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let yaw=initial().yaw,pitch=0,roll=0,rooftop=0
  const displacement=new T.Vector3()
  const view=new T.Frustum(),projection=new T.Matrix4(),bound=new T.Sphere()
  installBoxTest(renderer,camera,view,sun)
  // Fleet meshes move every frame and have no automatic frustum culling.
  // Test each pose before writing the shared instance buffers.
  function inView(x:number,y:number,z:number,r:number){
    bound.center.set(x,height(x,z)+y,z)
    bound.radius=r
    return view.intersectsSphere(bound)
  }
  let shadowClock=0,refresh=true,closeUp=false,highSun=false,firstDraw=!pack
  function primeViews(s:State){
    // Shader compilation alone does not upload unseen geometry or textures.
    // Draw the other bearings once, behind the loading screen, into a small
    // viewport on the same framebuffer so the driver uses the same programs.
    const scan=new T.PerspectiveCamera(83,1.6,camera.near,camera.far)
    scan.position.copy(camera.position)
    scan.position.y+=52
    renderer.setViewport(0,0,48,30)
    renderer.setScissor(0,0,48,30)
    renderer.setScissorTest(true)
    for(let i=0;i<4;i++){
      scan.rotation.set(-.42,-s.yaw-i*Math.PI/2,0,'YXZ')
      renderer.render(scene,scan)
    }
    setViewport()
  }
  let orbit=0,overhead=0,pullback=0
  function render(s:State,time:number,dt:number,mode:number,look:number,elevate:number,snap:boolean,scout=false,track=false,opening=false,
    arrival?:{orbit:number;overhead:number;pullback:number}){
    const resolution=quality.sample(performance.now(),mobileGraphics?s.time>0:!scout&&s.speed>(scale<1?33:42),innerWidth*innerHeight*native*native)
    if(resolution!==scale){scale=resolution;setViewport()}
    const h=height(s.x,s.z)
    if(full){
      const {stream,sport,carousels,buildings}=full
      if(stream.update(s))refresh=true
      if(sport(s))refresh=true
      if(carousels(time,s))refresh=true
      if(buildings(s,snap))refresh=true
    }
    const detail=(scout||!!s.entrance)&&s.y<54
    const high=s.y>(highSun?285:335)
    if(closeUp!==detail||highSun!==high){
      highSun=high
      closeUp=detail
      const resolution=flightShadowSize*(detail?2:1)
      if(sun.shadow.mapSize.x!==resolution){
        sun.shadow.map?.dispose()
        sun.shadow.map=null
        sun.shadow.mapSize.set(resolution,resolution)
      }
      Object.assign(sun.shadow.camera,detail?streetShadow:high?districtShadow:flightShadow)
      sun.shadow.normalBias=detail?.025:high?.28:.13
      sun.shadow.bias=high?-.000092:-.000046
      sun.shadow.camera.updateProjectionMatrix()
      snap=true
    }
    // Preserve the old boost cadence (155 m at 165 m/s) as speed rises.
    const shadowStep=detail?40:Math.max(155,s.speed*.94)
    if(snap||Math.hypot(s.x-sun.target.position.x,s.z-sun.target.position.z)>shadowStep||refresh&&time-shadowClock>(detail?1.15:2.5)){
      sun.position.set(s.x-1060,1600+h,s.z-953)
      sun.target.position.set(s.x,h,s.z)
      renderer.shadowMap.needsUpdate=true
      refresh=false;shadowClock=time
    }
    fog.density=.00112/(1+Math.max(0,s.y-65)*.0043)
    screens(time)
    flags(time)
    full?.animateCity(time)
    full?.airfield(time,s,scout)
    full?.water(time,s)
    full?.railwayTraffic(time,s)
    full?.motion(time,s)
    const touch=document.documentElement.classList.contains('touch')
    const narrow=touch?1-T.MathUtils.smoothstep(camera.aspect,.45,1):0
    chaseView.update(s,dt,snap,reduced.matches,touch)
    const response=chaseView.speed
    yaw=snap?s.yaw:approach(yaw,s.yaw,7.4+response*7+narrow*4,dt)
    pitch=snap?s.pitch:approach(pitch,s.pitch,6.3+response*6,dt)
    roll=snap?0:approach(roll,s.steeringBank??s.bank,5.6+response*3,dt)
    const portrait=camera.aspect<1
    const cockpit=mode===1
    const shot=mode===0&&!reduced.matches?(arrival??(opening?{...openingCamera(s.time),pullback:cameraPullback(s.time)}:undefined)):undefined
    orbit=shot?.orbit??(snap?0:approach(orbit,0,6,dt))
    pullback=shot?.pullback??(snap?0:approach(pullback,0,1.8,dt))
    overhead=shot?.overhead??(snap?0:approach(overhead,0,pullback>.05?1.8:6,dt))
    const near=scout?scoutNear(s.y):cockpit?.24:s.y<13?.35:s.y>650?4:1.2
    const fov=chaseView.fov(portrait,mode,scout,narrow)
    if(camera.near!==near||Math.abs(camera.fov-fov)>.002){
      camera.near=near;camera.fov=fov;camera.updateProjectionMatrix()
    }
    plane.display(time,s,cockpit)
    plane.pivot.position.y+=h
    plane.pivot.visible=!scout
    if(scout)plane.shadow.visible=false
    if(scout){
      camera.position.set(s.x,s.y+h,s.z)
      camera.rotation.set(T.MathUtils.clamp(s.pitch+elevate,-1.555,1.43),-s.yaw-look,0,'YXZ')
    }else if(cockpit){
      camera.position.set(0,1.09,-0.12).applyQuaternion(plane.pivot.quaternion).add(plane.pivot.position)
      camera.quaternion.copy(plane.pivot.quaternion)
      camera.rotateY(-look)
      camera.rotateX(-0.084+elevate)
    }else{
      const distance=mode===0?20+30*pullback:36
      const chase=distance*Math.max(1,(.9-.10*narrow)/camera.aspect)
      const close=chaseView.close
      const angle=yaw+look+orbit+(1-close)*0.034*Math.exp(-s.time*1.7)
      // A long portrait boom needs to shorten only when it lines up with
      // the monument. Otherwise the plane's wings would fill the screen.
      const clearance=Math.abs(s.x*Math.cos(angle)+s.z*Math.sin(angle))
      const extra=touch?chase*T.MathUtils.smoothstep(clearance,6,24):0
      const follow=s.y<67?Math.min(chase,Math.max(8,Math.hypot(s.x,s.z)-6+extra)):chase
      const aerial=T.MathUtils.smoothstep(s.y,160,1350)
      const tiltDown=track?0:T.MathUtils.smoothstep(s.y,35,120)*(1-aerial)
      rooftop=snap||!touch?tiltDown:approach(rooftop,tiltDown,5,dt)
      const short=touch?1-T.MathUtils.smoothstep(innerHeight,300,500):0
      const tilt=(mode===0?-0.178:-0.40)+pitch*.76+elevate-aerial*(mode===0?.36:.67)-rooftop*(mode===0?.308:.20)-(touch?.05+short*.07:0)
      // Side views should see the climb in profile. Keep the boom above
      // the aircraft through the crest without flipping the horizon.
      const shotTilt=tilt+pitch*.76*(Math.cos(orbit)-1)-overhead
      camera.rotation.set(Math.max(-1.48,shotTilt),-angle,-roll*0.115,'YXZ')
      // Lower the plane in the frame as the camera pulls away to reveal the pitch.
      const offset=touch?.112-short*.085:portrait?.202:.186
      displacement.set(0,follow*(offset+.16*pullback),follow).applyQuaternion(camera.quaternion)
      if(close){
        // Shorten the boom independently of pitch. Looking up at the
        // lettering must not swing the camera into the road or the plane.
        const {distance,rise,tilt:lowTilt}=entranceChase
        const wide=mode===2
        displacement.x=T.MathUtils.lerp(displacement.x,-Math.sin(angle)*distance,close)
        displacement.z=T.MathUtils.lerp(displacement.z,Math.cos(angle)*distance,close)
        displacement.y=T.MathUtils.lerp(displacement.y,rise+(wide?3:0),close)
        camera.rotation.x=T.MathUtils.lerp(tilt,lowTilt+(wide?-.22:0)+pitch*.65+elevate,close)
      }
      camera.position.copy(plane.pivot.position).add(displacement)
      // Separate the sight line from the chase boom. Manual glances
      // and the guided tour retain their authored framing.
      if(!track)camera.rotateY(-chaseView.lead*Math.max(0,1-2*Math.abs(look)))
      camera.position.y=Math.max(2.2+height(camera.position.x,camera.position.z),camera.position.y)
    }
    camera.updateMatrixWorld()
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const landing=drivers.begin(s,time,scout)
    vehicles(time,s,bus?.update(time,s,inView,scout,landing)??[],inView,scout,landing)
    full?.flow(time,s,inView,scout,landing)
    signals(time,reduced.matches)
    sky.position.set(camera.position.x,0,camera.position.z)
    clouds.visible=s.y<490
    // Beyond this distance exponential fog transmits under 0.04% of
    // the surface. Keep the continuous backing sheet out to the horizon.
    const fogLimit=2.8/fog.density
    for(const mesh of full?.pavement??[]){
      const sphere=mesh.geometry.boundingSphere!
      const visible=fogLimit+sphere.radius+27
      mesh.visible=camera.position.distanceToSquared(sphere.center)<visible*visible
    }
    if(full){
      const {survey}=full
      survey(camera,height(camera.position.x,camera.position.z))
    }
    if(firstDraw){firstDraw=false;primeViews(s)}
    renderer.render(scene,camera)
    const impact=drivers.impacts.at(-1)
    return {horn:drivers.horn(),impact:impact?.time===time?impact:undefined}
  }
  return {solids,render,expand,finishSigns,startBuses,
    ready:(s:State)=>!local||local.ready(s),
    warm:(s:State)=>full.stream.warm(s),
    flightSurvey:(id:string)=>full.stream.flightSurvey(id),
    flightObstacles:()=>solids.concat(full.solids),
    busFocus:(target:import('./bus-service').BusView|undefined,time:number)=>bus?.focus(target,time),
    trainFocus:(target:[number,number]|undefined,time:number)=>full?.railwayTraffic.focus(target,time),
    collision:(s:State,walking:boolean)=>local?local.collision(s,walking):full.obstacle(s,walking)||full.stream.collision(s,walking),
    visibleFront:(s:State,site?:number)=>full.stream.visibleFront(s,site),
    obstructed:(s:State)=>full.stream.obstructed(s)
  }
}

