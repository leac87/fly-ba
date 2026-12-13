import {clubKit,type Frame,type Wall} from './club-kit.ts'
import {newStores,extraStores,supermarkets,superAliases,type Supermarket} from './supermercados.ts'
import {superColors} from './super-art.ts'
import {upperDevoto,marketReturn,lopeReturn} from './super-devoto.ts'
import type {Batch} from './shapes.ts'
import type {Displays,Finish} from './displays.ts'
import type {Atlas} from './atlas.ts'
import type {Sign} from './fronts.ts'

const ivory='#e7e4db',charcoal='#363739',steel='#a9afb0',night='#243242',ruby='#c42b2f'
const tones=['#b7ada3','#b2aaa0','#c9c3ba','#a2a29b','#cec6ae','#c1b89f']
export function superPlan(p:Supermarket){
  const {w,chain,form}=p
  const dia=chain==='dia',express=chain==='express',coto=chain==='coto'
  const sanabria=form==='sanabria',beiro=form==='beiro',ribbon=form==='ribbon'
  const broad=coto||chain==='hiper'||chain==='jumbo'
  const canopy=beiro||form==='lope'||form==='blue'||form==='mirror'||form==='tile'||form==='arcade'
  const side=form==='balcony'?1.34:form==='trolley'?1.08:form==='slats'?2.27:sanabria?11.28:0
  const piers=form==='high'?1.536:form==='chivilcoy'?.992:form==='pareja'?.647:form==='flags'?.506:Math.min(w*.071,.401)
  const clear=w-2*piers-side
  const panels=sanabria?10:form==='chivilcoy'||form==='flags'||form==='high'||form==='trolley'?2:
    Math.max(1,Math.min(10,Math.round(clear/(coto?2.91:2.24))))
  const n=p.entry==='C'&&panels%2===0?panels+1:panels
  const bay=clear/n,center=side*.5
  const entry=form==='incas'?Math.floor(n*.58):sanabria?6:p.entry==='R'?n-1:p.entry==='L'?0:(n-1)/2
  const door=center+(entry-(n-1)*.5)*bay
  const band=sanabria?2.06:beiro?1.207:dia&&!ribbon?Math.min(w*.286,form==='high'?1.626:form==='flags'?1.166:1.095):
    coto?Math.min(w*.246,form==='ribbed'?1.706:1.38):express?Math.min(1.13,Math.max(.795,w*.121)):
    chain==='disco'?1.196:1.041
  const head=dia&&!ribbon?band*1.038:Math.min(w-.23,band*(coto?3.891:express?4.647:chain==='market'?4.8:chain==='disco'?2.614:ribbon?9.9:4.74))
  const shift=sanabria?3.66:form==='incas'?1.07:form==='balcony'?.627:form==='slats'?.443:0
  const top=form==='incas'?2.409:form==='dock'?3.005:sanabria?3.55:beiro?3.137:form==='flags'?3.136:coto?3.053:form==='slats'?2.67:
    form==='high'?3.265:form==='trolley'?2.71:form==='ochre'?2.434:express?2.611:p.h>4?2.782:2.493
  const y=form==='dock'?4.022:form==='incas'?2.918:form==='ochre'?3.14:sanabria?5.581:beiro?3.966:form==='flags'?4.557:form==='chivilcoy'?3.903:
    form==='high'?4.594:form==='trolley'?4.393:form==='pareja'?3.33:
    form==='ribbed'?5.274:form==='arcade'?6.889:form==='mirror'?4.917:form==='slats'?3.21:
    top+band*.5+(dia?.25:canopy?.353:.188)
  const crown=form==='dock'?5.076:form==='incas'?3.653:form==='taller'?4.947:sanabria?7.631:form==='chivilcoy'?6.135:form==='high'?6.628:
    form==='trolley'?5.88:form==='flags'?5.174:form==='pareja'?4.607:
    form==='arcade'?8.15:form==='ribbed'?7.688:form==='mirror'?6.96:beiro?4.731:
    y+band*.5+(broad?.517:.245)
  const depth=beiro?1.461:canopy?.883:.643
  return {dia,express,coto,canopy,sanabria,side,piers,n,bay,center,entry,door,band,head,shift,top,y,crown,depth}
}

