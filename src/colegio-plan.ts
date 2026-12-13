import records from './colegios.json' with {type:'json'}
import type {SchoolPlan} from './education.ts'

// x and z are fitted frontage centres, a the wall normal in milliradians.
// Left/right count window groups seen from the street. An oblique photo
// supplies a rhythm and approximate asymmetry, not a survey of door positions.
export type Colegio=typeof records[number]
export const colegios=new Map(records.map(r=>[r.site,r]))
export const schoolCells=new Map<string,Colegio[]>()
for(const row of records){
  const group=schoolCells.get(row.cell)??[]
  group.push(row)
  schoolCells.set(row.cell,group)
}
export function schoolPaint(p:Colegio,plan:SchoolPlan){
  const {style,wall,base,levels,upper,left,right}=p
  const old=style==='rustic'||style==='order'||style==='arch'
  const trim=style==='frame'?base:old?'#ece1c8':style==='brick'?'#ece8d9':
    base==='#edeae0'||wall==='#edeae0'?'#e1dfd3':'#d6d1c1'
  const sash=old?(base==='#546b5d'?'#2e5046':'#4c3e34'):style==='brick'?'#e3dac5':
    base==='#375d87'?'#214475':base==='#923f38'?'#6a3633':'#394b50'
  return {type:!plan[2]?'gate':style,wall,base,trim,sash,levels,bays:upper||left+right}
}

const doorFraction:Record<number,number>={
  554:.36,557:.309,566:.273,585:.594,592:.59,598:.64,602:.293,1201:.674,
  1202:.851,1203:.38,1208:.68,1229:.39,1233:.46,1378:.707,1572:.713
}
export function colegioLayout(p:Colegio,plan:SchoolPlan,width=p.width){
  const w=Math.min(p.width,width)
  const court=(!plan[2]||p.style==='court')&&p.site!==1533
  const shared=!plan[6]||w<2.66
  const {type,wall,base,trim,sash}=schoolPaint(p,plan)
  const old=type==='rustic'||type==='arch'||type==='order'
  const h=court?3.26:shared?3.45:Math.max(old?3.76:3.38,Math.min(24,plan[0]/4))
  const floors=shared||court?1:Math.max(1,Math.min(p.levels,Math.floor(h/2.43)))
  const step=h/floors
  const pw=Math.min(w*.77,p.site===1378?1.24:p.site===1202?3.51:
    Math.max(old?1.88:1.56,Math.min(old?3.26:3.01,w/(1+p.left+p.right)*.97)))
  const fraction=doorFraction[p.site]??((p.left+.81)/(p.left+p.right+1.62))
  const offset=Math.min(8.2,Math.max(0,(w-pw)*.5-.41))
  const u=Math.min(offset,Math.max(-offset,w*(fraction-.5)))
  return {w,h,court,shared,old,step,floors,u,pw,wall,base,trim,sash}
}
export type Elevation=ReturnType<typeof colegioLayout>
