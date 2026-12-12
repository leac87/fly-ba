import type {Print} from './counter-art'
import type {Finish} from './displays'

export type Counter='farmacia'|'kiosco'|'autoservicio'
type Block=(u:number,y:number,v:number,w:number,h:number,d:number,t:string,rx?:number,rz?:number)=>void
type Picture<T>=(u:number,y:number,v:number,w:number,h:number,kind:T,alt?:boolean)=>void
type Shop={
  counter:Counter;brand?:string;site:number;seed:number;base:string
  w:number;top:number;bay:number;count:number;entry:number;unbacked:boolean
  block:Block;window:Picture<Finish>;print:Picture<Print>
}
const steel='#9fa6a6',shade='#262b31',glass='#223545',white='#edece7',red='#d3272d',cream='#e3d7be'

// Category checks prevent a cosmetics counter, a veterinary clinic or a
// clothing shop with a supermarket's name from getting unrelated graphics.
export function counterType(brand:string|undefined,category:string,use:string,inventory:Finish):Counter|undefined{
  if(brand==='farmacity'||brand==='farmaplus')return 'farmacia'
  if(brand==='jevi'||brand==='open'||brand==='k365')return 'kiosco'
  if(brand==='dia'||brand==='carrefour'||brand==='disco'||brand==='coto')return 'autoservicio'
  if(brand)return
  if(category==='pharmacy'||!category&&use==='FARMACIA Y PERFUMERIA')return 'farmacia'
  if(category==='kiosk'||category==='convenience'&&inventory==='kiosk'||!category&&(use==='KIOSCO'||use==='MAXIKIOSCO'))return 'kiosco'
  if(category==='supermarket'||inventory==='market'&&(category==='grocery_store'||category==='convenience_store')||
    !category&&/^(?:SUPERMERCADO(?: KOSHER)?|MINIMERCADO|HIPERMERCADO|ALMACEN)$/.test(use))return 'autoservicio'
}

// Riobamba 1014 has a shuttered arched display, a narrow pier with the
// square sign, and a taller arched door. Follow the visible masonry joints.
function riobamba({block:b,window,print,w}:Shop){
  const stone='#b9a387',rust='#99846c',lintel='#cbb697',dark='#414443'
  b(0,1.874,.091,w,3.7,.266,stone)
  for(let j=0;j<10;j++)b(0,.326+.332*j,.233,w,.014,.016,rust)
  for(const side of [-1,1]){
    const entry=side===1,x=w*(entry?.224:-.263)
    const r=Math.min(w*(entry?.164:.133),entry?1.298:1.055),spring=entry?2.398:2.574
    const y=entry?.21:.737,span=spring-y
    b(x,y+span/2,.268,2*r,span,.067,dark)
    window(x,y+span/2,.308,2*r-.174,span-.082,entry?'aisle':'market')
    // Chords fill the intrados. The outer arch is a ring of voussoirs.
    for(let j=0;j<25;j++){
      const u=(j-12)/12.5,h=Math.sqrt(1-u*u)*r
      b(x+u*r,spring+h/2-.008,.265,r*.081,h+.024,.063,dark)
    }
    for(let j=0;j<15;j++){
      const a=(j+.5)*Math.PI/15
      b(x+(r+.082)*Math.cos(a),spring+(r+.082)*Math.sin(a),.323,.224*r,j===7?.24:.164,.18,j%3?lintel:stone,0,a-Math.PI/2)
    }
    for(let j=0;j<8;j++){
      const d=r*(j+.26)/8
      b(x,spring+d,.315,Math.sqrt(r*r-d*d)*1.89,.029,.03,'#636461')
    }
    b(x,spring-.026,.366,2*r+.34,.089,.184,lintel)
    for(const k of [-1,1]){
      b(x+k*(r+.047),spring*.5+.136,.312,.135,spring-.25,.136,lintel)
      if(entry){
        b(x+k*r*.606,y+span/2,.363,.053,span,.094,steel)
        b(x+k*r*.606,1.235,.422,.068,.356,.076,shade)
      }
    }
    if(entry){
      b(x,2.071,.349,2*r,.128,.075,steel)
      b(x,.263,.451,2*r+.1,.081,.44,'#9d998e')
    }else{
      print(x,1.653,.354,2*r-.147,1.555,'volante')
      b(x,y,.376,2*r+.17,.16,.218,lintel)
      for(const h of [1.07,1.754])b(x,h,.396,2*r,.045,.059,dark)
    }
  }
  b(0,1.984,.343,1.25,2.91,.231,stone)
  b(0,1.764,.483,1.035,.581,.079,cream)
  b(0,3.102,.473,1.139,1.103,.162,red)
  b(w*.437,1.66,.433,.449,.104,.081,shade)
  b(w*.437,2.359,.369,.603,.59,.131,red)
  for(const x of [-.593,.593]){
    b(x,3.787,.481,.059,.046,.561,dark)
    b(x,3.764,.799,.237,.137,.149,dark,-.41)
  }
}

