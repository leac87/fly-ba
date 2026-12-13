import {floatingMuseum,type Atlas,type Front} from './atlas.ts'
import {agenciaDoor} from './bancos.ts'
import {chivilcoyFront} from './balcones.ts'
import {surveyNumber,localAt} from './shop-register.ts'
import {marketTenant} from './upper-units.ts'
import {mansoStore} from './manso-shops.ts'
import {restaurantWalls} from './restaurant-walls.ts'
import {restaurantBays} from './restaurant-branches.ts'

// The parcel can have a single street number for many shops. Use the
// number from the fitted shop front wherever one has been established.
export function archiveNumber(data:Atlas,f:Front){
  const fittedDoor=chivilcoyFront(f)??agenciaDoor(f)
  if(fittedDoor)return fittedDoor[5]
  const id=f[6]
  if(id===-1&&!f[9]){
    const fitted=localAt(f[10],f[7],f[4],f[0]/4,f[1]/4)
    const number=fitted?.number??(f[12]===undefined?surveyNumber(f[10],f[7],f[4]):undefined)
    if(number)return number
  }
  const store=f[10]==='98-005G-001B'&&mansoStore(data,id)
  if(store)return store.number||1149
  const restaurant=restaurantWalls[id]
  if(restaurant&&restaurant[0]===f[10])return restaurant[4]
  if(f[10]==='17-092-007'&&(id===40839||id===42952))return 3946
  if(f[10]==='17-092-009'&&(id===5474||id===40029))return 3966
  return f[12]!==undefined?f[12]>>>1:data.posted?.[id]??f[5]
}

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
    if(data&&Math.abs(s.x+9434)<100&&Math.abs(s.z+3710)<100)
      rows=restaurantBays(rows,data,'-25_-10')
    for(const row of rows){
      const f=chivilcoyFront(row)??agenciaDoor(row)??row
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