function trolley(wall:Frame,u:number,accent:string){
  const {b,low}=wall
  for(let i=0;i<(low?2:4);i++){
    const x=u+i*.224
    for(const k of [-1,1]){
      b(x+k*.282,.355,.81,.113,.148,.103,'#38383a')
      b(x+k*.311,.691,.845,.032,.535,.035,steel,0,-.128)
    }
    b(x,.565,.824,.651,.049,.356,steel)
    b(x,.911,.86,.725,.045,.39,steel)
    b(x-.321,.971,.855,.071,.056,.478,accent)
    if(!low)for(let k=-3;k<=3;k++)b(x+k*.087,.726,1.009,.016,.307,.016,steel)
  }
}

function upper(wall:Frame,p:Supermarket,top:number){
  const {w,form}=p,{b,f,bars,window,brick,low}=wall
  const h=Math.min(3.69,p.h-top-.044)
  if(!['brick','upper','stucco','parapet','tile','drum','blue'].includes(form))return
  if(h<1.23){
    const cap=form==='brick'?'#985646':form==='stucco'?'#decab0':tones[p.number%tones.length]
    b(0,top+.163,.105,w,.391,.472,cap)
    b(0,top+.371,.164,w,.092,.601,cap)
    if(form==='stucco')wall.arch(0,top+.38,w*.549,.419,.216,cap)
    if(form==='upper')wall.bars(0,top+.654,.228,w-.237,.676,charcoal)
    return
  }
  const y=top+h/2,n=Math.max(2,Math.round(w/3.252)),d=w/n
  const stone=form==='stucco',house=form==='brick'||stone||form==='upper'
  const base=stone?'#d8c7af':form==='tile'||form==='drum'?ivory:tones[p.number%tones.length]
  if(form==='brick')brick(0,y,w,h,.296)
  else b(0,y,.155,w,h,.258,base)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*d
    if(house){
      const span=d*(stone?.499:.646)
      window(x,y,span,h*.616,'window',stone?ivory:charcoal,false,.374)
      if(stone)wall.arch(x,y+h*.21,span+.13,h*.14,.395,ivory)
      if(form!=='brick'){
        b(x,y-h*.342,.601,d*.895,.106,.801,base)
        bars(x,y-h*.156,.972,d*.863,Math.min(.799,h*.357),charcoal)
      }
    }else if(form==='blue'||form==='parapet'){
      f(x,y,.326,d-.15,h*.672,form==='blue'?'window':'metal',i%2===1)
      b(x,y,.361,.07,h*.687,.079,steel)
    }else if(!low)b(x,y,.29,.014,h,.024,'#adaaa2')
  }
  b(0,top+h,.382,w,.191,.55,base)
  if(!low&&house&&w>6)wall.condenser(-w*.342,top+.647,.717)
}