function entryDoor(s:Shop,x:number,accent:string){
  const {block:b,window,top,bay,seed,counter,brand,site}=s
  const pharmacy=counter==='farmacia',small=counter==='kiosco'
  const door=Math.min(bay-.125,small?1.43:2.307)
  const frame=small?'#363330':brand==='farmacity'?white:steel
  const high=Math.max(1.91,top-.378)
  window(x,high*.5+.141,.248,bay-.116,high+.041,pharmacy?'pharmacy-aisle':small?'kiosk':'aisle',!!(seed&8))
  const slide=!small&&door>1.59
  for(const side of [-1,1]){
    const u=x+side*door*.5
    b(u,high*.5+.146,.322,.062,high+.064,.143,frame)
    if(slide){
      b(x+side*door*.266,.98,.327,door*.46,.064,.026,accent)
      if(pharmacy)b(x+side*door*.266,.873,.322,door*.46,.031,.022,accent)
      b(u-side*.13,1.597,.309,.145,.358,.029,white)
      for(let j=0;j<3;j++)b(u-side*.13,1.706-j*.084,.334,.108,.027,.024,j===0?accent:'#6794a9')
    }else b(u-side*.097,1.22,.352,.037,.429,.064,steel)
  }
  b(x,high+.114,.314,bay-.053,.147,.211,frame)
  if(slide){
    if(site!==1898)b(x,high*.5+.15,.298,.031,high,.058,steel)
    b(x,high+.126,.431,.156,.079,.037,shade)
  }
  b(x,.244,.408,door,.045,.388,'#a8a397')
}

function pharmacyBay(s:Shop,x:number,index:number,accent:string){
  const {site,brand,block:b,top,bay,print,window,seed}=s
  const city=brand==='farmacity',featured=site===1898||site===1887
  const span=bay-.138,h=top-.393
  const broad=city&&(index===0||index===1&&featured)||!brand&&(seed+index)%5===2
  if(broad){
    const type:Print=site===1898||site===1887?'solar':(index+seed)%2?'piel':'belleza'
    print(x,h*.5+.152,.276,span,h-.073,type)
    for(const k of [-1,1])b(x+k*(span-.072)/2,h*.5+.167,.322,.056,h,.089,white)
  }else{
    if((index+seed)%2===1)print(x,h*.5+.145,.26,span,h,'perfumeria')
    else window(x,h*.5+.145,.26,span,h,'chemist',!!(seed&8))
    const side=x<0?1:-1
    const u=x+side*span*.214,v=1.318+((seed>>>8)%3)*.082
    const w=Math.min(.764,span*.412),height=Math.min(w*1.21,top-.94)
    const kind:Print=brand?index%2?'belleza':'piel':index%2?'recetas':'turnos'
    b(u,v,.298,w+.046,height+.039,.061,white)
    print(u,v,.337,w,height,kind)
    b(x,.896,.292,span,.063,.041,accent)
    if(city)b(x,.787,.292,span,.035,.041,accent)
  }
  b(x,h+.108,.352,bay,.094,.106,white)
  b(x,.32,.319,bay-.08,.165,.139,brand?white:accent)
}

