// Local axes measured from the wall of the 788 parcel. U increases
// towards the Obelisco. V points across Diagonal Norte towards YPF.
export const diagonalCell='0_0'
export const diagonalAngle=2.5265
const c=Math.cos(diagonalAngle),s=Math.sin(diagonalAngle)
export function onDiagonal(u:number,v:number){
  return {x:359.25+c*u+s*v,z:276.5-s*u+c*v}
}
export function diagonalCoordinates(x:number,z:number){
  const a=x-359.25,b=z-276.5
  return {u:a*c-b*s,v:a*s+b*c}
}
export function diagonalWall(x:number,z:number){
  const {u,v}=diagonalCoordinates(x,z)
  return (Math.abs(v)<.82&&((u> -9&&u<22.5)||(u>58&&u<109.6)))||
    (u>22.4&&u<30.91&&v> -9.1&&v<.19)||(u>52.4&&u<58.28&&v> -7.9&&v<.25)||
    (u>1&&u<61.2&&Math.abs(v-30.27)<.43)
}
export function diagonalClear(x:number,z:number){
  if(x<309||x>373||z<236||z>293)return false
  const {u,v}=diagonalCoordinates(x,z)
  return u> -5&&u<22&&v>0&&v<8.54||u>27&&u<50&&v> -2&&v<8.42
}
// Three non-orthogonal intersections meet at a small pedestrian refuge.
// Reserve their end markings for the fitted crossings in diagonal-scene.
export function diagonalCrossing(x:number,z:number){
  if(x<305||x>380||z<208||z>282)return false
  const {u,v}=diagonalCoordinates(x,z)
  return Math.hypot(u-10.35,v-15.95)<.74||Math.hypot(u-59.47,v-16.15)<.74||
    Math.hypot(u-42.44,v+7.95)<.74
}
export function districtFront(lot:string,road:number){
  return lot==='1-073-000'||lot==='1-010A-008B'&&(road===843||road===875)||
    lot==='1-011-009B'&&road===843||lot==='1-003A-001'&&road===843
}
export function diagonalView(id:number,x:number,z:number):[number,number,number,number]|undefined{
  if(x<320||x>390||z<226||z>295)return
  const pose=id===15577?[2.04,10.97,7.32,.2,.133]:id===11485?[34.12,10.1,25.71,-1.8,.19]:
    id===41774?[42.1,16.5,25.58,-1.62,.663]:id===37361?[21,10.7,29.9,29.83,.192]:undefined
  if(!pose)return
  const [u,v,a,b,pitch]=pose,from=onDiagonal(u,v),at=onDiagonal(a,b)
  return [from.x,from.z,Math.atan2(at.x-from.x,from.z-at.z),pitch]
}
export function islandView(){
  const spot=onDiagonal(39.65,1.61),from=onDiagonal(44.63,10.81)
  const yaw=Math.atan2(spot.x-from.x,from.z-spot.z)
  return {...spot,label:'Monumento a Lisandro de la Torre',note:'Diagonal Norte · Perón y Esmeralda',yaw,eye:1.75,
    view:[from.x,from.z,yaw,.134] as [number,number,number,number]}
}
