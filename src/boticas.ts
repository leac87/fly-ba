import records from './boticas.json' with {type:'json'}
import type {ShopTools} from './barrio-details.ts'
import type {Atlas} from './atlas.ts'
import type {Batch} from './shapes.ts'
import type {Box} from './houses.ts'
import type {Sign} from './fronts.ts'
import type {Displays} from './displays.ts'

export type Botica=typeof records[number]
export const pharmacyFronts=new Map(records.map(p=>[p.site,p]))
export const pharmacyCells=new Map<string,Botica[]>()
for(const p of records){
  const group=pharmacyCells.get(p.cell)??[]
  group.push(p)
  pharmacyCells.set(p.cell,group)
}
export function pharmacyAt(site:number,lot:string){
  const p=pharmacyFronts.get(site)
  return p?.lot===lot?p:undefined
}
// Pick an illustrated public entrance in each barrio. Give priority to
// an independent shop with a matching register entry and a wide window.
export function pharmacyStop(ids:readonly number[]){
  let best=ids[0],score=-1
  for(const id of ids){
    const p=pharmacyFronts.get(id)
    if(!p||p.entry==='side')continue
    if(id===3604)return id
    const value=(p.chain?0:50)+(p.registry?20:0)+Math.min(p.width,10)+p.features.length
    if(value>score){score=value;best=id}
  }
  return best
}
export function pharmacyBays(p:Botica,w:number){
  if(w<2.93)return 1
  if(p.entry==='side')return 2
  if(p.site===24433)return 4
  if(p.entry==='centre')return w<7.612?3:w<10.96?5:7
  return Math.max(2,Math.ceil(w/(p.material==='timber'?2.271:2.77)))
}
export function pharmacyDoor(p:Botica,count:number){
  // Rivera's last bay is a solid panel with the turquoise cross.
  if(p.site===24433)return Math.max(0,count-2)
  return p.entry==='left'?0:p.entry==='right'?count-1:Math.floor(count*.5)
}

// Directory names remain searchable, including spelling in the older
// municipal and community sources. The two V.Q. records face different
// streets of the same corner and have only one public entrance.
const labels:Record<number,string>={
  3604:'Farmacia Joaquín',15060:'Farmacia Ateneo',26461:'Farmacia V.Q. · lateral',
  38142:'Farmacia V.Q.',32789:'Don Antonio',46219:'Farmacia El Ángel'
}
export function shopIdentity(site:number,original:string){
  return labels[site]??original
}
export function pharmacyNote(site:number,note:string){
  if(site===32789)return 'Av. Francisco Beiró 3603 · Don Antonio · Former directory listing for Farmaet'
  if(site===9278)return 'Av. Lope de Vega 3529 · Historical listing, current tenant unverified'
  if(site===26461||site===38142)return 'Av. Lope de Vega 2599 · '+(site===26461?'Side window':'Corner entrance')
  if(site===35968)return 'Fernández de Enciso 3947 · Archive'
  return note
}

const ivory='#eee8da',steel='#afb7b2',bronze='#7a4d39',black='#263439',cream='#e0d4c4'
export function surrounds(p:Botica){
  const wood=p.material==='timber',tile=p.material==='tile',stone=p.material==='stone'
  const trim=wood?bronze:p.material==='brick'?'#ac5d41':stone?'#bbae99':
    tile?'#dcdac8':p.material==='glass'||p.material==='metal'?steel:p.material==='panel'?p.paint:ivory
  return {trim,wood,tile,stone}
}

