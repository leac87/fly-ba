// Choose the texture budget once. Switching input devices mid-flight
// shouldn't invalidate already uploaded scenery.
export const mobileGraphics=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches

export function pixelRatio(width:number,height:number,dpr:number,mobile=mobileGraphics){
  return Math.min(dpr,mobile?1.65:1.8,Math.sqrt((mobile?1250000:3700000)/(width*height)))
}

// In Explore the camera has no aircraft in front of it. Preserve street
// clearance around façades, then compensate for the quadratic loss of
// depth precision with distance. Otherwise adjoining grass and pavement
// flicker through each other at the scenic overlooks.
export function scoutNear(altitude:number){
  const above=Math.max(0,altitude-66)
  return Math.min(200,.09+above*above*.000055)
}

// Shrink the 3D viewport only under sustained pressure. Try restoring
// native resolution once per fast run, after a long smooth stretch.
export class FlightResolution {
  private last=0
  private frames=0
  private slow=0
  private smooth=0
  private reduced=false
  private attempts=0

  sample(now:number,active:boolean,pixels:number,mobile=mobileGraphics){
    const gap=now-this.last
    this.last=now
    if(!active||pixels<(mobile?520000:1400000)){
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
    return this.reduced?Math.max(.75,Math.sqrt((mobile?420000:1250000)/pixels)):1
  }
}
