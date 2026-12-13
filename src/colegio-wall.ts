import {primaryHeading,schoolNames,type Atlas} from './atlas'
import {campusLabels} from './education'
import type {Sign} from './fronts'
import type {Batch} from './shapes'
import type {Kit,Letter} from './school-building'
import type {SchoolPlan} from './education'
import {colegioLayout,type Colegio} from './colegio-plan'
import {devotoCampus} from './colegio-devoto'

export type SchoolKit=Pick<Kit,'block'>&Partial<Omit<Kit,'block'>>
type Inscription={label:string;heading:string;names:string[];number:number}
const iron='#2e3736',ochre='#bf9860',stone='#b5aa98',ivory='#f4eedb',glass='#475963'

// The two streaming passes share the wall plane, openings, parapet, gate
// and projected roofs. Only the street pass has a sheet of painted panels.
export function colegioWall(p:Colegio,plan:SchoolPlan,width:number,kit:SchoolKit,title?:Inscription){
  const {block,face,board}=kit
  const detail=!!face
  const frame=colegioLayout(p,plan,width)
  const {w,h,court,old,step,floors,u,pw,wall,base,trim,sash}=frame
  const {style,site:id,details}=p
  const has=(k:string)=>details.includes(k)
  const brick=style==='brick',band=style==='band'||style==='loggia',arch=style==='arch'
  const roof=style==='gable'||has('tympanum')
  const high=step>3.85
  const doorTop=id===1378?2.18:Math.max(2.07,Math.min(high?3.58:2.54,step-.66))
  const curved=(arch||has('archway'))&&doorTop>2.4
  const xMin=-w/2,xMax=w/2
  const surround=old?.265:.147
  const pier=surround+.096
  const slots:[[number,number],[number,number]]=[[xMin,u-pw*.5-pier],[u+pw*.5+pier,xMax]]
  const clip=(x:number,span:number)=>Math.max(xMin+span/2,Math.min(xMax-span/2,x))
  const low=step*(id===557?.347:old?.213:.25)
  function bars(x:number,y:number,v:number,span:number,height:number,c=iron){
    if(span<.21)return
    const n=Math.min(144,Math.ceil(span/(detail?.154:.462)))
    for(let i=0;i<=n;i++)block(x+span*(i/n-.5),y+height*.5,v,i%10&&detail?.027:.062,height,.055,c)
    for(const k of detail?[.052,.775,.96]:[.96])block(x,y+k*height,v,span+.035,.057,.076,c)
  }
  function fan(x:number,y:number,v:number,r:number,rise:number,c:string){
    const count=detail?18:8
    for(let i=0;i<count;i++){
      const a=(i+.5)*Math.PI/count,dx=Math.cos(a),dy=Math.sin(a)
      const t=Math.atan2(r*dy,rise*dx)
      const len=Math.hypot(r*dy,rise*dx)*Math.PI/count
      block(x+r*dx,y+rise*dy,v,.126,len+.042,.139,c,0,t)
      if(detail&&i%3===0)block(x+r*.51*dx,y+rise*.51*dy,v-.058,Math.hypot(r*dx,rise*dy),.036,.046,sash,0,Math.atan2(rise*dy,r*dx))
    }
    block(x,y+rise,v+.036,.149,.193,.178,ivory)
  }
  function pitched(x:number,y:number,span:number,rise:number,c:string,edge:string){
    const n=detail?26:10
    for(let i=0;i<n;i++){
      const q=(i+.5)/n-.5,t=rise*(1-2*Math.abs(q))
      block(x+q*span,y+t*.5,.096,span/n+.006,t,.323,c)
    }
    for(const s of [-1,1])block(x+s*span*.25,y+rise*.5,.08,Math.hypot(span*.5,rise)+.09,.149,.73,edge,0,-s*Math.atan2(rise,span*.5))
    block(x,y,.202,span,.135,.48,edge)
  }
  function opening(x:number,y:number,span:number,height:number,floor:number,n:number){
    const shutter=has('shutter')||!old&&!roof&&((n*3+floor+id)%7===2)
    const surround=brick?ivory:old?trim:sash
    block(x,y,.225,span+.122,height+.128,.089,surround)
    const pane=shutter?'#b7b2a6':(n+floor+id)%4===0?'#617479':glass
    block(x,y,.277,span,height,.054,pane)
    if(!detail){
      const metal=old?sash:trim
      if(span>1.25)block(x,y,.333,.072,height,.081,metal)
      block(x,y+height*.224,.331,span,.07,.081,metal)
    }
    if(detail){
      const panels=Math.max(1,Math.ceil(span/2.69))
      for(let j=0;j<panels;j++){
        const center=x+((j+.5)/panels-.5)*span
        const finish=style==='screen'?'screen':shutter?'aula-shade':
          old||roof?(id%3?'aula-wood':'aula-tall'):has('grille')&&floor===0?'aula-steel':
          band||brick||floor?'aula-glass':n%3?'aula-steel':'aula-tall'
        face!(center,y,.311,span/panels-.01,height-.012,finish)
        if(j)block(center-span/panels*.5,y,.349,.093,height,.164,surround)
      }
      if(old||span>1.44)block(x,y,.334,.05,height,.064,sash)
      if(old)block(x,y+height*.26,.335,span,.046,.071,sash)
      if(has('grille')&&!floor&&old)bars(x,y-height/2,.403,span,height,sash)
      if(shutter){
        const t=height*(has('shutter')?.75:.39)
        block(x,y+height/2-t*.5,.348,span,t,.058,'#d7d0c1')
        for(let j=.071;j<t;j+=.091)block(x,y+height*.5-j,.384,span,.018,.025,'#9a9387')
      }
    }
    block(x,y-height*.5-.062,.285,span+.186,.114,.304,trim)
    if(old||has('hood')){
      const cap=y+height*.5
      if(arch)fan(x,cap,.306,span*.5,Math.min(height*.19,span*.34),trim)
      else block(x,cap+.105,.272,span+.236,.134,.349,has('hood')?base:trim)
      if(detail)for(const s of [-1,1]){
        block(x+s*(span+.097)/2,y,.252,.108,height+.173,.163,trim)
        block(x+s*span*.38,cap+.012,.317,.128,.154,.17,stone)
      }
    }
    if(has('balcony')&&floor===1){
      block(x,y-height*.5-.119,.484,span+.37,.192,.912,trim)
      bars(x,y-height*.5-.04,.914,span+.32,.882)
      for(const side of [-1,1])block(x+side*(span+.32)*.5,y-height*.5+.81,.603,.06,.062,.66,iron)
    }
  }
  function windows(a:number,b:number,count:number,f:number){
    const length=b-a
    const n=Math.min(Math.max(count,Math.floor(length/(band?7:old?4.2:5.31))),Math.floor(length/(old?1.34:1.08)))
    if(n<1)return
    const gap=length/n
    const span=Math.min(gap-.375,gap*(band?.854:old?.519:brick?.661:.699),band?8.4:old?2.22:4.65)
    const height=Math.min(step*(arch?.421:old?.521:band?.438:.468),band?2.28:3.02)
    const y=step*(f+(arch?.498:band?.568:.536))
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*gap
      opening(x,y,span,height,f,i)
      if((style==='frame'||has('vertical'))&&i)block(a+i*gap,step*(f+.5),.228,.226,step,.351,trim)
      if(style==='order'&&detail&&i){
        const x=a+i*gap
        block(x,step*(f+.5),.269,.29,step-.16,.239,trim)
        for(const k of [.114,.887])block(x,step*(f+k),.313,.426,.163,.304,trim)
      }
    }
  }
  // Keep a view through the gratings at setbacks. A gate on a shared
  // parcel is not evidence of a continuous building on the property line.
  if(!court){
    block(0,h*.5,.069,w,h,.264,wall)
    if(brick&&detail){
      const cols=Math.ceil(w/3.32),rows=Math.ceil(h/3)
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
        face!((i+.5)*w/cols-w/2,(j+.5)*h/rows,.208,w/cols+.002,h/rows+.002,'brick',id%2===1)
    }
    if(!brick&&id!==1378)block(0,low*.5,.171,w,low,.131,base)
    if(old){
      block(0,low,.218,w,.092,.18,trim)
      if(detail)for(let j=low+.28;j<step-.31;j+=.368)
        block(0,j,.205,w,.019,.015,'#a59986')
    }
    for(let f=0;f<floors;f++){
      if(f)windows(xMin+.15,xMax-.15,p.upper||p.left+p.right,f)
      else {
        windows(...slots[0],p.left,0)
        windows(...slots[1],p.right,0)
      }
      const y=(f+1)*step
      if(!brick||f===floors-1)block(0,y-.042,.179,w+.026,old?.21:.128,old?.411:.293,trim)
      if(band)block(0,y-.144,.222,w,.271,.367,base)
      if(old||has('dentils')){
        block(0,y-.283,.203,w,.104,.324,trim)
        if(detail&&has('dentils')){
          const n=Math.min(86,Math.ceil(w/.28))
          for(let j=0;j<n;j++)block(xMin+w*(j+.5)/n,y-.193,.349,.117,.141,.151,trim)
        }
      }
    }
    if(style==='order'||has('wrap')||has('vertical'))for(const s of [-1,1]){
      block(s*(w*.5-.16),h*.5,.18,.31,h,.33,trim)
      if(old)block(s*(w*.5-.16),h-.49,.245,.433,.296,.477,trim)
    }
    if(roof&&id!==1378){
      const span=Math.min(w*.925,Math.max(pw+1.22,w*.46),9)
      pitched(clip(u,span),h,span,Math.min(1.29,span*.234),wall,has('redTile')?'#ad5334':base)
      if(detail&&span>3.25)face!(clip(u,span),h+.393,.271,.427,.482,'coat')
    }
    if(has('redTile')&&id!==1378){
      block(0,h-.127,.464,w,.146,.95,'#a54a2d',.317)
      if(detail)for(let x=xMin+.079;x<xMax;x+=.174)block(x,h-.054,.484,.057,.079,.955,'#bf6941',.317)
    }
    if(has('mural')&&id!==1202&&detail){
      const [a,b]=slots[p.left>=p.right?0:1]
      const n=Math.max(1,Math.round((b-a)/2.43))
      for(let j=0;j<n;j++)if(b-a>.53)face!(a+(j+.5)*(b-a)/n,low*.54,.251,(b-a)/n,low*.8,'school-mural',j%2===0)
    }
  }
  if(court||has('rail')){
    const bottom=court?.47:id===554?.91:.39,top=court?2.47:1.93
    for(const [a,b] of slots){
      const length=b-a
      if(length<.22)continue
      block((a+b)/2,bottom/2,.455,length,bottom,.27,id===554?'#8a493b':base)
      block((a+b)/2,bottom,.489,length,.115,.328,trim)
      bars((a+b)/2,bottom,.472,length,top-bottom)
      const n=Math.max(1,Math.round(length/3.37))
      for(let i=0;i<=n;i++){
        const x=a+.083+(length-.166)*i/n
        block(x,top*.5,.459,.181,top,.285,wall)
        if(detail)block(x,top,.466,.237,.09,.334,trim)
      }
    }
  }
  // A recessed pair of leaves, stone threshold and painted return. The
  // shadow strip also reads at a distance when panels are not streamed.
  const d=court?.46:.326,rise=curved?Math.min(pw*.32,doorTop-2.06):0
  const clear=doorTop-rise
  block(u,clear*.5,d,pw,clear,.156,iron)
  if(!detail&&court){
    block(u,clear*.5,d+.105,.074,clear,.057,base)
    block(u,clear*.726,d+.107,pw,.057,.081,trim)
  }
  const door=old||roof?'academy-door':court||style==='screen'?'screen':
    has('rail')||has('grille')||id===557?'aula-grating':'aula-entrance'
  face?.(u,clear*.5+.032,d+.092,pw-.077,clear-.093,door,has('grille')||has('rail'))
  if(curved)fan(u,clear,d+.109,pw*.5,rise,trim)
  const jamb=old?trim:brick?ivory:style==='frame'?base:wall
  for(const s of [-1,1]){
    const x=u+s*(pw+surround)*.5
    block(x,clear*.5,d,surround,clear,.378,jamb)
    if(detail){
      block(u+s*(pw-.071)*.5,clear*.5,d+.127,.082,clear,.105,sash)
      block(u+s*.088,1.178,d+.153,.042,.398,.039,ochre)
      if(old){
        block(x,clear-.09,d+.048,surround+.095,.163,.432,trim)
        block(x,.33,d+.043,surround+.047,.531,.43,stone)
      }
    }
  }
  if(!curved)block(u,doorTop,d+.033,pw+2*surround,.141,.42,jamb)
  block(u,.102,d+.193,pw+.232,.162,.617,stone)
  if(detail){
    block(u,.189,d+.121,pw+.139,.098,.432,trim)
    if(w>3){
      const x=u+(u>0?-1:1)*(pw/2+.11)
      block(x,1.316,d+.237,.123,.284,.063,iron)
      for(let j=0;j<4;j++)block(x,1.246+j*.043,d+.275,.075,.014,.019,ivory)
    }
  }
  if(has('canopy')||style==='shop'){
    const span=Math.min(w-.09,pw+1.074)
    block(clip(u,span),doorTop-.051,.709,span,.127,1.09,base,.076)
    for(const s of [-1,1])block(u+s*pw*.454,doorTop+.14,.843,.042,.937,.042,sash,-1.123)
  }
  if(has('flag')&&w>3.48){
    const x=u+(u>0?-1:1)*pw*.421,y=doorTop+.527
    block(x,y+.53,1.066,.043,1.621,.043,stone,.774)
    const n=detail?8:3,side=x>0?-1:1
    for(let i=0;i<n;i++){
      const j=(i+.5)/n
      for(const k of [-1,0,1])block(x+side*1.062*j,y+.86-j*.217+k*.211,1.633+.067*Math.sin(j*5),1.079/n,.213,.039,k?'#75b7da':ivory,0,-side*.199)
    }
    if(detail)block(x+side*.531,y+.754,1.716,.093,.093,.03,'#dbae42',0,.785)
  }
  if(has('cross')||has('oculus')){
    const x=clip(u,.75)
    if(has('oculus'))for(let i=0;i<8;i++)block(x,h-.627,.31,.385,.385,.073,iron,0,i*.255)
    if(has('cross')){
      block(x,h+.356,.117,.083,.913,.087,stone)
      block(x,h+.524,.116,.568,.086,.087,stone)
    }
  }
  if(detail&&has('emblem')&&id!==557&&w>3.38){
    const x=clip(u+(u>0?-1:1)*(pw*.5+.55),.55)
    face!(x,2.047,.508,.453,.523,'coat')
  }
  devotoCampus(p,frame,kit,pitched)

  if(!title||!board)return
  const {label,heading,names,number}=title
  const raised=has('lettering')||id===1693
  const mode:Letter=raised?'raised':old?'relief':brick?'ceramic':style==='mural'||id===1378?'paint':has('emblem')?'enamel':'ceramic'
  const signW=id===1378?1.213:Math.min(w-.11,Math.max(pw+.53,Math.min(raised?6.7:5.15,label.length*.163+.74,Math.max(pw+.76,w*.49))))
  const signH=id===1378?.983:Math.min(raised?.843:.67,Math.max(.41,signW/5.76))
  const sy=id===1378?2.12:id===1693?h+.335:id===566?h+.321:raised&&step>3.86?doorTop+.505:doorTop+.102+signH*.5
  const sx=id===1378?w*.5-.665:clip(u,signW),v=id===1202?.811:court?.745:.623
  const light=parseInt(wall.slice(1,3),16)+parseInt(wall.slice(3,5),16)>315
  const bg=mode==='paint'||raised?wall:mode==='enamel'?'#203c58':old?trim:'#eee6d5'
  const ink=mode==='enamel'||raised&&!light?ivory:old?'#513e2d':'#1d3648'
  if(id!==1378)block(sx,sy,v-.082,signW+.049,signH+.04,.134,bg)
  if(id===1693)board(sx,sy,v,signW,signH,'CARDENAL COPELLO',bg,ink,'COLEGIO',mode)
  else board(sx,sy,v,signW,signH,label,bg,ink,heading,mode)
  if(number>0&&w>2.24)board(clip(u+(u>0?-1:1)*(pw*.5+.142),.419),1.78,d+.255,.419,.212,String(number),'#233649',ivory)
  const [a,b]=slots[u>0?0:1]
  if(names.length>1&&b-a>.925){
    const span=Math.min(2.321,b-a-.071),x=u>0?b-span*.5-.041:a+span*.5+.041
    for(let i=1;i<Math.min(5,names.length);i++){
      const y=2.492-.375*i
      block(x,y,.64,span+.028,.344,.062,'#635440')
      board(x,y,.683,span,.321,names[i],'#d2ad76','#32291f','','brass')
    }
  }
}

export function flightSchool(b:Batch,atlas:Atlas,p:Colegio,signs?:Sign[]){
  const plan=atlas.schoolFacades?.[p.site]
  if(!plan)return
  const a=p.a*.001,c=Math.cos(a),s=Math.sin(a),{x,z}=p
  b.foundation=atlas.elevation?.height(x,z)
  const campus=atlas.schools?.[p.site]
  const title=signs?campusLabels(p.site,schoolNames(atlas.places[p.site][3],campus),primaryHeading(campus)):undefined
  colegioWall(p,plan,p.width,{block:(u,y,v,w,h,d,color,rx,rz)=>{
    if(w>0&&h>0)b.box(x+u*c+v*s,y,z-u*s+v*c,w,h,d,color,a,rx,rz)
  },board:(u,y,v,width,h,name,theme,ink,subtitle,letter)=>{
    signs?.push({x:x+u*c+v*s,y,z:z-u*s+v*c,a,width,h,name,theme,ink,subtitle,letter,
      site:p.site,school:true,foundation:b.foundation})
  }},title&&{...title,names:[],number:0})
}
