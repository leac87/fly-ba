import type {Box,Panel} from './houses.ts'
import type {Market} from './mercados.ts'
import type {Finish} from './displays.ts'
import {beiroMarket} from './beiro-market.ts'
type Oval=(u:number,y:number,v:number,w:number,h:number,d:number,t:string)=>void
const cream='#f3e3c6',metal='#a6a5a0',iron='#262727',shadow='#26201c'
const produce=['#d74732','#e0a335','#a2b84f','#b9302c','#488143','#ef9120','#804353','#d8b661']
function entrySpan(p:Market,w:number){
  return p.art==='mercedes'?.932:Math.min(2.126,Math.max(1.15,w*.274))
}
export function marketOpening(p:Market,w:number,h:number){
  const top=Math.min(2.661,Math.max(2.369,h-.923))
  const entry=entrySpan(p,w)
  const door=p.art==='mercedes'?w/2-.683:(p.side==='m'||w<2.9?0:p.side==='l'?-1:1)*(w/2-entry/2-.31)
  return {top,door}
}
export function marketHead(p:Market,w:number){
  if(p.art==='tropa')return {width:w*.704,h:.963}
  if(p.art==='mercedes')return {width:3.451,h:.829}
  if(p.art==='market')return {width:w*.59,h:.418}
  if(p.art==='red')return {width:3.66,h:.893}
  return {width:w-.149,h:p.art==='perales'?1.017:.907}
}

function cover(p:Market,w:number,y:number,b:Box,oval:Oval,low:boolean){
  const {shade,colors}=p
  if(shade==='flat')return
  const deep=shade==='deep',red=p.art==='red'
  const reach=deep?1.983:shade==='metal'?.714:red?1.685:1.264
  const drop=shade==='metal'?.057:Math.min(reach*.2,y-2.277)
  const a=Math.atan2(drop,reach),v=reach+.311,mid=v-reach/2
  const cloth=red?'#a92032':deep?'#632d38':colors[0],length=Math.hypot(reach,drop)
  b(0,y-drop/2,mid,w,.073,length,cloth,a)
  if(shade==='stripe'){
    const n=Math.round(w/.566)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      b(u,y-drop/2+.047,mid,w*.459/n,.018,length,cream,a)
      b(u,y-drop-.063,v+.049,w*.459/n,.181,.032,cream)
    }
  }
  b(0,y-drop-.059,v,w,.208,.059,cloth)
  b(0,y-drop-.161,v+.024,w,.022,.035,deep?cream:colors[3])
  if(low)return
  if(deep||red){
    const count=Math.ceil(w/.358)
    for(let i=0;i<count;i++){
      const x=w*((i+.5)/count-.5)
      oval(x,y-drop-.142,v,w/count*.542,.064,.036,cream)
      oval(x,y-drop-.124,v+.011,w/count*.54,.061,.038,cloth)
    }
  }
  for(const d of [-1,1]){
    b(d*(w/2-.071),y-drop/2-.059,mid,.063,.065,length,metal,a)
    b(d*(w/2-.074),y-drop-.244,.554,.044,.045,.664,metal,-.455)
  }
}

// Only the first two rows project out of the wall. Deeper rows belong to
// the illustrated interior, keeping small shops clear of the doorway.
export function produceStand(x:number,span:number,seed:number,full:boolean,b:Box,oval:Oval,low:boolean){
  if(span<.532)return
  const n=Math.min(full?6:4,Math.max(1,Math.floor(span/.603))),w=Math.min(.826,span/n)
  const width=w*n,tiers=full?3:2
  b(x,.511,.657,width,.485,.856,seed%2?'#66452d':'#3d4332')
  for(let i=0;i<tiers;i++){
    const y=.619+i*.295,z=1.078-i*.296
    b(x,y,z,width,.265,.434,'#855531',.291)
    b(x,y+.065,z+.233,width,.067,.031,'#d7a76d')
    if(low){
      b(x,y+.154,z+.13,width-.033,.154,.287,produce[(seed+i*3)%8],.33)
      continue
    }
    for(let j=0;j<n;j++){
      const center=x+(j+.5-n/2)*w,r=(seed+i*5+j*3)%8
      b(center,y+.157,z,w-.032,.097,.368,produce[r],.33)
      b(center-w*.47,y+.088,z,.038,.207,.423,'#cb945a',.27)
      b(center,y-.042,z+.215,w-.031,.067,.023,'#bf874e')
      const count=full?5:3
      for(let k=0;k<count;k++){
        const u=center+((k+.5)/count-.5)*(w-.052)
        const a=Math.min(.091,w/count*.5)
        oval(u,y+.187+.028*Math.sin(j*41+k),z+.107,a,.079,a,produce[r])
        if(full)oval(u+.027,y+.252+.019*Math.cos(k+4*i),z-.075,a,.083,a,produce[r])
      }
      if((j+i)%2===0||full){
        b(center+w*.18,y+.186,z+.204,.175,.111,.018,j%2?'#f8e951':'#faf1d0',.103)
        b(center+w*.18,y+.202,z+.214,.105,.019,.012,iron)
        b(center+w*.149,y+.166,z+.219,.048,.012,.011,iron)
      }
    }
  }
}