// Keep the concrete balconies independent of the sign so the low awning
// and the right-hand vehicle opening read from both sides of Los Incas.
function incas({b,f,window,low,condenser}:Frame,w:number){
  const peach='#bc907d',stone='#d0bd9f'
  const right=w*.5
  f(right-2.133,1.56,.551,3.594,2.652,'cochera')
  for(const x of [-w*.5+.18,-2.33,right-4.12,right-.18])b(x,1.831,.608,.391,3.679,.556,stone)
  b(0,14.192,.204,w,21.31,.398,stone)
  for(let level=0;level<7;level++){
    const y=3.546+level*3.025
    window(-6.492,y+1.452,2.303,1.52,'shutter',ivory,false,.465)
    for(const k of [-1,1]){
      window(1.625+k*2.871,y+1.397,4.394,2.394,'window',steel,false,.461)
      if(!low&&level%2===1&&k===-1)condenser(-.838,y+2.223,.773)
    }
    for(let j=-3;j<=3;j++){
      const x=1.874+1.85*j,v=1.487-.064*j*j
      b(x,y,v*.5+.212,1.869,.237,v+.389,peach)
      b(x,y+.351,v+.218,1.869,.832,.209,peach)
      for(const rail of [.867,1.048])b(x,y+rail,v+.233,1.869,.047,.058,steel)
      b(x+.879,y+.916,v+.234,.042,.419,.041,steel)
      if(!low)b(x,y-.131,v*.79,.209,.032,.149,'#f8e4bb')
    }
  }
}

function dock({b,board,f,low}:Frame,w:number){
  b(0,5.031,.642,w,.274,1.465,ivory)
  b(0,5.398,.695,w,.719,1.218,'#777675')
  for(let j=0;j<7;j++)b(0,5.193+j*.083,1.304,w,.039,.101,steel)
  for(let i=-3;i<=3;i++){
    b(i*w/7,5.382,1.332,.068,.658,.205,ivory)
    b(i*w/7,6.204,1.322,.04,1.053,.043,steel)
    if(!low)b(i*w/7,4.871,1.095,.191,.065,.166,charcoal)
  }
  for(let j=0;j<4;j++)b(0,5.913+j*.248,1.313,w,.041,.041,steel)
  const u=-(w+5.769)*.5
  b(u,2.57,-.526,5.788,5.141,1.438,ivory)
  f(u,1.614,.31,5.477,2.778,'fiambres')
  b(u,4.958,.574,5.865,.263,1.522,ivory)
  board(u,3.953,.596,2.232,.798,'RES','#202941',ivory)
  for(const k of [-1,1])b(u+k*2.821,2.513,.318,.137,4.874,.36,'#7a776c')
}

function ramp(wall:Frame,u:number){
  const {b,board,low}=wall
  // Dark mouths sit inside a stainless surround. The receding fluorescent
  // lights and ticket rails remain visible through the break in the trees.
  for(const side of [-1,1]){
    const x=u+side*1.9
    b(x,1.595,.394,3.718,2.768,.104,'#252729')
    b(x,.459,.466,3.674,.469,.043,'#595854')
    b(x,.822,.473,2.934,.303,.041,'#444340')
    b(x,1.045,.49,2.476,.206,.023,'#343433')
    for(let j=0;j<(low?2:4);j++){
      const t=1/(1+j*.56)
      b(x,1.861+t*.811,.509,1.2*t,.058*t,.041,'#ecdba2')
      for(const k of [-1,1]){
        b(x+1.471*k*t,.838+t*.127,.507,.074,t*.928,.034,'#d4b365')
        b(x+1.469*k*t,1.111,.541,.083,t*.179,.041,night)
      }
    }
    b(x,1.327,.579,3.727,.061,.062,side===1?'#c9b579':'#616363')
  }
  b(u,1.643,.522,.176,2.972,.347,steel)
  if(!low){
    board(u,3.096,.681,7.483,.467,'E     Entrada       COTO       Entrada     E','#24395c',ivory)
    // A car descending the ramp sits behind the line of the sidewalk.
    const x=u+1.802
    for(const side of [-1,1])b(x+side*.67,.447,.72,.211,.358,.323,'#242426')
    b(x,.841,.702,1.698,.602,.449,'#838988')
    b(x,1.298,.649,1.492,.448,.344,'#616965')
    b(x,1.307,.835,1.37,.348,.048,'#1f292a')
    for(const side of [-1,1])b(x+side*.633,.962,.944,.384,.176,.064,'#b62920')
    b(x,.648,.977,1.688,.09,.117,'#42484b')
    b(x,.822,.947,.479,.135,.073,ivory)
  }
}

