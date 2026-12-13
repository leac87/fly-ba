// Desktop experiment. Preserve mobile and the existing high resolution controller.
export class DesktopScale {
  private last=0
  private elapsed=0
  private samples=0
  private slow=0
  private fast=0
  private stable=0
  private step=0

  private clear(){
    this.elapsed=this.samples=this.slow=this.fast=0
  }

  sample(now:number,active:boolean,pixels:number){
    const gap=now-this.last
    this.last=now
    if(!active||pixels<850000){
      this.clear()
      this.step=this.stable=0
    }else if(gap>0&&gap<180){
      this.elapsed+=gap
      this.samples++
      if(gap>23)this.slow++
      if(gap<=18.5)this.fast++
      if(this.elapsed>=1050&&this.samples>=16){
        if(this.slow/this.samples>=.45&&this.step<2){
          this.step++
          this.stable=0
        }else if(this.step&&this.fast/this.samples>=.85){
          if(++this.stable>=4){this.step--;this.stable=0}
        }else this.stable=0
        this.clear()
      }
    }
    return [1,.875,.8][this.step]
  }
}
