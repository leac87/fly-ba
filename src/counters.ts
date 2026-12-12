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
