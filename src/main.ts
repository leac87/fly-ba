import './style.css'
import './map.css'
import './touch.css'
import {touchControls} from './touch'
import {ElevationGrid,type TerrainData} from './terrain'
import {Engine} from './audio'
import {pilot} from './runway'
import {approach,clamp,localHit,initial,LIMIT,HEIGHT_LIMIT,cruiseLimit,type Controls} from './flight'
import {openingFlight,openingDuration} from './opening'
import type {Atlas,Skyline,Destination} from './atlas'
import {unpack,cityDistance} from './survey'
import type {LaunchPack} from './launch'
import {complete} from './stream-work'
import {el,instruments,mapSteps,setCourse} from './hud'
import {flightRenderer,world} from './world'
import type {Relief} from './scans'

const canvas=el('game') as HTMLCanvasElement&{neighborhood?:Promise<LaunchPack|undefined>}
const coarse=matchMedia('(pointer: coarse)')
const touchUI=()=>document.documentElement.classList.contains('touch')
function selectTouch(active:boolean){
  document.documentElement.classList.toggle('touch',active)
}
selectTouch(coarse.matches)
coarse.addEventListener('change',()=>selectTouch(coarse.matches))
// Convertible laptops can have a mouse as the primary pointer.
window.addEventListener('pointerdown',e=>{
  if(!coarse.matches&&e.target===canvas)selectTouch(e.pointerType!=='mouse')
  if(e.pointerType==='touch')selectTouch(true)
},true)
type Phase='ready'|'playing'|'paused'|'crashed'
async function loadCity(startBuses?:(routes:NonNullable<Atlas['buses']>)=>void){
  const [data,far,reliefs,motor,fringe,buses,busways,plazas,walls,horizon,heights,corners,rooftops,patios,modules]=await Promise.all([
    unpack<Atlas>('index'),unpack<Skyline>('sky'),unpack<Relief[]>('heritage'),
    unpack<import('./motor').MotorData>('motor'),unpack<Atlas['fringe']>('fringe'),
    unpack<import('./bus-service').Service[]>('colectivos','high').then(routes=>{startBuses?.(routes);return routes}),unpack<number[][]>('busways'),
    unpack<Atlas['plazas']>('plazas'),unpack<Atlas['walls']>('walls'),unpack<Atlas['horizon']>('horizon'),
    unpack<TerrainData>('terrain'),unpack<Atlas['corners']>('corners'),unpack<Atlas['rooftops']>('rooftops'),
    unpack<Atlas['patios']>('patios'),import('./citywide')
  ])
  data.corners=corners
  data.elevation=new ElevationGrid(heights)
  data.horizon=horizon
  data.walls=walls
  data.rooftops=rooftops
  data.patios=patios
  data.plazas=plazas
  data.busways=busways
  data.buses=buses
  data.motor=motor
  data.fringe=fringe
  return {data,far,reliefs,modules}
}

