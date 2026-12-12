import test from 'node:test'
import assert from 'node:assert/strict'
import {stickAxes,touchControls} from '../src/touch.ts'
import {FlightResolution,pixelRatio} from '../src/flight-resolution.ts'
import {FlightView} from '../src/flight-view.ts'
import {aerialView} from '../src/stream-work.ts'
import {fly,initial} from '../src/flight.ts'

test('thumb drift stays neutral, fine turns stay level and full deflection retains authority',()=>{
  for(const r of [36,42,51]){
    assert.deepEqual(stickAxes(4,-4,r),{turn:0,lift:0})
    const slight=stickAxes(r/2,2,r)
    assert.ok(slight.turn>.2&&slight.turn<.4)
    assert.equal(slight.lift,0)
    assert.equal(stickAxes(-2*r,0,r).turn,-1)
    assert.equal(stickAxes(0,-r,r).lift,1)
    assert.equal(stickAxes(0,r,r).lift,-1)
    const diagonal=stickAxes(r,-r,r)
    assert.ok(diagonal.turn>.6&&diagonal.lift===diagonal.turn)
    assert.ok(Math.hypot(diagonal.turn,diagonal.lift)<=1)
  }
})

function pad(){
  const node=()=>({
    classList:{add(){},remove(){},toggle(){}},style:{},setPointerCapture(){},
    getBoundingClientRect:()=>({left:12,top:600,width:116,height:116,bottom:716})
  })
  const steer=node(),stick=node(),knob=node(),up=node(),down=node()
  up.getBoundingClientRect=()=>({height:56,bottom:660})
  const {input,release}=touchControls(steer,stick,knob,up,down)
  return {steer,stick,knob,up,down,input,release}
}
const finger=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0,preventDefault(){}})
const neutral={turn:0,lift:0,gas:0,boost:false}

test('simultaneous stick and throttle have independent owners and recover from lost capture',()=>{
  const {steer,up,down,input,release,knob}=pad()
  steer.onpointerdown(finger(1,245,590))
  assert.deepEqual(input,neutral)
  steer.onpointermove(finger(1,450,590))
  up.onpointerdown(finger(2,350,621))
  assert.deepEqual(input,{turn:1,lift:0,gas:1,boost:false})
  down.onpointerdown(finger(3,350,680))
  steer.onpointerdown(finger(4,200,480))
  steer.onlostpointercapture(finger(4))
  assert.equal(input.turn,1)
  assert.equal(input.gas,1)
  up.onpointermove(finger(2,350,550))
  assert.ok(input.boost)
  steer.onpointermove(finger(1,390,590))
  assert.ok(input.turn<0)
  steer.onpointercancel(finger(1))
  assert.equal(input.turn,0)
  assert.ok(input.boost)
  up.onpointermove(finger(2,350,671))
  assert.equal(input.gas,-1)
  assert.ok(!input.boost)
  up.onlostpointercapture(finger(2))
  assert.deepEqual(input,neutral)
  steer.onpointerdown(finger(5,100,600))
  down.onpointerdown(finger(6,350,680))
  release()
  steer.onpointermove(finger(5,45,605))
  down.onpointermove(finger(6,350,700))
  assert.deepEqual(input,neutral)
  assert.equal(knob.style.transform,'')
})

test('a climbing bank levels out after release with consistent travel at different refresh rates',()=>{
  const flyAt=hz=>{
    const {steer,input}=pad()
    const s=initial()
    steer.onpointerdown(finger(8,120,600))
    steer.onpointermove(finger(8,150,564))
    for(let frame=0;frame<hz*2;frame++){
      if(frame===hz)steer.onpointerup(finger(8))
      for(let left=1/hz;left>0;){
        const step=Math.min(left,1/90)
        fly(s,input,step,false)
        left-=step
      }
    }
    assert.ok(Math.abs(s.bank)<.001&&Math.abs(s.pitch)<.001)
    assert.ok(s.y>49&&s.yaw>Math.PI+.45)
    return s
  }
  const slow=flyAt(30),fast=flyAt(120)
  assert.ok(Math.hypot(slow.x-fast.x,slow.y-fast.y,slow.z-fast.z)<.12)
})

test('narrow views lead cruise turns and respect reduced motion',()=>{
  const view=new FlightView(),s={...initial(),bank:.8}
  view.update(s,.1,true,false,true)
  assert.ok(view.lead>0&&view.lead<.05)
  assert.ok(view.fov(true,0,false,1)>view.fov(true,0,false))
  view.update(s,.1,false,true,true)
  assert.equal(view.lead,0)
})

test('touch rendering bounds pixel cost, adapts during cruise and keeps street detail on foot',()=>{
  assert.equal(pixelRatio(390,844,3,true),pixelRatio(844,390,3,true))
  assert.equal(pixelRatio(390,844,1,true),1)
  assert.ok(pixelRatio(1024,1366,2,true)**2*1024*1366<=1250001)
  const quality=new FlightResolution()
  let now=0
  const frame=ms=>quality.sample(now+=ms,true,900000,true)
  for(let i=0;i<48;i++)assert.equal(frame(i===8?85:16),1)
  for(let i=0;i<48;i++)frame(35)
  assert.ok(frame(35)<1)
  for(let i=0;i<450;i++)frame(16)
  assert.equal(frame(16),1)
  assert.ok(aerialView(initial(),false,true))
  assert.ok(!aerialView({...initial(),speed:0,y:1.75},true,true))
  assert.ok(!aerialView({...initial(),y:13},true,true))
})
