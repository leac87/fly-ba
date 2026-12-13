import rows from './corner-houses.json' with {type:'json'}
import returns from './corner-returns.json' with {type:'json'}
import type {Batch} from './shapes.ts'
import type {Displays} from './displays.ts'
import {curbAccess} from './curb-access.ts'
import type {Atlas} from './atlas.ts'
import {frontGarden} from './front-garden.ts'
import type {Box,Context,Panel,Tag} from './houses.ts'

type Wall=typeof rows[number]
const parcels=new Map<string,Wall[]>()
type Return=typeof returns[number]
const byBuilding=new Map<string,Return[]>()
export const cornerWalls=new Map<string,(Wall|Return)[]>()
for(const p of [...rows,...returns]){
  if('lot' in p){
    if(!parcels.has(p.lot))parcels.set(p.lot,[])
    parcels.get(p.lot)!.push(p)
  }else{
    if(!byBuilding.has(p.cell))byBuilding.set(p.cell,[])
    byBuilding.get(p.cell)!.push(p)
  }
  if(p.height<4)continue
  // Upper trim belongs to the building sector. It may be streamed before
  // the adjoining sector that owns the residential entrance.
  for(let i=Math.floor((p.x-64)/384);i<=Math.floor((p.x+64)/384);i++)
    for(let j=Math.floor((p.z-64)/384);j<=Math.floor((p.z+64)/384);j++){
      const cell=i+'_'+j
      if(!cornerWalls.has(cell))cornerWalls.set(cell,[])
      cornerWalls.get(cell)!.push(p)
    }
}

const weight=(bay:string)=>bay==='g'?2.3:bay==='-'?.66:bay==='h'?1.35:1
const shade='#312f2a',ivory='#ece3d2',brass='#bf965e'
export function cornerHouse(site:Context,w:number,door:number,b:Box,panel:Panel,tag:Tag){
  const {lot,x,z,dx,dz,wall:h}=site
  if(!lot)return false
  const p=parcels.get(lot)?.find(o=>o.x===x&&o.z===z&&o.height===h&&Math.abs(o.width-w)<.025&&
    Math.cos(o.angle*.001)*dx-Math.sin(o.angle*.001)*dz>.99999)
  if(!p)return false
  // On Bahía Blanca the address occupies just 2.5 m of the unbroken
  // 6.18 m chamfer. Centre the barred opening on the actual stone face.
  if(p.stop===52&&p.angle===-245){
    const u=-.5*dx,v=.5*dz
    return paintWall(p,site,6.137,door,
      (s,y,t,...r)=>b(u+s,y,v+t,...r),(s,y,t,...r)=>panel(u+s,y,v+t,...r),tag)
  }
  return paintWall(p,site,w,door,b,panel,tag)
}

