import {boostLimit,clamp,cruiseLimit,minSpeed} from './flight.ts'
import type {Horn} from './landing-traffic.ts'

export class Engine {
  private ctx?:AudioContext
  private volume?:GainNode
  private motor?:OscillatorNode
  private wind?:GainNode
  private filter?:BiquadFilterNode
  private hornWave?:PeriodicWave
  private noise?:AudioBuffer
  private nextImpact=0
  private active=false
  enabled=false

  toggle(){
    if(!this.ctx){
      const ctx=new AudioContext()
      this.ctx=ctx
      this.volume=ctx.createGain()
      this.volume.gain.value=0
      this.volume.connect(ctx.destination)
      this.motor=ctx.createOscillator()
      this.motor.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(10),new Float32Array([0,1,0.65,0.55,0.19,0.25,0.15,0.07,0.03,0.02])))
      this.motor.connect(this.volume)
      this.motor.start()

      const buffer=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
      this.noise=buffer
      const data=buffer.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*0.7
      const wind=ctx.createBufferSource()
      wind.buffer=buffer;wind.loop=true
      const low=ctx.createBiquadFilter()
      this.filter=low
      this.wind=ctx.createGain()
      this.wind.gain.value=0
      low.frequency.value=700
      wind.connect(low).connect(this.wind).connect(this.volume)
      wind.start()
    }
    this.enabled=!this.enabled
    if(this.enabled)void this.ctx.resume()
  }

  honk({distance,pan,truck}:Horn){
    const ctx=this.ctx
    if(!ctx||!this.enabled||!this.active)return
    const t=ctx.currentTime
    const duration=truck?.37:.16+Math.random()*.14
    const pitch=(truck?274:398)*(.94+Math.random()*.12)
    const envelope=ctx.createGain(),position=ctx.createStereoPanner()
    position.pan.value=pan
    envelope.connect(position).connect(this.volume!)
    const gain=.85/(1+distance/32)
    envelope.gain.setValueAtTime(0,t)
    envelope.gain.linearRampToValueAtTime(gain,t+.014)
    envelope.gain.setValueAtTime(gain,t+duration)
    envelope.gain.exponentialRampToValueAtTime(.001,t+duration+.065)
    this.hornWave??=ctx.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.62,.45,.18,.12,.06,.03]))
    for(const ratio of [1,1.255]){
      const note=ctx.createOscillator()
      note.setPeriodicWave(this.hornWave)
      note.frequency.setValueAtTime(pitch*ratio*1.025,t)
      note.frequency.exponentialRampToValueAtTime(pitch*ratio,t+.045)
      note.connect(envelope)
      note.start(t)
      note.stop(t+duration+.07)
    }
  }

  impact(strength:number,distance:number){
    const ctx=this.ctx
    if(!ctx||!this.enabled||!this.active||ctx.currentTime<this.nextImpact)return
    const t=ctx.currentTime
    this.nextImpact=t+.15
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain()
    noise.buffer=this.noise!
    filter.frequency.setValueAtTime(5200,t)
    filter.frequency.exponentialRampToValueAtTime(210,t+.19)
    volume.gain.setValueAtTime(3.6*strength/(1+distance/24),t)
    volume.gain.exponentialRampToValueAtTime(.001,t+.39)
    noise.connect(filter).connect(volume).connect(this.volume!)
    noise.start(t,Math.random()*2,.4)
  }

  update(speed:number,active:boolean){
    this.active=active
    if(!this.ctx)return
    const t=this.ctx.currentTime
    const rush=clamp((speed-minSpeed)/(boostLimit-minSpeed),0,1)
    this.filter!.frequency.setTargetAtTime(670+2450*rush,t,.12)
    this.wind!.gain.setTargetAtTime(.75+1.55*rush,t,.12)
    // Keep the same peak engine pitch and gain across the wider boost range.
    speed=Math.min(speed,cruiseLimit)+22*clamp((speed-cruiseLimit)/(boostLimit-cruiseLimit),0,1)
    this.volume!.gain.setTargetAtTime(this.enabled&&active?0.076+speed*0.001:0,t,0.1)
    this.motor!.frequency.setTargetAtTime(29+speed*0.82+0.22*Math.sin(t*5),t,0.06)
  }
}

