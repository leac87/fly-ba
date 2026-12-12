import {spine} from './nueve.ts'
import map from './metrobus-plan.json' with {type:'json'}

type Bay=[x4:number,z4:number,side:number,routes:string]
type Stop=[line:string,name:string,osm:number,x:number,z:number,angle:number,length:number,width:number,bays:Bay[]]
export type Platform={
  line:string;name:string;osm:number;x:number;z:number;a:number;length:number;width:number
  bays:Bay[];shared:boolean;cell:string
}
export const busways=map.ways as [string,number,...number[]][]
export const expressway=map.au
const byCell=new Map<string,Platform[]>()
const pointers=new Map<string,Platform>()
const stopKey=(u:number,v:number)=>u+'/'+v
const local=(x:number,z:number)=>Math.floor(x/384)+'_'+Math.floor(z/384)
// A strip is painted by one tile. Index its footprint across neighbours so
// a tree, lamp or parked car cannot appear in the lane across a tile seam.
type Mark={x:number;z:number;angle:number;c:number;s:number;length:number;width:number;lanes:number;twoWay:boolean}
const paint=new Map<string,Mark[]>(),reserved=new Map<number,Mark[]>()
for(const [,count,...points] of busways){
  const lanes=Math.abs(count),width=lanes*3.35
  for(let i=2;i<points.length;i+=2){
    const x=points[i-2]/10,z=points[i-1]/10,dx=points[i]/10-x,dz=points[i+1]/10-z
    const length=Math.hypot(dx,dz),n=Math.ceil(length/14)
    if(length<.24)continue
    const angle=Math.atan2(dx,dz),c=dz/length,s=dx/length
    for(let k=0;k<n;k++){
      const u=x+dx*(k+.5)/n,v=z+dz*(k+.5)/n
      const key=local(u,v)
      const strip={x:u,z:v,angle,c,s,length:length/n,width,lanes,twoWay:count<0}
      if(!paint.has(key))paint.set(key,[])
      paint.get(key)!.push(strip)
      const r=Math.hypot(strip.length,width)*.5+4
      for(let a=Math.floor((u-r)/64);a<=Math.floor((u+r)/64);a++)
        for(let b=Math.floor((v-r)/64);b<=Math.floor((v+r)/64);b++){
          const id=a*4096+b
          if(!reserved.has(id))reserved.set(id,[])
          reserved.get(id)!.push(strip)
        }
    }
  }
}
export function laneCell(key:string){return paint.get(key)}
const adjustments:Record<string,string>={
  'TAPALQUE':'Tapalqué','RODO':'Rodó','CHASCOMUS':'Chascomús','ENTRE RIOS':'Entre Ríos',
  'VELEZ SARFIELD':'Vélez Sarsfield','POLIDEPORTIVO VELEZ SARFIELD':'Polideportivo Vélez Sarsfield',
  'NUÑEZ':'Núñez','PAPPO NAPOLITANO':'Pappo Napolitano','AV. CORDOBA':'Av. Córdoba',
  'MAIPU':'Maipú','DONATO ALVAREZ':'Donato Álvarez','MEXICO':'México','AV. SAN MARTIN':'Av. San Martín',
  'TUCUMAN':'Tucumán','PERON':'Perón','CONSTITUCION':'Constitución','SAENZ':'Sáenz',
  'PACIFICO':'Pacífico','AV. HONORIO PUEYRREDON':'Av. Honorio Pueyrredón','IBERA':'Iberá',
  'VIRREY ARREDONDO':'Virrey Arredondo','MARCELO T. DE ALVEAR':'Marcelo T. de Alvear'
}
function stationName(raw:string){
  return adjustments[raw]??(raw.toUpperCase()!==raw?raw:raw.toLowerCase().split(' ').map((s,i)=>
    i&&['de','del','la'].includes(s)?s:s.charAt(0).toUpperCase()+s.slice(1)).join(' '))
}
export const platforms=(map.stops as Stop[]).map(([line,raw,osm,x,z,a,length,width,bays])=>{
  const cell=local(x,z),shared=line==='9 de Julio',name=stationName(raw)
  const p={line,name,osm,x,z,a,length,width,bays,shared,cell}
  if(!byCell.has(cell))byCell.set(cell,[])
  byCell.get(cell)!.push(p)
  for(const [u,v] of bays)pointers.set(stopKey(u,v),p)
  return p
})
export function metroCell(cell:string){return byCell.get(cell)||[]}
// The previous civic importer merged markers within 21 m and moved
// some of them to the nearest clear kerb. Keep those coordinates usable.
export function metroAt(u:number,v:number){
  const exact=pointers.get(stopKey(u,v))
  if(exact)return exact
  let match:Platform|undefined,best=(25*4)**2
  for(const p of platforms)for(const [x,z] of p.bays){
    const d=(x-u)**2+(z-v)**2
    if(d<best){best=d;match=p}
  }
  return match
}
export function stationPoint(p:Platform,u:number,v:number){
  return {x:p.x+Math.cos(p.a)*u+Math.sin(p.a)*v,z:p.z-Math.sin(p.a)*u+Math.cos(p.a)*v}
}
export function stationLocal(p:Platform,x:number,z:number){
  return {u:(x-p.x)*Math.cos(p.a)-(z-p.z)*Math.sin(p.a),v:(x-p.x)*Math.sin(p.a)+(z-p.z)*Math.cos(p.a)}
}
export function boarding(p:Platform,u:number,v:number){
  const distance=(b:Bay)=>(b[0]-u)**2+(b[1]-v)**2
  const side=p.bays.reduce((a,b)=>distance(a)<distance(b)?a:b)[2]
  const k=Math.max(0,p.length/2-7)
  const along=Math.max(-k,Math.min(k,stationLocal(p,u/4,v/4).u))
  return {...stationPoint(p,along,side*(p.shared?p.width*.25:0)),a:p.a+(side<0?Math.PI:0)}
}
// Index the complete footprint across seams, including the ordinary bus
// stop records from the second survey that duplicate a marked boarding bay.
const nearby=new Map<number,Platform[]>()
for(const p of platforms){
  const reach=p.length/2+19
  for(let i=Math.floor((p.x-reach)/64);i<=Math.floor((p.x+reach)/64);i++)
    for(let j=Math.floor((p.z-reach)/64);j<=Math.floor((p.z+reach)/64);j++){
      const key=i*4096+j
      if(!nearby.has(key))nearby.set(key,[])
      nearby.get(key)!.push(p)
    }
}
export function metroClearance(x:number,z:number,margin=0,stop=false,travel?:{dx:number;dz:number}){
  if(stop&&z>=-914&&z<1779&&Math.abs(x-spine(z))<30)return true
  const lanes=reserved.get(Math.floor(x/64)*4096+Math.floor(z/64))
  // A crossing street may go across a dedicated lane but never along it.
  if(lanes?.some(p=>(!travel||Math.abs(travel.dx*p.s+travel.dz*p.c)>.65)&&
    Math.abs((x-p.x)*p.c-(z-p.z)*p.s)<p.width*.5+margin&&
    Math.abs((x-p.x)*p.s+(z-p.z)*p.c)<p.length*.5+margin+.07))return true
  return platformClearance(x,z,margin,stop)
}
// Bus bodies can occupy painted lanes. Only decks obstruct their paths.
export function platformClearance(x:number,z:number,margin=0,stop=false){
  const cells=nearby.get(Math.floor(x/64)*4096+Math.floor(z/64))
  return !!cells?.some(p=>{
    const {u,v}=stationLocal(p,x,z)
    return Math.abs(u)<p.length/2+margin+(stop?5:0)&&Math.abs(v)<p.width/2+margin+(stop?5.3:0)
  })
}

export function metroView(p:Platform,side=1,high=false):[number,number,number,number]{
  const from=stationPoint(p,side*(p.length/2+(high?27:6.8)),side*(p.width/2+(high?10:3.2)))
  const to=stationPoint(p,side*p.length*.18,0)
  return [from.x,from.z,Math.atan2(to.x-from.x,from.z-to.z),high?-.338:.03]
}