// Slash-separated storeys, from the street up. A dash leaves solid
// masonry. A tilde preserves the separately registered shop downstairs.
function paintWall(p:Wall|Return,site:Context,w:number,door:number,b:Box,panel:Panel,tag:Tag){
  const {x,z,dx,dz,wall:h,access,low}=site
  const {style,paint,base,frame}=p
  const floors=p.bays.split('/'),pitch=h/floors.length,alt=('row' in p?p.row:p.edge)%2===0
  const brick=style==='brick'||style==='tower'
  const cap=style==='canopy'||style==='ribbon'||style==='tower'||style==='block'
  const stone=style==='quarry'||style==='block'
  const arched=style==='arch'
  let entry=0,dw=0,gate=0,garage=0
  function plate(u:number,y:number,v:number){
    if(!door||low)return
    b(u,y,v,.367,.196,.055,'#394445')
    tag(u,y,v+.031,.334,.163,String(door),'#233b4b','#fff2d5')
  }
  function bars(u:number,y:number,v:number,W:number,H:number,metal:string){
    const n=Math.max(3,Math.round(W/.158))
    for(const s of [-1,1])b(u,y+s*H*.471,v,W,.042,.056,metal)
    if(!low)for(let j=0;j<=n;j++)b(u+W*(j/n-.5),y,v,.024,H,.024,metal)
  }
  // A zero-height row is only the enclosure along a pavement. Never
  // extend a house to the lot line across an open setback.
  if(!h){
    const n=floors[0].length,pitch=w/n
    for(let i=0;i<n;i++){
      const u=(i+.5-n*.5)*pitch,t=floors[0][i]
      const e=t==='e'||t==='-',H=e?.537:1.95
      if(e){
        b(u,H*.5,0,pitch,H,.22,base)
        b(u,H,0,pitch,.082,.277,ivory)
        if(site.plant){
          for(let j=-1;j<=1;j++){
            site.plant(u+j*pitch*.292,1.119,-.36,pitch*.251,.948+j*.092,.53,j===0?'#44603a':'#345033')
            site.plant(u+j*pitch*.298,1.72,-.229,pitch*.221,.443+j*.082,.483,'#59753f')
          }
        }
      }else if(t==='g'){
        panel(u,1.12,.055,pitch-.138,2.16,'porton',alt)
        b(u,1.12,-.012,pitch-.128,2.19,.12,shade)
        access.reserve(x+u*dx,z+u*dz,dx,dz,pitch-.14)
      }else plate(u-pitch*.5,1.43,.14)
      if(t!=='g')bars(u,1.12,.043,pitch,1.74,frame)
      for(const s of i===0?[-1,1]:[1])b(u+s*pitch*.5,1,0,.142,2.04,.236,paint)
    }
    return true
  }
  function surface(y:number,H:number,depth:number,material:Parameters<Panel>[5]){
    const slices=Math.ceil(w/(H*1.86))
    for(let i=0;i<slices;i++)panel((i+.5-slices*.5)*w/slices,y,depth,w/slices+.002,H,material,alt)
  }
  const upper=floors[0]==='~'
  const bottom=upper?3.91:0
  b(0,(h+bottom)*.5,.012,w+.086,h-bottom,.118,paint)
  if(brick)for(let i=0;i<floors.length;i++)surface(pitch*(i+.5),pitch,.082,'brick')
  const plinth=style==='quarry'?pitch:style==='block'||p.stop===39?pitch*.96:
    style==='stripe'?.987:style==='palms'?.66:style==='tower'?pitch:.42
  if(!upper)b(0,plinth*.5,.077,w+.103,plinth,.064,base)
  if(stone)surface(plinth*.5,plinth,.119,style==='quarry'?'laja':'stone')
  if(style==='stripe')b(0,1.97,.11,w+.116,.227,.065,base)
  if(!upper&&!stone)b(0,plinth,.092,w+.127,.053,.081,style==='tower'?base:paint)
  if(style==='tower'&&floors[0]==='-'){
    // Open pilotis around the planted approach to Allende.
    b(0,1.414,.114,w-.112,2.49,.074,'#3e4536')
    panel(0,1.401,.167,w-.259,2.268,'hall-glass',alt)
    bars(0,.644,.487,w-.162,.946,'#344637')
    for(const s of [-1,1])b(s*(w*.5-.07),1.387,.117,.189,2.765,.298,base)
    b(0,.295,.319,w-.196,.449,.476,'#85694d')
    const n=Math.ceil(w/.436)
    for(let j=0;j<n;j++)b(w*((j+.5)/n-.5),.647+.063*(j%3),.346,w/n,.39,.39,j%2?'#546836':'#476032')
  }
  for(let i=0;i<floors.length;i++){
    if(floors[i]==='~')continue
    const bays=floors[i],foot=upper?bottom:i*pitch
    if(i&&(cap||style==='stripe'))b(0,foot,.143,w+.165,style==='tower'?.31:.194,.401,
      style==='ribbon'?ivory:style==='stripe'?base:style==='block'?paint:base)
    let left=-w*.5
    const step=w/[...bays].reduce((a,s)=>a+weight(s),0)
    for(const t of bays){
      const span=step*weight(t),u=left+span*.5
      left+=span
      if(t==='-')continue
      if(t==='m'){
        b(u,1.292,.173,span,2.453,.155,frame)
        panel(u,1.365,.261,span-.104,2.249,'shutter',alt)
        for(const s of [-1,1])b(u+s*span*.499,1.344,.304,.069,2.426,.173,base)
        b(u,2.515,.338,span,.103,.554,frame)
        continue
      }
      const car=t==='g',entrance=t==='d'||t==='i'||t==='h'
      const balcony=t==='b',small=t==='l',shutter=t==='s'||t==='c'
      const arch=t==='a'||arched&&entrance
      const W=Math.max(.34,Math.min(span*(car?.914:balcony?.841:.679),car?3.85:entrance?t==='h'?2.33:1.23:
        small?1.042:balcony?3.41:stone?2.42:arch?1.11:1.94))
      const floor=foot+(upper?.267:entrance||car?.141:balcony?.102:small?1.615:stone?1.048:.867)
      const H=Math.min(small?.495:car||entrance||balcony?2.224:shutter?1.193:1.542,Math.min(h,foot+pitch)-.257-floor)
      const mid=floor+H*.5,top=floor+H
      b(u,mid,.145,W+.12,H+.107,.074,shade)
      panel(u,mid,.19,W,H,car?'cochera':t==='h'?'hall-glass':t==='i'?'zaguan':entrance?'tablero':
        shutter?'persiana':arch?'vitral':balcony?'vidrio':'cortina',alt!==!!(i%2))
      for(const s of [-1,1]){
        b(u+s*W*.499,mid,.192,.064,H+.077,.101,frame)
        b(u,mid+s*H*.5,.203,W+.062,.069,.11,frame)
      }
      if(car){
        garage=u;gate=W
        access.reserve(x+u*dx,z+u*dz,dx,dz,W)
      }else if(entrance){
        entry=u;dw=W
        b(u,floor,.253,W+.161,.097,.366,ivory)
        if(!low){
          b(u+W*.338,mid,.251,.043,.329,.061,brass)
          b(u-W*.344,mid+.234,.251,.184,.051,.044,brass)
        }
        if(!site.yard)plate(u,top+.16,.231)
      }else{
        b(u,floor-.045,.227,W+.194,.107,.254,style==='slit'?paint:ivory)
        if(!shutter&&!small)b(u,mid,.222,.052,H,.064,frame)
        if(t==='r'||t==='a')bars(u,mid,.292,W+.058,H,frame)
        if(shutter&&!low)for(let k=1;k<7;k++)b(u,top-H*k/9,.223,W,.024,.035,frame)
      }
      if(arch){
        const rise=Math.min(.288,pitch+foot-top-.026)
        for(let k=0;k<11;k++){
          const q=(k-5)*Math.PI/11
          b(u+.54*W*Math.sin(q),top+rise*Math.cos(q),.222,.177*W,.133,.222,ivory,0,-q)
        }
      }
      if(balcony){
        const width=span*.972,depth=style==='tower'?.91:.667
        b(u,foot+.043,depth*.5,width,.128,depth+.091,style==='tower'?base:ivory)
        if(style==='ribbon')b(u,foot+.423,depth,width,.731,.107,paint)
        else if(style==='tower'||style==='block'){
          for(let j=0;j<4;j++)b(u,foot+.214+j*.219,depth,width,.052,.073,frame)
          for(const s of [-1,1])b(u+s*(width*.5-.05),foot+.466,depth,.063,.85,.071,frame)
        }else bars(u,foot+.479,depth,width,.768,frame)
        for(const s of [-1,1])b(u+s*(width*.5-.051),foot+.852,depth*.5,.077,.059,depth,frame)
      }
    }
  }
  if(site.yard&&site.plant){
    access.garden(x,z,dx,dz,w,site.yard)
    frontGarden(site.yard,w,entry,dw,garage,gate,frame,ivory,base,b,site.plant,.714,false,false,panel,
      site.surface,1,!!low,true,true)
    if(door)plate(entry,1.24,site.yard+.085)
  }
  if(style==='palms'&&h>5){
    // The house is set well back behind the hedge. Carry the balcony
    // shade and warm eaves around both walls of its projecting bay.
    b(0,2.786,.388,w+.157,.188,1.055,ivory)
    b(0,h-.128,.094,w+.329,.214,.772,'#ede2c6')
    b(0,h+.257,-.572,w+.283,.15,1.953,'#854935',.353)
    const n=Math.ceil(w/.187)
    for(let j=0;j<n;j++){
      const u=(w+.241)*((j+.5)/n-.5)
      b(u,h+.335,-.551,.095,.062,1.954,j%3?'#b96745':'#9b573f',.353)
    }
    for(const s of [-1,1])b(s*(w*.5-.16),1.405,.687,.223,2.727,.273,base)
    if(w>5){
      for(let j=-1;j<=1;j++)b(0,3.364+j*.228,.868,w-.261,.05,.053,frame)
      for(let j=0;j<6;j++)b((w-.303)*(j/5-.5),3.264,.866,.062,.864,.064,frame)
      b(0,3.892,.859,w-.192,.068,.077,frame)
    }
  }
  if(p.stop===1&&w>3.8){
    b(0,2.776,.109,w+.16,.179,.497,ivory)
    b(0,h+.19,.117,w+.102,.437,.241,paint)
    b(0,h+.411,.136,w+.174,.079,.288,ivory)
    if(w>10){
      b(-1.15,4.37,.334,.841,.563,.414,'#ccc9be')
      panel(-1.15,4.37,.555,.704,.451,'persiana')
      for(let i=-1;i<=1;i++)b(-1.15,4.37+i*.1,.565,.66,.034,.057,'#908f84')
    }
  }
  const out=style==='canopy'?.753:style==='tile'?.491:cap?.323:.209
  b(0,h-.039,out*.36,w+.173,.158,out+.105,style==='tile'?base:paint)
  if(style==='tile'){
    panel(0,h+.085,.133,w,.311,'tejas',alt)
    b(0,h+.089,.037,w,.319,.182,base)
    b(0,h+.24,.071,w+.142,.066,.243,base)
  }
  if(style==='dentil'||arched||style==='stepped'&&p.angle===1406){
    const t=style==='stepped'?.643:.285
    b(0,h+t*.5,.095,w+.09,t,.284,paint)
    b(0,h+t,.125,w+.121,.088,.361,ivory)
    if(style==='stepped'){
      for(const s of [-1,1]){
        b(s*w*.411,h+t+.154,.103,w*.204,.316,.252,paint)
        b(s*w*.411,h+t+.307,.128,w*.221,.077,.329,ivory)
      }
      b(0,h+.034,.225,w*.769,.068,.117,base)
      b(0,h+.316,.25,w*.267,.187,.062,frame)
      for(const s of [-1,1])b(s*w*.049,h+.316,.289,.029,.195,.031,base)
      for(const s of [-1,1])b(w*.46*s,h*.533,.16,.193,h+.402,.206,ivory)
    }else if(!low){
      const n=Math.ceil(w/.297)
      for(let k=0;k<n;k++)b(w*((k+.5)/n-.5),h-.173,.187,.118,.213,.167,ivory)
    }
  }
  if(style==='deco'||style==='slit'){
    for(const s of [-1,1])b(s*(w*.5-.158),h*.537,.124,.203,h*.999,.183,paint)
    if(style==='deco')for(let j=0;j<3;j++)b(0,h-.231-j*.089,.114,w,.047,.097,ivory)
  }
  return true
}


