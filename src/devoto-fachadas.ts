import {casaPlans,houseProfile,roofTint} from './devoto-tejados.ts'
import {devotoFinish,type DevotoHome} from './devoto-gardens.ts'
import {facadeBays,arch,bars,flowers,lamp,type FrontKit,type Bay} from './devoto-vanos.ts'
import {casaGarden,gardenLevel} from './devoto-patios.ts'
import {streetEaves} from './devoto-aleros.ts'
import type {Box,Panel,Tag,Context} from './houses.ts'
import type {Finish} from './displays.ts'

const white='#eeebe2',ivory='#e2d6bf',warm='#dabfa0',iron='#232d31',wood='#75412a',dark='#302e30',clay='#974c38'
const paints:Record<string,string>={cream:'#e4d6b9',pale:'#e2ddd2',ivory:'#eae2d4',brick:'#a96146',red:'#964b35',
  white,grey:'#a3a19c',honey:'#e8ce9e',ochre:'#c39c5f',plum:'#983f4e',mint:'#90c5ad',
  blue:'#98b4bd',sage:'#9eab92',rose:'#d8a899',marble:'#c9c4bb',rough:'#b5a896',sandstone:'#c6b495'}
const bandPaint:Record<string,string>={greyTop:'#797b7e',whiteBand:white,paleBand:ivory,creamBand:warm,
  greenBand:'#7b8861',redBand:'#8f493a',plumBand:'#713738',darkBand:'#40474b',brickTop:clay}
const zoom=(kind:string)=>kind==='narrow'||kind==='oculus'?.56:kind==='oriel'?.88:.766

function finishWall(kit:FrontKit,x:number,y:number,v:number,w:number,h:number,kind:Finish){
  const n=Math.ceil(w/(kind==='brick'?4.08:2.827))
  for(let j=0;j<n;j++)kit.face(x+w*((j+.5)/n-.5),y,v,w/n+.004,h,kind,j%2===1)
}
function opening(kit:FrontKit,p:Bay,y:number,h:number,v:number,floor:number,depth:number,i:number){
  const {b,face,has,low,trim,stone,frame}=kit
  const {x,span,kind}=p
  if(kind==='solid')return
  const foot=y+(floor?.13:gardenLevel(has,depth,p))
  const room=h-(foot-y)
  const garage=p.garage,entry=p.isDoor
  const shutters=kind==='shutter'||kind==='wideShutter'
  const fancy=kind==='arch'||kind==='archedDoor'
  const wide=kind==='french'
  const narrow=kind==='narrow'||kind==='oculus'
  const bay=kind==='oriel'
  const full=garage||entry||wide
  const high=has('clerestory')&&!floor
  const approach=garage?.916:entry?.746:zoom(kind)
  const width=Math.min(span-.201,entry?1.686:garage?5.736:4.336,span*approach)
  const height=full?Math.min(room-.232,garage?2.345:entry?2.271:2.166):
    Math.min(high?1.001:shutters?1.391:bay?1.688:1.53,room*.578)
  const bottom=foot+(full?0:Math.min(room-height-.18,high?.591:floor?.685:.797))
  const top=bottom+height,center=bottom+height*.5
  const z=v+(bay?.721:has('centralBay')&&i===1?.505:.295)
  const col=kind==='woodGarage'||kind==='door'?wood:kind==='whiteGarage'?ivory:kind==='ironGarage'?iron:frame
  const finish:Finish=garage?(kind==='woodGarage'?'cochera':kind==='whiteGarage'?'shutter':'porton'):
    entry?(kind==='door'?'tablero':kind==='gate'?'pasillo':kind==='glazed'?'vidrio':'zaguan'):
    fancy?'vitral':shutters?'persiana':wide?'vidrio':bay?'cortina':i%2?'postigos':'window'
  if(kind==='oculus'){
    b(x,center,z,.604,.604,.145,trim,0,Math.PI/4)
    b(x,center,z+.072,.456,.456,.091,dark,0,Math.PI/4)
    return
  }
  const rim=has('whiteTrim')||has('quoins')||has('raised')?white:col
  const deep=z-v-.118
  b(x,center,v+.114+deep/2,width+.121,height+.108,deep,rim)
  face(x,center,z+.014,width-.052,height-.042,finish,(i+floor)%2===1)
  if(!full||wide||entry){
    const lintel=fancy||has('archLintel')&&!floor
    b(x,bottom-.046,z+.047,width+.182,.109,.253,stone)
    if(lintel)arch(kit,x,top-.196,z+.066,width+.113,.357,trim)
    else if(has('sill')||bay||entry)b(x,top+.081,z+.063,width+.184,.113,.231,trim)
  }
  if(!full&&width>1.25&&(!shutters||has('roller'))){
    const n=Math.max(2,Math.round(width/.907))
    for(let j=1;j<n;j++)b(x+width*(j/n-.5),center,z+.048,.054,height,.052,rim)
  }
  if(entry){
    if(!low){
      b(x+width*.286,bottom+.938,z+.076,.044,.281,.067,'#b9a473')
      b(x+width*.286,bottom+1.006,z+.102,.113,.037,.051,'#ebca8e')
      face(x-width/2-.096,bottom+1.219,z+.043,.113,.237,'interfono')
    }
    if(has('lantern')||fancy||kind==='recess')lamp(kit,x+width/2+.109,bottom+1.899,z+.068)
  }else if(garage){
    b(x,bottom+.01,z+.073,width+.105,.055,.313,stone)
    b(x,top+.039,z+.042,width+.128,.098,.202,trim)
    if(!low&&width>2.47)for(let j=-1;j<=1;j++)b(x+j*width*.317,center,z+.039,.032,height,.053,col)
  }else if(kind==='grille'||kind==='wideGrille'||has('grille')||has('shadowBars')){
    bars(kit,x,bottom+.013,z+.077,width,height-.026,has('shadowBars')?white:iron,has('grille'))
    if(!low)b(x,center,z+.091,width,.037,.043,has('shadowBars')?white:iron)
  }
  if((has('juliet')||has('baluster'))&&floor&&width>1.09){
    b(x,bottom-.043,z+.248,width+.242,.116,.635,trim)
    bars(kit,x,bottom,z+.513,width+.087,.794,has('baluster')?ivory:iron,false,has('baluster'))
  }
  if(!entry&&!garage&&has('planter')&&width>1.09&&(!floor||!has('balcony')))flowers(kit,x,bottom+.061,z+.273,width*.85)
  if(!low&&has('air')&&floor&&i%2===0&&span>1.382){
    const q=x+span*.34
    b(q,top-.202,z+.204,.558,.372,.324,'#e4ded1')
    for(let j=-2;j<=2;j++)b(q,top-.199+j*.049,z+.368,.376,.021,.027,'#797b7b')
  }
}

