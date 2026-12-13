import {bankCells,banks,bankSides,type Banco,type Secondary} from './bancos.ts'
import {bankColors} from './banco-art.ts'
import {clubKit,type Frame} from './club-kit.ts'
import {devotoOffice,neighborhoodShop,schoolAbove} from './banco-devoto.ts'
import type {Sign} from './fronts.ts'
import type {Batch} from './shapes.ts'
import type {Displays} from './displays.ts'
import type {Atlas} from './atlas.ts'

const stone='#cdc3b4',slate='#3a4145',iron='#2c3031',silver='#b2b8b6',chalk='#f1eee6'
const cladding:Record<string,string>={
  house:'#ddcfba',corner:'#c9bfa9',modern:'#acaeaa',flats:'#969992',glass:'#606867',
  fins:'#abafaf',brick:'#995244',stone:'#d1c2aa',low:'#bdbdb5',awning:'#8c8580'
}

// Floor and door positions are local to the public face of the cadastral bay.
export function officePlan(p:Banco){
  const {w,skin}=p
  const hall=skin==='hall',tower=skin==='flats'
  const crown=skin==='provincia'?7.33:skin==='macro'?7.53:hall?7.97:skin==='academy'?7.93:skin==='fish'?7.1:skin==='square'?7.73:
    skin==='booth'?3.05:skin==='relief'?7.69:skin==='navy'?5.66:skin==='mosconi'?6.31:
    skin==='arch'?6.89:skin==='long'?6.03:skin==='fins'&&p.site===29450?7.53:
    skin==='silver'?7.721:skin==='rapipago'?6.184:skin==='secon'?7.282:
    skin==='rimedio'?3.56:skin==='toys'?4.678:skin==='griego'?4.375:
    p.seen?Math.min(8.3,Math.max(3.75,p.h)):tower?3.639:Math.min(7.34,Math.max(3.188,p.h-.06))
  const tall=crown>=5.02
  const bays=Math.max(1,Math.min(9,Math.round(w/2.453)))
  const n=p.entry==='C'&&bays%2===0?bays+1:bays
  const j=p.entry==='L'?0:p.entry==='R'?n-1:(n-1)*.5
  const span=(w-Math.min(.42,w*.098))/n
  const door=(j-(n-1)*.5)*span
  const band=skin==='stone'?.674:skin==='booth'?.479:skin==='rimedio'?.456:w<2?.546:w<4?.679:.833
  const y=hall?5.962:skin==='relief'?3.207:skin==='booth'?2.737:skin==='rimedio'?3.124:
    skin==='silver'?3.739:skin==='square'?3.619:skin==='navy'?3.07:skin==='long'?3.519:
    skin==='secon'?2.986:skin==='rapipago'?2.63:skin==='griego'?3.471:
    Math.min(crown-band*.5-.132,tall?3.23:3.021)
  const ratio=skin==='relief'?.396:skin==='academy'?.699:hall?.752:skin==='rimedio'?.534:
    skin==='booth'?.623:skin==='ribbed'?.68:skin==='long'?.474:skin==='stone'?.732:
    skin==='piano'?.986:skin==='house'?.838:skin==='glass'?.914:.956
  const head=Math.min(w-.109,w*ratio)
  const shift=skin==='relief'?w*.287:skin==='academy'?w*.04:skin==='rimedio'?-w*.113:
    skin==='booth'?-w*.162:skin==='ribbed'?-w*.126:skin==='long'?.997:0
  return {crown,tall,n,j,span,door,band,y,shift,head}
}
export type OfficePlan=ReturnType<typeof officePlan>