function build(p:Supermarket,turn:Wall,signs:boolean,panes?:Displays){
  const wall=turn(p.x,p.z,p.a),{b,f,board,low}=wall
  const {w,chain,form,site,number}=p
  const {dia,express,coto,canopy,sanabria,side,piers,n,bay,center,entry,door,band,head,shift,top,y,crown,depth}=superPlan(p)
  const [bg,ink,accent]=superColors(p)
  const face=express?bg:dia?'#434344':form==='mirror'?'#243a44':form==='blue'?'#1f3c66':form==='brick'?'#955a47':ivory
  const reveals=dia?steel:express?'#353330':coto?'#495259':'#646662'
  const height=top-.239,glassY=.227+height*.5
  const cladding=dia||sanabria||form==='ribbed'||form==='arcade'||form==='beiro'?ivory:face
  const backing=Math.min(2.816,Math.max(0,crown-p.h))
  if(backing>.05)b(0,crown-backing*.5,-.794,w,backing,1.682,cladding)
  if(!p.h)b(0,crown*.5,-.901,w,crown,1.802,face)
  b(0,crown*.5,.118,w,crown,.272,face)
  const skin=crown-top
  b(0,top+skin*.5,.312,w,skin,.133,cladding)
  if(form==='high')for(const k of [-1,1])b(k*(w-piers)/2,crown/2,.469,piers,crown,.169,face)
  if(form==='flags')b(0,crown-.188,.438,w,.406,.586,ivory)
  const rib=sanabria||form==='ribbed',glass=form==='mirror'
  const strips=Math.max(2,Math.round(w/(rib?(low?1.026:.372):1.792)))
  if(!low||rib||glass)for(let i=0;i<strips;i++){
    const u=w*((i+.5)/strips-.5)
    if(glass)f(u,top+skin*.5,.414,w/strips-.062,skin-.143,'bank',i%2===0)
    b(u-w/strips*.493,top+skin*.5,.406,rib?.045:.017,skin-.069,rib?.078:.027,rib?'#aeafae':express?charcoal:'#abaea9')
  }
  b(0,crown-.056,.281,w,.124,.433,cladding)
  if(side){
    const u=(side-w)/2+(sanabria?1.822:0)
    if(sanabria){
      b(u,1.888,.263,7.93,3.527,.177,night)
      for(let j=0;j<2;j++){
        f(-w*.5+.912+j*1.843,1.737,.413,1.757,3.179,'bank',j===1)
        b(-w*.5+.064+j*1.843,1.776,.475,.084,3.446,.116,night)
      }
      b(-w*.5+1.78,1.61,.507,3.612,.061,.085,night)
      b(u,3.098,.542,7.739,.484,.174,'#24395c')
      for(const k of [-1,1]){
        b(u+k*3.883,1.69,.473,.162,3.237,.423,steel)
        b(u+k*3.723,1.02,.571,.071,1.664,.093,'#ddae42')
      }
      ramp(wall,u)
    }else if(form==='balcony'){
      b(u,1.755,.269,side,3.477,.185,'#e4dfd3')
      f(u,1.28,.429,1.038,2.274,'entry')
      if(!low)board(u,2.237,.492,.66,.207,'2737',night,ivory)
    }else{
      b(u,1.455,.298,side,2.91,.153,face)
      b(u,1.322,.393,side*.624,.641,.042,'#645f58')
    }
  }
  b(0,.298,.284,w,.202,.28,'#4a4845')
  for(let i=0;i<n;i++){
    const u=center+(i-(n-1)*.5)*bay,opening=i===entry
    const v=opening?.351:.409
    const pane=bay-.129
    const shutter=form==='pareja'&&i===0||form==='beiro'&&i===0
    const art:Finish=opening?'aisle':shutter?'metal':(i+number)%4===0?'grocer':(i+number)%3===0?'bread':'market'
    const border=opening?.085:express?.281:.156
    b(u,glassY,.281,bay-.036,height,.117,reveals)
    f(u,glassY,v,pane,height-border,art,i%2===1)
    b(u,top-.282,.487,bay-.033,.059,.099,reveals)
    if(opening){
      const span=Math.min(2.36,pane-.119)
      for(const k of [-1,1]){
        b(u+k*span*.5,glassY,.493,.062,height,.188,reveals)
        if(!low)b(u+k*.088,1.294,.531,.033,.616,.063,steel)
      }
      b(u,glassY,.451,.046,height,.092,steel)
      b(u,.239,.544,span+.096,.092,.587,steel)
      b(u,1.08,.496,pane,.058,.038,ivory)
      if(!low&&dia&&panes)panes.print(p.x+u*Math.cos(p.a)+.581*Math.sin(p.a),top-.166,
        p.z-u*Math.sin(p.a)+.581*Math.cos(p.a),p.a,span,.216,'bienvenido')
    }else{
      b(u,.389,.468,pane,.24,.102,reveals)
      b(u,1.15,.479,pane,.079,.046,accent)
      if(!low&&!shutter&&panes&&(i===entry+(entry===0?1:-1)||w>12&&i%4===0)){
        const columns=form==='chivilcoy'||form==='balcony'?3:bay>2.6?2:1
        for(let j=0;j<columns;j++){
          const q=u+(j-(columns-1)/2)*pane*.761/columns
          panes.print(p.x+q*Math.cos(p.a)+.531*Math.sin(p.a),1.462,p.z-q*Math.sin(p.a)+.531*Math.cos(p.a),p.a,
            Math.min(1.016,pane*.704/columns),form==='chivilcoy'?.882:form==='balcony'?.724:1.151,(i+j+number)%2?'volante':dia?'ofertas':'especiales')
        }
      }
    }
  }
  for(let j=0;j<=n;j++)b(center+(j-n/2)*bay,glassY,.445,.112,height,.227,reveals)
  for(const k of [-1,1])b(k*(w-piers)*.5,top*.5,.319,piers,top,.278,face)
  b(center,top+.034,.46,w-side,.139,.232,accent)
  const awning=canopy?depth+.307:.645
  b(center,top-.073,awning*.5+.104,w-side,.118,awning,form==='blue'?'#e4b534':express?accent:charcoal)
  if(!low||canopy)for(let j=0;j<n;j++){
    const x=center+bay*(j-(n-1)/2)
    b(x,top-.146,awning-.041,.246,.028,.105,'#f3e8bd')
  }
  if(form==='trolley'||sanabria||w>10&&p.number%3===0)trolley(wall,Math.max(-w*.5+.736,door-bay-.402),accent)
  if(express||form==='high'||sanabria||form==='trolley'){
    const count=sanabria?6:3
    for(let i=0;i<count;i++){
      const x=(w-.394)*((i+.5)/count-.5)
      if(!low)b(x,crown-.393,.592,.042,.035,.496,charcoal)
      b(x,crown-.437,.816,.179,.093,.213,charcoal,-.386)
    }
  }
  if(form==='arcade'){
    for(let i=-2;i<=2;i++){
      const x=i*w*.19
      f(x,4.213,.47,w*.164,2.473,'window',i%2===1)
      b(x,4.212,.543,.117,2.531,.09,ivory)
      b(x,4.309,.549,w*.165,.096,.077,ivory)
      wall.arch(x,3.342,w*.167,2.132,.659,'#f4f2ea')
    }
  }
  if(form==='incas')incas(wall,w)
  if(form==='dock')dock(wall,w)
  if(form==='taller'){
    b(w*.37,1.397,.563,w*.257,2.714,.145,'#3c3835')
    f(w*.416,1.39,.654,.859,2.265,'entry')
  }
  if(sanabria){
    b(-3.273,1.49,.571,4.946,2.546,.161,'#a9a699')
    for(const x of [-4.432,-2.326]){
      b(x,1.614,.667,1.21,1.763,.079,night)
      if(!low&&panes)panes.print(p.x+x*Math.cos(p.a)+.724*Math.sin(p.a),1.618,
        p.z-x*Math.sin(p.a)+.724*Math.cos(p.a),p.a,1.122,1.651,'volante')
    }
  }
  upper(wall,p,crown)
  if(p.barrio==='Villa Devoto'){
    upperDevoto(p,wall)
    if(form==='beiro')marketReturn(turn)
    if(form==='lope')lopeReturn(turn)
  }
  if(signs){
    const print=board(shift,y,depth,head,band,p.label,bg,ink,{site})
    if(site>0){print.shopBay=[w,door];print.brand=p.brand||undefined}
  }else b(shift,y,depth-.087,head+.058,band+.055,.143,bg)
  if(!low){
    const pos=(door<0?1:-1)*(w*.5-.316)
    board(pos,1.914,.605,.471,.212,String(p.bay?.[3]??number),night,ivory,
      {site:site<0?-1:site,surveyDoor:p.register})
    if(form==='slats')board(w*.5-.349,1.922,.598,.477,.212,'5926',night,ivory,{site:-1,surveyDoor:true})
  }
}