async function run(){
  const embedded=!location.hash&&document.getElementById('metro-obelisco')
  const first=embedded?unpack<LaunchPack>('obelisco'):canvas.neighborhood
  const renderer=flightRenderer(canvas)
  const pack=await first
  delete canvas.neighborhood
  const city=pack?undefined:await loadCity()
  let data=pack?pack.atlas:city!.data
  if(pack)data.elevation=new ElevationGrid(pack.heights)
  if(pack)complete(mapSteps(data))
  const {solids,render,busFocus,trainFocus,warm,collision,visibleFront,obstructed,flightSurvey,flightObstacles,expand,finishSigns,startBuses,ready}=world(renderer,data,pack)
  type City=Awaited<ReturnType<typeof loadCity>>
  let tools:City['modules']|undefined
  let history:ReturnType<City['modules']['historyViewer']>|undefined
  let navigator:ReturnType<City['modules']['explorer']>|undefined
  let scout=false,destination:Destination|undefined
  let arrival:{x:number;z:number;yaw:number;site:number}|undefined
  function rememberDoor(target:Destination){
    arrival=target.site===undefined?undefined:{x:s.x,z:s.z,yaw:s.yaw,site:target.site}
  }
  let boundsClock=0
  let assisted=true
  let route:Awaited<ReturnType<City['modules']['planFlight']>>|undefined
  let elapsed=0
  function autopilot(value:boolean){
    assisted=value
    if(!value)route=undefined
    document.body.classList.toggle('guided',value)
    document.body.classList.toggle('customStart',!!destination)
    setCourse(value&&!route,destination)
    el('auto').setAttribute('aria-pressed',String(value))
    const restart=!value&&phase==='playing'
    el('auto').title=value?'Take control (G)':restart?'Restart the guided route (G)':'Follow the route (G)'
    el('auto').firstChild!.textContent=restart?'Restart route':'Autopilot'
    el('auto').setAttribute('aria-label',restart?'Restart guided route':'Autopilot')
  }
  function takeControl(){
    if(!assisted)return
    if(route){
      // A knife-edge pass is flying straight. Recover the wings without
      // steering into the nearest facade.
      s.steeringBank=0
      boundsClock=0
      toast('You have control')
    }
    autopilot(false)
    s.speed=Math.min(s.speed,cruiseLimit)
    s.pitch=Math.max(s.pitch,-.4)
  }
  function toggleGuide(){
    if(!assisted&&(phase==='playing'||destination||scout))reset(phase==='playing')
    if(assisted)takeControl()
    else autopilot(true)
    toast(assisted?'Guided flight to La Bombonera':'Free flight')
  }
  el('auto').onclick=toggleGuide
  const engine=new Engine()
  let s=initial(),phase:Phase='ready',previous:Phase='ready',mode=0
  let snap=true,returning=false,time=0,last=performance.now(),lastHud=-1
  let look=0,elevate=0,drag:{x:number;y:number;id:number}|null=null
  const controls=touchControls(el('steer'),el('stick'),el('knob'),el('faster'),el('slower'))
  const touch=controls.input
  const held=new Set<string>()
  let timer=0,waiting=false,requestedCity=false,failed=false
  const unavailable='City download failed. Reload to try again.'
  function waitingForCity(feature:string){
    requestedCity=true
    toast(failed?unavailable:feature+' is loading…')
  }
  function toast(msg:string){
    el('toast').textContent=msg
    el('toast').classList.toggle('visible',!!msg)
    clearTimeout(timer)
    if(msg)timer=window.setTimeout(()=>{
      if(waiting)el('toast').textContent=failed?unavailable:'Loading the next blocks…'
      else el('toast').classList.remove('visible')
    },2000)
  }
  function release(){
    held.clear()
    drag=null
    controls.release()
  }
  function change(next:Phase){
    phase=next
    autopilot(assisted)
    document.body.dataset.state=phase
    const dialog=next==='paused'||next==='crashed'
    el('shade').hidden=!dialog
    el('hud').inert=dialog
    if(dialog){
      release()
      el('status').textContent=next==='crashed'?'Flight ended':scout?'Street view paused':'Flight paused'
      el('message').textContent=next==='crashed'?'You made contact with the city.':scout?el('place').textContent:route?'Flying to '+destination!.label:assisted?'Obelisco to La Bombonera · Steer to take control':'Free flight over Buenos Aires'
      el('resume').textContent=next==='crashed'?'Fly again':scout?'Resume exploring':previous==='ready'?'Start flight':'Resume flight'
      el('guideAgain').hidden=assisted
      el('reset').textContent=next==='crashed'?'Back to start':'Reset flight'
      el('resume').focus({preventScroll:true})
    }
    engine.update(s.speed,!scout&&phase==='playing')
    el('faster').setAttribute('aria-label',scout?'Rise':'Faster, slide up for boost')
    el('slower').setAttribute('aria-label',scout?'Descend':'Slower')
    el('camera').setAttribute('aria-label',scout?'Return to plane':'Change camera')
    lastHud=-1
  }
  function reset(start:boolean){
    route=undefined
    s=initial()
    busFocus(undefined,time)
    trainFocus(undefined,time)
    scout=false;destination=undefined;document.body.classList.remove('scout')
    boundsClock=0
    release()
    returning=false
    look=elevate=0
    snap=true
    if(!start)mode=0
    change(start?'playing':'ready')
    toast('')
  }
  function pause(){
    if(phase==='crashed'){reset(false);return}
    if(phase==='paused'){change(previous);return}
    previous=phase
    change('paused')
  }
  function launch(){
    if(phase==='crashed') reset(true)
    else change('playing')
  }
  const obstacle=localHit(solids)
  function blocked(point:typeof s){return !!(obstacle(point,scout)||collision(point,scout))}
  function blockedView(point:typeof s){return blocked(point)||obstructed(point)}
  function toggleScout(){
    if(!tools){waitingForCity('Street view');return}
    const {streetView,clearStreet}=tools
    s.runway=undefined
    s.entrance=undefined
    if(scout){
      scout=false
      s.y=Math.max(130,s.y)
      while(s.y<HEIGHT_LIMIT&&blocked(s))s.y+=12
      s.speed=29;s.pitch=0
      toast('Free flight')
    }else{
      const focus:Destination=destination&&(phase==='ready'||Math.hypot(destination.x-s.x,destination.z-s.z)<310)?destination:{x:s.x,z:s.z,label:'Here',note:''}
      Object.assign(s,streetView(focus,data),{y:focus.eye??1.75,speed:0,bank:0})
      if(focus.train)trainFocus(focus.train,time)
      scout=true
      clearStreet(s,focus,blockedView)
      rememberDoor(focus)
      toast(touchUI()?'Street level · Drag above to look':'Street level · Drag to look · Q / E for height')
    }
    release()
    look=elevate=0;mode=0;snap=true
    document.body.classList.toggle('scout',scout)
    autopilot(false)
    change('playing')
  }
  function switchView(){
    if(scout){toggleScout();return}
    mode=(mode+1)%3
    look=elevate=0
    toast(['Chase camera','Cockpit camera','Wide camera'][mode])
    snap=true
  }
  function audio(){
    engine.toggle()
    el('audio').setAttribute('aria-pressed',String(engine.enabled))
    const title=engine.enabled?'Sound on':'Sound off'
    el('audio').setAttribute('aria-label',title)
    el('audio').title=title+' (M)'
    engine.update(s.speed,!scout&&(phase==='playing'||phase==='ready'))
    toast(title)
  }
  el('start').onclick=launch
  el('camera').onclick=switchView
  el('audio').onclick=audio
  el('pause').onclick=pause
  el('resume').onclick=launch
  el('reset').onclick=()=>reset(false)
  el('guideAgain').onclick=()=>{autopilot(true);reset(true)}
  let beforeMap:Phase='ready'
  function showMap(){
    if(navigator)navigator.show()
    else waitingForCity('City map')
  }
  el('openMap').onclick=showMap
  const radar=document.querySelector<HTMLElement>('.radar')!
  radar.onclick=showMap
  radar.onkeydown=e=>{if(e.key==='Enter')showMap()}
  async function connect({data:atlas,far,reliefs,modules}:City){
    await expand(modules.buildCity,atlas,far,reliefs,()=>s)
    data=atlas
    tools=modules
    far.length=0
    data.horizon=undefined
    data.busways=undefined
    for(const layer of [data.blocks,data.parks,data.ways,data.areas,data.profiles])layer.length=0
    if(data.fringe){data.fringe.paths.length=0;data.fringe.areas.length=0}
    history=tools.historyViewer(data,()=>{release();engine.update(0,false)},()=>s)
    navigator=tools.explorer(data,()=>s,()=>{
      beforeMap=phase
      release();engine.update(0,false)
    },()=>{
      last=performance.now();change(beforeMap)
    },async (launch,flyHere)=>{
      const next=flyHere?await modules.planFlight(s,launch,data,flightObstacles(),flightSurvey):undefined
      if(!next)await warm(launch.state)
      route=next
      elapsed=0
      busFocus(launch.destination.bus,time)
      trainFocus(launch.destination.train,time)
      s=route?route.sample(0):launch.state;destination=launch.destination;scout=launch.scout
      if(scout){modules.clearStreet(s,destination,blockedView);rememberDoor(destination)}
      else if(!route)while(s.y<HEIGHT_LIMIT&&blocked(s))s.y+=12
      document.body.classList.toggle('scout',scout)
      snap=true;returning=false;boundsClock=0
      look=elevate=0;mode=!route&&s.y>=700?2:0
      last=performance.now()
      assisted=!!route
      change(route||scout||s.entrance?'playing':'ready')
      if(route){
        toast(touchUI()?'Steer to take control':'Use arrows or W / S to take control')
        return
      }
      toast(s.runway?'Aeroparque · Start flight to take off':scout?touchUI()?'Drag above to look · Stick to walk':'Drag to look · W / S to move · Q / E for height':destination.label)
    })
    const entry=modules.detailLink(location.hash)??modules.siteLink(data,location.hash)
    if(city){
      if(!entry)await warm(initial())
      else await navigator.openDetail(entry,new URLSearchParams(location.search).get('mode')==='fly'?'fly':'view')
    }
    redraw=true
    if(requestedCity&&!waiting)toast('City map and street view ready')
    performance.mark('city-ready')
  }
  const inputs=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','ShiftLeft','ShiftRight']
  window.addEventListener('keydown',e=>{
    const code=e.code
    if(e.metaKey||e.altKey||navigator?.dialog.open||history?.dialog.open)return
    if(code==='ControlLeft'||code==='ControlRight'){
      held.add(code)
      return
    }
    if(e.ctrlKey&&(scout||!e.shiftKey||!['ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','KeyA','KeyD'].includes(code)))return
    if(inputs.includes(code)||code==='Space')e.preventDefault()
    if(e.repeat)return
    if(code==='KeyF'){e.preventDefault();showMap();return}
    if(code==='Escape'||code==='KeyP'){pause();return}
    if(code==='KeyR'){reset(phase!=='ready');return}
    if(code==='Space'){
      if(phase==='playing')pause()
      else launch()
      return
    }
    if(phase==='paused'||phase==='crashed')return
    if(code==='KeyV'){toggleScout();return}
    if(scout&&code==='KeyH'){history?.show();return}
    if(code==='KeyG')toggleGuide()
    if(code==='KeyM')audio()
    if(code==='KeyC')switchView()
    if(inputs.includes(code)){
      if(phase==='ready')launch()
      if(code!=='KeyQ'&&code!=='KeyE')takeControl()
      held.add(code)
    }
  })
  window.addEventListener('keyup',e=>held.delete(e.code))
  window.addEventListener('blur',()=>{release();if(phase==='playing'&&!history?.dialog.open&&!navigator?.dialog.open)pause()})
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&phase==='playing'&&!history?.dialog.open&&!navigator?.dialog.open)pause()
    if(document.hidden)engine.update(s.speed,false)
    last=performance.now()
  })
  canvas.onpointerdown=e=>{
    if(drag||phase==='paused'||phase==='crashed')return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,id:e.pointerId}
  }
  canvas.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    look=(drag.x-e.clientX)*5/Math.max(innerWidth,innerHeight*.7)
    elevate=clamp((drag.y-e.clientY)*2/innerHeight,-0.91,0.4)
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return
    if(scout){
      s.yaw+=look;s.pitch=clamp(s.pitch+elevate,-1.54,1.41);look=elevate=0
    }
    drag=null
  }
  let moving=false
  let redraw=true
  window.addEventListener('resize',()=>{redraw=true;controls.release();drag=null})
  window.addEventListener('pagehide',()=>{release();engine.update(s.speed,false)})
  const down=(...codes:string[])=>Number(codes.some(k=>held.has(k)))
  function frame(now:number){
    requestAnimationFrame(frame)
    if(navigator?.dialog.open||history?.dialog.open){last=now;return}
    if(!redraw&&(phase==='paused'||phase==='crashed')&&lastHud>=0){last=now;return}
    // A second window on the launch screen can otherwise compete for the
    // same GPU throughout a flight. Finish warming, then rest until focus.
    if(!redraw&&phase==='ready'&&!drag){
      if(time>2&&!document.hasFocus()){last=now;return}
      if(now-last<30)return
    }
    redraw=false
    const dt=clamp((now-last)/1000,0,0.1)
    last=now
    if(phase==='ready'||phase==='playing')time+=dt
    if(!drag){look=approach(look,0,6,dt);elevate=approach(elevate,0,6,dt)}
    const hold=phase==='playing'&&!ready(s)
    if(hold!==waiting){
      waiting=hold
      toast(hold?(failed?unavailable:'Loading the next blocks…'):'')
      lastHud=-1
    }
    if(phase==='playing'&&!hold){
      const steering=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA')
      const shift=!!down('ShiftLeft','ShiftRight')
      const input:Controls={
        turn:clamp(steering+touch.turn,-1,1),
        tightTurn:!shift&&((steering<0&&held.has('ArrowLeft')&&held.has('KeyA'))||
          (steering>0&&held.has('ArrowRight')&&held.has('KeyD'))),
        maneuver:shift&&steering?(down('ControlLeft','ControlRight')?'roll':'bank'):undefined,
        lift:clamp(down('ArrowUp')-down('ArrowDown')+touch.lift,-1,1),
        gas:clamp(down('KeyW')-down('KeyS')+touch.gas,-1,1),
        boost:touch.boost||shift
      }
      if(assisted&&(input.turn||input.lift||input.gas||input.boost)){
        takeControl()
        if(!touchUI())toast('Free flight')
      }
      boundsClock-=dt
      if(!route&&boundsClock<=0){
        const outside=cityDistance(data,s.x,s.z)
        if(!scout&&outside>LIMIT&&!returning){returning=true;toast('Turning back toward Buenos Aires')}
        if(outside<LIMIT-70&&returning){returning=false;toast('You have control')}
        boundsClock=.45
      }
      if(route){
        elapsed+=dt
        s=route.sample(elapsed)
        if(elapsed>=route.duration){
          autopilot(false)
          boundsClock=0
          if(!s.entrance)toast(destination!.label+' · You have control')
        }
      }else if(assisted){
        s=openingFlight(s.time+dt)
        if(s.time>=openingDuration){
          autopilot(false)
          toast('La Bombonera · You have control')
        }
      }else if(scout){
        const oldX=s.x,oldZ=s.z
        const move=down('KeyW')-down('KeyS')+touch.lift
        const turn=down('ArrowRight')-down('ArrowLeft')+touch.turn
        tools!.explore(s,dt,turn,move,down('KeyD')-down('KeyA'),down('KeyE')-down('KeyQ')+touch.gas,down('ArrowUp')-down('ArrowDown'),!!down('ShiftLeft','ShiftRight'))
        if(s.x!==oldX||s.z!==oldZ){
          if(blocked(s)&&!blocked({...s,x:oldX,z:oldZ})){
            s.x=oldX;s.z=oldZ;s.speed=0
          }
        }
      }else for(let left=dt;left>0;){
        // Bound travel per collision check even at full boost.
        const step=Math.min(left,1/90,.65/Math.max(s.speed,1))
        left-=step
        const event=pilot(s,input,step,returning,data.elevation)
        if(event==='overrun'||event==='hard'){change('crashed');break}
        if(event==='landing')toast(touchUI()?'Touchdown · + to depart · − to brake':'Touchdown · W to depart · S to brake')
        if(event==='free')toast('Free flight')
        if(blocked(s)){change('crashed');break}
      }
      if(s.y>=HEIGHT_LIMIT&&input.lift>0&&!el('toast').classList.contains('visible'))toast('Maximum altitude')
    }
    if(lastHud<0||now-lastHud>=33){
      instruments(s,!!route)
      if(arrival&&(!scout||Math.hypot(s.x-arrival.x,s.z-arrival.z)>1.4||Math.cos(s.yaw-arrival.yaw)<.993))
        arrival=undefined
      history?.track(scout&&s.y<24?visibleFront(s,arrival?.site):undefined)
      engine.update(s.speed,!scout&&!hold&&(phase==='playing'||phase==='ready'))
      lastHud=now
    }
    const sounds=render(s,time,dt,mode,look,elevate,snap,scout,false,assisted&&!route,route?.camera(elapsed))
    if(phase==='playing'){
      if(!moving&&s.time>0){performance.mark('flight-moving');moving=true}
      if(sounds.horn)engine.honk(sounds.horn)
      if(sounds.impact)engine.impact(sounds.impact.strength,Math.hypot(s.x-sounds.impact.x,s.z-sounds.impact.z))
    }
    snap=false
  }
  if(city)await connect(city)
  last=performance.now()
  frame(last)
  el('load').remove()
  performance.mark('first-flight-frame')
  if(!city){
    // Present the flight before requesting the citywide archives.
    await new Promise<void>(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))
    try{
      await Promise.all([loadCity(startBuses).then(connect),finishSigns()])
    }catch(error){
      failed=true
      console.error(error)
      toast(unavailable)
    }
  }
}
run().catch(err=>{
  console.error(err)
  el('load').textContent=String(err).includes('WebGL')?
    'Could not start the flight. Check that WebGL 2 is enabled and reload.':
    'The city data could not load. Reload the page or open the complete Fly-BA.html file.'
})

