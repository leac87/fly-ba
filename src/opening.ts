import {angleDelta,clamp,DEG,type State} from './flight.ts'

// Seconds, world metres (height above terrain), then tangent in m/s.
// Tangents keep the dive aligned with Talcahuano before dropping below
// roof height. The second run follows Las Heras toward Parque Las Heras.
type Gate=[number,number,number,number,number,number,number]
const gates:Gate[]=[
  // Four seconds down the avenue, then a clockwise three-quarter turn of the Obelisco.
  [0,17,39,-176,0,0,27],
  [2,32,39,-99,15,0,50],
  [4,50,39,0,0,0,59],
  [5.33,0,39,50,-59,0,0],
  [6.67,-50,39,0,0,0,-59],
  [8,0,39,-50,59,0,0],
  // Break away to the north, then gain speed level before the dive.
  [10,45,125,-150,-40,86,-56],
  [12,-88,335,-109,-72,109,76],
  [14,-195,487,6,-56,0,0],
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
  // Climbing left turn above the Planetario, then four seconds level.
  [57.4,-2515,180,-3920,-26,136,-70],
  [59.4,-2670,468,-3900,-79,141,65],
  [61.4,-2725,620,-3750,25,0,53],
  [65.4,-2625,620,-3538,25,0,53],
  [67.4,-2526,557,-3289,74,-60,196],
  [72,-2180,287,-2375,76,-38,200],
  [77,-1550,219,-1550,150,-12,152],
  [81,-1040,118,-920,39,-42,198],
  // Align with Callao before descending below the roofs.
  [82.5,-1023,34,-609,8,-32,200],
  [83.65,-1009.5,21,-375.5,14,-2,202],
  [84.95,-988,19,-113.5,8,0,198],
  [86.35,-984,21,163,2,4,196],
  [87.7,-982.5,38,423,3,61,175],
  // Bank around the dome, looking inward across Plaza del Congreso.
  [89.4,-913,114,625,0,8,85],
  [91.9,-1048,117,760,-85,0,0],
  [94.4,-1183,117,625,0,0,-85],
  [96.9,-1048,117,490,85,0,0],
  [98.15,-952.5,132,529.5,65,34,65],
  [101.5,-551,430,819,167,62,103],
  [104,-99,486,1081,181,0,106],
  [108,602,363,1485,165,-68,106],
  [111.3,1066,106,1840,84,-68,168],
  // Paseo Colón, then the bend onto Almirante Brown.
  [112.5,1116,28,2050,8,-16,188],
  [113.9,1124.5,19,2315,5,0,186],
  [114.6,1126.5,19,2440,-3,0,169],
  [115.65,1119,21,2608,0,0,144],
  [116.4,1161,19,2711,111,-4,108],
  [117.8,1331,16,2867,132,0,117],
  [119.25,1522,23,3036,122,48,110],
  // Climbing right turn back toward the pitch. Hold the high view
  // through the approach to the centre circle.
  [121.3,1660,232,3280,-7,116,113],
  [123.6,1510,373,3473,-75,0,75],
  [125.6,1428,373,3555,-24,0,24],
  [128.4,1372,373,3611,-20,0,20]
]
export const openingDuration=gates[gates.length-1][0]
export const cameraPullback=curve([[0,0],[3,.35],[8,.35],[11,0],[46,0],[49,.38],[55.4,.38],[58,0],[120,0],[125,1]])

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
const bank=curve([[0,10],[2,-11],[4,57],[6.8,62],[8,16],[9.6,-62],[11.6,-43],[13.8,49],[15.6,30],[17,4],[19.2,-79],[20.7,-84],
  [22,-69],[23,-81],[24.1,-45],[25.5,-64],[27,17],[29,0],[30.7,62],
  [32.6,74],[34,38],[36.5,63],[37.8,0],[39.7,-70],[41,-31],[43,19],
  [45,24],[47,8],[49.4,-49],[53,-54],[55.4,-48],[58.6,-68],[60.7,-24],[61.4,0],
  [65.4,0],[67.6,17],[71,0],[76,-29],[80,52],[82.7,72],[84.5,48],
  [86,-56],[87.7,-66],[89.4,51],[93,55],[97,48],[99,-33],[102,0],
  [107,12],[110,48],[112.5,63],[114,8],[115.8,-69],[117.7,-32],[119,58],
  [121,72],[123.6,12],[125,0]])
const orbit=curve([[0,0],[2,23],[4,70],[8,70],[11,95],[14,-22],[15.6,-12],[16.7,34],[18.6,0],[23.9,0],
  [26.7,99],[30,0],[34.6,0],[37.4,-118],[40.9,12],[43.5,47],[46.6,-13],[49.4,-69],[55.4,-69],[58.4,53],[61.4,38],[65.4,-26],[67.8,0],[73,0],[77,-72],
  [81,0],[87.7,0],[89.6,83],[97.6,83],[101,-49],[105,13],[111,0],
  [119.3,0],[121.5,69],[124,0]])
const overhead=curve([[0,0],[3,-.12],[8,-.12],[12,.18],[14,.32],[16,.32],[16.8,.64],[18.8,0],[24,0],[26,.18],[29,0],
  [35,0],[38,.26],[41,0],[45,0],[48.8,.30],[55.4,.30],[58,.13],[61.4,.96],[65.4,.24],[67.8,0],[87.7,0],[89.6,.19],[97.6,.19],
  [100,0],[104,.3],[108,0],[119,0],[121.5,.21],[124,.58],[128.4,.96]])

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
