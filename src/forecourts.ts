import plots from './forecourts.json'
import {sector,simplify,unsignedFuel,type Place,type Atlas} from './atlas'
import {shopStyle} from './shops'
import type {Batch} from './shapes'
import type {Solid} from './flight'
import type {Sign} from './fronts'

type Station=typeof plots[number]
const grouped=new Map<string,Station[]>(),parcels=new Map<string,Station>()
// The cadastral mass model often seals a station canopy all the way down
// to the pavement. Match only the exact low volumes in the survey plan.
const omitted=new Set<number>()
const code=(x8:number,z8:number,h4:number)=>((x8+160000)*320000+z8+160000)*128+h4
for(const station of plots){
  parcels.set(station.lot,station)
  const [x,z]=station.rect,id=sector(x,z)
  if(!grouped.has(id))grouped.set(id,[])
  grouped.get(id)!.push(station)
  for(const [u,v,h] of station.omit)omitted.add(code(u,v,h))
}
export function canopyVolume(x:number,z:number,h:number){
  return h<=8&&omitted.has(code(x*8,z*8,h*4))
}

const steel='#9fa6a9',white='#f3f0e5',black='#282d33',yellow='#ecc548'
function dress(site?:Place){
  if(!site||unsignedFuel(site))return {base:'#586671',ink:white,trim:'#b3bcc0',id:''}
  const brand=shopStyle(simplify(site[3]),'fuel')
  const id=brand?.id||''
  const trim=({ypf:'#38a5e9',shell:'#fbc112',axion:'#b32760',puma:'#eb4544',gulf:'#e58233',aca:'#e2b858'} as Record<string,string>)[id]||'#b0b5b7'
  return {base:brand?.base||'#385062',ink:brand?.ink||white,trim,id}
}

// Mount the identity on the fascia over the vehicle lanes. A survey-only
// station has no inferred brand, prices or advertising.
export function stationSign(lot:string,site:number,place:Place|undefined,signs:Sign[]){
  const station=parcels.get(lot)
  if(!station||site>=0&&site!==station.id)return false
  if(!place||unsignedFuel(place))return true
  const [x,z,t,w,d]=station.rect
  const a=t*.001,s=Math.sin(a),c=Math.cos(a)
  const {base,ink,id}=dress(place),width=Math.min(id?5:6.1,w*.78)
  const front=(offset:number,y:number,depth:number,rotation:number,span:number,height:number,blade?:string)=>{
    signs.push({x:x+offset*c+depth*s,z:z-offset*s+depth*c,y,a:a+rotation,width:span,h:height,site,
      theme:base,ink,name:place[3],brand:id||undefined,blade})
  }
  front(0,5.488,d/2+.02,0,width,.862)
  if(id){
    for(const side of [-1,1])front(side*(w/2+.025),5.488,0,side*Math.PI/2,Math.min(d*.64,width),.864)
    if(w>10)for(const side of [-1,1])front(-w*.5+1.12,6.717,d*.5-1.14+side*.199,side===1?0:Math.PI,1.41,1.41,id)
  }
  return true
}

export function stations(b:Batch,atlas:Atlas,cell:string,solids?:Solid[]){
  for(const {rect,id} of grouped.get(cell)||[]){
    const [x,z,t,w,d]=rect,a=t*.001,s=Math.sin(a),c=Math.cos(a)
    const {base,trim,id:style}=dress(atlas.places[id])
    function box(u:number,y:number,v:number,width:number,height:number,depth:number,color:string,rx=0){
      b.box(x+u*c+v*s,y,z-u*s+v*c,width,height,depth,color,a,rx)
    }
    const count=Math.min(4,Math.max(1,Math.floor(w/5.92))),bay=w/count
    if(solids){
      solids.push({x,z,w,d,h:6.04,minY:4.931,rotation:a})
      box(0,.187,0,w,.165,d,'#b6afa1')
      box(0,5.445,0,w,1.071,d,base)
      box(0,4.913,0,w-.082,.125,d-.078,white)
      box(0,6.018,0,w+.021,.084,d+.021,trim)
      box(0,6.076,0,w-.362,.052,d-.345,'#a7aaae')
      box(0,4.983,0,w+.014,.149,d+.016,trim)
      if(style==='shell')box(0,4.92,0,w+.023,.063,d+.029,'#be3134')
      if(style&&w>10){
        const u=-w*.5+1.12,v=d*.5-1.14
        box(u,3.135,v,.229,5.772,.233,steel)
        box(u,6.716,v,1.474,1.474,.343,base)
        box(u,7.481,v,1.514,.099,.392,trim)
      }
    }
    for(let j=0;j<count;j++){
      const u=(j+.5)*bay-w*.5
      if(solids){
        box(u,2.56,0,.553,4.78,.51,steel)
        box(u,.359,0,1.33,.218,d*.666,'#8d8983')
        box(u,.45,0,1.36,.106,d*.666,yellow)
        box(u,4.547,0,.885,.717,.873,white)
        solids.push({x:x+u*c,z:z-u*s,w:1.13,d:d*.633,h:2.61,rotation:a})
      }else{
        box(u,3.49,0,.637,1.269,.597,base)
        box(u,3.984,0,.695,.101,.648,trim)
        for(const side of [-1,1]){
          const v=side*d*.191
          box(u,.803,v,.726,.674,1.106,base)
          box(u,1.639,v,.75,1.064,1.098,white)
          box(u,2.238,v,.808,.193,1.176,base)
          box(u,2.35,v,.809,.069,1.188,trim)
          box(u,1.709,v+side*.555,.52,.313,.021,black)
          box(u,1.739,v+side*.572,.447,.134,.018,'#7a9da1')
          for(const k of [-1,1]){
            box(u+k*.432,1.554,v,.079,.512,.628,black)
            box(u+k*.45,1.606,v,.064,.188,.42,k===1?'#347050':'#486bb7')
            box(u+k*.464,1.146,v+side*.282,.047,.802,.056,black)
            box(u+k*.465,.812,v,.053,.072,.537,black)
            box(u+k*.467,1.233,v-side*.252,.048,.966,.067,black)
            box(u+k*.486,1.305,side*d*.308,.096,1.704,.113,yellow)
            box(u+k*.486,1.812,side*d*.308,.108,.213,.126,black)
            box(u+k*bay*.298,4.827,v,.502,.075,1.579,'#fffad7')
          }
          if(j>0)box(u-bay/2,.28,side*d*.261,.081,.019,d*.41,white)
        }
      }
    }
  }
}