// Storey-level detail stays below the floor above, except for specific
// elevations where the second-storey window and balcony are part of the study.
function frontage(p:Botica,w:number,top:number,b:Box,detail:boolean){
  const {trim,wood,tile,stone}=surrounds(p)
  const {site,accent,features}=p
  const h=top+1.041
  const finish=site===24433?'#35383a':site===9484?'#213e95':trim
  for(const s of [-1,1]){
    const x=s*(w*.5-.087)
    b(x,h*.5,.383,.171,h,.224,finish)
    b(x,.358,.418,.188,.386,.268,stone||wood?'#87745d':finish)
    if(detail&&(tile||p.material==='brick'||stone)){
      const n=stone?8:tile?14:28
      for(let j=1;j<n;j++)b(x,h*j/n,.503,.164,.017,.022,stone?'#958471':tile?'#a4a292':'#dbc2a4')
    }
  }
  const dentils=features.includes('dentil')
  if(wood||p.material==='letters'||p.material==='brick'||dentils){
    b(0,h,.422,w,.138,.529,finish)
    b(0,h+.097,.396,w,.061,.63,wood?'#a17c58':ivory)
    if(detail&&dentils)for(let x=-w/2+.152;x<w/2-.07;x+=.226)b(x,h-.057,.623,.103,.111,.168,wood?bronze:trim)
  }else if(!p.chain)b(0,h-.026,.498,w,.103,.316,accent)
  if(features.includes('louvre')){
    b(0,top-.114,.397,w-.193,.306,.159,black)
    const n=detail?5:2
    for(let j=0;j<n;j++)b(0,top-.24+j*.271/n,.506,w-.188,.029,.097,steel,-.39)
  }
  if(features.includes('corner')&&w>2.4&&!p.chain)
    for(const s of [-1,1])b(s*(w*.5-.052),top+.508,.533,.089,.911,.128,accent)
  if(features.includes('canvas')||features.includes('visor')){
    const stripe=features.includes('canvas'),depth=site===36223?.702:stripe?1.149:.871
    const tilt=stripe?.242:.031
    const n=detail&&stripe?Math.max(5,Math.round(w/.203)):1
    const lip=top+.027-depth*Math.sin(tilt)
    for(let i=0;i<n;i++){
      const tint=stripe&&i%2===0?site===36223?'#d77445':ivory:stripe?p.paint:finish
      const x=w*((i+.5)/n-.5)
      b(x,(lip+top)*.5,.403+depth*.5,w/n+.004,.092,depth,tint,tilt)
      b(x,lip-.069,.4+depth*.976,w/n+.005,.197,.075,tint)
    }
    if(detail)for(const s of [-1,1])b(s*(w/2-.156),lip-.147,.782,.045,.049,depth*.81,black,-.275)
  }
  if(features.includes('spots')&&detail){
    const n=Math.max(2,Math.floor(w/2.052))
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      b(x,top+1.058,.731,.047,.044,.745,black)
      b(x,top+1.032,1.102,.224,.101,.193,black,-.34)
      b(x,top+.982,1.073,.19,.02,.148,'#fce7b7',-.34)
    }
  }
  if(site===33541||site===8962){
    const x=(w/2-.158)*(site===33541?-1:1),y=top+.522
    for(const dy of [-.145,.145])b(x,y+dy,.807,.063,.052,.67,black)
    b(x,y,1.236,.15,.823,.287,'#225047')
    b(x,y,1.236,.15,.291,.825,'#225047')
    for(const s of [-1,1]){
      b(x+s*.079,y,1.236,.017,.751,.216,'#70db5b')
      b(x+s*.079,y,1.236,.019,.218,.749,'#70db5b')
    }
  }
  if(site===24433){
    // Black two-storey shop on Lincoln, turquoise side cross and light hoods.
    b(0,4.321,.296,w,1.965,.332,'#242c34')
    for(const u of [-.396,-.13,.134]){
      b(w*u,4.342,.47,w*.239,1.641,.064,'#53717e')
      b(w*u,4.345,.577,.059,1.658,.076,'#23343a')
    }
    b(0,5.372,.559,w,.285,1.219,'#232933')
    const x=w*.363
    b(x,1.489,.514,w*.236,2.484,.187,'#303b46')
    b(x,1.26,.654,.193,.861,.092,accent)
    b(x,1.26,.655,.854,.167,.091,accent)
    b(-w*.246,.775,.409,w*.459,.749,.064,accent)
    for(let j=0;j<5;j++)b((j-2)*w*.19,5.21,.842,.201,.054,.217,'#fff2d4')
  }
  if(site===33541||site===35968||site===8845||site===44819){
    const ledge=site===44819?'#d4c3a4':'#c3c3b6'
    const span=w*(site===8845?.471:.827)
    const x=site===8845?-w*.211:0
    b(x,3.791,.543,span,.152,1.139,ledge)
    b(x,3.922,1.069,span,.188,.139,ledge)
    if(detail&&site!==44819){
      const n=Math.max(5,Math.ceil(span/.198))
      for(let j=0;j<=n;j++){
        const t=j/n-.5,curve=site===8845?.246*(1-4*t*t):0
        b(x+t*span,4.303,1.076+curve,.036,.783,.034,black)
        if(site===8845){
          b(x+t*span,4.705,1.076+curve,span/n+.023,.068,.101,black)
          b(x+t*span,3.896,1.051+curve/2,span/n+.023,.205,.18+curve,ledge)
        }
      }
      if(site!==8845)b(x,4.705,1.076,span,.061,.06,black)
    }else b(x,4.175,1.058,span,.647,.159,ledge)
  }
}

