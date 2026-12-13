import {surveyNumber} from './shop-register.ts'
import {clubCells,clubWall,type Club} from './clubes.ts'
import {clubPanel,clubPaint} from './club-lettering.ts'
import {clubKit,type Frame} from './club-kit.ts'
import {devotoClub} from './club-devoto.ts'
import type {Batch} from './shapes.ts'
import type {Atlas} from './atlas.ts'
import type {Displays} from './displays.ts'
import type {Sign} from './fronts.ts'

const white='#e6e1d4',cement='#ada9a0',slate='#3d4242',iron='#2f3132'
const entranceWidths:Record<string,number>={Comu:2.786,Fenix:2.99,Habana:1.536,Oeste:4.872,Estudiantes:3.203,
  Laureles:2.085,GEVD:2.55,Circulo:5.664,Tenis:1.554,Lozano:2.16,Residencial:4,Union:2.319,
  Kimberley:2.184,Madero:3.4,Libertad:2.327}
function entry(p:Club){
  const width=entranceWidths[p.plan]??Math.min(3.24,Math.max(1.448,p.w*.269))
  const u=p.plan==='Comu'?p.shift:p.plan==='Tenis'?-2.174:p.plan==='Residencial'?6.122:
    p.plan==='Madero'?5.096:p.plan==='Estudiantes'?8.37:p.plan==='Circulo'?14.906:
    p.plan==='Oeste'?-.243:p.plan.length>2||p.w<4.387?0:
    p.plan[0]==='t'?(p.w-width)*.387:p.plan[0]==='c'?-(p.w-width)*.36:0
  return {u,width}
}
function publicClub(p:Club,f:Frame){
  const {b,brick,entrance,window,bars,light,low}=f
  const {w,h,plan}=p,{u,width}=entry(p)
  const [paint,ink]=clubPaint(p),accent=paint==='#f6f3e9'?ink:paint
  const style=plan[0],stone=style==='a'||style==='h',sports=style==='m'||style==='g'
  const masonry=style==='b'||style==='c',transom=style==='w'||style==='p'
  const y=p.h&&p.h<3.49?3.199:3.677
  const high=Math.max(2.327,y-.984)
  const trim=stone?'#78614d':sports?slate:accent
  if(!h&&style!=='g'&&style!=='m'){
    // A public gate on an open parcel leaves the forecourt visible.
    const height=style==='s'?2.61:2.148
    for(const s of [-1,1]){
      const l=s<0?-w*.5:u+width*.5,r=s<0?u-width*.5:w*.5
      if(r-l<.16)continue
      const x=(l+r)/2
      b(x,.48,.071,r-l,.878,.262,style==='s'?accent:cement)
      bars(x,.871+height*.331,.101,r-l,height*.721,iron,.18)
      b(s*(w*.5-.094),height*.527,.133,.182,height+.149,.256,cement)
    }
    bars(u,1.404,.21,width,2.317,iron,.141)
    for(const s of [-1,1]){
      b(u+s*width*.5,1.784,.125,.217,3.57,.296,trim)
      b(u+s*width*.5,3.584,.166,.293,.118,.361,white)
    }
    b(u,3.041,.182,Math.min(w,7.12),.162,.311,iron)
    return
  }
  const wall=stone?'#d5c9ae':sports?'#72797a':white
  b(0,y/2,.043,w,y,.204,wall)
  if(masonry)brick(0,y*.52,w,y*.96)
  if(!h)b(0,y*.51,-.787,w,y,1.478,slate)
  b(0,.457,.151,w,.839,.222,style==='t'?'#815544':transom?accent:cement)
  b(0,y,.176,w+.106,.14,.48,trim)
  if(style==='c'||style==='m'||transom)b(0,y-.864,.191,w,.105,.391,trim)
  const entryColor=transom||style==='b'?white:iron
  entrance(u,width,high,entryColor,sports?'fitness':'lobby',style==='w'||style==='p'||style==='b')
  for(const s of [-1,1]){
    const l=s<0?-w*.5+.222:u+width*.5+.226,r=s<0?u-width*.5-.226:w*.5-.222
    const span=r-l
    if(span<.65)continue
    const n=Math.min(6,Math.max(1,Math.round(span/(sports?2.198:2.87))))
    const bay=span/n
    for(let i=0;i<n;i++){
      const pos=l+bay*(i+.5)
      if(style==='t'&&s<0&&span>2.02){
        window(pos,1.419,bay-.221,1.99,'shutter',slate)
      }else if(style==='g'||style==='m'){
        window(pos,1.511,bay-.171,1.963,'fitness',slate)
        b(pos,.594,.39,bay-.156,.241,.145,accent)
      }else{
        const narrow=style==='c'||style==='p'
        window(pos,1.672,Math.min(bay*(stone?.57:.738),2.161),narrow?.927:1.331,
          style==='w'?'shutter':'window',masonry?white:cement,!low&&!stone)
      }
    }
    if(stone||transom){
      b(u+s*(width*.5+.073),1.358,.349,.146,2.355,.144,white)
      if(span>1.066)light(u+s*(width*.5+.431),2.384)
    }
  }
  if(style==='a')f.arch(u,2.455,width+.451,.595,.31,white)
  if(sports||style==='c'||style==='p'){
    b(u,2.532,.771,Math.min(w-.079,width+.717),.095,1.148,trim,.078)
    if(!low)b(u,2.511,1.325,Math.min(w-.069,width+.724),.112,.059,accent)
  }
}

