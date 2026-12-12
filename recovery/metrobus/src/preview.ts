import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {stationStudy,viaductStudy} from './study.ts'
import {platforms,stationPoint,expressway} from './metrobus.ts'
import {platform} from './metrobus-scene.ts'
import {metroPrint} from './metrobus-art.ts'
import {Batch} from './shapes'
import type {Sign} from './fronts'
import {boulevard} from './boulevard.ts'
import {crossings,carriageway,busCenter} from './nueve.ts'

const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.11,4400)
const canvas=renderer.domElement
document.body.prepend(canvas)
const controls=new OrbitControls(camera,canvas)
controls.maxPolarAngle=Math.PI/2-.008
controls.minDistance=.65;controls.maxDistance=540
const sky=new T.Color('#bdd8e8')
scene.background=sky;scene.fog=new T.FogExp2(sky,.00163)
const sun=new T.DirectionalLight('#fff4dc',2.96)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
sun.shadow.bias=-.00018;sun.shadow.normalBias=.038
scene.add(new T.HemisphereLight('#e9f7ff','#eed6bd',1.71),sun,sun.target)
let seed=32541
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function pick(items:string[]){return items[Math.floor(rng()*items.length)]}
const city=new T.Group(),study=new T.Group()
scene.add(city,study)
const b=new Batch(),pi=Math.PI
b.ground(0,260,1850,3600,'#535e68',-.033)
const tree=(x:number,z:number,r:number,flower=false,short=false)=>{
  const trunk=(short?1.16:1.49)*r
  b.column(x,trunk*.56,z,.204,trunk*1.12,'#756147')
  const tone=flower?['#ad8dcc','#957aba','#897eac']:['#537944','#608748','#759749','#88a347','#629064']
  for(let k=0;k<4;k++){
    const a=rng()*pi*2
    b.crown(x+r*Math.cos(a)*.42,trunk+.38*r+r*rng()*.42,z+r*Math.sin(a)*.46,.88*r,.78*r,.82*r,pick(tone),a)
  }
}
boulevard(b,tree,rng)
for(const side of [-1,1]){
  for(let i=1;i<crossings.length;i++){
    const [n,wn]=crossings[i-1],[s,ws]=crossings[i]
    const z=(n+wn+s-ws)/2,d=s-n-wn-ws
    const edge=z>1040?side===1?55:78:68
    b.box(edge*side,.082,z,10,.27,d,'#baad99')

    let u=n+wn+1
    while(u<s-ws-1){
      const span=Math.min(13+rng()*18,s-ws-u),h=18+rng()*57
      const x=(edge+5.2)*side,center=u+span/2
      const tone=pick(['#dac8ae','#999993','#c7b49c','#9f9487','#dfd6c5','#99a2a5','#a29d91'])
      b.box(x+side*14,h/2,center,28,h,span-.18,tone)
      b.box(x+side*14,h+.27,center,28.5,.54,span,'#e7dcc7')
      b.box(x+side*13,h+2,center,13,4,span*.65,'#998e81')
      const stories=Math.floor(h/3.26),glass=pick(['#3d5058','#5b7884','#536878','#304355'])
      if(span>3){
        b.box(x-side*.09,h*.5,center,.2,h-1.4,span-1.34,glass)
        for(let j=1;j<=stories;j++)b.box(x-side*.17,j*3.25,center,.44,.94,span-.2,tone)
        for(let j=1;j<span/3;j++)b.box(x-side*.229,h*.5,u+3*j,.19,h,.32,'#c8c1b0')
        b.box(x-side*.5,3.58,center,1.56,.51,span-.4,pick(['#493b3c','#074447','#7d493d','#434a53']))
      }
      u+=span
    }
    if(n===0||s===0)continue
    for(let k=0;k<8;k++){
      const lane=k<6?13.45+k*4.1:56.4+(k-6)*4.3
      for(let t=0;t<d-13;t+=27+rng()*47){
        if(rng()<.33)continue
        const p=n+wn+7+t,x=carriageway(side,lane,p)
        const a=Math.atan2(carriageway(side,lane,p+1)-carriageway(side,lane,p-1),2)
        const colour=pick(['#eeeeea','#222b32','#cedade','#dd5941','#698197','#1b2429','#eeeeea'])
        b.box(x,.52,p,1.87,.79,4.39,colour,a)
        b.box(x,1.047,p,1.73,.56,2.95,'#243b48',a)
        b.box(x,1.354,p,1.7,.101,2.69,colour==='#222b32'?'#ffbe28':colour,a)
        for(const k of [-1,1])for(const j of [-1,1]){
          b.oval(x+k*.9*Math.cos(a)+j*1.37*Math.sin(a),.334,p-k*.9*Math.sin(a)+j*1.37*Math.cos(a),.15,.346,.342,'#20282a',a)
        }
      }
    }
  }
}
// Context for the inspection scene. The live city supplies these landmarks.
for(const side of [-1,1]){
  b.box(0,.134,side*33,39,.35,37,'#d5c7b1')
  for(let j=0;j<18;j++)b.box(0,.127,side*(54+j*3.64),36-j*1.75,.29,3.69,'#88a651')
}
b.box(0,.17,0,41,.41,13,'#d4cbb6')
b.box(0,.676,0,9.16,.76,9.16,'#e4dac5')
const shaft=new T.Mesh(new T.CylinderGeometry(2.48,4.8,61,4).rotateY(pi*.25),new T.MeshLambertMaterial({color:'#ede5d4'}))
shaft.castShadow=true;shaft.position.set(0,31.55,0);city.add(shaft)
const peak=new T.Mesh(new T.ConeGeometry(2.48,5.45,4).rotateY(pi*.25),shaft.material)
peak.position.set(0,64.775,0);city.add(peak)
b.box(-45,32,937,35.4,64,48.5,'#d9cdb6')
for(let j=0;j<18;j++){
  for(const s of [-1,1])for(let k=0;k<15;k++)b.box(-45+(k-7)*2.256,4.51+j*3.3,937+s*24.25,1.45,1.89,.17,'#33424d')
  for(let k=0;k<20;k++)b.box(-27.25,4.51+j*3.3,937+(k-9.5)*2.29,.169,1.89,1.55,'#354552')
}
for(let k=0;k<4;k++)b.box(-41,66.25+4.5*k,937,23-2*k,4.5,45-k*4.57,'#dbcebc')
const signs:Sign[]=[]
const stops=platforms.filter(p=>p.shared).sort((a,b)=>a.z-b.z)
for(const p of stops){platform(b,p);platform(b,p,signs)}
b.mount(city)
// One texture per distinct sign for the inspection harness.
const memo=new Map<string,T.Material>()
const quad=new T.PlaneGeometry()
function letter(s:Sign,root:T.Object3D){
  const id=s.name+'/'+s.subtitle
  if(!memo.has(id)){
    const c=document.createElement('canvas'),w=Math.max(12,64*s.width/s.h)
    c.width=Math.ceil(w*1.6);c.height=104
    const ctx=c.getContext('2d')!
    ctx.scale(c.width/w,c.height/64)
    metroPrint(ctx,s,w)
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    memo.set(id,new T.MeshBasicMaterial({map}))
  }
  const m=new T.Mesh(quad,memo.get(id))
  m.position.set(s.x,s.y,s.z);m.rotation.y=s.a;m.scale.set(s.width,s.h,1)
  root.add(m)
}
for(const s of signs)letter(s,city)
const buses=new Batch()
for(const [z,side] of [[-293,1],[-200,-1],[218,1],[329,-1],[444,-1],[730,1],[826,-1],[1118,1],[1348,-1],[1599,1]]){
  const x=busCenter(side,z),red=pick(['#b5362c','#266e54','#238780','#174e75'])
  buses.box(x,1.69,z,2.48,2.68,11.49,'#f6ecd6')
  buses.box(x,.786,z,2.5,.874,11.54,red)
  buses.box(x,2.199,z,2.52,1.196,11.58,'#263e48')
  buses.box(x,3.038,z,2.56,.116,11.62,red)
  buses.box(x,3.221,z,1.877,.283,4.32,'#d8d7cb')
  for(const s of [-1,1]){
    for(const j of [-1,1])buses.oval(x+s*1.23,.497,z+j*3.46,.123,.526,.52,'#23292e')
    for(let j=-5;j<6;j++)buses.box(x+s*1.265,2.191,z+j*1.037,.031,1.193,.063,'#87959a')
    for(const j of [-4.79,1.23])buses.box(x-side*1.26,1.484,z+side*j,.061,2.138,1.28,'#203037')
  }
}
buses.mount(city)
const select=document.querySelector<HTMLSelectElement>('#line')!
const choose=document.querySelector<HTMLSelectElement>('#stop')!,buttons=[...document.querySelectorAll<HTMLButtonElement>('nav button')]
for(const [i,p] of stops.entries())choose.add(new Option(p.name,String(i)))
let mode=0,index=9,current=stops
const tour=document.querySelector<HTMLButtonElement>('#tour')!
let frame=0,paused:{z:number;direction:number}|undefined
function stopTour(){
  cancelAnimationFrame(frame)
  frame=0
  tour.textContent='Recorrer'
  tour.setAttribute('aria-pressed','false')
}
const highway='AU 25 de Mayo'
for(const line of ['9 de Julio',...new Set(platforms.filter(p=>!p.shared).map(p=>p.line)),highway])select.add(new Option(line,line))
let last=''
function disposeStudy(){
  for(const c of study.children)if(c instanceof T.InstancedMesh)c.dispose()
  study.clear()
}
select.onchange=()=>{
  const line=select.value
  current=line==='9 de Julio'?stops:platforms.filter(p=>p.line===line).sort((a,b)=>a.name.localeCompare(b.name,'es'))
  choose.replaceChildren()
  if(line===highway)choose.add(new Option('Carril reversible','0'))
  const names=new Map<string,number>()
  current.forEach((p,i)=>{
    const n=(names.get(p.name)||0)+1;names.set(p.name,n)
    choose.add(new Option(p.name+(n>1?' · '+n:''),String(i)))
  })
  index=line==='9 de Julio'?9:0
  mode=0;update()
}
function render(){renderer.render(scene,camera)}
function update(){
  stopTour();paused=undefined
  tour.hidden=select.value!=='9 de Julio'
  const au=select.value===highway,julio=select.value==='9 de Julio'
  city.visible=julio;study.visible=!julio
  if(last!==select.value+index){
    last=select.value+index;disposeStudy()
    if(au)viaductStudy(study)
    else if(!julio)stationStudy(study,current[index],letter)
  }
  const p=julio?stops[index]:{...stops[0],x:0,z:0,length:current[index]?.length??40}
  document.querySelector('footer')!.textContent=(julio?'9 de Julio':au?'Viaducto de estudio':'Andén de estudio')+' · Arrastrá para girar · Rueda para acercar · R para volver'
  choose.value=String(index)
  const sign=p.z>0?1:-1
  const from=stationPoint(p,sign*(p.length/2+31),sign*14)
  const eye=mode===0?[from.x,24,from.z]:mode===1?[p.x-sign*6.91,1.76,p.z+sign*(p.length*.5+6)]:
    mode===2?[p.x-sign*2.1,1.97,p.z+sign*(p.length*.5-2.7)]:[p.x+61,109,p.z+78]
  const target=mode===0?[p.x,1,p.z+sign*6]:mode===1?[p.x-sign*2.3,2.2,p.z+sign*(p.length*.5-8)]:
    mode===2?[p.x-sign*1.88,2.19,p.z-sign*4]:[p.x,0,p.z]
  if(!julio&&!au){
    const h=p.length/2
    const e=mode===0?[-12,14,-h-27]:mode===1?[-5.8,1.77,-h-6]:mode===2?[-.81,1.93,-h+2.01]:[-23,47,-h-17]
    eye.splice(0,3,...e)
    target.splice(0,3,mode===2?-.46:0,mode===1||mode===2?2.35:.94,mode===1?-h+6:1)
  }
  if(au){
    const path=expressway[1],i=Math.floor(path.length/6)*3
    p.x=path[i]/10;p.z=path[i+1]/10
    const y=path[i+2]/100
    const a=Math.atan2(path[i+3]-path[i],path[i+4]-path[i+1])
    const dist=[74,42,26,91][mode],off=[18,-4,0,67][mode]
    eye.splice(0,3,p.x-Math.sin(a)*dist+Math.cos(a)*off,y+[19,5,1.8,89][mode],p.z-Math.cos(a)*dist-Math.sin(a)*off)
    target.splice(0,3,p.x,y+.53,p.z)
  }
  camera.position.set(eye[0],eye[1],eye[2])
  camera.near=mode===3?.75:mode===0?.4:.075
  camera.updateProjectionMatrix()
  controls.target.set(target[0],target[1],target[2])
  const range=mode===3?196:mode===0?119:mode===1?82:79
  sun.position.set(p.x-111,189,p.z-90)
  sun.target.position.set(p.x,0,p.z)
  Object.assign(sun.shadow.camera,{left:-range,right:range,bottom:-range,top:range,near:1,far:551})
  sun.shadow.camera.updateProjectionMatrix()
  renderer.shadowMap.needsUpdate=true
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(mode===i)))
  controls.update();render()
}
function resize(){
  renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();render()
}
choose.onchange=()=>{index=Number(choose.value);update()}
buttons.forEach((b,i)=>b.onclick=()=>{mode=i;update()})
function next(k:number){if(!current.length)return;index=(index+k+current.length)%current.length;update()}
document.querySelector<HTMLButtonElement>('#left')!.onclick=()=>next(-1)
document.querySelector<HTMLButtonElement>('#right')!.onclick=()=>next(1)
addEventListener('keydown',event=>{
  if(event.target===choose||event.target===select)return
  if(event.key==='ArrowLeft')next(-1)
  if(event.key==='ArrowRight')next(1)
  if(event.key==='r')update()
})
controls.addEventListener('change',render)
addEventListener('resize',resize)
tour.onclick=()=>{
  if(frame){paused={z:camera.position.z,direction:Math.sign(controls.target.z-camera.position.z)};stopTour();tour.textContent='Seguir';return}
  const start=performance.now()
  const at=stops[index].z,direction=paused?.direction??(at>0?-1:1)
  const from=paused?.z??(at-direction*72),to=direction===1?1745:-903
  let lit=Infinity
  tour.textContent='Pausa'
  tour.setAttribute('aria-pressed','true')
  buttons.forEach(b=>b.setAttribute('aria-pressed','false'))
  camera.near=.73;camera.updateProjectionMatrix()
  Object.assign(sun.shadow.camera,{left:-164,right:164,top:164,bottom:-164})
  sun.shadow.camera.updateProjectionMatrix()
  function flight(time:number){
    const z=from+(time-start)*.023*direction
    const x=busCenter(-direction,z)-direction*7.9
    const h=18+18*Math.exp(-(z*z)/24000)
    camera.position.set(x,h,z)
    controls.target.set(busCenter(-direction,z+direction*63),2.7,z+direction*63)
    if(Math.abs(z-lit)>48){
      lit=z
      sun.position.set(x-111,189,z-90+direction*59)
      sun.target.position.set(x,0,z+direction*59)
      renderer.shadowMap.needsUpdate=true
    }
    const nearest=stops.reduce((best,p)=>Math.abs(z-p.z)<Math.abs(z-best.z)?p:best)
    index=stops.indexOf(nearest);choose.value=String(index)
    controls.update()
    if((z-to)*direction<0)frame=requestAnimationFrame(flight)
    else {stopTour();paused=undefined}
  }
  frame=requestAnimationFrame(flight)
}
controls.addEventListener('start',()=>{stopTour();paused=undefined})
resize();update()