// July 2025 imagery shows cars behind clear glass in the bay east of
// Rivas Automotores. Leave the neighbouring business name on its own bay.
function cars(turn:Wall,street:boolean){
  const {b,f,board}=turn(-12256.7423,-164.0051,.588)
  b(0,1.719,.051,5.739,3.445,.327,'#8f908c')
  for(const side of [-1,1]){
    f(side*1.351,1.586,.335,2.649,2.572,'showroom',side===1)
    b(side*2.769,1.693,.361,.136,3.244,.269,steel)
    b(side*.086,1.337,.429,.03,.523,.067,steel)
  }
  b(0,1.676,.415,.04,2.762,.097,steel)
  b(0,3.122,.447,5.666,.466,.148,charcoal)
  if(street)board(0,3.124,.544,.99,.393,'4567',charcoal,ivory,{site:6145,shopBay:[5.74,0],trade:'showroom'})
}

export function superStreet(b:Batch,atlas:Atlas,panes:Displays,labels:Sign[],lot:string,site:number,x4:number,z4:number,kind:number,
  count?:(category:'autoservicio',id:number,x:number,z:number,w:number)=>void){
  if(superAliases.has(site))return true
  if(site===6145&&lot==='89-095-012A'){
    cars(clubKit(b,panes,labels,atlas,false),true)
    return true
  }
  if(site<0){
    if(lot==='87-009B-022A'&&kind===33&&(x4===-50805||x4===-50824))return true
    if(lot==='83-236-023A'&&kind===93&&x4===-43240)return true
  }
  const p=site<0?newStores.get(lot):supermarkets.get(site)
  if(!p||p.lot!==lot||p.bay&&(p.bay[0]!==x4||p.bay[1]!==z4||p.bay[2]!==kind))return false
  build(p,clubKit(b,panes,labels,atlas,false),true,panes)
  if(p.counter)count?.('autoservicio',site,p.x,p.z,p.w)
  return true
}

export function flightSuper(site:number,b:Batch,atlas:Atlas,panes?:Displays){
  if(site===6145){
    cars(clubKit(b,panes,[],atlas,true),false)
    return true
  }
  const p=supermarkets.get(site)
  if(!p)return false
  build(p,clubKit(b,panes,[],atlas,true),false)
  return true
}

export function flightExtras(cell:string,b:Batch,atlas:Atlas,panes:Displays,labels:Sign[]){
  for(const p of extraStores.get(cell)??[])build(p,clubKit(b,panes,labels,atlas,true),true)
  b.foundation=panes.foundation=undefined
}
