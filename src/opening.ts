import {angleDelta,clamp,DEG,type State} from './flight.ts'

// Seconds, world metres (height above terrain), then tangent in m/s.
// Tangents keep the dive aligned with Talcahuano before dropping below
// roof height. The second run follows Las Heras toward Parque Las Heras.
type Gate=[number,number,number,number,number,number,number]
const gates:Gate[]=[
  // Four seconds down the avenue, then a clockwise half-turn around the Obelisco.
  [0,17,39,-176,0,0,27],
  [2,32,39,-99,15,0,50],
  [4,50,39,0,0,0,59],
  [5.3,0,39,50,-60,0,0],
  [6.6,-50,39,0,0,0,-60],
  // Break away to the north, then gain speed level before the dive.
  [8.6,-67,125,-101,-39,86,-13],
  [10.6,-131,335,-46,-23,109,43],
  [12.6,-195,487,6,-56,0,0],
  [14.6,-306,487,-96,-48,0,-103],
  [15.8,-328,356,-211,-1,-184,-81],
  [17.3,-329,84,-337,-2,-141,-110],
  [18.15,-331,28,-436,-3,0,-112],
  [18.95,-333,25,-518,-1,-3,-100],
  [20.15,-333.5,23,-638,-1,0,-105],
  [21.3,-336.5,25,-768,-2,4,-124],
  [22.4,-338.5,52,-912,-5,85,-142],
  [24,-474,185,-1130,-148,32,-118],
  [26.6,-892,154,-1470,-141,-38,-135],
  [29,-1171,34,-1690,-103,-14,-111],
  [30.6,-1343.5,25,-1874.5,-105,0,-122],
  [32.2,-1508,26,-2071.5,-99,5,-120],
  [33.3,-1613,63,-2198,-99,90,-120],
  [35.1,-1710,168,-2490,24,0,-185],
  [37.2,-1570,76,-2830,30,-44,-165],
  [39.3,-1735,40,-3150,-153,0,-107],
  [42.1,-2195,63,-3430,-145,5,-125],
  [44.2,-2435,49,-3700,-81,-12,-114],
  // Turn left around the Planetario over the lake before the climb.
  [46,-2486,42,-3850,-13,-2,-44],
  [48,-2505,41,-3915,0,0,-53],
  [50,-2573,41,-3983,-53,0,0],
  [52,-2641,41,-3915,0,0,53],
  // Climb away from the dome, then four seconds level.
  [54,-2660,180,-3850,-24,136,22],
  [56,-2718,468,-3814,-20,141,19],
  [58,-2725,620,-3750,25,0,53],
  [62,-2625,620,-3538,25,0,53],
  [64,-2526,557,-3289,74,-60,196],
  [68.6,-2180,287,-2375,76,-38,200],
  [73.6,-1550,219,-1550,150,-12,152],
  [77.6,-1040,118,-920,39,-42,198],
  // Align with Callao before descending below the roofs.
  [79.1,-1023,34,-609,8,-32,200],
  [80.25,-1009.5,21,-375.5,14,-2,202],
  [81.55,-988,19,-113.5,8,0,198],
  [82.95,-984,21,163,2,4,196],
  [84.3,-982.5,38,423,3,61,175],
  // Bank around the dome, looking inward across Plaza del Congreso.
  [86,-913,114,625,0,8,85],
  [88.5,-1048,117,760,-85,0,0],
  [91,-1183,117,625,0,0,-85],
  [93.5,-1048,117,490,85,0,0],
  [94.75,-952.5,132,529.5,65,34,65],
  [98.1,-551,430,819,167,62,103],
  [100.6,-99,486,1081,181,0,106],
  [104.6,602,363,1485,165,-68,106],
  [107.9,1066,106,1840,84,-68,168],
  // Paseo Colón, then the bend onto Almirante Brown.
  [109.1,1116,28,2050,8,-16,188],
  [110.5,1124.5,19,2315,5,0,186],
  [111.2,1126.5,19,2440,-3,0,169],
  [112.25,1119,21,2608,0,0,144],
  [113,1161,19,2711,111,-4,108],
  [114.4,1331,16,2867,132,0,117],
  [115.85,1522,23,3036,122,48,110],
  // Climbing right turn back toward the pitch. Hold the high view
  // through the approach to the centre circle.
  [117.9,1660,232,3280,-7,116,113],
  [120.2,1510,373,3473,-75,0,75],
  [122.2,1428,373,3555,-24,0,24],
  [125,1372,373,3611,-20,0,20]
]
export const openingDuration=gates[gates.length-1][0]
export const cameraPullback=curve([[0,0],[3,.35],[6.6,.35],[9.6,0],[44.6,0],[47.6,.38],[52,.38],[54.6,0],[116.6,0],[121.6,1]])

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
const bank=curve([[0,10],[2,-11],[4,57],[5.6,62],[6.6,16],[8.2,-62],[10.2,-43],[12.4,49],[14.2,30],[15.6,4],[17.8,-79],[19.3,-84],
  [20.6,-69],[21.6,-81],[22.7,-45],[24.1,-64],[25.6,17],[27.6,0],[29.3,62],
  [31.2,74],[32.6,38],[35.1,63],[36.4,0],[38.3,-70],[39.6,-31],[41.6,19],
  [43.6,24],[45.6,8],[48,-49],[50.9,-54],[52,-12],[54,27],[56,-23],[57.3,-16],[58,0],
  [62,0],[64.2,17],[67.6,0],[72.6,-29],[76.6,52],[79.3,72],[81.1,48],
  [82.6,-56],[84.3,-66],[86,51],[89.6,55],[93.6,48],[95.6,-33],[98.6,0],
  [103.6,12],[106.6,48],[109.1,63],[110.6,8],[112.4,-69],[114.3,-32],[115.6,58],
  [117.6,72],[120.2,12],[121.6,0]])
const orbit=curve([[0,0],[2,23],[4,70],[6.6,70],[9.6,95],[12.6,-22],[14.2,-12],[15.3,34],[17.2,0],[22.5,0],
  [25.3,99],[28.6,0],[33.2,0],[36,-118],[39.5,12],[42.1,47],[45.2,-13],[48,-69],[52,-69],[55,53],[58,38],[62,-26],[64.4,0],[69.6,0],[73.6,-72],
  [77.6,0],[84.3,0],[86.2,83],[94.2,83],[97.6,-49],[101.6,13],[107.6,0],
  [115.9,0],[118.1,69],[120.6,0]])
const overhead=curve([[0,0],[3,-.12],[6.6,-.12],[10.6,.18],[12.6,.32],[14.6,.32],[15.4,.64],[17.4,0],[22.6,0],[24.6,.18],[27.6,0],
  [33.6,0],[36.6,.26],[39.6,0],[43.6,0],[47.4,.30],[52,.30],[54.6,.13],[58,.96],[62,.24],[64.4,0],[84.3,0],[86.2,.19],[94.2,.19],
  [96.6,0],[100.6,.3],[104.6,0],[115.6,0],[118.1,.21],[120.6,.58],[125,.96]])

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
