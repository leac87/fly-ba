// Dique 3 footbridge. Match the mapped endpoints (1397.5,550) and
// (1571,542), including the short aprons on the two promenades.
export const mujerAxis={x:1484.25,z:546,a:Math.atan2(8,173.5)}
const extent=Math.hypot(8,173.5)/2
export const deckTop=4.12,landTop=.318
export const spans=[
  [-extent,-48.5,landTop,deckTop],[-48.5,54,deckTop,deckTop],[54,extent,deckTop,landTop]
]
export const pivot=20.75,rise=34,lean=rise/Math.tan(38.81*Math.PI/180)
export const piers=[-48.5,pivot,54]
export const stays=Array.from({length:20},(_,i)=>{
  const t=1-i*.039
  return {anchor:-46.8+i*3.12,top:pivot+lean*t,height:deckTop+rise*t}
})
export function bridgePoint(u:number,v=0){
  const {x,z,a}=mujerAxis,c=Math.cos(a),s=Math.sin(a)
  return {x:x+c*u+s*v,z:z-s*u+c*v}
}

