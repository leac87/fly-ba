import type {Box,Panel,Tag} from './houses.ts'
import type {FrontageStudy,BlockStudy} from './barrio.ts'
import {blockTrim,projection} from './block-trim.ts'
import {bow,riverGate,rowTrim} from './barrio-trim.ts'
import type {Access} from './curb-access.ts'
import {homes,type Bay,type Rail} from './barrio-elevations.ts'

export type Oval=(u:number,y:number,v:number,w:number,h:number,d:number,color:string)=>void
export type Tools={box:Box;panel:Panel;oval:Oval;sign:Tag}
const iron='#2e3130',light='#efe3c7',shadow='#3a3732',bronze='#bf9753'
export function railing(b:Box,x:number,y:number,v:number,w:number,kind:Rail,trim:string){
  if(kind==='bow')return bow(b,x,y,v,w,trim)
  const solid=kind==='solid',metal=kind==='tube'?'#9a9d96':iron,span=Math.min(.84,w*.2)
  b(x,y,v+span*.5,w,.113,span+.1,trim)
  b(x,y-.09,v+span*.45,w-.1,.081,span*.84,'#a39581')
  for(const side of [-1,1]){
    const edge=x+side*(w*.5-.045)
    b(edge,y+.444,v+span*.5,.068,.808,span,solid?trim:metal)
    b(x+side*w*.344,y-.195,v+span*.296,.16,.208,span*.54,trim)
    if(kind==='cast'||kind==='baluster')b(x+side*w*.344,y-.345,v+span*.197,.132,.148,span*.35,trim)
  }
  if(solid)b(x,y+.436,v+span,w,.771,.147,trim)
  else if(kind==='tube'){
    for(let j=0;j<3;j++)b(x,y+.18+j*.224,v+span,w,.043,.054,metal)
    const n=Math.ceil(w/1.3)
    for(let j=1;j<n;j++)b(x+w*(j/n-.5),y+.43,v+span,.04,.777,.051,metal)
  }else{
    const wide=kind==='cut'||kind==='baluster'
    const n=Math.ceil(w/(wide?.245:.146))
    const bar=wide?trim:metal
    b(x,y+.15,v+span,w,wide?.187:.038,wide?.141:.046,bar)
    if(!wide)b(x,y+.616,v+span,w,.031,.052,bar)
    for(let j=0;j<n;j++){
      const u=x+w*((j+.5)/n-.5)
      b(u,y+.466,v+span,wide?.103:.023,.737,wide?.112:.027,bar)
      if(kind==='baluster')for(const d of [-1,1])b(u,y+.465+d*.19,v+span,.154,.147,.15,trim)
      if(kind==='cast'&&j%2)for(const d of [-1,1])b(u,y+.398,v+span+.017,.024,.365,.025,metal,0,d*.46)
    }
  }
  b(x,y+.825,v+span,w+.038,.072,.109,solid||kind==='baluster'||kind==='cut'?trim:metal)
  if(kind==='garden')for(const sign of [-1,1]){
    const u=x+w*.28*sign
    b(u,y+.848,v+span+.104,w*.355,.193,.198,'#97583d')
    for(let j=-3;j<=3;j++)b(u+j*w*.048,y+.959+(j%2)*.057,v+span+.146,w*.062,.182,.164,j%2?'#425833':'#617346')
  }
}

