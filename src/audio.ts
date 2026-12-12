export class Engine {
  private ctx?:AudioContext
  private volume?:GainNode
  private motor?:OscillatorNode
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
      const data=buffer.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*0.7
      const wind=ctx.createBufferSource()
      wind.buffer=buffer;wind.loop=true
      const low=ctx.createBiquadFilter()
      low.frequency.value=900
      wind.connect(low).connect(this.volume)
      wind.start()
    }
    this.enabled=!this.enabled
    if(this.enabled)void this.ctx.resume()
  }

  update(speed:number,active:boolean){
    if(!this.ctx)return
    const t=this.ctx.currentTime
    speed=Math.min(speed,55)+Math.max(0,speed-55)*.2
    this.volume!.gain.setTargetAtTime(this.enabled&&active?0.076+speed*0.001:0,t,0.1)
    this.motor!.frequency.setTargetAtTime(29+speed*0.82+0.22*Math.sin(t*5),t,0.06)
  }
}

