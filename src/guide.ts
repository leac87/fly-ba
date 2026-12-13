import {CatmullRomCurve3,Vector3} from 'three'
import {airspeed,angleDelta,clamp,initial,PROVIDENCIA,type State} from './flight.ts'

const launch=initial()
const path=new CatmullRomCurve3([
  [launch.x,launch.y,launch.z],[17,38,-121],[19,34,-66],[25,32,-19],[29,34,7],
  [25,42,65],[10,61,240],[-12,76,510],[-34,84,810],[-57,84,1120],
  [-81,75,1430],[-105,72,1700],[-127,68,1920],[-178,66,2035],
  [-270,62,2110],[-375,59,2170],[-466,56,2211],[PROVIDENCIA.x,54,PROVIDENCIA.z],
].map(point=>new Vector3(...point)))
path.arcLengthDivisions=1600
export const pathLength=path.getLength()
const radius=90
const at=(d:number)=>{
  if(d<0)return new Vector3(launch.x,launch.y,launch.z+d)
  if(d<=pathLength)return path.getPointAt(d/pathLength)
  const a=(d-pathLength)/radius
  return new Vector3(PROVIDENCIA.x-radius*Math.sin(a),54,PROVIDENCIA.z-radius*Math.cos(a))
}
const course=(d:number)=>at(d+7).sub(at(d-7)).normalize()
const bearing=(v:Vector3)=>Math.atan2(v.x,-v.z)
export const route=Array.from({length:125},(_,i)=>at(i*(pathLength-267)/124))
export function guide(s:State,travel:number,dt:number,gas:number,boost=false){
  s.speed=airspeed(s.speed,gas,dt,boost)
  travel+=dt*s.speed
  const p=at(travel),t=course(travel)
  const curvature=angleDelta(bearing(course(travel-15)),bearing(course(travel+15)))/30
  const roll=clamp(Math.atan(curvature*s.speed*s.speed/9.81),-.75,.75)
  s.x=p.x;s.z=p.z;s.y=p.y
  s.yaw+=angleDelta(s.yaw,bearing(t))
  s.pitch=Math.asin(t.y)
  s.bank=roll+(launch.bank-roll)*Math.exp(-travel/24)
  s.time+=dt
  return travel
}
// Ease into the view across Corrientes and release the camera on Diagonal Norte.
export function cornerPan(travel:number){
  const ease=(v:number)=>v*v*(3-2*v)
  return ease(clamp((travel-69)/111,0,1))*ease(clamp((269-travel)/79,0,1))
}
export const panAngle=1.19
export function location(s:State) {
  if(Math.hypot(s.x-PROVIDENCIA.x,s.z-PROVIDENCIA.z)<110)return 'Constitución'
  if(s.x>1500&&Math.abs(s.z-644)<120&&Math.hypot(s.x-1641,s.z-644)<120)return 'Puerto Madero'
  if(s.x>=175&&s.x<1080&&Math.abs(s.z-s.x*.63)>200)return s.z<490?'San Nicolás':'Monserrat'
  if(s.x>1320&&Math.abs(s.z-546)>140)return 'Puerto Madero'
  if(s.x<175)return Math.abs(s.z)<225?'Obelisco':'Av. 9 de Julio'
  if(s.x<715)return 'Diagonal Norte'
  if(s.x<949)return 'Plaza de Mayo'
  if(s.x<1100)return 'Casa Rosada'
  if(s.x<1335)return 'Paseo del Bajo'
  if(s.x<1582)return 'Puente de la Mujer'
  return 'Puerto Madero'
}