export function clubFront(p:Club,batch:Batch,glass:Displays|undefined,signs:Sign[],atlas:Atlas,low=false,stored=false){
  const previous=batch.foundation,glassHeight=glass?.foundation
  const make=clubKit(batch,glass,signs,atlas,low)
  const {x,z,a}=clubWall(p)
  const front=make(x,z,a)
  if(!devotoClub(p,front,make))publicClub(p,front)
  const [base,ink]=clubPaint(p),[width,height,y]=clubPanel(p)
  const {u, width:gate}=entry(p)
  const pos=p.plan==='Comu'?-1:p.plan==='Tenis'?1.293:p.plan==='Residencial'?4.731:p.shift
  if(!low&&p.number>0){
    const dx=p.plan==='Fenix'?1.781:p.plan==='Circulo'?18.41:p.plan==='Estudiantes'?10.413:
      p.plan==='Madero'?2.982:Math.min(p.w*.5-.263,Math.max(-p.w*.5+.263,u+(u>0?-1:1)*(gate*.5+.331)))
    const surveyed=p.site===-1&&surveyNumber(p.lot,p.road,p.k)===p.number
    front.board(dx,1.969,.608,.409,.199,String(p.number),'#293b4e','#fffbe7',
      surveyed?{site:-1,surveyDoor:true}:{})
  }
  if(stored){
    // The flight register already supplies the print at this location.
    front.b(pos,y,.474,width+.058,height+.055,.143,base)
  }else{
    const sign=front.board(pos,y,.561,width,height,p.label,base,ink,{site:p.site,club:p.id})
    if(p.air){
      sign.shopBay=[p.w,u-pos]
      sign.trade='fitness'
    }
  }
  batch.foundation=previous
  if(glass)glass.foundation=glassHeight
}

// Shop bays already in the flight register are emitted by flightStores.
// Older open gates and new municipal doors are absent from that register.
export function flightClubs(cell:string,b:Batch,glass:Displays,plates:Sign[],atlas:Atlas){
  for(const p of clubCells.get(cell)??[]){
    if(!p.air)clubFront(p,b,glass,plates,atlas,true)
    if(p.plan==='Estudiantes'){
      const previous=b.foundation
      const f=clubKit(b,glass,plates,atlas,true)(p.x,p.z,p.t*.001)
      f.board(.833,3.56,.556,7.712,1.074,'Suerte','#bd1e28','#f4efe4',{club:'suerte'})
      b.foundation=previous
    }
  }
}