function deck(kit:FrontKit,u:number,y:number,v:number,w:number){
  const {b,frame,has,trim,paint}=kit
  const deep=has('split')?.811:1.029
  const tone=has('whiteBand')||has('baluster')?white:frame
  const front=v+deep+.223
  const n=has('split')?3:1,bay=w/n
  for(let j=0;j<n;j++){
    const x=u+bay*((j+.5)/n-.5),span=bay-.176
    b(x,y-.012,v+.165+deep/2,span+.056,.173,deep+.311,trim)
    if(has('solidRail')||has('split'))b(x,y+.456,front,span,.833,.188,paint)
    else if(has('glassRail')){
      kit.face(x,y+.458,front,span,.774,'vidrio')
      b(x,y+.864,front,span,.073,.112,iron)
    }else bars(kit,x,y+.093,front,span,.833,tone,has('crossTerrace'))
    for(const side of [-1,1]){
      b(x+side*(span/2-.048),y+.479,front-deep*.5,.078,.778,deep,tone)
    }
    if(has('vine')||has('planter'))flowers(kit,x,y+.923,front+.083,span*.879,true)
  }
}

function awning(kit:FrontKit,width:number,h:number){
  const {b,low,has}=kit
  const green=has('greenAwning')||has('shade')
  const paint=green?'#325954':has('archEave')?'#9a492a':kit.trim
  const n=green?2:1
  const depth=green?1.392:1.095,fall=green?.429:.188
  const y=h-.136
  for(let j=0;j<n;j++){
    const x=width*((j+.5)/n-.5),span=width/n-.091
    b(x,y-fall*.5,depth/2+.184,span,.112,Math.hypot(depth,fall),paint,Math.atan2(fall,depth))
    b(x,y-fall-.114,depth+.171,span,.228,.059,paint)
    b(x,y-fall-.224,depth+.195,span,.036,.045,green?'#d8dbb3':kit.trim)
    if(!low){
      const count=Math.floor(span/(green?.307:.163))
      for(let k=0;k<count;k++){
        const q=x+span*((k+.5)/count-.5)
        if(green)b(q,y-fall-.249,depth+.191,.159,.123,.043,paint,0,Math.PI*.25)
        else if(has('archEave'))b(q,y-fall*.5+.064,depth/2+.184,.067,.072,Math.hypot(depth,fall),clay,Math.atan2(fall,depth))
      }
    }
    for(const s of [-1,1])b(x+s*(span*.5-.068),y-fall-.294,depth*.633,.042,.047,depth*1.037,iron,-.431)
  }
}

