import type {StructureKit} from './towers.ts'
const iron='#39413d',brass='#ba9444'
export function local(x:number,z:number,a:number,u:number,v:number):[number,number]{
  return [x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v]
}
export function eachSpan(p:number[],callback:(x:number,z:number,a:number,w:number,k:number)=>void,loop=false){
  for(let k=loop?0:2;k<p.length;k+=2){
    const j=k?k-2:p.length-2
    const dx=(p[k]-p[j])/4,dz=(p[k+1]-p[j+1])/4
    const length=Math.hypot(dx,dz)
    if(length<.12)continue
    callback((p[k]+p[j])/8,(p[k+1]+p[j+1])/8,Math.atan2(-dz,dx),length,k/2)
  }
}
export function lantern(kit:StructureKit,x:number,z:number,h:number,base=.33){
  const {column,oval}=kit
  column(x,h/2+base,z,.068,h,iron)
  column(x,base+.38,z,.164,.762,iron)
  for(const v of [.126,.79,.886,h-.26,h-.151])column(x,v+base,z,v<1?.18:.145,.079,iron)
  column(x,h+.026+base,z,.214,.168,iron)
  oval(x,h+.387+base,z,.298,.338,.298,'#fff3cb')
  column(x,h+.697+base,z,.269,.068,iron)
  kit.spire(x,h+.835+base,z,.26,.267,iron)
  column(x,h+.997+base,z,.041,.19,brass)
}

