import type {Box,Panel} from './houses.ts'
import type {Front} from './atlas.ts'
import survey from './front-gardens.json' with {type:'json'}

// Indices belong to the uncut rows. Do not stretch a setback if a shop
// or a second frontage later changes the length of the wall.
const layers:Record<string,number[]>=survey
export function gardenRows(rows:Front[],cell:string,shifts?:number[]){
  const records=layers[cell]
  if(!records?.length)return rows
  const copy=rows.slice()
  let j=0
  for(const code of records){
    const i=code>>7,f=rows[i]
    if(!f||f[4]!==1||f[6]>=0||!f[8]||f[9])continue
    const r=copy[i]=f.slice() as Front
    while(shifts&&j<shifts.length&&shifts[j]<i)j+=2
    r[14]=(code&127)+(shifts?.[j]===i?shifts[j+1]*.1:0)
  }
  return copy
}

export type Plant=(u:number,y:number,v:number,w:number,h:number,d:number,color:string)=>void
export function frontGarden(depth:number,width:number,entry:number,dw:number,garage:number,gate:number,
  iron:string,trim:string,baseColor:string,box:Box,plant:Plant,seed:number,classic:boolean,lobby:boolean,face?:Panel,aerial=false){
  // Separate paths, piers and fence returns use the same handedness as
  // the wall behind them. A walkway and a vehicle crossing stay open.
  const edge=width*.5-.054,walk=Math.min(dw+.17,2.27)
  const driveStart=gate?garage-gate*.5-.044:edge
  const fence=depth-.045
  const green=seed>.31&&!lobby
  const floor=green?'#68764a':seed>.56?'#a87760':'#aca095'
  const modern=!classic&&(seed<.245||seed>.833)
  const base=classic?.491:seed>.68?.697:.354
  const top=classic?1.93:lobby?1.418:modern?1.298:1.27+seed*.565
  const light=seed<.265?'#e1dbcc':iron
  const paint=seed>.854?baseColor:seed>.68?'#a05e49':trim
  const end=entry+walk/2
  box(0,.117,depth*.5,edge*2,.136,depth,floor)
  for(const s of [-1,1])box((edge-.022)*s,.257,depth*.5,.083,.27,depth,baseColor)
  const count=aerial?1:Math.max(2,Math.round(depth/.612))
  for(let i=0;i<count;i++){
    box(entry,.191,depth*(i+.5)/count,walk,.044,depth/count-.025,i%2?'#bbad99':'#c6bba5')
  }
  if(gate){
    box(garage,.178,depth/2,gate+.059,.052,depth,'#a49d91')
    if(green&&depth>2.8)box(garage,.203,depth/2,gate*.297,.018,depth-.19,floor)
    for(let i=1;i<count;i++)box(garage,.205,depth*i/count,gate,.012,.022,'#766f65')
  }
  function pier(at:number,h:number){
    if(aerial)return
    box(at,h/2+.152,fence,.139,h,.171,paint)
    box(at,h+.145,fence,.189,.063,.216,baseColor)
  }
  function section(left:number,right:number,low:number,high:number,isGate=false){
    const span=right-left
    if(span<.205)return
    const u=(left+right)/2
    if(!isGate){
      box(u,.157+low*.5,fence,span,low,.156,paint)
      if(aerial){
        if(green&&span>.91&&depth>=1.42)plant(u,.724,fence-.473,span*.485,.534,.36,'#546c3b')
        return
      }
      if(face&&span>.43&&(classic||seed>.568)){
        const count=Math.ceil(span/2.4)
        for(let i=0;i<count;i++)face(left+span*(i+.5)/count,.157+low*.5,fence+.09,span/count,low-.054,
          classic?'simil':seed>.854?'laja':'brick',seed>.72)
      }
      box(u,.165+low,fence,span,.075,.193,baseColor)
    }
    if(aerial)return
    const h=high-low
    for(const y of [low+.22,high+.114])box(u,y,fence,span,.041,.054,light)
    if(modern){
      const bars=Math.max(3,Math.round(h/.148))
      for(let i=1;i<bars;i++)box(u,.158+low+h*i/bars,fence,span,.047,.046,light)
      if(span>1.67)box(u,.176+(low+high)/2,fence,.044,h,.047,light)
    }else{
      const bars=Math.min(35,Math.max(2,Math.round(span/.177)))
      for(let i=0;i<=bars;i++)box(left+span*i/bars,.174+(low+high)/2,fence,.028,h,.033,light)
    }
    if(isGate)box(u+.312,1.111,fence+.046,.176,.043,.06,'#c4ac81')
    if(span<.91||depth<1.42||!green||isGate)return
    const n=Math.min(6,Math.floor(span/.744))
    const v=fence-.473
    for(let j=0;j<n;j++){
      const at=left+.091+(span-.182)*(j+.5)/n
      const r=Math.min(.495,(span-.182)/n*.569)
      const t=.315+.25*(.5+.5*Math.sin(j*17+entry))
      plant(at,.19+t,v,r,t,.352,j%2?'#476042':'#546c3b')
      plant(at+r*.31,.284+t,v+.075,r*.691,t*.806,.268,'#627947')
      if(j%3===0&&seed>.545)plant(at,.244+t*1.871,v+.188,.109,.086,.107,seed>.84?'#d35647':'#e3bbc9')
    }
    if(depth>2.718&&span>2.13&&seed<.71){
      const at=entry<u?right-.562:left+.562
      const y=1.175+seed*.57
      box(at,y*.529,v-.37,.069,y,.078,'#694431')
      plant(at,y,v-.36,.436,.536,.412,'#435934')
      plant(at+.107,y+.275,v-.352,.36,.455,.333,'#526d3f')
    }
  }
  if(entry-walk/2>-edge+.395)section(-edge,entry-walk/2,base,top)
  pier(-edge+.049,top)
  if(entry-walk/2>-edge+.269)pier(entry-walk/2,top)
  section(entry-walk/2,end,0,top,true)
  pier(end,top)
  if(!aerial&&end+.46<driveStart&&depth>2.1){
    box(end+.174,1.214,fence+.079,.303,.234,.14,iron)
    box(end+.174,1.33,fence+.102,.343,.049,.186,light,.176)
    box(end+.174,1.258,fence+.157,.238,.044,.019,'#15191c')
    box(end+.174,1.149,fence+.157,.138,.046,.023,'#cebc92')
  }
  section(end,driveStart,base,top)
  if(gate&&driveStart>end+.267)pier(driveStart,top)
  pier(edge-.052,top)
}
