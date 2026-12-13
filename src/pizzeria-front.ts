import {pizzaCorners} from './pizzeria-corners.ts'
import {pizzaBays,pizzaColors,pizzaHead,pizzerias,type Pizzeria} from './pizzerias.ts'
import type {Box,Panel} from './houses.ts'
import type {Oval} from './barrio-homes.ts'
import type {Sign} from './fronts.ts'
import type {PizzaTile} from './pizzeria-rooms.ts'

const porcelain='#f4e8cd',iron='#282525',brass='#dbac62',glass='#263237',celeste='#75badf'
const blades:Record<string,[number,number,number,string]>={
  guerrin:[5.93,.84,4.82,'#af1020'],cuartito:[4.42,1.32,1.93,'#18275e'],
  imperio:[4.28,1.12,1.78,'#93232b'],angelin:[4.17,1.09,1.66,'#202b5d']
}

// Only primary inscriptions belong to the address survey. These perpendicular
// faces share its foundation, are legible from both directions and never
// create more shop links, search results or occupied bays.
export function pizzaSigns(signs:Sign[]){
  let expanded:Sign[]|undefined
  for(const s of signs){
    if(!s.shopBay||s.site===undefined||s.h!==.91)continue
    const p=pizzerias.get(s.site)
    if(!p)continue
    const blade=blades[p.style]
    if(!blade&&p.style!=='cuartetas'&&p.style!=='beiro')continue
    expanded??=signs.slice()
    const sn=Math.sin(s.a),cs=Math.cos(s.a),w=s.shopBay[0]
    if(blade){
      const [y,width,h,theme]=blade
      const u=p.style==='cuartito'?0:w*.28
      for(const dir of [-1,1]){
        const off=u+dir*.092,v=.74+width/2-.56
        expanded.push({...s,x:s.x+off*cs+v*sn,z:s.z-off*sn+v*cs,y,a:s.a+dir*Math.PI/2,
          width,h,theme,shopBay:undefined,pizzaFace:'blade'})
      }
    }else if(p.style==='beiro'){
      for(const [x,z,a,span] of pizzaCorners[p.site]){
        expanded.push({...s,x:x+.516*Math.sin(a),z:z+.516*Math.cos(a),a,width:span-.12,
          shopBay:undefined,pizzaFace:'return'})
      }
    }else{
      expanded.push({...s,y:7.36,width:w-.29,h:1.03,theme:'#f5ecdf',shopBay:undefined,pizzaFace:'balcony'})
    }
  }
  return expanded??signs
}