export function individualHouse(p:DevotoHome,w:number,number:number,site:Context,b:Box,face:Panel,tag:Tag){
  const model=casaPlans.get(p.id)
  if(!model)return false
  const {color,metal,stone,trim}=devotoFinish(p)
  const has=(s:string)=>model.details.includes(s)
  const low=!!site.low,plant=site.plant??(()=>{})
  const paint=paints[model.details.find(s=>paints[s])??'']??color
  const brick=paint===clay||paint===paints.brick||paint===paints.red
  const frame=has('blueTrim')?'#42858e':has('green')?'#365e42':metal
  const kit:FrontKit={b,face,tag,plant,low,has,paint,stone,trim,brick,frame,cap:roofTint(model)}
  const section=houseProfile(p.id),up=section?.up
  const ground=facadeBays(model.ground,w)
  // A carport gate can lead to a paved apron in front of a window.
  // Keep the window on the wall and open only the corresponding fence.
  const paths=ground.map((bay,i)=>model.drive?.includes(i)?{...bay,garage:true}:bay)
  const room=section?.volume,height=room?.height??p.h
  const count=height<4?1:height<7?2:height<10?3:4
  const story=height/count
  const band=model.details.find(s=>bandPaint[s])
  const upper=model.upper.length?model.upper:['shutter','shutter']
  const mansard=has('mansard')&&(count===2||!!up)
  for(let k=0;k<count+(up?1:0);k++){
    const stepped=k>0&&up
    const [center,span,distance,top]=stepped||(k&&room?[0,room.width,room.front,height]:[0,w,0,height])
    const y=k*story,h=stepped?top-p.h:story,v=-distance
    const coated=k&&has('whiteTop')?white:k&&has('paleTop')?warm:paint
    b(center,y+h*.5,v+.078,span-.012,h-.008,.204,coated)
    if(brick&&coated===paint||has('brickBase')&&!k)finishWall(kit,center,y+h*.5,v+.189,span-.021,h-.028,'brick')
    if(has('marble')||has('stoneBase')&&!k)finishWall(kit,center,y+h*.5,v+.192,span-.028,h-.029,'simil')
    if(!k){
      const base=has('highBase')||has('base')||has('darkBase')||has('redBase')||has('greenBase')?.762:.218
      const col=has('greenBase')?'#28513a':has('darkBase')?dark:has('redBase')?clay:stone
      b(0,base*.5+.093,.207,w-.026,base,.056,col)
      if(has('base')||has('highBase'))finishWall(kit,0,base*.5+.084,.242,w-.029,base-.036,'laja')
    }
    if(band||has('stripe')||has('beam')||has('band')){
      const hh=has('greyTop')||has('brickTop')?.614:has('stripe')?.103:.235
      b(center,y+h-hh/2,v+.232,span,hh,.134,band?bandPaint[band]:trim)
    }
    if(has('quoins')||has('plumQuoins')||has('brickPiers')||has('stonePier')){
      for(const side of [-1,1]){
        const x=center+side*(span*.5-.148)
        const col=has('plumQuoins')?'#85384d':has('brickPiers')?clay:has('stonePier')?stone:trim
        b(x,y+h*.5,v+.253,.298,h,.132,col)
        if(!low)for(let j=.132;j<h-.06;j+=.279)b(x,y+j,v+.33,.276,.019,.026,stone)
      }
    }
    if(k&&mansard)continue
    const bays=k?facadeBays(upper,span,center):ground
    bays.forEach((a,i)=>opening(kit,a,y,h,v,k,p.depth,i))
    if(k&&!stepped&&(has('balcony')||has('rail')||has('solidRail')||has('gallery')))deck(kit,center,y,v,span)
    if(k===0&&has('clerestory'))face(-span*.12,h-.325,v+.285,span*.486,.356,'vidrio')
    if(!k&&(has('greenAwning')||has('canopy')||has('archEave')||has('shade')||has('porch')))awning(kit,w,h)
    if(k&&!stepped&&has('vine')&&!has('balcony'))flowers(kit,0,y+.261,v+.575,span*.756,true)
  }
  if(has('lowPlanter')||has('vine')&&count===1)flowers(kit,-w*.237,.582,.66,Math.min(w*.318,2.5),has('vine'))
  if(has('porch')||has('greenAwning')){
    const n=has('greenAwning')?2:1
    for(let i=0;i<=n;i++){
      const x=(w-.289)*(i/n-.5),d=Math.min(1.457,p.depth||.732)
      b(x,story*.46,d,.268,story*.922,.255,brick?clay:trim)
      if(brick)face(x,story*.46,d+.136,.253,story*.921,'brick')
      b(x,story*.801,d,.354,.122,.326,trim)
    }
  }
  const [center,span,distance,top]=up??[0,room?.width??w,room?.front??0,height]
  streetEaves(kit,center,span,top,-distance,section?.roof?.rise??section?.pitch??0)
  casaGarden(kit,site,w,paths,number)
  return true
}
