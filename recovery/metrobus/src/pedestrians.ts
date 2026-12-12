// Lightweight silhouettes for the standalone preview. The game supplies
// its own articulated pedestrian models in the production integration.
import type {Batch} from './shapes'
export function pedestrian(b:Batch,x:number,z:number,y:number,a:number,r:number,k:number,coat:string,skin:string,hair:string,walk:boolean){
  const c=Math.cos(a),s=Math.sin(a)
  function part(u:number,h:number,v:number,w:number,l:number,d:number,t:string,angle=0){
    b.box(x+u*c+v*s,y+h*r,z-u*s+v*c,w,l*r,d,t,a,angle)
  }
  const dark=['#263140','#2b3534','#466583','#594a3c'][k%4]
  for(const t of [-1,1]){
    const stride=walk?.25:.045
    part(.097*t,.456,t*stride*.4,.151,.862,.182,dark,-stride*t)
    part(.097*t,.069,t*stride*.8+.024,.169,.111,.263,hair)
    part(.23*t,1.216,0,.113,.387,.18,coat,.19*t)
    part(.231*t,.922,.047,.093,.275,.118,skin,-.37)
  }
  part(0,1.13,0,.388,.578,.263,coat)
  part(0,1.455,0,.146,.189,.153,skin)
  b.oval(x,y+r*1.621,z,.137,.17*r,.146,skin,a)
  b.oval(x-s*.03,y+r*1.71,z-c*.03,.148,.111*r,.156,hair,a)
  if(k%4===1)part(0,1.13,-.203,.342,.413,.17,'#473f32')
}