function lintel(p:Pizzeria,w:number,top:number,b:Box,panes:Panel,low:boolean){
  const [base,,frame,edge]=pizzaColors(p),style=p.style,blade=blades[style]
  const {y,width}=pizzaHead(p,top,w)
  if(blade){
    const [mid,span,h,paint]=blade,x=style==='cuartito'?0:w*.28
    b(x,mid,.74+span*.5,.17,h+.054,span+.05,paint)
    for(const dir of [-1,1]){
      b(x,mid+dir*h*.39,.49,.094,.083,.81,iron)
      b(x,mid+dir*h*.5,.74+span*.5,.192,.061,span+.08,edge)
    }
  }
  if(style==='nogoya'){
    b(0,y,.484,width+.15,1.11,.13,'#352727')
    b(0,top+.59,.104,w,1.21,.36,'#e2c8b6')
    b(0,top+1.17,.248,w,.113,.43,'#fbefdb')
    b(0,top+.23,.37,w,.076,.28,'#d2b29b')
  }else{
    b(0,y,.361,width+.058,.952,.365,base)
    for(const dir of [-1,1])b(0,y+dir*.476,.413,width+.11,.054,.287,edge)
    if(width<w-.75)b(0,y,.152,w,.983,.226,frame)
  }
  if(style==='beiro'||style==='cuartetas'){
    const balcony=style==='cuartetas',mid=balcony?5.319:4.04,high=balcony?2.41:2.72
    const wall=balcony?'#f2ebdc':'#86766b',n=balcony?3:4
    b(0,mid,.112,w,high+.4,.332,wall)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      b(x,mid,.331,w/n-.126,high-.12,.145,glass)
      panes(x,mid,.414,w/n-.205,high-.202,low?'comedor':(['pizza-copas','pizza-verde','pizza-salon','pizza-puerta'] as const)[i])
      b(x,mid+.57,.479,w/n-.129,.054,.111,wall)
      if(!low)b(x,mid,.469,.049,high-.095,.129,wall)
    }
    b(0,mid-high/2,.698,w,.22,1.53,wall)
    b(0,mid+high/2,.489,w+.065,.178,1.192,wall)
    if(balcony){
      b(0,7.32,.178,w,1.618,.731,wall)
      b(0,7.96,.39,w,.137,.506,'#ededdd')
      for(let j=0;j<4;j++){
        b(0,4.26+j*.205,1.395,w,.075,.092,'#b32d36')
        b(0,6.42,.57+j*.321,w,.043,.042,'#a73131')
      }
      for(let i=0;i<7;i++){
        const u=(i/6-.5)*(w-.11)
        b(u,4.449,1.39,.054,1.012,.071,'#b63836')
        b(u,6.42,.951,.052,.058,1.242,'#b23738')
        if(!low)b(u,6.272,.649,.059,.052,.641,'#98312e',-.52)
      }
    }else{
      b(0,top+.178,.325,w,.472,.413,'#5b5146')
      b(0,top+.194,.651,w,.078,.476,porcelain)
    }
  }
  if(style==='jose'){
    b(0,3.164,.119,w,.83,.431,'#d1bb99')
    for(let j=-1;j<=1;j++){
      const x=j*w*.34
      b(x,4.51,.36,.045,.492,.76,iron,-.36)
      b(x,4.672,.69,.256,.147,.129,iron)
      b(x,4.627,.623,.194,.082,.093,porcelain)
    }
  }
  if(style==='cuartito'){
    b(0,4.327,.095,w,1.56,.41,'#d7b578')
    b(0,3.681,.438,w,.146,1.01,'#c7a273')
    for(const sign of [-1,1]){
      const x=w*.335*sign
      b(x,4.275,1.073,.033,1.802,.033,iron,.539)
      for(let j=0;j<3;j++){
        const u=x-sign*(j+.5)*.247
        for(let band=0;band<3;band++)b(u,4.868-.145*band-j*.021,1.48+.073*(j%2),.26,.149,.021,band===1?'#fffef8':celeste)
      }
    }
  }
  if(style==='guerrin'){
    // Tube edging along the marquee and nested strings of lit bulbs.
    for(const band of [2.539,2.619,3.598,3.675])b(0,band,.667,w,.035,.069,'#e03b2f')
    if(!low)for(let i=0;i<23;i++)b(w*((i+.5)/23-.5),2.519,.979,.063,.046,.051,'#ffe8ad')
    b(0,4.093,.154,w,.916,.312,'#ece4d9')
    for(let j=0;j<3;j++)b((j-1)*w/3,3.779,.516,w/3,.142,.223,['#298b55',porcelain,'#ce212b'][j])
  }
}