function sill(p:Market,x:number,w:number,b:Box,f:Panel,low:boolean){
  const {stock,colors}=p
  const height=stock==='carne'||stock==='granja'?.803:.571
  b(x,.234+height/2,.36,w,height,.238,colors[2])
  b(x,height+.234,.399,w,.049,.293,colors[3])
  if(low)return
  if(p.art==='tropa'){
    b(x,1.044,.415,w,1.606,.082,'#a6a7a0')
    if(x<.641)f(x,1.899,.472,Math.min(w-.056,1.087),.856,'feria-poster')
  }else if(p.art==='perales'){
    for(let i=-2;i<=2;i++)b(x+i*w*.175,1.479,.486,.026,2.421,.036,iron)
    b(x,1.669,.481,w,.024,.046,iron)
  }else{
    const n=Math.max(1,Math.floor(w/.312))
    for(let i=0;i<n;i++)b(x+w*((i+.5)/n-.5),.236+height/2,.485,w/n-.019,height-.036,.031,colors[0])
    b(x,.329,.498,w,.036,.043,colors[3])
  }
}
export function surveyMarketPane(use:string,index:number):Finish|undefined{
  switch(use){
    case 'VERDULERIA':return index%2?'feria-orchard':'feria-greens'
    case 'CARNICERIA':return 'feria-cuts'
    case 'GRANJA':return 'feria-granja'
    case 'FIAMBRERIA Y QUESERIA':return index%3?'feria-cheese':'feria-cava'
  }
}

// A loaded rack on one side, simple stacked produce inside on the other.
// Use the old first-atlas doors on the flight pass to avoid a second sheet.
function entrance(p:Market,low:boolean):Finish{
  if(low)return p.stock==='fruta'?'aisle':'entry'
  if(p.art==='tropa'||p.art==='vision'||p.art==='perales'||p.art==='latia')return 'entry'
  if(p.stock==='pastel')return 'taza-puerta'
  if(p.stock==='fruta')return p.seed%4===0?'entry':p.seed%4===1?'aisle':'feria-aisle'
  if(p.stock==='queso')return p.seed%3===0?'feria-aisle':p.seed%3===1?'aisle':'entry'
  return 'entry'
}
function mercedesDoors(b:Box,w:number,top:number,low:boolean){
  // The shutter and independent side door under the stepped parapet are
  // visible in the July 2025 record at Las Mercedes.
  const right=w/2,mid=(.24+top)/2
  b(0,top/2,.205,w,top,.329,'#b2b0aa')
  b(-.641,mid,.392,w-2.1,top-.241,.067,iron)
  if(!low)for(let i=0;i<32;i++)b(-.641,.286+i*(top-.302)/32,.434,w-2.139,.061,.044,i%6?'#464849':'#424441')
  b(right-.683,1.242,.397,.932,2.011,.097,'#2a2b2e')
  b(right-.692,1.264,.461,.79,1.902,.046,'#363d40')
  b(right-.372,1.239,.515,.026,.469,.046,metal)
  b(right-1.337,.655,.377,.351,.684,.087,iron)
  b(-.641,.293,.473,w-2.11,.068,.249,metal)
}
function display(p:Market,i:number,low:boolean):Finish{
  if(low)return p.stock==='fruta'?'grocer':p.stock==='pastel'?'bread':p.stock==='queso'?'fiambres':'deli'
  if(p.art==='perales'&&i>=3)return 'shutter'
  if(p.stock==='fruta')return (i+p.seed)%3===0?'grocer':i%2?'feria-greens':'feria-orchard'
  if(p.stock==='carne')return (i+p.seed)%3===1?'deli':'feria-cuts'
  if(p.stock==='granja')return 'feria-granja'
  if(p.stock==='pastel')return i%2?'taza-tortas':'taza-macarons'
  return (p.seed+i)%4===0?'fiambres':(p.seed+i)%4===2?'feria-cava':'feria-cheese'
}