type Gate=[number,number,number,number,string,number]
const gates:Record<string,Gate[]>={
  // Small connecting edges have no numbered entrance. Retain the
  // original tangent of the curved line at Andonaegui and Guttero.
  '-28_-13':[
    [-10623.15,-4973,-10619.98,-4972.51,'#30745e',.38],
    [-10619.98,-4972.51,-10618.1,-4971.51,'#30745e',.29],
    [-10618.1,-4971.51,-10616.53,-4969.3,'#30745e',.38]],
  '-21_-15':[
    [-7906,-5743,-7904,-5740.5,'#5b5041',.69],
    [-7904,-5740.5,-7905.75,-5734.75,'#5b5041',.62],
    [-7905.75,-5734.75,-7908.32,-5733.32,'#5b5041',.64]],
  '-31_-2':[
    [-11868.16,-547.63,-11874.24,-549.29,'#36523a',.367],
    [-11874.24,-549.29,-11876.46,-552.64,'#36523a',.38]]
}

function gardenFences(b:Batch,atlas:Atlas,cell:string,low:boolean){
  for(const [x,z,u,v,color,h] of gates[cell]??[]){
    const dx=u-x,dz=v-z,length=Math.hypot(dx,dz),a=Math.atan2(-dz,dx)
    b.foundation=atlas.elevation?.height((x+u)/2,(z+v)/2)
    const masonry=cell==='-21_-15'?'#a08262':'#d5c8ac'
    b.box(x,1,z,.233,2,.235,masonry,a)
    b.box(x,2,z,.306,.113,.307,'#ece1ce',a)
    b.box(x+dx*.5,h*.5,z+dz*.5,length,h,.194,masonry,a)
    for(const y of [h+.042,1.61,1.862])b.box(x+dx*.5,y,z+dz*.5,length,.048,.079,color,a)
    const n=Math.ceil(length/(low?.365:.144))
    for(let j=1;j<n;j++)b.box(x+dx*j/n,(1.958+h)/2,z+dz*j/n,.029,1.958-h,.034,color,a)
    const leaves=Math.ceil(length/.65)
    for(let i=0;i<leaves;i++){
      const f=(i+.5)/leaves,tall=.73+.17*Math.cos(f*24)
      b.crown(x+dx*f-dz*.651/length,1.066,z+dz*f+dx*.651/length,.535,tall,.473,
        i%2?'#41612e':'#587435',a)
    }
  }
}

// Several chamfers have no address of their own. Their positions are
// measured on the building ring, independently of the entrance register.
export function cornerReturns(b:Batch,displays:Displays,atlas:Atlas,cell:string,low=false){
  const faces=byBuilding.get(cell)
  if(!faces)return
  gardenFences(b,atlas,cell,low)
  const access=curbAccess()
  for(const p of faces){
    const {x,z,width:w,height:wall}=p,a=p.angle*.001,dx=Math.cos(a),dz=-Math.sin(a)
    b.foundation=displays.foundation=atlas.elevation?.height(x,z)
    paintWall(p,{x,z,wall,dx,dz,home:0,low,access},w,0,
      (u,y,v,width,height,d,color,rx,rz)=>{
        if(width>0&&height>0&&d>0)b.box(x+u*dx-v*dz,y,z+u*dz+v*dx,width,height,d,color,a,rx,rz)
      },
      (u,y,v,width,height,kind,alternate)=>displays.add(x+u*dx-v*dz,y,z+u*dz+v*dx,a,width,height,kind,alternate),
      ()=>{})
  }
  b.foundation=displays.foundation=undefined
}