export function pizzaElevation(p:Pizzeria,w:number,top:number,door:number,b:Box,panes:Panel,oval:Oval,low=false){
  const [base,,frame,edge]=pizzaColors(p),n=pizzaBays(p,w),bay=w/n
  const style=p.style,station=style==='jose',corner=style==='nogoya',bricked=style==='simorini'
  const retro=style==='cuartito'||style==='angelin',wood=retro||style==='inmortales'||style==='portena'
  const fast=/^(big|ugis|kentucky|sbarro|central|tomasso|fabrica|hell|rica)$/.test(style)
  const wall=corner?'#e0aea0':station?'#d8c4a8':bricked||retro?base:style==='cuartetas'?'#275048':frame
  b(0,top*.5+.12,.043,w,top+.22,.253,wall)
  const step=Math.abs(Math.round(w*13)+p.site)
  for(let i=0;i<n;i++){
    const x=bay*(i+.5)-w/2,entry=Math.abs(x-door)<.014
    const space=bay-(bricked||corner?.36:retro?.29:.132),depth=entry?.22:.304
    const high=top-.158
    const tile:PizzaTile=entry?(fast?'pizza-despacho':style==='guerrin'||style==='pirilo'?'pizza-barra':
        corner?'pizza-barra':style==='jose'?'pizza-verde':retro||style==='guitarrita'?'pizza-futbol':
        (['pizza-copas','pizza-puerta','pizza-grifo','pizza-verde','pizza-salon'] as const)[step%5]):
      station?(['pizza-copas','pizza-verde','pizza-grifo','pizza-salon'] as const)[i]:
      corner?(i===1?'pizza-puerta':'pizza-copas'):style==='cuartetas'?i===0?'pizza-grifo':'pizza-barra':
      style==='beiro'?(['pizza-molde','pizza-puerta','pizza-salon','pizza-barra'] as const)[i]:
      style==='guerrin'?'pizza-molde':wood?(i%2?'pizza-grifo':'pizza-copas'):
      fast?(i%3===0?'pizza-molde':i%3===1?'pizza-caja':'pizza-horno'):
        (['pizza-barra','pizza-pala','pizza-molde','pizza-grifo','pizza-horno','pizza-caja'] as const)[(i+step)%6]
    panes(x,.157+high*.5,depth,space,high,low?entry?'comedor':i%2?'pizza':'counter':tile,!!(i%2))
    const sill=entry?.097:wood?.63:fast?.479:.365
    b(x,.13+sill*.5,depth+.013,space+.023,sill,.103,frame)
    b(x,.13+sill,depth+.095,space+.047,.055,.195,entry?'#b6a795':edge)
    for(const dir of [-1,1])b(x+dir*(space*.5+.015),top*.5+.096,.309,.065,top-.04,.206,frame)
    if(entry){
      b(x,top*.5+.092,.283,.063,top-.047,.132,frame)
      if(!low){
        for(const dir of [-1,1])b(x+dir*.103,1.18,.363,.034,.423,.054,wood?brass:'#c1b5a0')
        b(x,.171,.419,space+.086,.053,.515,'#b4a599')
      }
    }else if(!low&&!corner){
      b(x,top-.285,.369,space,.059,.103,frame)
      if(!wood&&space>1.39&&(i+step)%2===0){
        b(x,1.038,.411,space,.057,.254,'#d9c19f')
        for(const dir of [-1,1]){
          const u=x+space*.24*dir
          oval(u,1.08,.431,.161,.022,.131,'#666566')
          oval(u,1.106,.431,.151,.026,.118,'#d28a31')
          oval(u,1.134,.431,.139,.011,.106,dir>0?'#f9dc8e':'#e9c883')
          for(let j=-1;j<=1;j++)oval(u+j*.073,1.15,.431-.034*(j%2),.022,.009,.018,j?'#952b19':'#657038')
        }
      }
    }
    if(!low&&corner&&i===2){
      for(let j=0;j<6;j++)b(x+space*.37,1.55+j*.131,.427,space*.21,.046,.058,'#804e39')
    }
    if(!low&&(retro||wood)){
      for(const sign of [-1,1]){
        b(x+sign*space*.414,1.36,.324,.011,1.107,.014,brass)
        b(x,1.36+sign*.545,.324,space*.825,.013,.014,brass)
      }
    }
  }
  for(const side of [-1,1]){
    const x=side*(w-.144)*.5
    b(x,top*.5+.09,.253,.14,top,.352,wall)
    if(bricked)for(let i=0;i<13;i++)b(x,top-.085-i*.188,.424,i%2?.12:.232,.083,.056,iron)
    if(!low&&wood)for(let j=0;j<4;j++)b(x,.44+j*.52,.443,.143,.038,.062,edge)
  }
  lintel(p,w,top,b,panes,low)
  const canvas=p.shade==='hood'||p.shade==='stripe'
  if(p.shade!=='bare'){
    const tint=p.site===30078?'#b0322c':station?'#d6c1a0':corner?'#bb7856':style==='beiro'?'#3e3533':base
    const length=station?2.116:corner?1.57:canvas?1.241:.866
    const y=top+.032,v=.336+length*.5,end=.336+length
    const pitch=canvas?.177:.022
    b(0,y,v,w,.099,length,tint,pitch)
    b(0,y-length*pitch*.5-.067,end,w,station?.31:corner?.249:.163,.071,tint)
    b(0,y-length*pitch*.5-.152,end+.011,w,.029,.079,edge)
    if(p.shade==='stripe'){
      const m=Math.max(3,Math.round(w/.613)),span=w/m
      for(let j=0;j<m;j++){
        const x=(j+.5)*span-w*.5
        b(x,y+.066,v,span*.389,.023,length,porcelain,pitch)
        if(!low)b(x,top-.146,end+.041,span*.389,.149,.025,porcelain)
      }
    }
    if(station||corner){
      const count=station?4:1
      for(let j=0;j<=count;j++){
        const x=(j/count-.5)*(w-.23)
        b(x,top*.5+.062,end-.19,station?.186:.057,top-.141,station?.175:.062,station?'#d7c4a7':iron)
      }
    }
  }
  if(!low){
    const count=Math.max(2,Math.floor(w/2))
    for(let i=0;i<count;i++){
      const x=(i/(count-1)-.5)*(w-.461)
      if(p.shade==='bare'){
        b(x,top-.052,.52,.054,.059,.51,iron)
        b(x,top-.151,.738,.037,.178,.036,iron)
        oval(x,top-.244,.738,.11,.085,.103,iron)
        oval(x,top-.305,.738,.094,.047,.085,'#ffe5a6')
      }else oval(x,top-.084,.75,.084,.023,.084,'#ffe7b0')
    }
  }
}
