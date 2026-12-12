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
// Inner kerbs of Cerrito / Lima and Pellegrini / Irigoyen. Interpolate
// between surveyed blocks, leaving room beside the Ministry and hotels.
const laterals=[
  [-1212,46,51],[-1054,51,48.5],[-924,56,48.5],[-776,57.4,48],
  [-519,56,48],[-262,55,50],[-120,53,50],[-48,53,53],[42,53,53],
  [120,53,50],[264,53,49],[396,55,47],[520,57,46],[590,57,46],
  [782,60,45],[900,64.5,44],
  [946,64.5,45.8],[994,64.5,45.8],[1038,63.6,43],
  [1281,64.4,42.3],[1413,66,39.6],[1545,67,37.8],[1642,68,35.6],[1779,72,35.7]
]
function serviceEdge(side:number,z:number){
  const i=laterals.findIndex(row=>row[0]>=z)
  const k=side<0?1:2
  if(i<1)return laterals[i<0?laterals.length-1:0][k]
  const a=laterals[i-1],b=laterals[i]
  return a[k]+(b[k]-a[k])*smooth((z-a[0])/(b[0]-a[0]))
}
export const serviceWidth=9.6
export const mainLanes=5,localLanes=3
// Blend between the Obelisco scene and surveyed street height.
export const julioGrade=(z:number)=>.15*smooth((Math.abs(z)-1125)/30)
export function julioPavement(x:number,z:number,margin=0){
  return z>=-1212&&z<=1779&&Math.abs(x)<serviceEdge(x<0?-1:1,z)+serviceWidth+margin
}
export function crossSection(side:number,z:number){
  const arc=plazaArc(z),pinch=side===-1?ministry(z):0
  const south=smooth((z-998)/145)
  const center=spine(z),shift=side*center
  // One passing lane merges before the lawn and reopens after the bend.
  const busOuter=10.61+16.65*arc-3.21*pinch
  const inside=busOuter+1.74-.38*arc-.32*pinch+shift
  const service=serviceEdge(side,z)
  const outside=Math.min(service-6.55,38.12+8.18*arc-12.66*pinch+shift*.85-3.1*south)
  return {inside,outside,service,busOuter}
}
// Some street furniture was surveyed on the old, wider medians. Reserve
// space along the planted paths for the same flower stands, kiosks and
// Ecobici racks. Coordinates in the source are quarter-metres.
const fixtures=[
  [8,-126,-4390,-1097.5],[8,-256,-1404,-351],[8,97,1233,308.25],
  [8,87,3048,762],[8,191,1873,466],[8,-181,5153,1301],
  [8,-189,6605,1663],[8,50,6188,1572],
  [3,212,-1778,-444.5],[3,212,-835,-208.75],[4,212,1469,367.25],
  [3,212,1900,478],[3,210,4230,1062]
].map(([kind,u,v,z])=>{
  const side=Math.sign(u),{outside,service}=crossSection(side,z)
  return {kind,u,v,side,x:side*(outside+service)/2,z}
})
export function julioFixture(kind:number,u:number,v:number){
  const p=fixtures.find(p=>kind===p.kind&&u===p.u&&v===p.v)
  if(p)return {x:p.x,z:p.z,a:Math.PI/2*(kind===8?-p.side:p.side)}
}
export function islandPaving(side:number,z:number){
  // The two Línea C entrances to Moreno open on the east island.
  return side===1&&z>=949&&z<=991||fixtures.some(p=>side===p.side&&Math.abs(z-p.z)<(p.kind===8?7.4:5.7))
}
// Build the cuttable surface in short cross-sections. Shared edges keep
// the asphalt continuous on the plaza and Ministry bends.
export function julioAsphalt(quad:(p:number[],level:number,tint:string)=>void){
  for(const side of [-1,1])for(let z=-1212;z<1779;z+=3){
    const a=crossSection(side,z),b=crossSection(side,z+3)
    const y=julioGrade(z+1.5)
    quad([side*a.inside,z,side*a.outside,z,side*b.outside,z+3,side*b.inside,z+3],y,'#505a62')
    quad([side*a.service,z,side*(a.service+serviceWidth),z,
      side*(b.service+serviceWidth),z+3,side*b.service,z+3],y,'#60666b')
  }
}
// Zero-based lanes run from the busway toward the outer kerb. The last
// three lanes carry local traffic beyond the tree-lined boulevard.
export function carriageway(side:number,lane:number,z:number){
  const {inside,outside,service}=crossSection(side,z)
  return side*(lane>=mainLanes?service+serviceWidth*(lane-mainLanes+.5)/localLanes:
    inside+(outside-inside)*(lane+.5)/mainLanes)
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
// The archived paths change from the symmetric Obelisco frame to the
// surveyed busway at different points either side of Belgrano. Rejoin
// them on the same curve as the new island, preserving timetable distances.
export function alignJulio(x:number,z:number,angle:number){
  if(z<=982||z>=1795||Math.abs(x)>50)return {x,z,angle}
  // Warp the whole Belgrano junction, including buses turning east to
  // south. Switching by heading here displaced a turning bus by 8 m.
  if(z<1074){
    const shift=(x:number,z:number)=>(spine(z)-.02*Math.sign(x)*smooth((z-1050)/18))*
      (1-smooth((Math.abs(x)-6)/43))
    const dx=Math.sin(angle),dz=Math.cos(angle)
    const turn=Math.atan2(2*dx+shift(x+dx,z+dz)-shift(x-dx,z-dz),2*dz)
    return {x:x+shift(x,z),z,angle:turn}
  }
  if(Math.abs(Math.cos(angle))<.57)return {x,z,angle}
  const side=Math.cos(angle)>0?1:-1
  const offset=busCenter(side,z)
  const archived=side*5.28
  const joining=z<1180&&x>=Math.min(offset,archived)-4&&x<=Math.max(offset,archived)+2
  if(!joining&&Math.abs(x-offset)>4.7)return {x,z,angle}
  const w=1-smooth((z-1766)/29)
  const turn=Math.atan2((busCenter(side,z+1)-busCenter(side,z-1))*side,2*side)
  const diff=turn-angle
  return {x:x+(offset-x)*w,z,angle:angle+Math.atan2(Math.sin(diff),Math.cos(diff))*w}
}
