import references from './school-references.json' with {type:'json'}
import {colegios,schoolPaint} from './colegio-plan.ts'
import type {Campus} from './atlas.ts'

// Front wall height and usable width are in quarter metres. The remaining
// fields record an edge match, conservation status, colour family, programme
// and whether the land-use survey identifies education on this frontage.
export type SchoolPlan=[number,number,number,number,number,number,number]
export type Reference=[number,string,string,string,string,string,number,number,string]
export const reviewed=references as Reference[]
export const reference=new Map(reviewed.map(r=>[r[0],r]))
export const districtSchools=reviewed.slice(0,48).map(r=>r[0])
// Exact midpoints on the cadastral rings, before address pin rounding.
export const schoolFocal=new Map<number,[number,number,number]>([
  [356,[-6406.5,-5002.125,-1.0015]],
  [562,[-10447.5,-1752.375,-.2054]]
])
const shades=['','#ebe5d9','#c3bbb0','#aa5743','#c99189','#d59b78','#dfbc78','#d5bd98','#7baca9','#637e9d']
const walls=['#ebe0ca','#d7c0a1','#e7e3d9','#b8c2c0','#dacfbe','#d8b8a5','#d3d4be','#d2c6ab']
const bases=['#675042','#8c7464','#4d606f','#506f5a','#876044','#785352','#567178','#6d4344']
const paints=['#46737d','#2f625f','#394a5d','#4a3e39','#40505c','#403735','#466a68']
export function schoolFinish(id:number,campus:Campus,plan:SchoolPlan){
  const [,width,match,historic,colour,course,dedicated]=plan
  const sample=reference.get(id)
  if(sample){
    const [,type,wall,base,trim,sash,levels,bays]=sample
    return {type,wall:'#'+wall,base:'#'+base,trim:'#'+trim,sash:'#'+sash,levels,bays}
  }
  const photo=colegios.get(id)
  if(photo)return schoolPaint(photo,plan)
  const widthM=width/4
  const hash=Math.imul(id+11,185891)>>>0
  const small=campus[0]==='infant'||course===6
  const type=!match?'gate':!dedicated?'shared':historic?['arch','rustic','order','gable'][hash%4]:
    small?'mural':colour===3?'brick':course===2?'band':course===1?'order':widthM<5?'simple':
    ['tiles','panel','frame','modern','simple','band','frame'][hash%7]
  const wall=shades[colour]||walls[hash%walls.length]
  const base=small?['#608490','#c58761','#689173','#ad6356'][hash%4]:bases[(hash>>>5)%bases.length]
  const trim=historic?'#f0dfc0':small?'#f5df9b':type==='frame'?base:'#e6dfcf'
  const sash=paints[(hash>>>8)%paints.length]
  const levels=Math.max(1,Math.round(plan[0]/(historic?17:13.2)))
  const bays=Math.max(0,Math.round((widthM-3.35)/(type==='band'?8:type==='modern'?6.8:5.37)))
  return {type,wall,base,trim,sash,levels,bays}
}

// Education sources abbreviate school types and append the district.
// Use only the numbers in each institution's own registry entry.
export function schoolTitle(name:string){
  const m=name.match(/^(ENS(?: EN LENGUAS VIVAS)?|ESC\.? TEC\.?|ESC\.? DE COM\.?|LICEO|COLEGIO|ESC\.? DE EDUC\.? MEDIA)\s+N[º°]\s*(\d+)\s*(.*?)\s*DE\s+(\d{1,2})$/i)
  if(!m)return
  const code=m[1].toUpperCase()
  const type=code.startsWith('ENS')?'Escuela Normal Superior':code.includes('TEC')?'Escuela Técnica':
    code.includes('COM')?'Escuela de Comercio':code.includes('MEDIA')?'Escuela de Educación Media':code==='LICEO'?'Liceo':'Colegio'
  const number=Number(m[2]),district=Number(m[4])
  return {type,number,district,heading:type.toUpperCase()+' Nº '+number+'  ·  D.E. '+district,name:m[3]}
}
export function campusLabels(id:number,names:string[],heading:string){
  let label=names[0]
  const course=schoolTitle(label)
  if(!heading&&course?.name){heading=course.heading;label=course.name}
  if(id===40){label='CARLOS PELLEGRINI';heading='ESCUELA SUPERIOR DE COMERCIO'}
  if(id===29){label='JUAN R. FERNÁNDEZ';heading='INSTITUTO DE ENSEÑANZA SUPERIOR EN LENGUAS VIVAS'}
  if(id===69)label='VICENTE LÓPEZ Y PLANES'
  if(id===134)label='INGENIERO OTTO KRAUSE'
  if(id===223)label='MARIANO ACOSTA'
  if(id===25){label='SOFÍA E. B. DE SPANGENBERG';heading='ESCUELA NORMAL SUPERIOR EN LENGUAS VIVAS'}
  return {label:label.replace(/^[- ]+/,'').toLocaleUpperCase('es'),heading}
}