// Each opening is placed independently of neighbouring windows and floor
// repeats. The measured wall remains the collision surface.
export function houseElevation(p:FrontageStudy|BlockStudy,w:number,number:number,access:Access,f:Tools,glass=0){
  const row='profile' in p?p:undefined
  const home=row&&p.id.startsWith('PH')?row:undefined
  if(home?.profile.details.includes('river'))return riverGate(f.box,w,f)
  const n=row?0:+p.id.slice(1),{box:b,panel,oval,sign}=f
  const {skin,wall,trim,joinery:wood,street,up,balconies}=row?.profile??homes[n]
  const h=p.height,levels=row?Math.max(1,Math.round(h/2.92)):2
  const shop=glass>0
  const mid=shop?Math.min(h,glass+1.023):row?h/levels:h*.513
  const start=shop?mid:0
  const pitch=levels>1?(h-mid)/(levels-1):0
  const stone=skin==='stone',t=p.angle*.001,dx=Math.cos(t),dz=-Math.sin(t)
  const at=(percent:number)=>w*(percent/100-.5)
  function plaque(x:number,y:number,v:number,span=.433){
    const size=Math.min(.242,span*.56)
    b(x,y,v-.062,span,size,.166,'#ede1bf')
    sign(x,y,v+.025,span-.023,size-.023,String(number),'#142c40','#fffbee')
    b(x,y-.365,v-.046,.127,.293,.164,'#897969')
    for(let j=0;j<3;j++)b(x,y-.307-j*.061,v+.041,.079,.019,.013,'#ded4ac')
  }
  if(n===27){
    // Renoir is a setback tower. Dress the entrance at the parcel line,
    // leaving the courtyard open behind it.
    for(const side of [-1,1]){
      const u=side*w*.327,span=w*.337
      b(u,.399,-.11,span,.57,.3,'#68615b')
      for(let j=0;j<17;j++)b(u+span*(j-8)/17,1.67,-.08,.04,2.106,.064,iron)
      b(u,2.65,-.08,span,.081,.092,iron)
      b(side*w*.163,1.72,-.28,.36,3.17,.74,'#8a8580')
      b(side*w*.077,1.555,-.295,w*.144,2.77,.081,iron)
      panel(side*w*.077,1.555,-.239,w*.137,2.65,'hall-glass')
      b(side*.14,1.42,-.17,.057,.788,.067,bronze)
      for(let j=0;j<6;j++)oval(u+span*(j-2.5)/6,.712,.242,.321,.446,.347,j%2?'#45653d':'#526f37')
    }
    b(0,3.255,.098,w*.54,.24,2.43,'#333e46')
    b(0,.172,-.366,w*.302,.125,3.08,'#7d7a6e')
    for(const side of [-1,1]){
      b(side*w*.331,.327,.353,w*.326,.314,.472,'#60605d')
      b(side*w*.331,.476,.564,w*.326,.055,.089,'#969489')
      b(side*w*.163,1.64,-.951,.376,3.16,1.11,'#68615b')
      b(side*w*.163,1.713,.115,.256,2.651,.087,'#504e47')
      b(side*w*.163,2.924,.174,.256,.059,.087,'#ffeac5')
    }
    b(0,3.242,1.33,w*.54,.163,.059,'#abaa9c')
    for(let j=-2;j<=2;j++)b(j*.663,3.119,.83,.123,.038,.128,'#fff7d7')
    plaque(w*.164,1.89,.203)
    return
  }
  if(row)blockTrim(row,w,mid,glass,f)
  if(home)rowTrim(home,w,mid,f)
  if(shop&&h-mid<.52)return
  b(0,(h+start)*.5,.082,w,h-start-.026,.21,wall)
  if(skin==='brick'||skin==='tudor'||skin==='tile'){
    const top=n===25||n===42||n===33?mid:h-start
    const k=Math.ceil(w/3.58),l=Math.ceil(top/2.99)
    for(let i=0;i<k;i++)for(let j=0;j<l;j++)panel(w*((i+.5)/k-.5),start+top*(j+.5)/l,.193,w/k,top/l,skin==='tile'?'tiles':'brick',n%2===0)
  }
  if(n===19||n===14)b(0,mid+(h-mid)*.45,.201,w*.69,(h-mid)*.84,.013,trim)
  if(n===38)b(0,mid*.5,.201,w,mid,.017,trim)
  if(stone||skin==='stucco'){
    for(const side of [-1,1])b(side*(w*.5-.088),(h+start)*.5,.225,.163,h-start,.137,trim)
    if(stone){
      for(let y=start+.65;y<mid-.12;y+=.326)b(0,y,.212,w-.19,.014,.031,'#ae9e8c')
      for(let j=0;j<w-.22;j+=.265)b(j-w*.5+.125,h-.26,.26,.134,.155,.232,trim)
    }
  }
  if(!shop)b(0,.309,.22,w,.424,.092,stone?'#907e6b':'#827969')
  b(0,mid,.252,w,.115,.281,trim)
  b(0,h-.11,.233,w,.173,.423,trim)
  b(0,h-.011,.278,w,.071,.51,'#a39989')
  const arch=(x:number,y:number,v:number,r:number,rise:number)=>{
    oval(x,y,v,r,rise,.028,wood)
    for(let j=0;j<16;j++){
      const t=(j+.5)*Math.PI/16
      b(x+Math.cos(t)*r,y+Math.sin(t)*rise,v+.067,
        Math.hypot(Math.sin(t)*r,Math.cos(t)*rise)*.218,.112,.139,trim,0,Math.atan2(-rise*Math.cos(t),r*Math.sin(t)))
    }
    for(let i=-2;i<=2;i++){
      const a=i*Math.PI/6,dx=r*Math.sin(a),dy=rise*Math.cos(a)
      b(x+dx*.5,y+dy*.5,v+.051,.025,Math.hypot(dx,dy),.023,'#ad9873',0,-Math.atan2(dx,dy))
    }
    b(x,y+rise,v+.115,.132,.19,.152,trim)
  }
  let numbered=false
  const opening=([kind,center,width]:Bay,storey:number)=>{
    const upper=storey>0
    const u=at(center),span=w*width/100
    const garage=kind==='garage'||kind==='fold'||kind==='slats'
    const door=kind==='arch'||kind==='wood'||kind==='iron'||kind==='porch'
    const high=door||garage||kind==='french'
    const curved=kind==='arch'||kind==='fan'
    // The short garage annex in Agronomía and projecting porch in
    // Versalles are separate volumes in the municipal footprint layer.
    const floor=upper?mid+pitch*(storey-1):0,level=upper?pitch:mid
    const deep=row?projection(row.id,u,floor+.24):upper?0:n===1&&garage?1.51:n===35&&center>40?1.22:0
    const v=.339+deep
    const low=floor+(high?(upper?.12:.21):level*(kind==='vent'?.63:.301))
    const top=floor+level*(kind==='vent'?.79:curved?.88:.845)
    const rise=curved?Math.min(span*.49,level*.212):0
    const tall=top-low-rise,y=low+tall*.5
    if(kind==='round'){
      oval(u,y,v,span*.5+.105,span*.5+.105,.12,trim)
      oval(u,y,v+.12,span*.5,span*.5,.055,iron)
      for(let j=0;j<4;j++)b(u,y,v+.186,.022,span,.017,bronze,0,j*Math.PI/4)
      return
    }
    if(deep&&!row)b(u,y,deep*.5+.035,span+.12,tall+.31,deep+.15,wall)
    if(curved)arch(u,top-rise,v-.011,span*.5,rise)
    b(u,y,v-.049,span+.08,tall+.047,.169,shadow)
    const finish=kind==='wood'||kind==='arch'?'tablero':kind==='iron'?'zaguan':kind==='porch'?'pasillo':
      kind==='garage'?'cochera':kind==='fold'?'porton':kind==='slats'?'shutter':kind==='blind'?'persiana':
      kind==='shutter'?'postigos':kind==='vent'?'metal':kind==='french'?'vidrio':'cortina'
    const alternate=row?(number+center+storey)%2===1:n%2===1
    panel(u,y,v+.052,span-.049,tall-.033,finish,alternate)
    for(const side of [-1,1]){
      b(u+side*(span*.5+.039),y,v-.018,.094,tall+.083,.212,stone||curved?trim:wood)
      if(!high&&kind!=='vent')b(u+side*.234*span,y,v+.078,.037,tall,.043,wood)
    }
    b(u,low,v,span+.199,.083,.355,trim)
    b(u,top-rise,v+.047,span+.172,.079,.156,curved?wood:trim)
    if(kind==='grille'||kind==='fan'||kind==='iron'){
      const count=Math.ceil(span/.128)
      for(let j=1;j<count;j++)b(u+span*(j/count-.5),y,v+.141,.022,tall,.033,iron)
      for(const dy of [-.31,.32])b(u,y+tall*dy,v+.147,span,.029,.046,iron)
    }
    if(door&&!upper){
      b(u+span*.268,1.186,v+.184,.04,.395,.042,bronze)
      b(u,.193,v+.214,span+.09,.091,.462,'#b8aea0')
      if(!numbered){
        // Find an uninterrupted pier on either side of the actual opening.
        // A few doors only have 40 cm before the next window or garage.
        const clear=(side:number)=>Math.min(w/2-u*side,...street
          .filter(([,c])=>(c-center)*side>0)
          .map(([,c,s])=>Math.abs(at(c)-u)-s*w/200))-span/2
        const left=clear(-1),right=clear(1),side=left>right?-1:1
        const room=Math.max(left,right)
        const signX=u+side*(span*.5+Math.min(.371,room*.5))
        if(room>.391)plaque(signX,1.874,.351+(row?projection(row.id,signX,0):0),Math.min(.433,room-.135))
        else{
          // In a narrow vestibule, place the enamel tablet on the door.
          const size=Math.min(.344,span*.739)
          b(u,1.811,v+.185,size,.185,.045,iron)
          sign(u,1.811,v+.211,size-.012,.174,String(number),'#142c40','#fffbee')
        }
        numbered=true
      }
    }
    if(garage){
      access.reserve(p.x+dx*u-dz*deep,p.z+dz*u+dx*deep,dx,dz,span)
      b(u,.142,v+.144,span,.082,.536,'#938d84')
      if(kind==='fold')for(let j=1;j<4;j++)b(u+span*(j/4-.5),y,v+.095,.037,tall,.06,wood)
    }
    if(n===29&&garage)for(const side of [-1,1])arch(u+side*span*.25,top+.03,v,span*.226,.431)
    if(upper&&((n===42)||(n===14&&center>50)||n===21&&center<50)){
      const width=span+.164
      b(u,top-.12,.667,width,.105,.865,'#196058',.35)
      for(let j=0;j<11;j++){
        const x=u+width*((j+.5)/11-.5),color=n===42&&j%2?'#e9f5e8':'#247c71'
        b(x,top-.061,.695,width/11,.049,.91,color,.35)
        b(x,top-.28,1.101,width/11,.175,.069,color)
      }
    }
  }
  for(const bay of street)opening(bay,0)
  for(let storey=1;storey<levels;storey++){
    const floor=mid+pitch*(storey-1)
    if(storey>1)b(0,floor,.252,w,.116,.292,trim)
    for(const bay of up)opening(bay,storey)
    for(const [x,width,kind] of balconies){
      const u=at(x),depth=row?projection(row.id,u,floor+.24):0
      railing(b,u,floor+.014,.32+depth,w*width/100,kind,trim)
    }
  }
  if(skin==='tudor'||n===21||n===4||n===35){
    const x=at(n===22?17:n===4?42:n===35?64:26),length=w*(n===4?.43:.32),pitch=n===21?.278:.585
    const peak=h+.032+Math.tan(pitch)*length*.5
    for(let j=0;j<18;j++){
      const u=length*((j+.5)/18-.5)
      const height=peak-h-Math.abs(u)*Math.tan(pitch)
      b(x+u,h+height*.5,.213,length/18+.002,height,.45,wall)
    }
    for(const d of [-1,1])b(x+d*length*.25,(h+peak)*.5,.347,length*.52/Math.cos(pitch),.112,.72,wood,0,-d*pitch)
    b(x,h+.37,.469,.083,.73,.116,wood)
    if(skin==='tudor'){
      for(const u of [8,36,66,94])b(at(u),mid*1.5,.345,.081,mid-.15,.174,wood)
      b(0,mid+.125,.302,w,.145,.288,wood)
    }
  }
  if(n===1||n===5||n===35||n===38||n===40){
    const u=at(n===35?69:26),width=w*(n===35?.588:.51),z=n===35?1.543:.655
    b(u,mid+.032,z,width,.144,1.186,'#723f31',.275)
    panel(u,mid-.106,z+.609,width,.248,'tejas',true)
    for(let i=.05;i<width;i+=.194)b(u-width*.5+i,mid+.116,z,.098,.092,1.192,'#b35c3e',.275)
  }
  if(n===4)for(let i=0;i<3;i++)for(let j=-1;j<=1;j++){
    const x=j*.334,y=mid+.495+i*.48
    b(x,y,.301,.252,.304,.125,trim)
    b(x,y,.384,.172,.218,.052,iron)
  }
  if(n===10||n===37)for(let j=0;j<22;j++){
    const u=w*((j+.5)/22-.5)
    b(u,.641,.51,.024,.851,.032,iron)
    if(j%2)oval(u,.838,.518,.071,.074,.021,iron)
  }
}
