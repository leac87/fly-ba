import test from 'node:test'
import assert from 'node:assert/strict'
import {airspeed,boostLimit,cruiseLimit,DEG,fly,initial,minSpeed} from '../src/flight.ts'
import {aerialView,flightPriority} from '../src/stream-work.ts'
import {guide} from '../src/guide.ts'
import {FlightView} from '../src/flight-view.ts'
import {FlightResolution} from '../src/flight-resolution.ts'
import {Engine} from '../src/audio.ts'

test('plain throttle reaches 800 km/h in guided and manual flight and coasts there without Shift',()=>{
  const guided=initial(),manual=initial()
  let travel=0
  for(let i=0;i<9*360;i++){
    travel=guide(guided,travel,1/360,1)
    fly(manual,{turn:0,lift:0,gas:1},1/360,false)
  }
  for(const s of [manual,guided]){
    assert.equal(s.speed*3.6,800)
    assert.equal(airspeed(s.speed,0,.1),s.speed)
    assert.equal(airspeed(s.speed,1,.1,false,-.5),boostLimit)
    assert.ok(airspeed(s.speed,-1,.1)<s.speed)
  }
})

test('guided and manual flight brake to 2 km/h and coast 5 metres in 9 seconds',()=>{
  const guided=initial(),manual=initial()
  let travel=0
  const step=gas=>{
    travel=guide(guided,travel,1/90,gas)
    fly(manual,{turn:0,lift:0,gas},1/90,false)
  }
  for(let i=0;i<3*90;i++)step(-1)
  const {x,z,y}=manual,start=travel
  for(let i=0;i<9*90;i++)step(0)
  for(const s of [manual,guided])assert.equal(s.speed*3.6,2)
  assert.equal(manual.y,y)
  assert.ok(Math.abs(Math.hypot(manual.x-x,manual.z-z)-5)<1e-6)
  assert.ok(Math.abs(travel-start-5)<1e-6)
  step(1)
  for(const s of [manual,guided])assert.ok(s.speed>minSpeed)
})

test('boost shortens acceleration time and releasing Shift keeps the selected speed',()=>{
  let v=initial().speed
  assert.ok(airspeed(v,1,.1,true)>airspeed(v,1,.1))
  for(let i=0;i<540;i++)v=airspeed(v,1,1/90,true)
  assert.equal(v,boostLimit)
  assert.equal(airspeed(v,1,.1,false),v)
  assert.equal(airspeed(v,0,.1,false),v)
  for(let i=0;i<9*90;i++)v=airspeed(v,-1,1/90)
  assert.equal(v,minSpeed)
  assert.equal(airspeed(v,-1,.1,true),minSpeed)
})

test('guided flight and manual turns respond to boost, while forced return eases off',()=>{
  const s=initial()
  let travel=0
  for(let i=0;i<1800;i++)travel=guide(s,travel,1/300,1,true)
  assert.equal(s.speed,boostLimit)
  const before=s.yaw,throttle={turn:1,lift:0,gas:1,boost:true}
  for(let i=0;i<150;i++)fly(s,throttle,1/300,false)
  assert.ok(s.yaw>before&&s.bank>.6)
  assert.equal(s.speed,boostLimit)
  fly(s,throttle,1/300,true)
  assert.ok(s.speed<boostLimit)
})

function maneuver(s,turn,lift,seconds){
  const input={turn,lift,gas:0,boost:true}
  const steps=Math.ceil(seconds*360)
  for(let i=0;i<steps;i++)fly(s,input,seconds/steps,false)
  return s
}

test('sightseeing turns stay as controllable at 2 km/h as at 54 km/h',()=>{
  for(const direction of [-1,1]){
    const turn=speed=>maneuver({...initial(),bank:0,yaw:0,speed},direction,0,.5)
    const slow=turn(minSpeed)
    assert.ok(slow.yaw*direction>0)
    assert.equal(slow.yaw,turn(15).yaw)
    assert.equal(slow.speed,minSpeed)
  }
})

test('left, right, climb and dive inputs taper progressively with airspeed',()=>{
  for(const direction of [-1,1]){
    let previous
    for(const speed of [15,27,cruiseLimit,110,165,boostLimit]){
      const level={...initial(),bank:0,yaw:0,speed}
      const turn=maneuver({...level},direction,0,.5)
      const vertical=maneuver({...level},0,direction,.2)
      const angles=[turn.yaw,turn.bank,vertical.pitch].map(a=>a*direction/DEG)
      assert.ok(angles.every(a=>a>0))
      if(previous)assert.ok(angles.every((a,i)=>a<previous[i]),'speed '+speed)
      if(speed===27)assert.ok(angles[0]>24&&angles[2]>26)
      if(speed===boostLimit)assert.ok(angles[0]>3&&angles[0]<7&&angles[2]>5&&angles[2]<10)
      previous=angles
    }
  }
})

test('low-speed controls reverse promptly and level out on release, including partial stick input',()=>{
  const s={...initial(),yaw:0,bank:0}
  maneuver(s,.5,.5,.2)
  assert.ok(s.bank>.35&&s.bank<.5&&s.pitch>.25&&s.pitch<.4)
  maneuver(s,-.5,-.5,.12)
  assert.ok(s.bank<0&&s.pitch<0)
  maneuver(s,0,0,.4)
  assert.ok(Math.abs(s.bank)<.01&&Math.abs(s.pitch)<.01)
})

test('load the current sector and forward corridor first, including after a U-turn',()=>{
  const s={...initial(),x:0,z:0,yaw:0,speed:boostLimit}
  const score=()=>flightPriority(s,(id,x,z)=>Math.hypot(x,id-z))
  assert.equal(score()(0),0)
  assert.ok(score()(-500)<score()(260))
  s.yaw=Math.PI
  assert.ok(score()(500)<score()(-260))
  s.pitch=Math.PI/2
  assert.ok(score()(500)>score()(-260))
})

