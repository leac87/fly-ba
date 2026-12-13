import {angleDelta,clamp,DEG,type State} from './flight.ts'

// Seconds, world metres (height above terrain), then tangent in m/s.
// Tangents keep the dive aligned with Talcahuano before dropping below
// roof height. The second run follows Las Heras toward Parque Las Heras.
type Gate=[number,number,number,number,number,number,number]
const gates:Gate[]=[
  // Four seconds down the avenue, then a clockwise lap of the Obelisco.
  [0,17,39,-176,0,0,27],
  [2,32,39,-99,15,0,50],
  [4,50,39,0,0,0,52],
  [5.5,0,39,50,-52,0,0],
  [7,-50,39,0,0,0,-52],
  [8.5,0,39,-50,52,0,0],
  [10,50,39,0,0,0,52],
  [12,-3,125,66,-61,86,-2],
  [14,-136,335,13,-108,109,-10],
  [16,-306,487,-96,-48,0,-103],
  [17.2,-328,356,-211,-1,-184,-81],
  [18.7,-329,84,-337,-2,-141,-110],
  [19.55,-331,28,-436,-3,0,-112],
  [20.35,-333,25,-518,-1,-3,-100],
  [21.55,-333.5,23,-638,-1,0,-105],
  [22.7,-336.5,25,-768,-2,4,-124],
  [23.8,-338.5,52,-912,-5,85,-142],
  [25.4,-474,185,-1130,-148,32,-118],
  [28,-892,154,-1470,-141,-38,-135],
  [30.4,-1171,34,-1690,-103,-14,-111],
  [32,-1343.5,25,-1874.5,-105,0,-122],
  [33.6,-1508,26,-2071.5,-99,5,-120],
  [34.7,-1613,63,-2198,-99,90,-120],
  [36.5,-1710,168,-2490,24,0,-185],
  [38.6,-1570,76,-2830,30,-44,-165],
  [40.7,-1735,40,-3150,-153,0,-107],
  [43.5,-2195,63,-3430,-145,5,-125],
  [45.6,-2435,49,-3700,-81,-12,-114],
  // Turn left around the Planetario over the lake before the climb.
  [47.4,-2486,42,-3850,-13,-2,-44],
  [49.4,-2505,41,-3915,0,0,-53],
  [51.4,-2573,41,-3983,-53,0,0],
  [53.4,-2641,41,-3915,0,0,53],
  [55.4,-2573,41,-3847,53,0,0],
  [57.4,-2505,41,-3915,0,0,-53],
  // Climbing left turn above the Planetario, then four seconds level.
  [59.4,-2605,180,-4015,-95,136,0],
  [61.4,-2750,468,-3875,-10,141,68],
  [63.4,-2725,620,-3750,25,0,53],
  [67.4,-2625,620,-3538,25,0,53],
  [69.4,-2526,557,-3289,74,-60,196],
  [74,-2180,287,-2375,76,-38,200],
  [79,-1550,219,-1550,150,-12,152],
  [83,-1040,118,-920,39,-42,198],
  // Align with Callao before descending below the roofs.
  [84.5,-1023,34,-609,8,-32,200],
  [85.65,-1009.5,21,-375.5,14,-2,202],
  [86.95,-988,19,-113.5,8,0,198],
  [88.35,-984,21,163,2,4,196],
  [89.7,-982.5,38,423,3,61,175],
  // Bank around the dome, looking inward across Plaza del Congreso.
  [91.4,-913,114,625,0,8,85],
  [93.9,-1048,117,760,-85,0,0],
  [96.4,-1183,117,625,0,0,-85],
  [98.9,-1048,117,490,85,0,0],
  [100.15,-952.5,132,529.5,65,34,65],
  [103.5,-551,430,819,167,62,103],
  [106,-99,486,1081,181,0,106],
  [110,602,363,1485,165,-68,106],
  [113.3,1066,106,1840,84,-68,168],
  // Paseo Colón, then the bend onto Almirante Brown.
  [114.5,1116,28,2050,8,-16,188],
  [115.9,1124.5,19,2315,5,0,186],
  [116.6,1126.5,19,2440,-3,0,169],
  [117.65,1119,21,2608,0,0,144],
  [118.4,1161,19,2711,111,-4,108],
  [119.8,1331,16,2867,132,0,117],
  [121.25,1522,23,3036,122,48,110],
  // Climbing right turn back toward the pitch. Hold the high view
  // through the approach to the centre circle.
  [123.3,1660,232,3280,-7,116,113],
  [125.6,1510,373,3473,-75,0,75],
  [127.6,1428,373,3555,-24,0,24],
  [130.4,1372,373,3611,-20,0,20]
]
export const openingDuration=gates[gates.length-1][0]
export const cameraPullback=curve([[0,0],[3,.35],[10,.35],[13,0],[46,0],[49,.38],[57.4,.38],[60,0],[122,0],[127,1]])

