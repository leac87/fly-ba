import {Excavation} from './excavation.ts'
import cameras from './subte-views.json' with {type:'json'}
import raw from './subte-access.json' with {type:'json'}
import type {Atlas,Civic} from './atlas.ts'

// GCBA record ID, access number, amenities bitset, destination, orientation,
// matched OSM stair ID (0 when inferred), address and camera on the pavement.
type Row=[number,number,number,string,number,number,string,number,number]
const rows=raw as unknown as Record<string,Row>
const proper:Record<string,string>={
  'PASTEUR - AMIA':'Pasteur - AMIA',
  'AV. LA PLATA':'Av. La Plata','PLAZA DE LOS VIRREYES - EVA PERÓN':'Plaza de los Virreyes - Eva Perón',
  'PERU':'Perú','RIO DE JANEIRO':'Río de Janeiro','SAENZ PEÑA':'Sáenz Peña','PUAN':'Puán',
  'C. PELLEGRINI':'Carlos Pellegrini','PUEYRREDON':'Pueyrredón','ANGEL GALLARDO':'Ángel Gallardo',
  'CONSTITUCION':'Constitución','SAN MARTIN':'San Martín','CONGRESO DE TUCUMAN':'Congreso de Tucumán',
  'JOSE HERNANDEZ':'José Hernández','BOLIVAR':'Bolívar','SAN JOSE':'San José',
  'JOSE MARIA MORENO':'José María Moreno','R.SCALABRINI ORTIZ':'R. Scalabrini Ortiz',
  'ENTRE RIOS - RODOLFO WALSH':'Entre Ríos - Rodolfo Walsh','HUMBERTO 1°':'Humberto 1°',
  'SANTA FE - CARLOS JAUREGUI':'Santa Fe - Carlos Jáuregui','INCLAN - MEZQUITA AL AHMAD':'Inclán - Mezquita Al Ahmad'
}
export const lineColors:Record<string,string>={A:'#149cca',B:'#e22f39',C:'#165c9e',D:'#198667',E:'#863d92',H:'#f4bd2f',P:'#e17e38'}
// Pavement coordinates are snapped to a quarter metre. Allow for deeper
// custom stonework, café awnings and street furniture in the game model.
// Each correction is in metres, parallel to the curb and toward the street.
const fit:Record<number,[number,number]>={
  144:[0,2.56],309:[0,2.03],95:[0,2.19],186:[0,.88],180:[0,.96],377:[0,1.53],306:[0,.86],317:[0,.92],
  169:[0,.98],249:[0,1.02],373:[0,.65],
  201:[1.32,.07],199:[.91,.05]
}
export function access(row:Civic){
  const [kind,u,v,theta,name,lines]=row
  if(kind>1)return
  const record=rows[u+'/'+v]
  if(!record)return
  const [key,number,flags,to,face,way,address,defaultX,defaultZ]=record
  const id='U'+String(key).padStart(3,'0')
  // Keep inferred approaches away from walls and sidewalk furniture.
  const side=key===30||key===144||key===156||key===219?-face:face
  const lift=kind===1,mechanical=!!(flags&2)&&!lift,mixed=mechanical&&!!(flags&1)
  const a=theta*.001,angle=a+(side<0?Math.PI:0)
  const [du,dv]=fit[key]??[0,0],dx=Math.cos(a),dz=-Math.sin(a)
  const x=u*.25+du*dx-dv*dz,z=v*.25+du*dz+dv*dx
  const [eyeX,eyeZ]=(cameras as Record<string,number[]>)[id]??(side===face&&!fit[key]?[defaultX,defaultZ]:
    [x-side*dx*7.42-dz*4.38,z-side*dz*7.42+dx*4.38])
  const station=proper[name]||name.toLocaleLowerCase('es').replace(/(^|[ .-])\p{L}/gu,s=>s.toLocaleUpperCase('es')).replace(/ (De|Del|La|Los|En|Y) /g,s=>s.toLowerCase())
  return {id,key,number,x,z,a,angle,station,lines,
    flags,to,address,side,way,eyeX,eyeZ,lift,mechanical,mixed,exit:to==='Sólo salida'}
}
export type Access=NonNullable<ReturnType<typeof access>>
export function portals(atlas:Atlas){
  const result:Access[]=[]
  for(const group of Object.values(atlas.civic||{}))for(const row of group){
    const p=access(row)
    if(p)result.push(p)
  }
  return result
}
// Keep the short approach between the selected camera and the portal
// clear of generated trees, lamps and parked vehicles, even across tiles.
const views=new WeakMap<Atlas,ReturnType<typeof keepClear>>()
function keepClear(atlas:Atlas){
  const index=new Map<number,Access[]>()
  const cell=(x:number,z:number)=>Math.floor(x/24)*4096+Math.floor(z/24)
  for(const p of portals(atlas)){
    const k=cell(p.x,p.z)
    for(let i=-4096;i<=4096;i+=4096)for(let j=-1;j<=1;j++){
      const key=k+i+j
      if(!index.has(key))index.set(key,[])
      index.get(key)!.push(p)
    }
  }
  return (x:number,z:number,r:number)=>{
    const list=index.get(cell(x,z))
    if(!list)return false
    for(const p of list){
      const u=x-p.x,v=z-p.z
      const c=Math.cos(p.a),s=Math.sin(p.a)
      if(Math.abs(u*c-v*s)<(p.lift?1.18:3.79)+r&&Math.abs(u*s+v*c)<1.07+r)return true
      const a=p.eyeX-p.x,b=p.eyeZ-p.z,t=Math.max(0,Math.min(1,(a*u+b*v)/(a*a+b*b)))
      if((u-t*a)**2+(v-t*b)**2<(r+.76)**2)return true
      // A lamp post by the first tread can still cut across the roundel
      // even if the line to the middle of the shaft is entirely clear.
      if(!p.lift){
        const ax=-3.204*p.side*c,az=3.204*p.side*s
        const dx=a-ax,dz=b-az
        const k=Math.max(0,Math.min(1,((u-ax)*dx+(v-az)*dz)/(dx*dx+dz*dz)))
        if((u-ax-k*dx)**2+(v-az-k*dz)**2<(r+1.01)**2)return true
      }
    }
    return false
  }
}
export function subteClearance(data:Atlas){
  if(!views.has(data))views.set(data,keepClear(data))
  return views.get(data)!
}
// Custom pavement, pedestrian islands and plaza plots also need the holes,
// independently of the road network's motorway cuts.
export function raisedPad(p:Access){
  return p.key===27||p.key===189||p.key===190||p.key===2||p.key===153||p.key===221
}
const subway=new WeakMap<Atlas,Excavation>()
export function stairCuts(data:Atlas){
  if(!subway.has(data)){
    const cuts=new Excavation([])
    for(const p of portals(data))if(!p.lift){
      cuts.add(mouth(p))
      if(raisedPad(p)){
        // Trim the surface of the plaza at the edge of the raised approach.
        // The underlying road surface still extends under this pad.
        const dx=Math.cos(p.angle),dz=-Math.sin(p.angle)
        cuts.add([[-5.25,-1.1],[-3.19,-1.1],[-3.19,1.1],[-5.25,1.1]].map(([u,v])=>
          [p.x+u*dx-v*dz,p.z+u*dz+v*dx]))
      }
    }
    subway.set(data,cuts)
  }
  return subway.get(data)!
}
export const subteWidth=1.715,subteLength=6.14
export function mouth(p:Access){
  const dx=Math.cos(p.angle),dz=-Math.sin(p.angle)
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v]):[number,number]=>[
    p.x+u*dx*subteLength/2-v*dz*subteWidth/2,
    p.z+u*dz*subteLength/2+v*dx*subteWidth/2])
}
