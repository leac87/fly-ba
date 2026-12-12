// Change only the 3D buffer. Switch on sustained pressure, never one hitch,
// and require a long clear stretch before paying to allocate it again.
export class FlightResolution {
  private last=0
  private frames=0
  private slow=0
  private smooth=0
  private reduced=false
  private attempts=0

  sample(now:number,active:boolean,pixels:number){
    const gap=now-this.last
    this.last=now
    if(!active||pixels<1400000){
      this.reduced=false
      this.attempts=this.frames=this.slow=this.smooth=0
    }else if(gap>0&&gap<180){
      if(!this.reduced){
        if(gap>24)this.slow++
        if(++this.frames===48){
          this.reduced=this.slow>=18
          this.frames=this.slow=0
        }
      }else if(gap>21)this.smooth=0
      else if(this.attempts<1&&(this.smooth+=gap)>6500){
        this.smooth=0
        this.reduced=false
        this.attempts++
      }
    }
    return this.reduced?Math.max(.75,Math.sqrt(1250000/pixels)):1
  }
}