function expression(p:Banco,wall:Frame,plan:OfficePlan){
  const {b,f,low}=wall,{w,site,brand:sku,skin}=p
  const {crown,tall,n,j:entrance,span,band,y}=plan
  const [base,,trim]=bankColors(p)
  const wallTone=cladding[skin]??silver
  const period=skin==='stone'||skin==='house'||skin==='corner'
  const top=y-band/2-.046,height=top-.244
  const border=period?.132:.058
  const edge=sku==='icbc'||sku==='bbva'?slate:period?'#635e50':silver
  b(0,crown/2,.103,w,crown,.212,wallTone)
  if(skin==='brick')wall.brick(0,crown*.51,w,crown*.97,.231)
  b(0,.273,.299,w,.278,.245,slate)
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*span,entry=i===entrance
    const clear=span-2*border
    const cash=!entry&&(p.atm||p.node)&&Math.abs(i-entrance)===1
    b(u,top-.5*height,.237,span-.024,height,.091,edge)
    f(u,top-.5*height,.294,clear,height-.096,'bank',!!cash)
    b(u,top-.286,.381,span,.054,.067,edge)
    if(entry){
      const dw=Math.min(1.783,clear-.064)
      for(const k of [-1,1]){
        b(u+k*dw/2,top-.5*height,.383,.057,height,.149,edge)
        if(!low)b(u+k*.078,1.348,.483,.024,.689,.063,period?'#bfaa7b':silver)
      }
      b(u,.302,.465,dw+.063,.122,.423,'#aba59b')
      b(u,top-.5*height,.329,.034,height,.054,silver)
    }else{
      b(u,.443,.389,clear,.246,.145,edge)
      if(!low&&i%3===site%3){
        b(u-.08,1.679,.362,clear*.584,.898,.036,base)
        for(let k=0;k<3;k++)b(u-.08,1.866-k*.091,.385,clear*(.423-k*.047),.033,.017,chalk)
        b(u-.08,1.373,.386,clear*.559,.184,.017,trim)
      }
    }
    b(u,1.114,.438,clear,.086,.024,base)
    if(!low){
      b(u,1.188,.44,clear,.019,.024,trim)
      if(entrance!==i)for(let k=-1;k<=1;k++)b(u+clear*.267*k,1.493,.418,clear*.243,.46,.014,'#80939b')
    }
  }
  for(let i=0;i<=n;i++){
    const u=(i-n/2)*span
    b(u,top-.5*height,.371,border*1.625,height,.176,period?stone:edge)
    if(period)b(u,.519,.383,border*1.957,.519,.191,wallTone)
  }
  const under=y+band*.5+.127
  if(tall){
    const h=crown-under-.286
    const width=span*n
    if(skin==='fins'||skin==='modern'||skin==='glass'){
      f(0,under+h/2,.232,width,h,'bank')
      b(0,under+h*.46,.282,width,.086,.107,edge)
      for(let i=0;i<=n;i++)b((i-n/2)*span,under+h/2,.307,.083,h,.16,edge)
      if(skin==='fins'){
        const count=Math.floor(width/(low?.713:.328))
        for(let i=0;i<=count;i++)b(width*(i/Math.max(1,count)-.5),under+h/2,.417,.069,h,.271,chalk)
      }
    }else{
      const pillars=skin==='stone'
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*span,size=span*(period?.586:.731)
        wall.window(u,under+h*.476,size,h*.706,'window',period?'#e2d5bf':slate,false,.292)
        if(pillars){
          const x=u-span*.5
          b(x,under+h*.5,.356,.183,h,.192,stone)
          b(x,under+h-.162,.401,.286,.257,.291,chalk)
        }
        if(skin==='house')wall.bars(u,under+.425,.529,size+.21,.678,iron)
      }
    }
  }
  b(0,crown-.107,.318,w+.011,.217,.419,period?chalk:wallTone)
  b(0,top-.027,.304,w,.092,.417,slate)
  if(period||skin==='awning'||skin==='corner'){
    const depth=skin==='awning'?.986:.69
    b(0,top-.107,depth*.5+.257,w,.077,depth,base,.089)
    b(0,top-.219,depth+.244,w,.18,.047,base)
    if(!low)for(let k=0;k<n;k++)b((k-(n-1)*.5)*span,top-.185,depth*.555+.131,.291,.018,.131,'#f5e7b3')
  }
}

