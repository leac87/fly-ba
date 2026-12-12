import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {buildElevation} from './geometry.mjs'

const canvas=document.querySelector('canvas')
const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.07,320)
const controls=new OrbitControls(camera,canvas)
controls.maxPolarAngle=Math.PI*.516
controls.minAzimuthAngle=-Math.PI*.476
controls.maxAzimuthAngle=Math.PI*.476
controls.minDistance=2.25
controls.maxDistance=170
controls.enableDamping=true
controls.dampingFactor=.12
controls.screenSpacePanning=true
controls.maxTargetRadius=35
const ambient=new T.HemisphereLight(0xe8f2ff,0xffedda,1.54)
const sun=new T.DirectionalLight(0xffeedc,2.24)
sun.position.set(-35,59,34)
sun.target.position.set(0,16,0)
Object.assign(sun.shadow.camera,{left:-33,right:33,top:36,bottom:-36,near:.3,far:125})
sun.shadow.mapSize.set(4096,4096)
sun.shadow.normalBias=.012
sun.shadow.bias=-.000035
sun.castShadow=true
scene.add(sun,sun.target,ambient)
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
const wall=new T.Mesh(buildElevation(),material)
wall.castShadow=true
wall.receiveShadow=true
scene.add(wall)
scene.background=new T.Color(0xb0c9dc)
scene.fog=new T.Fog(0xd0dfeb,115,235)
function plinth(x,y,z,w,h,d,c){
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:1}))
  mesh.position.set(x,y,z)
  mesh.receiveShadow=true
  mesh.castShadow=true
  scene.add(mesh)
}
plinth(0,-1.253,0,500,2,500,0xaba397)
plinth(0,-.38,2,60.72,1.22,7.404,0xb6ada0)
plinth(0,.107,5.77,60.72,.253,.139,0xc6bfb6)
plinth(0,-.15,16,60.72,.56,20.336,0x51575b)
for(const z of [15.967,16.16])plinth(0,.134,z,60.62,.006,.098,0xf5bd50)
for(const z of [10.86,21.13])for(let n=-3;n<=3;n++)plinth(n*8,.134,z,3.82,.006,.119,0xf0eade)
for(let n=-30;n<=30;n++)plinth(n,.23,3.058,.012,.004,5.273,0x8c8681)
for(let n=1;n<=5;n++)plinth(0,.23,n,60.72,.004,.015,0x918a80)
for(let n=-12;n<=12;n++)plinth(n*2.5,.237,5.77,.017,.005,.142,0x8f8d87)
const presets=[
  {eye:[-12,17,65],at:[0,18,0],span:69,vertical:55},
  {eye:[10.02,1.75,19.57],at:[1.12,5.85,.44],span:26,vertical:14.4},
  {eye:[-3,2.82,7.71],at:[4,2.684,.52],span:15,vertical:8.3},
  {eye:[21,36.6,23],at:[3,26,.55],span:44,vertical:23}
]
let selector=0,ride=null,live=true
const buttons=[...document.querySelectorAll('button')]
function aim(i,animate=true){
  selector=i
  const p=presets[i]
  const at=new T.Vector3(...p.at),eye=new T.Vector3(...p.eye)
  const base=eye.clone().sub(at)
  const reach=Math.max((i===0?p.span:p.span*.63)/camera.aspect,p.vertical)/2/Math.tan(T.MathUtils.degToRad(camera.fov*.5))
  if(reach>base.length())eye.copy(at).addScaledVector(base,reach/base.length())
  buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
  if(!animate){camera.position.copy(eye);controls.target.copy(at);controls.update();ride=null}
  else ride={from:camera.position.clone(),looking:controls.target.clone(),eye,at,t:performance.now()}
  live=true
}
buttons.forEach((button,i)=>button.addEventListener('click',()=>aim(i,!matchMedia('(prefers-reduced-motion: reduce)').matches)))
controls.addEventListener('start',()=>{ride=null;live=true})
controls.addEventListener('change',()=>{live=true})
function resize(){
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  aim(selector,false)
}
addEventListener('resize',resize)
addEventListener('keydown',e=>{if(/^[1-4]$/.test(e.key))buttons[Number(e.key)-1].click()})
resize()
function draw(now){
  if(ride){
    const r=ride,t=Math.min(1,(now-r.t)/820),k=t*t*(3-2*t)
    camera.position.lerpVectors(r.from,r.eye,k)
    controls.target.lerpVectors(r.looking,r.at,k)
    if(t===1)ride=null
    live=true
  }
  controls.update()
  if(live){
    renderer.render(scene,camera)
    renderer.shadowMap.autoUpdate=false
    live=false
  }
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