export function marketElevation(p:Market,w:number,top:number,door:number,b:Box,f:Panel,oval:Oval,low=false){
  const [base,,frame,accent]=p.colors
  const entry=entrySpan(p,w)
  const fruit=p.stock==='fruta',open=fruit&&p.art!=='vision'
  const {width,h}=marketHead(p,w)
  const perales=p.art==='perales',tropa=p.art==='tropa',stone=tropa?'#cfbda2':p.art==='mercedes'?'#b2b0aa':frame
  b(0,top/2,.033,w,top,.208,shadow)
  const mid=(top+.239)/2,hglass=top-.239
  let i=0
  if(p.art==='mercedes')mercedesDoors(b,w,top,low)
  else for(const s of [-1,1]){
    const left=s<0?-w/2+.128:door+entry/2,right=s<0?door-entry/2:w/2-.128
    const span=right-left
    if(span>.387){
      const n=Math.max(1,Math.ceil(span/2.317)),bay=span/n
      for(let j=0;j<n;j++){
        const x=left+(j+.5)*bay
        f(x,mid,.223,bay-.039,hglass-.024,display(p,i++,low))
        if(j>0)b(x-bay/2,mid,.278,open?.044:.078,hglass,.12,frame)
        if(!fruit){
          if(!(perales&&s>0&&j===n-1))sill(p,x,bay-.049,b,f,low)
        }
        else if(!open){
          b(x,.483,.33,bay-.052,.485,.179,frame)
          if(!low)for(let k=-1;k<=1;k++)f(x+k*bay*.288,1.667,.251,bay*.244,.344,'feria-poster')
        }
      }
      if(open){
        const full=p.site===36548||p.site===16752||!!p.area&&(p.seed+s)%3!==0
        const stack=s>0&&(p.site===36548||p.site===16752)
        const width=stack?span-.751:span>2.65&&p.seed%3!==1?span*.719:span-.129
        produceStand((left+right)/2+(stack?-.311:s*(span-.129-width)*.5),width,p.seed+(s+1)*13,full,b,oval,low)
        if(!stack&&span-width>.652){
          const u=(s<0?right:left)+s*(span-width)*.5
          b(u,.54,.657,.544,.581,.588,'#3d4937')
          for(const y of [.4,.613,.826])b(u,y,.664,.558,.033,.615,'#66804b')
          if(!low)for(let j=0;j<6;j++)oval(u+Math.sin(j*1.05)*.136,.921,.655+Math.cos(j*1.05)*.131,.124,.174,.146,j%3?'#3f6d38':'#739b39')
        }
      }
    }else b((left+right)/2,mid,.285,span+.035,hglass,.314,stone)
    b(s*(w/2-.087),mid,.231,.174,hglass+.096,.421,stone)
    b(door+s*entry*.5,mid,.306,.092,hglass,.181,frame)
    if(!low)b(door+s*entry*.5,mid,.403,.023,hglass,.016,accent)
  }
  if(p.art!=='mercedes'){
    f(door,mid,.201,entry-.071,hglass-.054,entrance(p,low))
    if(!open){
      b(door,mid,.245,.058,hglass,.091,frame)
      b(door,top-.223,.264,entry,.043,.068,frame)
      if(!low)for(const s of [-1,1])b(door+s*.112,1.234,.336,.042,.487,.062,metal)
    }
    b(door,.261,.432,entry,.046,.716,'#867d71')
    if(!low){
      b(door,.293,.678,entry*.78,.027,.361,'#3e3b36')
      b(0,top-.075,.302,w-.092,.036,.081,'#f6d597')
      if(p.site===16752||p.site===36548){
        const x=w/2-.431
        for(let j=0;j<4;j++){
          const y=.258+j*.288
          b(x,y,.791,.487,.054,.637,'#775334')
          for(let k=0;k<3;k++)b(x,y+.045+k*.095,1.104,.497,.066,.034,'#cb9659')
          for(const s of [-1,1])b(x+s*.205,y+.132,1.13,.049,.277,.026,'#97633e')
        }
      }
    }
  }
  b(0,top+.507,.207,w+.072,1.038,.412,tropa||p.art==='mercedes'?stone:base)
  b(0,top+.51,.467,width+.045,h+.024,.158,base)
  b(0,top+.014,.269,w+.084,.075,.502,frame)
  b(0,top+1.033,.287,w+.131,.066,.579,perales?iron:accent)
  if(!low&&p.area&&p.shade==='flat'&&p.art!=='mercedes'){
    const n=Math.ceil(w/2.8)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      b(x,top+1.111,.566,.046,.048,.515,iron)
      b(x,top+1.063,.801,.231,.091,.157,frame)
      b(x,top+1.015,.801,.167,.018,.122,cream)
    }
  }
  if(p.art==='mercedes'){
    for(const s of [-1,1])b(s*(w/2-.514),3.892,.069,.984,.839,.427,stone)
    b(0,3.587,.168,w,.11,.358,'#d5d1c7')
    b(0,3.787,.045,w-1.894,.363,.204,stone)
  }
  cover(p,w,top,b,oval,low)
  beiroMarket(p,w,b,f,low)
}