function office(p:Banco,wall:Frame,turn:ReturnType<typeof clubKit>,signs:boolean){
  const {b,board,low}=wall,{site,skin,w}=p
  const plan=officePlan(p)
  const {shift,y,head,band,door}=plan
  const [base,ink]=bankColors(p)
  if(!p.h&&skin!=='booth')b(0,1.819,-.924,w,3.638,1.89,'#b2a797')
  if(site===26925||site===29450){
    const frontage=site===26925
    const side=frontage?{x:-11680.5,z:-1919.5,a:2.163,w:15.3,skin:'louvers'}:
      {x:-12141.14,z:-2105.33,a:-2.549,w:25.84,skin:'fins'}
    const returnWall=turn(side.x,side.z,side.a)
    const part={...p,...side}
    devotoOffice(part,returnWall,officePlan(part))
  }
  if(p.site<0){neighborhoodShop(p,wall);return}
  if(!p.seen)expression(p,wall,plan)
  else devotoOffice(p,wall,plan)
  const depth=skin==='hall'?.998:skin==='booth'?.694:.587
  if(signs){
    const name=site===2320?'Banco Patagonia':site===29284?'Banco Ciudad':p.label
    board(shift,y,depth,head,band,name,base,ink,{site,shopBay:[w,door],brand:p.brand})
  }else b(shift,y,depth-.087,head+.058,band+.055,.143,base)
  if(!low&&p.number&&w>3.22&&skin!=='rimedio'){
    const u=(door>0?-1:1)*(w/2-.296)
    board(u,1.942,.516,.461,.197,String(p.number),'#223143',chalk,{site})
  }
}

function secondary(p:Secondary,wall:Frame){
  const {b,f,low}=wall,{w,h,site}=p
  if(site===42613)return // The toy shop occupies both fitted bays.
  const vacant=site===29114||site===40707,old=site===43939||site===8844
  const top=site===29114?5.276:Math.max(3.09,Math.min(h||3.4,3.59))
  b(0,top*.5,.126,w,top,.284,old?'#d9d4c7':'#858687')
  const n=Math.max(1,Math.round(w/2.88))
  for(let i=0;i<n;i++){
    const q=(i-(n-1)/2)*w/n
    f(q,1.531,.316,w/n-.156,2.371,old?'window':vacant?'metal':'bank')
    if(!vacant&&!old)b(q,1.114,.334,w/n-.118,.088,.046,'#586276')
    if(!low&&vacant)wall.bars(q,1.522,.341,w/n-.105,2.371,silver,.158)
  }
  if(site===29114)b(0,4.064,.279,w-.223,2.195,.207,iron)
  if(site===43939)wall.brick(0,4.068,w,2.61,.232)
}

function build(p:Banco|Secondary,b:Batch,atlas:Atlas,panes:Displays|undefined,labels:Sign[],low:boolean,signs=true){
  const turn=clubKit(b,panes,labels,atlas,low),wall=turn(p.x,p.z,p.a)
  if('brand' in p)office(p,wall,turn,signs)
  else secondary(p,wall)
}
export function bankStreet(b:Batch,atlas:Atlas,panes:Displays,labels:Sign[],lot:string,site:number,x4:number,z4:number,kind:number){
  if(site<0){
    if(lot==='83-176-012A'&&x4===-46774||lot==='83-157B-008A'&&x4===-48608)return true
    if(lot==='83-177-018'&&kind===26&&x4===-47305)return true
    if(lot==='71-009-013D'&&kind===26&&x4===-42358)return true
    site=lot==='89-043C-002'&&kind===305?-101:lot==='93-093-024B'&&kind===374?-102:
      lot==='61-147B-004A'&&z4===-9340?-103:lot==='41-053-015'&&kind===149?-104:-1
  }
  const p=banks.get(site)??bankSides.get(site)
  if(!p||lot!==p.lot)return false
  build(p,b,atlas,panes,labels,false)
  return true
}
export function flightBranch(site:number,b:Batch,atlas:Atlas,panes?:Displays){
  const p=banks.get(site)
  if(!p)return false
  build(p,b,atlas,panes,[],true,false)
  return true
}
export function flightOffices(cell:string,b:Batch,atlas:Atlas,panes:Displays,labels:Sign[]){
  for(const p of bankCells.get(cell)??[])build(p,b,atlas,panes,labels,true)
  if(cell==='-31_-6'){
    const p=banks.get(2320)!
    schoolAbove(clubKit(b,panes,labels,atlas,true)(p.x,p.z,p.a))
  }
  b.foundation=panes.foundation=undefined
}
