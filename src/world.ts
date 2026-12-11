import * as T from 'three'
import {blocks} from './city'
import {plaza} from './plaza'
import {streets,traffic} from './streets'
import {Batch,random} from './shapes'
import {airplane} from './plane'
import {approach,initial,type State,type Solid} from './flight'

function atmosphere(scene:T.Scene){
  const sky=new T.Group()
  const dome=new T.Mesh(new T.SphereGeometry(3400,40,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 pos;
    void main(){ pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec3 pos;
    void main(){
      vec3 v=normalize(pos);
      float y=clamp(v.y,0.,1.);
      vec3 horizon=vec3(0.86,0.88,0.86);
      vec3 c=mix(horizon,vec3(.155,.596,.966),1.-exp(-y*7.));
      c=mix(c,vec3(.022,.225,.66),smoothstep(.04,.74,y));
      float glow=max(0.,dot(v,normalize(vec3(-0.76,.43,.47))));
      c+=vec3(.6,.425,.23)*pow(glow,10.)+vec3(.9)*smoothstep(.998,.999,glow);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }))
  dome.renderOrder=-10
  sky.add(dome)
  const rng=random(99), cloud=new Batch()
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
  for(let i=0;i<65;i++){
    const a=i*2.4, d=1420+rng()*790, h=(i%3?0.056+rng()*0.296:0.38+rng()*0.42)*d, size=45+rng()*104
    const cx=Math.sin(a)*d, cz=-Math.cos(a)*d
    for(let j=-4;j<=4;j++){
      const offset=j*size*0.48
      const r=size*(1-Math.abs(j)*0.164)*(0.55+rng()*0.6)
      cloud.oval(cx+Math.cos(a)*offset,h+0.31*r,cz+Math.sin(a)*offset,
        r*1.44,r*0.77,r,'#ffffff',-a,cloudMat)
    }
    cloud.oval(cx,h-size*0.16,cz,2.52*size,size*0.2,size,'#ffffff',-a,cloudMat)
  }
  cloud.mount(sky,false,false)
  scene.add(sky)
  scene.fog=new T.FogExp2('#d4e5ec',0.00179)
  scene.add(new T.HemisphereLight('#e2f3ff','#ffdeca',1.98))
  const sun=new T.DirectionalLight('#fff2d5',2.58)
  sun.position.set(-255,336,185)
  sun.castShadow=true
  sun.shadow.mapSize.set(3072,3072)
  Object.assign(sun.shadow.camera,{near:1,far:1040,left:-387,right:387,top:387,bottom:-387})
  sun.shadow.bias=-0.00018
  sun.shadow.normalBias=0.13
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(sun)
  return sky
}

export function world(canvas:HTMLCanvasElement){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  // Only the city casts into this large map. Its lighting is static.
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  const camera=new T.PerspectiveCamera(54,1,0.14,4100)
  const scene=new T.Scene(),city=new T.Group()
  const sky=atmosphere(scene)
  const solids:Solid[]=[]
  const batch=new Batch()
  blocks(city,batch,solids)
  streets(city,batch)
  const flags=plaza(city,batch), vehicles=traffic(city)
  batch.mount(city)
  const plane=airplane()
  scene.add(city,plane.pivot)

  function resize(){
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8,Math.sqrt(3700000/(innerWidth*innerHeight))))
    renderer.setSize(innerWidth,innerHeight,false)
    camera.aspect=innerWidth/innerHeight
    camera.fov=camera.aspect<1?63:54
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize',resize)
  let yaw=initial().yaw, pitch=0,roll=0
  const displacement=new T.Vector3()
  function render(s:State,time:number,dt:number,mode:number,look:number,elevate:number,snap:boolean){
    flags(time)
    vehicles(time)
    yaw=snap?s.yaw:approach(yaw,s.yaw,7.4,dt)
    pitch=snap?s.pitch:approach(pitch,s.pitch,6.3,dt)
    roll=snap?0:approach(roll,s.bank,5.6,dt)
    const portrait=camera.aspect<1
    const cockpit=mode===1
    plane.display(time,s,cockpit)
    if(cockpit){
      camera.position.set(0,1.09,-0.12).applyQuaternion(plane.pivot.quaternion).add(plane.pivot.position)
      camera.quaternion.copy(plane.pivot.quaternion)
      camera.rotateY(-look)
      camera.rotateX(-0.12+elevate)
    }else{
      const distance=mode===0?20:36
      const follow=distance*(portrait?Math.max(1,0.9/camera.aspect):1)
      const tilt=(mode===0?-0.178:-0.40)+pitch*0.76+elevate
      const angle=yaw+look
      camera.rotation.set(tilt,-angle,-roll*0.115,'YXZ')
      displacement.set(0,follow*(portrait?0.152:0.186),follow).applyQuaternion(camera.quaternion)
      camera.position.copy(plane.pivot.position).add(displacement)
      camera.position.y=Math.max(2.2,camera.position.y)
    }
    sky.position.copy(camera.position)
    renderer.render(scene,camera)
  }
  return {solids,render}
}

