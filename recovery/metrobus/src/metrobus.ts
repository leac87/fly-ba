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
const adjustments:Record<string,string>={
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
export function metroAt(u:number,v:number){return pointers.get(stopKey(u,v))}
export function stationPoint(p:Platform,u:number,v:number){
  return {x:p.x+Math.cos(p.a)*u+Math.sin(p.a)*v,z:p.z-Math.sin(p.a)*u+Math.cos(p.a)*v}
}
export function stationLocal(p:Platform,x:number,z:number){
  return {u:(x-p.x)*Math.cos(p.a)-(z-p.z)*Math.sin(p.a),v:(x-p.x)*Math.sin(p.a)+(z-p.z)*Math.cos(p.a)}
}
export function boarding(p:Platform,u:number,v:number){
  const side=p.bays.find(row=>row[0]===u&&row[1]===v)?.[2]||1
  const k=Math.max(0,p.length/2-7)
  const along=Math.max(-k,Math.min(k,stationLocal(p,u/4,v/4).u))
  return {...stationPoint(p,along,side*(p.shared?p.width*.25:0)),a:p.a+(side<0?Math.PI:0)}
}
// Index the complete footprint across seams, including the ordinary bus
// stop records from the second survey that duplicate a marked boarding bay.
const nearby=new Map<string,Platform[]>()
for(const p of platforms){
  const reach=p.length/2+19
  for(let i=Math.floor((p.x-reach)/64);i<=Math.floor((p.x+reach)/64);i++)
    for(let j=Math.floor((p.z-reach)/64);j<=Math.floor((p.z+reach)/64);j++){
      const key=i+'/'+j
      if(!nearby.has(key))nearby.set(key,[])
      nearby.get(key)!.push(p)
    }
}
export function metroClearance(x:number,z:number,margin=0,stop=false){
  if(stop&&Math.abs(x)<30&&z>=-914&&z<1149)return true
  const cells=nearby.get(Math.floor(x/64)+'/'+Math.floor(z/64))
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
