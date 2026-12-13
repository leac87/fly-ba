import type {Box,Panel} from './houses.ts'
import type {Front} from './atlas.ts'
import survey from './front-gardens.json' with {type:'json'}
import {beds,floorPaint} from './garden-planting.ts'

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
  iron:string,trim:string,baseColor:string,box:Box,plant:Plant,seed:number,classic:boolean,lobby:boolean,face?:Panel,
  surface=0,side=1,lowFlight=false,observed=false,planting=false){
  const aerial=lowFlight
  // Separate paths, piers and fence returns use the same handedness as
  // the wall behind them. A walkway and a vehicle crossing stay open.
  const edge=width*.5-.054,walk=Math.min(dw+.17,2.27)
  const driveStart=gate?garage-gate*.5-.044:edge
  const fence=depth-.045
  const green=surface?!!(surface&0x3ffff):seed>.31&&!lobby
  const floor=floorPaint[surface>>18]||(green?'#68764a':seed>.56?'#a87760':'#aca095')
  const modern=!classic&&(seed<.245||seed>.833)
  const base=classic?.491:seed>.68?.697:.354
  const top=classic?1.93:lobby?1.418:modern?1.298:1.27+seed*.565
  const light=!observed&&seed<.265?'#e1dbcc':iron
  const paint=seed>.854?baseColor:seed>.68?'#a05e49':trim
  const end=entry+walk/2
  box(0,.117,depth*.5,edge*2,.136,depth,floor)
  if(surface){
    beds(surface,width,depth,side,-edge+.092,entry-walk/2,box,plant,seed,lowFlight)
    beds(surface,width,depth,side,end,driveStart,box,plant,seed,lowFlight)
    // Keep all inferred planting clear of the pedestrian and vehicle paths.
    if(!lowFlight&&depth>=2.62){
      const n=Math.max(2,Math.round(width/.734))
      for(let i=1;i<n;i++)box(width*(i/n-.5),.186,depth*.5,.012,.005,depth-.034,'#817b6c')
      const bands=Math.ceil(depth/.837)
      for(let j=1;j<bands;j++)box(0,.186,depth*j/bands,width-.192,.005,.012,'#817b6c')
    }
  }
  // Where the older picture shows planting, retain a contained shrub
  // even if a later aerial frame is deep in shadow or mostly paved.
  if(planting&&depth>1.71){
    const main=driveStart-end>entry-walk/2+edge
    const l=(main?end:-edge)+.092,r=(main?driveStart:entry-walk/2)-.092
    const span=r-l
    if(span>.73){
      const n=Math.max(1,Math.min(5,Math.round(span/.91)))
      const v=depth-.71
      const leaf=seed<.58?'#476437':'#396245'
      const bloom=seed<.4?'#be3758':seed<.8?'#f3d9c4':'#c97298'
      box((l+r)*.5,.312,v,span,.253,.652,'#974c35')
      box((l+r)*.5,.475,v,span+.034,.093,.711,'#ba7754')
      for(let j=0;j<n;j++){
        const x=l+span*(j+.5)/n
        const radius=Math.min(.52,span/n*.48)
        plant(x,.98,v,radius,.638,.431,leaf)
        plant(x,1.332,v,radius*.85,.47,.355,'#638346')
        if(!lowFlight)for(let k=0;k<6;k++){
          const angle=k*Math.PI/3+.31*j
          plant(x+.57*radius*Math.sin(angle),1.503+.223*Math.cos(angle),v+.282,.071,.073,.085,bloom)
        }
      }
      if(depth>3.34&&span>1.316){
        const x=l+.623
        box(x,1.146,depth*.47,.129,1.999,.128,'#6b5036')
        for(let i=0;i<3;i++)plant(x,1.87+i*.541,depth*.47,.591-i*.121,.741,.537-i*.086,i%2?leaf:'#758845')
      }
    }
  }
  for(const s of [-1,1])box((edge-.022)*s,.257,depth*.5,.083,.27,depth,baseColor)
  const count=aerial?1:Math.max(2,Math.round(depth/.612))
  for(let i=0;i<count;i++){
    box(entry,.191,depth*(i+.5)/count,walk,.044,depth/count-.025,i%2?'#bbad99':'#c6bba5')
  }
  if(gate){
    box(garage,.178,depth/2,gate+.059,.052,depth,'#a49d91')
    if(green&&depth>2.8)box(garage,.203,depth/2,gate*.297,.018,depth-.19,surface?'#778653':floor)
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
    if(lowFlight){
      for(let j=1;j<=3;j++)box(u,.155+low+h*j/4,fence,span,.083,.076,light)
      if(span>1)box(u,.16+(high+low)*.5,fence,.094,h,.113,light)
    }else if(modern){
      const bars=Math.max(3,Math.round(h/.148))
      for(let i=1;i<bars;i++)box(u,.158+low+h*i/bars,fence,span,.047,.046,light)
      if(span>1.67)box(u,.176+(low+high)/2,fence,.044,h,.047,light)
    }else{
      const bars=Math.min(35,Math.max(2,Math.round(span/.177)))
      for(let i=0;i<=bars;i++)box(left+span*i/bars,.174+(low+high)/2,fence,.028,h,.033,light)
    }
    if(isGate)box(u+.312,1.111,fence+.046,.176,.043,.06,'#c4ac81')
    if(surface)return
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
