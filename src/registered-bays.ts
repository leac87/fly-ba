import type {Tools} from './barrio-homes.ts'
import type {LocalStop} from './shop-register.ts'
import type {Finish} from './displays.ts'
import {shopInterior} from './barrio-rooms.ts'
import {shopPane,type TradeRoom} from './trade-rooms.ts'
import {glazing} from './shopfront.ts'
import type {ShopCard} from './trade-signs.ts'

// Wall, fascia, ink. The archived pigment is independent of the tenant.
// In particular an older brick shop can now have a modern acrylic lightbox.
const colours:Record<string,string[]>={
  o:['#caa065','#683928','#ffe6af'], b:['#466384','#163c71','#faf3e0'],
  n:['#e2dfd3','#eee8dd','#23313b'], s:['#bcb4a3','#49473f','#fcf2e5'],
  m:['#94624c','#432d25','#f1dec2'], d:['#585554','#282b2a','#eee4d7'],
  r:['#a8563d','#a32c28','#fff3e0'], t:['#83b6b1','#10656a','#fef0df'],
  g:['#68866e','#1c5341','#fef8e6'], p:['#ddab9d','#843a50','#fff8dc'],
  y:['#dbb95d','#efbd37','#272722']
}
const bronze='#b89a69',metal='#979a96',dark='#222827',light='#f8f1db',glass='#4d6262'
// For a surveyed shop without a business name let the property itself
// carry the trade. Keep each head inside the roofline on one-storey lots.
export function surveyHead(b:Tools['box'],w:number,h:number,top:number,base:string,
  wall:string,stock:Finish,seed:number,card?:ShopCard){
  const bottom=top+.114
  const height=Math.max(.289,Math.min(.94,h+.027-bottom))
  const y=bottom+height*.5,high=bottom+height
  const mode=seed>>>9
  const garage=stock==='workshop'||card?.group==='repair'||stock==='showroom'
  const deli=stock==='deli'||stock==='bread'||stock==='grocer'||stock==='coffee'
  const lightbox=stock==='chemist'||stock==='pets'||stock==='salon'||stock==='optics'
  const wood=mode%2?'#80543a':'#593c2a',trim=deli?wood:garage?metal:base
  const panel=garage?'#545859':deli?wood:lightbox?'#e8ece3':mode%3?glass:wall
  b(0,y,.262,w,height,.244,panel)
  b(0,bottom,.343,w,.092,.257,trim)
  b(0,high,.331,w,.083,.312,garage?dark:wall)
  if(garage||deli&&mode%3===1){
    const n=Math.ceil(height/(garage?.086:.149))
    for(let j=1;j<n;j++)b(0,bottom+j*height/n,.401,w,.023,.05,garage?metal:dark)
    for(const side of [-1,1])b(side*(w/2-.116),y,.418,.213,height,.151,garage?base:wood)
  }else if(lightbox){
    for(const side of [-1,1]){
      b(side*w*.378,y,.397,w*.227,height-.068,.051,base)
      b(side*w*.233,y,.4,.079,height-.068,.059,base)
    }
    b(0,y,.445,w*.385,.048,.09,metal)
    if(stock==='chemist'){
      b(0,y,.496,height*.786,height*.243,.079,'#197353')
      b(0,y,.498,height*.242,height*.8,.083,'#197353')
    }
  }else{
    const n=Math.min(13,Math.max(3,Math.round(w/(mode%2?.76:1.42))))
    for(let i=0;i<n;i++)b(w*((i+.5)/n-.5),y,.416,.049,height,.077,trim)
    if(mode%4===0)b(0,y,.428,w,.047,.067,trim)
    if(deli)b(0,high,.63,w,.049,.841,base,.107)
    else if(mode%3===1)b(0,high-.057,.47,w,.132,.149,metal)
  }
}
const outfits:Record<string,[string,string]>={
  'RES':['#9b2222','#fff4e8'],'Farmacias ABC':['#135196','#ffffff'],
  'Dr. Ahorro':['#164580','#fcf6df'],'Big Pizza':['#bc281d','#fff5d4'],
  'Las Medialunas del Abuelo':['#f4d740','#275595'],'Puerto Orgánico':['#365336','#fff5e0']
}
export function localElevation(p:LocalStop,w:number,height:number,inventory:Finish,scene:TradeRoom|undefined,
  tag:string,brand:{base:string;ink:string}|undefined,f:Tools){
  const {box:b,panel,sign}=f
  const [style,pigment,n,d]=p.style
  const [wall,fascia,text]=colours[pigment]
  const [base,ink]=brand?[brand.base,brand.ink]:outfits[p.name]??[fascia,text]
  const vintage=style==='A'||style==='C'
  const frame=vintage||pigment==='m'?'#503c32':style==='G'?metal:dark
  const service=inventory==='workshop'||inventory==='showroom'
  const count=Math.min(+n,Math.max(1,Math.floor((w-.14)/(service?2.14:1.13))))
  const entry=Math.min(count-1,Math.round((+d-1)*(count-1)/Math.max(1,+n-1)))
  const total=Math.min(height+.135,service?4.23:vintage?4.11:3.93)
  const head=Math.min(total-.61,service?3.11:style==='U'?2.89:2.7)
  const jamb=Math.min(w*.073,style==='P'?.4:style==='G'?.12:style==='T'?.296:.217)
  const bay=(w-2*jamb)/count,door=(entry+.5-count/2)*bay
  const recess=style==='P'?.23:style==='G'?.035:.135
  const trim=vintage?bronze:style==='B'||style==='G'?metal:wall
  b(0,total/2,.035,w,total,.13,wall)
  b(0,head/2,.12,bay*count,head,.093,frame)
  for(let k=0;k<count;k++){
    const u=(k+.5-count/2)*bay,open=k===entry,flip=k%2===0
    const stop=open||service?.208:style==='C'?.532:style==='G'?.234:.364
    const width=bay-(style==='G'?.052:style==='C'?.174:.107)
    const y=style==='U'?Math.min(head-.253,2.31):head-.058
    const pane=open?.19:.19+recess
    let stock=glazing(inventory,open,count)
    if(stock==='entry')stock=shopInterior(inventory,tag)
    if(stock==='clothes')stock=flip?'rail':'dress'
    if(stock==='coffee')stock=/pizz/.test(tag)?'pizza':/parrill/.test(tag)?'grill':/caf[eé]/.test(tag)?'cafeteria':'comedor'
    if(scene)stock=shopPane(scene,open,count,flip,stock)
    panel(u,(y+stop)*.5,pane,width,y-stop,stock,flip)
    b(u,stop*.5,.281,width,stop,.31,open?metal:wall)
    b(u,stop+.013,.375,width,.059,.25,open?metal:frame)
    if(!open&&width>2.35&&!service)b(u,(y+stop)/2,pane+.04,.044,y-stop,.084,frame)
    if(open&&!service){
      const leaf=Math.min(1.07,width*.84)
      const hand=entry===0?1:-1
      const edge=u+hand*(leaf-width/2)
      b(edge,(y+stop)*.5,.25,.066,y-stop,.124,frame)
      b(edge-hand*.109,1.227,.338,.035,.523,.082,bronze)
      b(edge-hand*.109,1.112,.31,.093,.08,.084,frame)
      b(u+(leaf-width)*hand/2,stop+.106,.237,leaf,.174,.073,metal)
      b(u,y-.092,.238,width,.143,.092,frame)
      b(edge-hand*leaf*.5,1.409,.211,leaf-.082,.032,.022,'#cfceba')
    }
    if(style==='U'){
      b(u,(head+y)*.5,.297,width,head-y-.062,.113,glass)
      b(u,y,.309,width,.077,.181,metal)
      for(const side of [-1,1])b(u+side*width*.176,(head+y)*.5,.368,.029,head-y,.053,metal)
    }
    if(style==='A'){
      // A shallow segmented masonry arch and a projecting keystone.
      const rise=Math.min(.32,width*.177)
      for(let i=-4;i<=4;i++){
        const t=i/4.5
        b(u+t*width*.5,head-.03-rise*t*t,.419,width*.124,.129,.184,wall,0,Math.atan(-4*t*rise/width))
      }
      b(u,head-.035,.496,.152,.229,.163,light)
    }
  }
  for(let i=0;i<=count;i++){
    const outer=i===0||i===count
    const x=(i-count/2)*bay+(outer?(i?1:-1)*jamb*.5:0)
    const span=outer?jamb:style==='G'?.053:vintage?.164:.101
    b(x,head/2,.258,span,head,.402,outer?wall:frame)
    if(vintage){
      b(x,.349,.357,span+.092,.366,.354,trim)
      b(x,head-.188,.374,span+.101,.171,.341,wall)
      b(x,head-.079,.39,span+.147,.07,.38,light)
    }else if(outer&&style==='T'){
      for(let j=.4;j<head;j+=.159)b(x,j,.466,span,.014,.019,'#dec1a3')
    }else if(outer&&style==='P')b(x,head/2,.52,span,head,.171,wall)
  }
  const hw=total-head
  b(0,head+hw*.5,.216,w,hw,.345,wall)
  const cap=style==='F'||style==='S'
  const wing=style==='V'?Math.min(.56,w*.14):0
  const span=Math.min(w-wing-(vintage?.45:style==='L'?.31:.123),Math.max(3.48,p.name.length*.327),9.51)
  const thickness=Math.min(.99,hw*(vintage?.704:style==='L'?.635:.862))
  const center=head+hw*(cap?.554:.503)
  const board=wing*.5
  if(style==='R'||style==='M'){
    for(let j=0;j<6;j++)b(0,head+hw*(j+.5)/6,.41,w,.051,.135,metal)
    if(style==='R')for(let j=0;j<4;j++)b(door,head-.027-j*.049,.42,bay,.041,.09,metal)
  }
  b(board,center,.454,span,thickness,.178,base)
  b(board,center+thickness*.5,.463,span+.035,.04,.207,trim)
  b(board,center-thickness*.5,.475,span+.034,.049,.238,frame)
  if(vintage||style==='L'){
    b(0,total-.047,.355,w,.079,.479,wall)
    b(0,total-.003,.401,w+.063,.056,.584,light)
    if(vintage)for(const k of [-1,1])b(k*(w*.5-.107),total-hw*.5,.433,.147,hw-.062,.186,wall)
  }
  if(wing){
    b(-w/2+wing*.5,center,.631,.11,thickness,.956,frame)
    for(const side of [-1,1])b(-w/2+wing*.5+side*.064,center,.714,.029,thickness-.073,.704,base)
    b(-w/2+wing*.5,center,1.117,.149,thickness,.042,ink)
  }
  if(cap){
    const tile=style==='S',cover=tile?wall:base
    const length=tile?.79:1.024,tip=.415+length,depth=(w-.085)/Math.ceil(w/.509)
    b(0,head-.045,.415+length*.5,w-.082,.069,length+.05,cover,.174)
    for(let j=0;j<Math.ceil(w/.509);j++){
      const x=(j+.5)*depth-(w-.085)*.5
      b(x,head-.009,.415+length*.5,depth*(tile?.112:.367),.048,length+.05,tile?fascia:ink,.174)
      if(!tile)b(x,head-.165,tip,depth*.367,.148,.069,ink)
    }
    b(0,head-.165,tip-.053,w-.082,.152,.064,cover)
  }
  const x=(entry<count/2?-1:1)*(w*.5-.284)
  b(x,1.831,.508,.486,.244,.083,frame)
  sign(x,1.831,.557,.459,.219,String(p.number),'#243644','#fff6dc')
  sign(board,center,.551,span-.044,thickness-.035,p.name,base,ink)
  return door
}
