import {angleDelta,clamp,DEG,type State} from './flight.ts'

// Seconds, world metres (height above terrain), then tangent in m/s.
// Tangents keep the dive aligned with Talcahuano before dropping below
// roof height. The second run follows Las Heras toward Parque Las Heras.
type Gate=[number,number,number,number,number,number,number]
const gates:Gate[]=[
  [0,17,39,-176,0,0,27],
  [2,6,125,-73,-24,86,66],
  [4,-136,335,13,-108,109,-10],
  [6,-306,487,-96,-48,0,-103],
  [7.2,-328,356,-211,-1,-184,-81],
  [8.7,-329,84,-337,-2,-141,-110],
  [9.55,-331,28,-436,-3,0,-112],
  [10.35,-333,25,-518,-1,-3,-100],
  [11.55,-333.5,23,-638,-1,0,-105],
  [12.7,-336.5,25,-768,-2,4,-124],
  [13.8,-338.5,52,-912,-5,85,-142],
  [15.4,-474,185,-1130,-148,32,-118],
  [18,-892,154,-1470,-141,-38,-135],
  [20.4,-1171,34,-1690,-103,-14,-111],
  [22,-1343.5,25,-1874.5,-105,0,-122],
  [23.6,-1508,26,-2071.5,-99,5,-120],
  [24.7,-1613,63,-2198,-99,90,-120],
  [26.5,-1710,168,-2490,24,0,-185],
  [28.6,-1570,76,-2830,30,-44,-165],
  [30.7,-1735,40,-3150,-153,0,-107],
  [33.5,-2195,63,-3430,-145,5,-125],
  [35.6,-2435,49,-3700,-81,-12,-114],
  [37.4,-2524,37,-3850,-30,0,-52],
  [39.4,-2573,41,-3915,-18,0,-24],
  // Climbing left turn above the Planetario, then four seconds level.
  [41.4,-2660,180,-3960,-64,136,0],
  [43.4,-2750,468,-3875,-10,141,68],
  [45.4,-2725,620,-3750,25,0,53],
  [49.4,-2625,620,-3538,25,0,53],
  [51.4,-2526,557,-3289,74,-60,196],
  [56,-2180,287,-2375,76,-38,200],
  [61,-1550,219,-1550,150,-12,152],
  [65,-1040,118,-920,39,-42,198],
  // Align with Callao before descending below the roofs.
  [66.5,-1023,34,-609,8,-32,200],
  [67.65,-1009.5,21,-375.5,14,-2,202],
  [68.95,-988,19,-113.5,8,0,198],
  [70.35,-984,21,163,2,4,196],
  [71.7,-982.5,38,423,3,61,175],
  // Bank around the dome, looking inward across Plaza del Congreso.
  [73.4,-913,114,625,0,8,85],
  [75.9,-1048,117,760,-85,0,0],
  [78.4,-1183,117,625,0,0,-85],
  [80.9,-1048,117,490,85,0,0],
  [82.15,-952.5,132,529.5,65,34,65],
  [85.5,-551,430,819,167,62,103],
  [88,-99,486,1081,181,0,106],
  [92,602,363,1485,165,-68,106],
  [95.3,1066,106,1840,84,-68,168],
  // Paseo Colón, then the bend onto Almirante Brown.
  [96.5,1116,28,2050,8,-16,188],
  [97.9,1124.5,19,2315,5,0,186],
  [98.6,1126.5,19,2440,-3,0,169],
  [99.65,1119,21,2608,0,0,144],
  [100.4,1161,19,2711,111,-4,108],
  [101.8,1331,16,2867,132,0,117],
  [103.25,1522,23,3036,122,48,110],
  // Climbing right turn back toward the pitch. Hold the high view
  // through the approach to the centre circle.
  [105.3,1660,232,3280,-7,116,113],
  [107.6,1510,373,3473,-75,0,75],
  [109.6,1428,373,3555,-24,0,24],
  [112.4,1372,373,3611,-20,0,20]
]
export const openingDuration=gates[gates.length-1][0]
export const stadiumPullback=curve([[104,0],[109,1]])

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
const bank=curve([[0,10],[1,19],[3.6,66],[5.6,52],[7,4],[9.2,-79],[10.7,-84],
  [12,-69],[13,-81],[14.1,-45],[15.5,-64],[17,17],[19,0],[20.7,62],
  [22.6,74],[24,38],[26.5,63],[27.8,0],[29.7,-70],[31,-31],[33,19],
  [35,24],[37,-15],[38.8,0],[40,-8],[42.6,-68],[44.7,-24],[45.4,0],
  [49.4,0],[51.6,17],[55,0],[60,-29],[64,52],[66.7,72],[68.5,48],
  [70,-56],[71.7,-66],[73.4,51],[77,55],[81,48],[83,-33],[86,0],
  [91,12],[94,48],[96.5,63],[98,8],[99.8,-69],[101.7,-32],[103,58],
  [105,72],[107.6,12],[109,0]])
const orbit=curve([[0,0],[2.9,-95],[5.6,-12],[6.7,34],[8.6,0],[13.9,0],
  [16.7,99],[20,0],[24.6,0],[27.4,-118],[30.9,12],[33.5,47],[36.6,0],
  [39.4,0],[42.4,99],[45.4,38],[49.4,-26],[51.8,0],[57,0],[61,-72],
  [65,0],[71.7,0],[73.6,83],[81.6,83],[85,-49],[89,13],[95,0],
  [103.3,0],[105.5,69],[108,0]])
const overhead=curve([[0,0],[4,.18],[6.8,.64],[8.8,0],[14,0],[16,.18],[19,0],
  [25,0],[28,.26],[31,0],[35,0],[37.9,.39],[39.4,0],[42,.13],
  [45.4,.96],[49.4,.24],[51.8,0],[71.7,0],[73.6,.19],[81.6,.19],
  [84,0],[88,.3],[92,0],[103,0],[105.5,.21],[108,.58],[112.4,.96]])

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