export function pharmacyTrim(p:Botica,w:number,top:number,doorX:number,bay:number,f:ShopTools){
  const {box:b,panel}=f
  frontage(p,w,top,b,true)
  const {wood,stone,trim}=surrounds(p)
  const framed=wood||stone||p.features.includes('grille')
  const stiles=p.site===9484?'#2c4095':p.site===14303?'#355d9d':trim
  if((framed||p.street)&&p.entry!=='side'){
    const span=Math.min(2.306,bay-.145)
    for(const s of [-1,1]){
      const x=doorX+s*span*.483
      b(x,top*.495,.405,.068,top-.202,.098,stiles)
      if(wood)b(doorX+s*.11,1.167,.447,.038,.486,.046,'#e6c48b')
    }
    b(doorX,top-.186,.422,span,.171,.166,stiles)
  }
  if(p.features.includes('grille')){
    for(const side of [-1,1])for(let j=0;j<4;j++)b(side*(w*.5-.168-.075*j),top*.5+.074,.481,.022,top-.239,.038,black)
  }
  if(p.site===8845){
    for(const side of [-1,1]){
      const u=side*(w*.5-.469)
      b(u,top*.49,.422,.846,top-.093,.173,'#3d3837')
      panel(u,top*.49,.523,.745,top-.241,'screen')
    }
  }
  if(p.site===24433){
    panel(-1.428,4.352,.599,2.281,1.602,'fragrance')
    panel(1.362,4.352,.599,2.336,1.584,'chemist')
  }
  if(p.site===44819){
    for(const s of [-1,1])b(s*(w*.5-.201),1.358,.471,.211,2.397,.093,'#98573b')
  }
  if(p.site===3604){
    b(0,top-.104,.436,w-.24,.197,.351,'#7b7975')
    b(0,top-.334,.368,w-.207,.316,.116,black)
    for(let i=0;i<21;i++)b(w*(i-10)*.044,top-.337,.443,.019,.297,.041,steel)
  }
}

export function flightPharmacy(b:Batch,atlas:Atlas,p:Botica,brand?:{base:string;ink:string},panes?:Displays):Sign{
  const {x,z,width:w,height}=p,a=p.angle*.001,c=Math.cos(a),s=Math.sin(a)
  const top=Math.max(2.359,Math.min(height===0?2.73:height-1.01,2.64))
  b.foundation=atlas.elevation?.height(x,z)
  const box:Box=(u,y,v,span,h,d,tint,rx,rz)=>b.box(x+u*c+v*s,y,z-u*s+v*c,span,h,d,tint,a,rx,rz)
  if(!height)box(0,(top+1)*.5,-.881,w,top+1,1.87,'#afa292')
  box(0,top*.5,.093,w,top,.217,'#43545a')
  const theme=brand?.base??p.paint,ink=brand?.ink??p.ink
  box(0,top+.511,.39,w,.913,.31,theme)
  const n=pharmacyBays(p,w)
  if(panes){
    panes.foundation=b.foundation
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      const door=i===pharmacyDoor(p,n)&&p.entry!=='side'
      panes.add(x+u*c+.227*s,.141+top*.5,z-u*s+.227*c,a,w/n-.07,top-.154,door?'pharmacy-aisle':'chemist',!!(i%2))
    }
  }
  for(let j=1;j<n;j++)box((j/n-.5)*w,top*.5,.253,.071,top,.103,'#afbbb5')
  frontage(p,w,top,box,false)
  const u=((pharmacyDoor(p,n)+.5)/n-.5)*w
  return {x:x+.56*s,y:top+.51,z:z+.56*c,a,width:Math.min(w-.09,11.5)-.08,h:.91,theme,ink,
    name:p.shop,site:p.site,shopBay:[w,u],brand:p.chain,foundation:b.foundation}
}
