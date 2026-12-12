import raw from './subte-access.json' with {type:'json'}
import type {Atlas,Civic} from './atlas.ts'

// GCBA record ID, access number, amenities bitset, destination, orientation,
// matched OSM stair ID (0 when inferred), address and camera on the pavement.
type Row=[number,number,number,string,number,number,string,number,number]
const rows=raw as unknown as Record<string,Row>
const proper:Record<string,string>={
  'PERU':'Perú','RIO DE JANEIRO':'Río de Janeiro','SAENZ PEÑA':'Sáenz Peña','PUAN':'Puán',
  'C. PELLEGRINI':'Carlos Pellegrini','PUEYRREDON':'Pueyrredón','ANGEL GALLARDO':'Ángel Gallardo',
  'CONSTITUCION':'Constitución','SAN MARTIN':'San Martín','CONGRESO DE TUCUMAN':'Congreso de Tucumán',
  'JOSE HERNANDEZ':'José Hernández','BOLIVAR':'Bolívar','SAN JOSE':'San José',
  'JOSE MARIA MORENO':'José María Moreno','R.SCALABRINI ORTIZ':'R. Scalabrini Ortiz',
  'ENTRE RIOS - RODOLFO WALSH':'Entre Ríos - Rodolfo Walsh','HUMBERTO 1°':'Humberto 1°',
  'SANTA FE - CARLOS JAUREGUI':'Santa Fe - Carlos Jáuregui','INCLAN - MEZQUITA AL AHMAD':'Inclán - Mezquita Al Ahmad'
}
export const lineColors:Record<string,string>={A:'#149cca',B:'#e22f39',C:'#165c9e',D:'#198667',E:'#863d92',H:'#f4bd2f',P:'#e17e38'}
export function access(row:Civic){
  const [kind,u,v,theta,name,lines]=row
  if(kind>1)return
  const record=rows[u+'/'+v]
  if(!record)return
  const [key,number,flags,to,side,way,address,eyeX,eyeZ]=record
  const lift=kind===1,mechanical=!!(flags&2)&&!lift,mixed=mechanical&&!!(flags&1)
  const x=u*.25,z=v*.25,a=theta*.001,angle=a+(side<0?Math.PI:0)
  const station=proper[name]||name.toLocaleLowerCase('es').replace(/(^|[ .-])\p{L}/gu,s=>s.toLocaleUpperCase('es')).replace(/ (De|Del|La|Los|En|Y) /g,s=>s.toLowerCase())
  return {id:'U'+String(key).padStart(3,'0'),key,number,x,z,a,angle,station,lines,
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
export const subteWidth=1.715,subteLength=6.14
export function mouth(p:Access){
  const dx=Math.cos(p.angle),dz=-Math.sin(p.angle)
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v]):[number,number]=>[
    p.x+u*dx*subteLength/2-v*dz*subteWidth/2,
    p.z+u*dz*subteLength/2+v*dx*subteWidth/2])
}