// Unwrap the tangent headings so the camera follows the whole circuit
// through north without unwinding a full turn.
const headings:number[]=[]
for(const [,,,,dx,,dz] of gates){
  const previous=headings.at(-1)??Math.PI
  headings.push(previous+angleDelta(previous,Math.atan2(dx,-dz)))
}

type Cue=[number,number]
function curve(keys:Cue[]){
  return (time:number)=>{
    for(let i=1;i<keys.length;i++){
      const [end,b]=keys[i]
      if(time>end)continue
      const [start,a]=keys[i-1],t=clamp((time-start)/(end-start),0,1)
      return a+(b-a)*t*t*(3-2*t)
    }
    return keys[keys.length-1][1]
  }
}
const bank=curve([[0,10],[2,-11],[4,57],[8,62],[10,50],[11,42],[13.6,66],[15.6,52],[17,4],[19.2,-79],[20.7,-84],
  [22,-69],[23,-81],[24.1,-45],[25.5,-64],[27,17],[29,0],[30.7,62],
  [32.6,74],[34,38],[36.5,63],[37.8,0],[39.7,-70],[41,-31],[43,19],
  [45,24],[47,8],[49.4,-49],[53,-54],[57.4,-48],[60.6,-68],[62.7,-24],[63.4,0],
  [67.4,0],[69.6,17],[73,0],[78,-29],[82,52],[84.7,72],[86.5,48],
  [88,-56],[89.7,-66],[91.4,51],[95,55],[99,48],[101,-33],[104,0],
  [109,12],[112,48],[114.5,63],[116,8],[117.8,-69],[119.7,-32],[121,58],
  [123,72],[125.6,12],[127,0]])
const orbit=curve([[0,0],[2,23],[4,70],[10,70],[12.9,-95],[15.6,-12],[16.7,34],[18.6,0],[23.9,0],
  [26.7,99],[30,0],[34.6,0],[37.4,-118],[40.9,12],[43.5,47],[46.6,-13],[49.4,-69],[57.4,-69],[60.4,53],[63.4,38],[67.4,-26],[69.8,0],[75,0],[79,-72],
  [83,0],[89.7,0],[91.6,83],[99.6,83],[103,-49],[107,13],[113,0],
  [121.3,0],[123.5,69],[126,0]])
const overhead=curve([[0,0],[3,-.12],[10,-.12],[14,.18],[16.8,.64],[18.8,0],[24,0],[26,.18],[29,0],
  [35,0],[38,.26],[41,0],[45,0],[48.8,.30],[57.4,.30],[60,.13],[63.4,.96],[67.4,.24],[69.8,0],[89.7,0],[91.6,.19],[99.6,.19],
  [102,0],[106,.3],[110,0],[121,0],[123.5,.21],[126,.58],[130.4,.96]])

export function openingCamera(time:number){
  return {orbit:orbit(time)*DEG,overhead:overhead(time)}
}

export function openingFlight(time:number):State{
  time=clamp(time,0,openingDuration)
  let i=1
  while(time>gates[i][0])i++
  const a=gates[i-1],b=gates[i],dt=b[0]-a[0],t=(time-a[0])/dt
  // Cubic Hermite position and its analytic derivative for attitude and HUD.
  function axis(j:number){
    const v=a[j+3],w=b[j+3],d=(b[j]-a[j])/dt
    const c=3*d-2*v-w,k=v+w-2*d
    return [a[j]+dt*t*(v+t*(c+t*k)),v+t*(2*c+3*t*k)]
  }
  const [x,dx]=axis(1),[y,dy]=axis(2),[z,dz]=axis(3)
  const yaw=headings[i-1]+angleDelta(headings[i-1],Math.atan2(dx,-dz))
  return {time,x,y,z,yaw,pitch:Math.atan2(dy,Math.hypot(dx,dz)),
    bank:bank(time)*DEG,speed:Math.hypot(dx,dy,dz)}
}
