import data from './aep.json'
const c=Math.cos(data.angle),s=-Math.sin(data.angle)
const [x0,z0]=data.origin
const replaced=new Set(data.skip.map(row=>row.join(',')))
export const airportX=(u:number,v:number)=>x0+c*u-s*v
export const airportZ=(u:number,v:number)=>z0+s*u+c*v
export function airportSky(x:number,z:number){
  if(x< -3300||x> -1780||z< -5670||z> -4130)return false
  const u=(x-x0)*c+(z-z0)*s,v=(z-z0)*c-(x-x0)*s
  return u>1129&&u<1870&&v> -385&&v< -272||u>1617&&u<2430&&v>233&&v<305
}
export function airportBody(x:number,z:number,row:number[]){
  return x> -3300&&x< -1780&&z> -5670&&z< -4130&&replaced.has(row.join(','))
}

