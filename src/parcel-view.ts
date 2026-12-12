import {floatingMuseum,type Atlas,type Front} from './atlas.ts'
import {marketTenant} from './upper-units.ts'
import {charcasFront} from './charcas.ts'

export function archiveKey(f:Front){
  if(!f[10])return ''
  const [section,block,lot]=f[10].split('-')
  return section.padStart(3,'0')+'-'+block+'-'+lot
}

// Favor the selected entrance while its plate is in the middle of the
// view. After turning away, choose the visible wall under the sight line.
export function parcelPicker(s:{x:number;z:number;yaw:number},focus?:number,data?:Atlas){
  let front:Front|undefined,best=Infinity
  const market=focus!==undefined&&data?.places[focus]&&marketTenant(data.places[focus])
  const ax=Math.sin(s.yaw),az=-Math.cos(s.yaw)
  function consider(rows:Front[]){
    for(const original of rows){
      const f=original[10]==='15-128-034A'?charcasFront(original):original
      // Both floating museum records were snapped to unrelated land
      // parcels by the original address lookup. Never return these walls.
      if(f[6]>=0&&data?.port&&data.places[f[6]]&&floatingMuseum(data.places[f[6]]))continue
      const chosen=f[6]===focus
      if(!f[10]&&!chosen)continue
      const x=f[0]/4-s.x,z=f[1]/4-s.z
      const depth=ax*x+az*z
      if(depth<.7||depth>(chosen?80:50))continue
      const lateral=Math.abs(az*x-ax*z)
      if(lateral>Math.min(16,depth*.53+2))continue
      const facing=-ax*Math.sin(f[2]/1000)-az*Math.cos(f[2]/1000)
      if(facing<.1)continue
      const score=chosen&&lateral<.5+depth*.42?-1:
        depth*.22+Math.max(0,lateral-f[3]/8)*2+lateral+6*(1-facing)
      if(score<best){front=f;best=score}
    }
  }
  // Interior tenants all launch at the public entrance on Corrientes.
  // Keep the chosen tenant while its parcel is in view. Turning to face
  // a different parcel restores normal wall selection.
  function selected(){
    if(!market||focus===undefined||front?.[10]!=='13-060-000')return front
    const entrance:Front=[...front]
    entrance[6]=focus
    return entrance
  }
  return {consider,selected}
}