test('detail switching has separate thresholds for approaches and departures',()=>{
  const s={...initial(),speed:55}
  assert.equal(aerialView(s,false),true)
  s.y=30
  assert.equal(aerialView(s,true),true)
  assert.equal(aerialView(s,false),false)
  s.y=20
  assert.equal(aerialView(s,true),false)
  s.speed=boostLimit
  assert.equal(aerialView(s,false),true)
  assert.equal(aerialView(initial(),false),false)
})

test('a single stall does not switch resolution, sustained pressure does, HUD-sized screens stay native',()=>{
  const q=new FlightResolution()
  let now=0
  const frame=(ms,active=true,area=1920*1080)=>q.sample(now+=ms,active,area)
  for(let i=0;i<96;i++)assert.equal(frame(i===9?95:16.7),1)
  for(let i=0;i<48;i++)frame(34)
  const scale=frame(34)
  assert.ok(scale>=.75&&scale<.8)
  for(let i=0;i<300;i++)assert.equal(frame(16.7),scale)
  for(let i=0;i<120;i++)frame(16.7)
  assert.equal(frame(16.7),1)
  for(let i=0;i<96;i++)frame(34)
  assert.equal(frame(34),scale)
  assert.equal(frame(34,false),1)
  for(let i=0;i<120;i++)assert.equal(frame(34,true,1280*720),1)
})

test('camera responds consistently at 30 and 120 Hz and respects cockpit, scout and reduced motion',()=>{
  const s={...initial(),speed:boostLimit,bank:.84}
  const view=new FlightView(),other=new FlightView()
  assert.equal(view.fov(false,0,false),54)
  for(let i=0;i<30;i++)view.update(s,1/30,false,false)
  for(let i=0;i<120;i++)other.update(s,1/120,false,false)
  assert.ok(Math.abs(view.speed-other.speed)<.0001)
  assert.ok(Math.abs(view.lead-other.lead)<.0002)
  assert.ok(view.lead>0&&view.lead<.061)
  assert.ok(view.fov(false,0,false)>61.5&&view.fov(false,0,false)<=62)
  assert.equal(view.fov(false,1,false),54)
  assert.equal(view.fov(true,2,true),63)
  s.bank=-.84
  for(let i=0;i<10;i++)view.update(s,1/30,false,false)
  assert.ok(view.lead<0)
  view.update(s,1/60,false,true)
  assert.equal(view.fov(false,0,false),54)
  assert.ok(view.lead===0)
})

test('wind and engine rise with airspeed, and pausing or muting silences horns and crashes',()=>{
  const previous=globalThis.AudioContext
  const gains=[],notes=[],sources=[]
  const param=()=>({value:0,setTargetAtTime(value,time,ramp){assert.ok(ramp>0);this.value=value},
    setValueAtTime(value){this.value=value},linearRampToValueAtTime(value){this.value=value},
    exponentialRampToValueAtTime(value){assert.ok(value>0);this.value=value}})
  const node=()=>({connect(other){this.output=other;return other},start(){},stop(t){this.end=t},setPeriodicWave(){},frequency:param()})
  let motor,filter,ctx
  globalThis.AudioContext=class {
    constructor(){ctx=this}
    currentTime=0
    sampleRate=500
    createGain(){const gain=Object.assign(node(),{gain:param()});gains.push(gain);return gain}
    createOscillator(){const osc=node();notes.push(osc);return motor=osc}
    createStereoPanner(){return Object.assign(node(),{pan:param()})}
    createBiquadFilter(){return filter=node()}
    createPeriodicWave(){}
    createBuffer(){return {getChannelData:()=>new Float32Array(1500)}}
    createBufferSource(){const source=node();sources.push(source);return source}
    resume(){}
  }
  try{
    const sound=new Engine()
    sound.update(55,true)
    assert.equal(gains.length,0)
    sound.toggle()
    const [master,wind]=gains
    sound.update(27,true)
    const pitch=motor.frequency.value,level=wind.gain.value,low=filter.frequency.value
    sound.update(boostLimit,true)
    assert.ok(master.gain.value>0&&master.gain.value<.16)
    assert.ok(motor.frequency.value>pitch&&wind.gain.value>level&&filter.frequency.value>low)
    const horn={distance:15,pan:-.6,truck:false}
    sound.honk(horn)
    assert.equal(notes.length,3)
    assert.ok(notes[1].frequency.value<notes[2].frequency.value)
    for(const tone of notes.slice(1)){
      assert.ok(tone.end>0&&tone.end<.4)
      const panner=tone.output.output
      assert.equal(panner.pan.value,horn.pan)
      assert.equal(panner.output,master)
    }
    sound.impact(.8,12)
    sound.impact(.8,12)
    assert.equal(sources.length,2) // Wind and one crash, even on a simultaneous pileup.
    assert.equal(sources[1].output.output.output,master)
    ctx.currentTime=1
    sound.update(boostLimit,false)
    sound.honk(horn)
    sound.impact(.8,12)
    assert.equal(sources.length,2)
    assert.equal(notes.length,3)
    assert.equal(master.gain.value,0)
    sound.toggle()
    sound.update(boostLimit,true)
    sound.honk(horn)
    sound.impact(.8,12)
    assert.equal(sources.length,2)
    assert.equal(notes.length,3)
    assert.equal(master.gain.value,0)
  }finally{
    if(previous===undefined)delete globalThis.AudioContext
    else globalThis.AudioContext=previous
  }
})
