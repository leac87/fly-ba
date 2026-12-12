import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {Batch,paint} from './src/shapes.ts'
import {saltaFacade,saltaLot} from './src/salta.ts'

const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.05,130)
const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
document.body.prepend(renderer.domElement)
const sky=paint(8,1024,c=>{
  const grad=c.createLinearGradient(0,0,0,1024)
  grad.addColorStop(0,'#548fc0');grad.addColorStop(.4,'#a8cadd')
  grad.addColorStop(.51,'#f3eade');grad.addColorStop(.53,'#bcae96')
  grad.addColorStop(1,'#938573');c.fillStyle=grad;c.fillRect(0,0,8,1024)
})
scene.add(new T.Mesh(new T.SphereGeometry(94,32,48),new T.MeshBasicMaterial({map:sky,side:T.BackSide})))
const block=new T.Group()
scene.add(block)
const batch=new Batch()
batch.foundation=0
saltaFacade(batch,[-.5,.5,0,39,1,668,-1,939,90,0,saltaLot,259],block)
batch.box(0,11.22,-7,9.72,22.44,14,'#ddd3c3')
batch.box(0,22.54,-5,9.67,.18,10,'#b6a997')
batch.box(0,23.24,-7,4.1,1.6,4.1,'#e2d7c7')
for(const s of [-1,1])batch.box(s*4.75,22.58,-6,.17,.44,12,'#e9dece')
batch.box(0,.001,1.4,27,.205,3.6,'#99938a')
batch.box(0,-.06,10,126,.12,13.61,'#817e79')
batch.box(0,-.201,0,126,.24,126,'#aa9988')
for(let j=-8;j<=8;j++)batch.box(j*5,.007,8,2.48,.013,.094,'#d6cfb7')
for(let i=-32;i<=32;i++){
  batch.box(i*.35,.127,1.78,.01,.008,2.76,'#736e68')
  batch.box(i*.35,.117,2.684,.246,.01,.246,'#e4dcc5',Math.PI/4)
}
for(let j=0;j<8;j++)batch.box(0,.119,.41+j*.35,24,.009,.012,'#736e68')
for(const s of [-1,1]){
  // Cutaway neighbours give the frontage a street edge.
  const mid=s*9.75,H=s<0?10.1:12.9,tint=s<0?'#da9366':'#e3caac'
  batch.box(mid,H/2,-5.5,9.762,H,11,tint)
  batch.box(mid,1.85,.014,9.71,3.7,.157,s<0?'#b99b7f':'#ccb490')
  for(const offset of [-3.19,0,3.19]){
    batch.box(mid+offset,1.65,.112,2.63,3.051,.142,'#665241')
    if(s<0&&offset===0)batch.box(mid,1.602,.187,1.336,2.89,.084,'#b6997c')
    else for(let j=0;j<26;j++)batch.box(mid+offset,.24+j*.112,.21,2.5,.106,.126,s<0?'#857773':'#87705a')
  }
  const wingX=mid+s*12.88
  const wingH=s<0?8:15
  batch.box(wingX,wingH*.5,-7.52,16,wingH,15,'#d1c1aa')
  for(let j=0;j<6;j++)for(let t=0;t<wingH/3-1;t++){
    const x=wingX+(j-2.5)*2.53,y=1.658+t*3.15
    batch.box(x,y,.01,1.573,2.118,.195,'#837869')
    batch.box(x,y,.109,1.337,1.932,.087,'#536068')
    batch.box(x,y,.172,.044,1.995,.062,'#c6b79c')
    batch.box(x,y-1.079,.162,1.729,.119,.252,'#eadbc6')
  }
  batch.box(mid,H-.21,.151,9.77,.361,.427,tint)
  for(let y=4;y<H-2;y+=s<0?2.968:4.21){
    for(const u of [-3,0,3]){
      const a=mid+u,span=s<0?1.54:1.85
      batch.box(a,y+1.115,.068,span,2.22,.183,'#4a4140')
      for(const j of [-1,1]){
        batch.box(a+j*(span/2-.17),y+1.134,.178,.316,2.223,.056,s<0?'#8f4a36':'#a89278')
        batch.box(a+j*(span/2+.083),y+1.116,.128,.135,2.415,.229,tint)
      }
      if(s<0&&u!==-3)continue
      const w=s<0?7.861:2.011,m=s<0?mid:a
      batch.box(m,y,.401,w,.211,.974,tint)
      batch.box(m,y+.98,.854,w,.036,.05,s<0?'#ebebd7':'#3e3d38')
      for(let j=0;j<w;j+=.133)batch.box(m+j-w/2,y+.55,.854,.023,.904,.034,s<0?'#ebebd7':'#3e3d38')
    }
  }
}
batch.mount(block)
const label=paint(256,96,c=>{
  c.fillStyle='#463b2e';c.fillRect(0,0,256,96)
  c.strokeStyle='#c8ba88';c.lineWidth=2;c.strokeRect(4,4,248,88)
  c.font='bold 66px Arial';c.fillStyle='#f8edd8';c.textAlign='center';c.fillText('668',128,72)
})
const sign=new T.Mesh(new T.PlaneGeometry(.59,.221),new T.MeshBasicMaterial({map:label}))
sign.position.set(3.48,2.685,.34);block.add(sign)
const sunlight=new T.DirectionalLight(0xfff2dc,2.28)
sunlight.target.position.set(0,11,0);sunlight.position.set(-16,28,22)
sunlight.castShadow=true
sunlight.shadow.mapSize.set(2048,4096)
Object.assign(sunlight.shadow.camera,{left:-10,right:10,top:16,bottom:-16,near:1,far:62})
sunlight.shadow.normalBias=.008;sunlight.shadow.bias=-.00014
scene.add(new T.HemisphereLight(0xeaf5ff,0xffdbc2,2.03),sunlight,sunlight.target)
const controls=new OrbitControls(camera,renderer.domElement)
controls.minPolarAngle=.54;controls.maxPolarAngle=2.42
controls.minAzimuthAngle=-1.015;controls.maxAzimuthAngle=1.015
controls.minDistance=1.43;controls.maxDistance=45
controls.zoomSpeed=.76
let selected=2,tween=0
const nav=document.querySelector('nav')!,buttons:HTMLButtonElement[]=[]
const caption=document.querySelector('#caption')!
const descriptions=['Dos locales cerrados y la puerta de madera','Balaustrada de mampostería','Malla verde y paños de privacidad','Macetas de barro y cerámica','Plantas en los extremos','Toldo bordó y cerramiento','Baranda verde claro','Hierro oscuro bajo la cornisa','Siete balcones sobre Salta']
function frame(index:number,smooth=true){
  cancelAnimationFrame(tween)
  selected=index
  for(const [i,b] of buttons.entries())b.setAttribute('aria-pressed',String(i===index))
  const full=index===8,door=index===0
  const y=full?11.31:door?1.878:3.94+(index-1)*(22.5-3.94)/7+1.162
  const x=full||index<=1?0:-.971
  const target=new T.Vector3(x,y,full?0:door?.36:1.12)
  const distance=Math.max(full?33:door?7.6:6.18,(full?14.7:door?14.3:11.37)/camera.aspect)
  controls.maxDistance=Math.max(45,distance*1.25)
  const position=new T.Vector3(x+distance*(full?-.176:door?.121:-.21),Math.max(y-(full?1.26:.541),1.621),target.z+distance)
  caption.textContent=descriptions[index]
  const old=camera.position.clone(),start=controls.target.clone(),time=performance.now()
  function tick(){
    const f=smooth?Math.min(1,(performance.now()-time)/610):1,k=f*f*(3-2*f)
    controls.target.lerpVectors(start,target,k);camera.position.lerpVectors(old,position,k)
    controls.update();draw()
    if(f<1)tween=requestAnimationFrame(tick)
  }
  tick()
}
for(let i=8;i>=0;i--){
  const b=document.createElement('button')
  b.textContent=i===8?'Todo':i===0?'PB':String(i)
  b.title=i===8?'Fachada completa':i===0?'Planta baja':'Piso '+i
  b.setAttribute('aria-label',b.title)
  b.onclick=()=>frame(i)
  nav.appendChild(b);buttons[i]=b
}
function draw(){renderer.render(scene,camera)}
controls.addEventListener('start',()=>cancelAnimationFrame(tween))
controls.addEventListener('change',draw)
addEventListener('keydown',e=>{
  if(/^[0-8]$/.test(e.key))frame(+e.key)
  if(e.key==='ArrowUp'||e.key==='ArrowDown')frame(T.MathUtils.clamp(selected+(e.key==='ArrowUp'?1:-1),0,8))
  if(e.key==='Home')frame(2)
})
function resize(){
  renderer.setPixelRatio(Math.min(2,devicePixelRatio))
  renderer.setSize(innerWidth,innerHeight)
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();frame(selected,false)
}
addEventListener('resize',resize);resize()
