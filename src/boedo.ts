import type {Atlas,Front} from './atlas.ts'

// Facing west, the shops run south to north along three cadastral walls.
// Widths come from the quarter-metre footprint edges. Keep the separate
// entrance to the upper hall and the café's second surveyed bay.
export const boedoCell='-9_5'
export const boedoRow=[
  {id:20551,lot:'36-128-037',x:-3305.625,z:1967.25,a:1.600,w:8.5,h:2.75,door:831,kind:20},
  {id:20540,lot:'36-128-038',x:-3305.875,z:1958.625,a:1.599,w:8.75,h:8.5,door:825,kind:13},
  {id:14486,lot:'36-128-039',x:-3306.125,z:1949.875,a:1.599,w:8.75,h:5.5,door:819,kind:101}
]
export function boedoOrigin(shop:typeof boedoRow[number],u:number,v:number){
  const c=Math.cos(shop.a),s=Math.sin(shop.a)
  return {x:shop.x+c*u+s*v,z:shop.z-s*u+c*v}
}
export function boedoFronts(data:Atlas,rows:Front[]){
  for(const shop of boedoRow){
    const f=rows.find(r=>r[6]===shop.id)
    if(!f||!f[10].startsWith('36-128-0')||f[7]!==1130)throw Error('Missing Boedo frontage '+shop.id)
    const cafe=shop.id===14486,p=boedoOrigin(shop,cafe?-.49:0,0)
    const width=cafe?6.76:shop.w
    f[0]=Math.round(p.x*4);f[1]=Math.round(p.z*4);f[2]=Math.round(shop.a*1000)
    f[3]=Math.round(width*4);f[4]=shop.kind;f[5]=shop.door;f[8]=4*shop.h;f[10]=shop.lot
    data.places[shop.id].splice(6,4,f[0],f[1],f[2],f[3])
    if(data.hints?.[shop.id])data.hints[shop.id][1]=shop.door
  }
  for(const r of rows){
    if(r[6]!==-1||r[7]!==1130||!r[10].startsWith('36-128-0'))continue
    if(r[12]===1643||r[12]===1634){
      const salon=r[12]===1634
      const p=boedoOrigin(boedoRow[2],salon?3.64:-3.89,0)
      r[0]=Math.round(p.x*4);r[1]=Math.round(p.z*4);r[2]=1599;r[3]=salon?6:4
      r[5]=salon?817:821;r[8]=22;r[10]='36-128-039'
    }
  }
}
// Look across the shop and along the sidewalk. At 819 the nearest point
// normal to the wall is under the terrace canopy.
export function boedoView(id:number,x:number,z:number):[number,number,number,number]|undefined{
  const shop=boedoRow.find(s=>s.id===id)
  if(!shop||Math.hypot(x-shop.x,z-shop.z)>1)return
  const [u,d,pitch]=id===14486?[-2.15,12.05,.162]:id===20540?[-.1,10.9,.221]:[-1.2,8.5,.134]
  const eye=boedoOrigin(shop,u,d)
  return [eye.x,eye.z,Math.atan2(x-eye.x,eye.z-z),pitch]
}
