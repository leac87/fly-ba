// Metres from the Obelisco, positive Z towards Constitución. Keep the road
// cross-section and moving traffic on one curve, including the tight west
// carriageway between the busway and the Ministerio de Obras Públicas.
const smooth=(value:number)=>{
  const t=Math.min(1,Math.max(0,value))
  return t*t*(3-2*t)
}
export const plazaArc=(z:number)=>(1+Math.cos(Math.PI*Math.min(1,Math.max(0,Math.abs(z)-38)/96)))/2
export const ministry=(z:number)=>1-smooth((Math.abs(z-937)-30)/76)
export function spine(z:number){
  if(z<=982)return 0
  if(z<1068)return -11.25*smooth((z-982)/86)
  if(z<=1282)return -11.25-(z-1068)*.0056
  if(z<=1545)return -12.4484-(z-1282)*.014
  return -16.1304-(z-1545)*.028
}
export const busCenter=(side:number,z:number)=>spine(z)+side*(5.28+19.47*plazaArc(z))
export function crossSection(side:number,z:number){
  const arc=plazaArc(z),pinch=side===-1?ministry(z):0
  const south=smooth((z-998)/145)
  const center=spine(z),shift=side*center
  // One passing lane merges before the lawn and reopens after the bend.
  const busOuter=10.61+16.65*arc-3.21*pinch
  const inside=busOuter+1.74-.38*arc-.32*pinch+shift
  const outside=38.12+8.18*arc-12.66*pinch+shift*.85-3.1*south
  const service=54.1+10.45*pinch+south*(side===1?-10.9:11.1)
  return {inside,outside,service,busOuter}
}
// Inputs 11.4..36 describe the six old lane boundaries. 56.4 and 60.7
// are the centres of the two lateral lanes in the existing traffic pool.
export function carriageway(side:number,lane:number,z:number){
  const {inside,outside,service}=crossSection(side,z)
  return side*(lane>40?service+2.08+(lane-56.4)*.925:inside+(outside-inside)*(lane-11.4)/24.6)
}
// The crossing centres follow the half-metre road survey. Widths include
// the clear space before the zebra. Corrientes forks around the monument.
export const crossings:[number,number,string][]=[
  [-1212,7,'Juncal'],[-1054,5,'Arenales'],[-924,11,'Santa Fe'],
  [-776,6,'Marcelo T. de Alvear'],[-649,6,'Paraguay'],[-519,11,'Córdoba'],
  [-385,6,'Viamonte'],[-262,6,'Tucumán'],[-132,6,'Lavalle'],[0,16,'Corrientes'],
  [137,6,'Sarmiento'],[264,6,'Perón'],[396,6,'Mitre'],[520,6,'Rivadavia'],
  [590,9,'Avenida de Mayo'],[656,6,'Hipólito Yrigoyen'],[782,6,'Alsina'],
  [904,6,'Moreno'],[1038,10,'Belgrano'],[1165,6,'Venezuela'],
  [1281,6,'México'],[1413,6,'Chile'],[1545,10,'Independencia'],
  [1642,6,'Estados Unidos'],[1779,7,'Carlos Calvo']
]
// North and south limits of the shared platform decks from the local OSM
// extract. A short ramp at each end is inside these limits.
export const julioDecks:[number,number,string][]=[
  [-885.3,-793.4,'Santa Fe'],[-759.1,-728.3,'Marcelo T. de Alvear'],
  [-632.6,-555.5,'Paraguay'],[-480.7,-405.9,'Córdoba'],[-365.2,-282.7,'Teatro Colón'],
  [-242.6,-148.6,'Obelisco Norte'],[153.4,244,'Obelisco Sur'],[287.6,375.9,'Perón'],
  [419.2,491.4,'Mitre'],[684.6,761,'Yrigoyen'],[800.4,828.1,'Alsina'],
  [1074.2,1149.3,'Belgrano'],[1180.9,1262.4,'Venezuela'],[1296.1,1394,'México'],
  [1428.3,1507.8,'Chile'],[1577.5,1622.5,'Independencia'],[1657,1748.9,'Estados Unidos']
]
export const julioBlock=(z:number)=>julioDecks.find(([lo,hi])=>z>=lo-11&&z<=hi+11)
export const julioMarker=(x:number,z:number)=>Math.abs(x)<38&&z>-920&&z<1780&&!!julioBlock(z)
// The archived paths change from the symmetric Obelisco frame to the
// surveyed busway at different points either side of Belgrano. Rejoin
// them on the same curve as the new island, preserving timetable distances.
export function alignJulio(x:number,z:number,angle:number){
  if(z<=982||z>=1165||Math.abs(Math.cos(angle))<.88)return {x,z,angle}
  const side=Math.cos(angle)>0?1:-1
  const delta=x-side*5.3
  if(delta< -16.6||delta>1.38)return {x,z,angle}
  const w=smooth((z-982)/12)*(1-smooth((z-1148)/17))
  const offset=busCenter(side,z)
  const turn=Math.atan2((busCenter(side,z+1)-busCenter(side,z-1))*side,2*side)
  const diff=turn-angle
  return {x:x+(offset-x)*w,z,angle:angle+Math.atan2(Math.sin(diff),Math.cos(diff))*w}
}
