// Each segment stores right and left curb distances in decimetres, then
// surface and painted lane count. Both offsets use the direction of the
// recorded line. In this coordinate frame its right normal is (-dz, dx).
export function roadProfile(type:number,fields?:number[],offset=0){
  const fixed=[3.8,7.25,14.2,18.4,7.4][type]
  const right=(fields?.[offset]||0)/10,left=(fields?.[offset+1]||0)/10
  const surface=fields?.[offset+2]||0,mapped=fields?.[offset+3]||0
  const a=right||left||fixed/2,b=left||right||fixed/2
  const measured=right>0||left>0
  const broad=type===2?32:type===1?18:11
  // With just one curb, estimate the missing side from the available lanes.
  // Ignore an isolated measurement if it would consume a whole median.
  const inferred=mapped?Math.min(broad,Math.max(4.7,mapped*3.12)):fixed
  const other=(d:number)=>Math.max(2,Math.min(d*1.64,Math.max(d*.56,inferred-d)))
  const plus=right||other(left),minus=left||other(right)
  const width=measured?right&&left?a+b:plus+minus:fixed
  const valid=measured&&type<=2&&width<=(type===2?33:broad)&&width>=(type===0?2.3:3.8)
  const w=valid?width:fixed
  const center=valid?(plus-minus)*.5:0
  const fallback=type===2?Math.max(2,Math.round(w/3.56)):type>=3?4:type===0?1:2
  const lanes=Math.max(1,Math.min(mapped||fallback,Math.floor(w/2.53)))
  return {width:w,center,surface,lanes,measured:valid}
}
export type Profile=ReturnType<typeof roadProfile>

export function travelOffset(r:Profile,dir:number,side:number,bus:boolean,metro:boolean,track=0){
  if(metro)return side*(bus?1.87:track%2?5.64:9.78)
  const limit=Math.max(0,r.width/2-(bus?1.51:1.16))
  const span=r.width/r.lanes
  let offset=0
  if(r.lanes>1&&!dir){
    offset=bus?limit:Math.min(limit,span*(r.lanes%2===0?.5:1))
  }else if(r.width>9&&r.lanes>=2){
    offset=bus?limit:Math.min(limit,span*(track%2?-.5:.5))
  }
  return r.center+offset*side
}

