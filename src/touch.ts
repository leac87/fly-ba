import {clamp} from './flight.ts'

// Work in CSS pixels. A thumb should have the same travel at 1x and 3x.
// Ignore a resting finger and soften the centre without limiting full bank.
export function stickAxes(dx:number,dy:number,radius:number){
  const distance=Math.hypot(dx,dy)
  const travel=clamp((distance-6)/(radius-6),0,1)
  if(!travel)return {turn:0,lift:0}
  const strength=travel*(.52+.48*travel)
  // A sideways sweep naturally arcs a little. Keep a level turn easy.
  const axis=(v:number)=>Math.abs(v)<=distance*.14?0:Math.sign(v)*(Math.abs(v)/distance-.14)/.86
  return {turn:axis(dx)*strength,lift:axis(-dy)*strength}
}

export function touchControls(steer:HTMLElement,stick:HTMLElement,knob:HTMLElement,
                              faster:HTMLElement,slower:HTMLElement){
  const input={turn:0,lift:0,gas:0,boost:false}
  let pilot:number|undefined,power:number|undefined
  let x=0,y=0,homeX=0,homeY=0,radius=0,split=0,boostY=0
  function center(){
    pilot=undefined
    input.turn=input.lift=0
    stick.classList.remove('active')
    stick.style.transform=knob.style.transform=''
  }
  function idle(){
    power=undefined
    input.gas=0;input.boost=false
    faster.classList.remove('active','boost')
    slower.classList.remove('active')
  }
  function bind(node:HTMLElement,start:(e:PointerEvent)=>boolean,move:(e:PointerEvent)=>void,end:(e:PointerEvent)=>void){
    node.onpointerdown=e=>{
      if(e.button!==0||!start(e))return
      e.preventDefault()
      node.setPointerCapture(e.pointerId)
      move(e)
    }
    node.onpointermove=move
    node.onpointerup=node.onpointercancel=node.onlostpointercapture=end
    node.oncontextmenu=e=>e.preventDefault()
  }
  bind(steer,e=>{
    if(pilot!==undefined)return false
    pilot=e.pointerId
    const box=stick.getBoundingClientRect()
    homeX=box.left+box.width/2;homeY=box.top+box.height/2
    radius=box.width*.37
    x=e.clientX;y=e.clientY
    stick.classList.add('active')
    return true
  },e=>{
    if(pilot!==e.pointerId)return
    const dx=e.clientX-x,dy=e.clientY-y
    const scale=Math.min(1,radius/Math.hypot(dx,dy))
    // Follow an overextended thumb so reversing never needs a long drag back.
    x=e.clientX-dx*scale;y=e.clientY-dy*scale
    Object.assign(input,stickAxes(dx,dy,radius))
    stick.style.transform='translate('+(x-homeX)+'px,'+(y-homeY)+'px)'
    knob.style.transform='translate('+dx*scale*.86+'px,'+dy*scale*.86+'px)'
  },e=>{if(pilot===e.pointerId)center()})
  for(const button of [faster,slower]){
    bind(button,e=>{
      if(power!==undefined)return false
      power=e.pointerId
      const box=faster.getBoundingClientRect()
      split=box.bottom
      boostY=Math.min(e.clientY,split-box.height/2)-44
      return true
    },e=>{
      if(power!==e.pointerId)return
      input.gas=e.clientY<split?1:-1
      input.boost=e.clientY<boostY+(input.boost?10:0)
      faster.classList.toggle('active',input.gas>0)
      faster.classList.toggle('boost',input.boost)
      slower.classList.toggle('active',input.gas<0)
    },e=>{if(power===e.pointerId)idle()})
  }
  return {input,release(){center();idle()}}
}