function groceryBay(s:Shop,x:number,index:number,accent:string){
  const {block:b,window,print,brand,site,seed,bay,top}=s
  const dark=site===2142||site===28001||site===2746
  const frame=dark?'#403c38':brand==='carrefour'?'#889893':shade
  const span=bay-.135,r=(seed>>>9)+index*5
  const mural=brand!=='dia'&&!dark&&r%5===0
  if(mural)print(x,top*.5+.125,.273,span,top-.211,r%2?'frutas':'pan')
  else{
    window(x,top*.5+.135,.257,span,top-.155,'market',r%2===1)
    const posted=brand||r%4!==1
    if(posted){
      const w=Math.min(span*.8,site===2142?.845:1.421),h=Math.min(1.524,top-1.052,w*1.444)
      const u=x+(r%2?1:-1)*Math.min((span-w)*.27,.166),y=1.433
      const art:Print=site===2142||r%3===0?'volante':r%3===1?brand==='dia'?'ofertas':'especiales':'compras'
      for(const d of [-.36,.36]){
        const length=top-y-h*.5
        b(u+w*d,top-length*.5,.326,.014,length,.012,steel)
      }
      b(u,y,.311,w+.044,h+.044,.041,white)
      print(u,y,.345,w,h,art)
      for(const side of [-1,1])b(u,y+side*h*.5,.364,w+.059,.025,.047,frame)
    }
    if(r%2===0)b(x,.579,.28,span,.075,.029,accent)
  }
  b(x,.385,.311,span,.34,.19,frame)
  b(x,.554,.353,span,.056,.162,steel)
}

function kioskBay(s:Shop,x:number,index:number,accent:string){
  const {seed,site,brand,block:b,print,bay,top,entry,count}=s
  const left=index<entry,drink=(seed%2===0?left:!left)||site===8799&&index>1
  const frame=brand==='jevi'?'#2f53a4':brand==='open'?'#68212e':shade
  const high=top-.173,span=bay-.115
  if(drink){
    const n=span>1.79?2:1
    for(let i=0;i<n;i++){
      const u=x+span*((i+.5)/n-.5),v=span/n
      const blue=(seed+index+i)%2===0
      b(u,.175+high*.5,.308,v-.025,high,.212,blue?'#244686':'#962530')
      print(u,.179+high*.5,.424,v-.135,high-.113,blue?'heladera':'gaseosas')
      b(u+.08,1.135,.46,.035,.577,.069,steel)
    }
    if((site===8799||seed%4===0)&&count>2){
      const d=Math.min(span-.089,1.368)
      b(x,.611,.687,d,.781,.528,white)
      print(x,.623,.966,d-.081,.658,'helados')
      b(x,1.019,.697,d+.044,.078,.6,'#55a3bb')
      b(x,1.06,.715,d-.083,.023,.405,'#84adb9')
      b(x,1.074,.699,.028,.034,.472,steel)
    }
    return
  }
  print(x,high*.5+.181,.254,span,high,index%2?'snacks':'chocolates')
  const width=span-.044
  b(x,.697,.441,width,.944,.441,frame)
  print(x,.676,.672,width-.056,.741,seed%2?'mostrador':'golosinas')
  b(x,1.146,.559,span,.08,.481,steel)
  const n=Math.max(3,Math.round(width/.326))
  for(let j=0;j<n;j++){
    const u=x+width*((j+.5)/n-.5)
    b(u,1.273,.472,width/n-.041,.21,.223,[accent,'#bc442d','#24478b','#ce9b36'][(seed+j)%4])
    b(u,1.286,.589,width/n*.624,.058,.025,cream)
  }
  for(const side of [-1,1])b(x+side*(span-.091)*.5,1.683,.476,.051,1.11,.081,frame)
  b(x,2.213,.473,span,.075,.097,frame)
}
