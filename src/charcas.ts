import type {Front} from './atlas'

// Coordinates in the cadastral mesh, quarter metres. The long wall
// runs from (-8221,-4300) to (-8122,-4229), then across the ochava
// to (-8099,-4235). The middle of the first wall was a poor guess
// for the corner entrance. Do not modify the raw directory or tiles.
const run=Math.hypot(99,71)
function along(a:number,b:number):number[]{
  const u=(a+b)*2/run
  return [-8221+99*u,-4300+71*u,-622,4*(b-a)]
}
const moved:Record<number,number[]>={
  21537:along(11.2,16.4),19472:along(16.4,21.6),
  13886:[-8110.5,-4232,255,Math.hypot(23,6)]
}
export function charcasDoors(rows:Front[]){
  return rows.map(row=>{
    if(row[10]!=='15-128-034A'||row[2]!==-622)return row
    const pose=moved[row[6]]??(row[0]===-8146?along(0,5.6):row[0]===-8133?along(5.6,11.2):undefined)
    if(!pose)return row
    const r=row.slice() as Front
    ;[r[0],r[1],r[2],r[3]]=pose
    if(r[6]!==13886&&r[6]!==19472)r[5]=0
    return r
  })
}
export function charcasDoor(id:number,ax:number,az:number){
  const p=moved[id]
  if(!p||ax< -8211||ax> -8167||az< -4293||az> -4261)return
  const [x,z,a]=p
  const d=id===13886?8.95:6.85,yaw=-a*.001
  const view:[number,number,number,number]=[x/4-d*Math.sin(yaw),z/4+d*Math.cos(yaw),yaw,id===13886?.138:.122]
  return {x:x/4,z:z/4,yaw,view}
}
export const charcasSide=along(21.6,run/4)
