import {beds,floorPaint} from './garden-planting.ts'
import {bars,lamp,flowers,type FrontKit,type Bay} from './devoto-vanos.ts'
import type {Context} from './houses.ts'

const iron='#292b2b',brass='#cfb779',rust='#894535',ivory='#ebe6d7'
export function gardenLevel(has:(s:string)=>boolean,depth:number,bay:Bay){
  return bay.isDoor&&depth>=1.82&&(has('steps')||has('stairs'))?(depth>3.2?.758:.451):.161
}

// Work in the same unmirrored frame as the openings. Keep real pathways
// through the planting grid, including separate paths to paired doors.
export function casaGarden(kit:FrontKit,site:Context,w:number,bays:Bay[],number:number){
  const {b,face,tag,plant,low,has,stone,paint,trim}=kit
  const {access,x,z,dx,dz,yard:depth=0,surface=0}=site
  const seed=Math.abs(Math.sin(x*3.1+z*3.797))
  const half=w*.5-.042,gate=depth-.062
  const entries=bays.filter(s=>s.isDoor||s.garage)
  const primary=entries.find(s=>s.isDoor)??entries[0]??bays[0]
  const label=(u:number,v:number,y:number)=>{
    if(low||!number)return
    b(u,y,v,.392,.201,.053,'#202b32')
    tag(u,y,v+.034,.37,.18,String(number),'#212b33','#f2eee1')
  }
  for(const p of entries)if(p.garage){
    const u=p.x
    access.reserve(x+u*dx-depth*dz,z+u*dz+depth*dx,dx,dz,p.span-.154)
  }
  if(!depth){
    label(primary.x+Math.min(.85,primary.span*.419),.526,1.673)
    return
  }
  access.garden(x,z,dx,dz,w,depth)
  b(0,.113,depth*.5,half*2,.141,depth,floorPaint[surface>>18]||'#aea18d')
  const framed=has('brickPiers')||has('piers')||has('pierGarden')
  const ornate=has('cross')||has('baluster')
  const green=has('garden')||has('hedge')||has('vine')||has('bloom')||has('pierGarden')
  const top=has('tallPost')?2.213:framed?2.135:has('clearGate')?1.213:has('low')?.794:has('screens')?1.98:has('whiteGate')?1.33:1.724
  const tint=has('whiteGate')?ivory:has('redGate')?'#793930':has('darkGate')?'#232222':iron
  const wall=has('brickPiers')||has('walls')&&kit.brick?'#ac6249':framed?trim:stone
  const spans=entries.map(p=>{
    const halfSlot=Math.min((p.span-.16)*.5,p.garage?2.635:.665)
    return {p,left:p.x-halfSlot,right:p.x+halfSlot}
  })
  const post=(u:number)=>{
    const size=framed?.276:has('tallPost')?.209:.136
    b(u,top*.5+.14,gate,size,top,.196,framed?wall:tint)
    if(framed){
      b(u,top+.153,gate,size+.087,.11,.291,trim)
      b(u,top+.248,gate,size+.027,.094,.254,stone)
      if(has('brickPiers')&&!low)face(u,.143+top*.5,gate+.103,size-.009,top-.032,'brick')
      if(has('lantern'))lamp(kit,u,top+.451,gate-.092)
    }
  }
  let planted=false
  function sideBed(l:number,r:number){
    const span=r-l,u=(l+r)*.5
    if(span<.17)return
    if(surface)beds(surface,w,depth,1,l+.088,r-.088,b,plant,seed,low)
    if(!has('none')){
      const base=has('walls')?1.174:has('screens')?.19:has('low')?.373:framed?.528:.342
      b(u,.148+base*.5,gate,span,base,.179,wall)
      b(u,base+.15,gate,span,.085,.208,trim)
      if(has('walls')&&span>.49)face(u,.14+base*.5,gate+.098,span-.042,base-.05,kit.brick?'brick':'simil')
      if(span>.26)bars(kit,u,base+.16,gate,span-.097,top-base,tint,ornate)
    }
    if(!green||span<.816||depth<1.38)return
    planted=true
    const d=depth>2.29?.774:.517,v=depth-d
    const width=span-.246
    b(u,.233,v,width,.103,d*1.44,'#688044')
    const count=Math.max(1,Math.ceil(width/.861))
    for(let i=0;i<count;i++){
      const q=u+width*((i+.5)/count-.5),a=Math.min(.493,.54*width/count)
      const r=has('hedge')?.724:.37+.21*Math.sin(i*3.321+seed)
      plant(q,.275+r,v,a,r,d*.61,i%2?'#3b653b':'#4d713d')
      plant(q,.267+r*1.83,v,a*.74,r*.56,d*.52,'#668540')
      if(!low)for(let j=0;j<5;j++){
        plant(q+a*.58*Math.sin(j*4.51),.279+r*(1.33+.612*Math.cos(j)),v+d*.473,.059,.071,.063,
          has('bloom')?'#ca3350':i%2?'#e1907a':'#efe2bf')
      }
    }
    if(depth>3.3&&span>1.54){
      const at=l+.811,t=depth*.447
      b(at,1.238,t,.102,2.151,.112,'#704934')
      for(let i=0;i<4;i++){
        const a=(i%2?1:-1)*.128
        plant(at+a,1.8+i*.332,t-.096*Math.cos(i),.586-i*.084,.662,.594-i*.079,
          ['#38613d','#47703e','#567937','#81994c'][i])
      }
    }
  }
  let last=-half+.036
  if(!has('none')&&(!spans.length||spans[0].left-last>.29))post(last+.062)
  for(const {p,left,right} of spans){
    const u=(left+right)/2,span=right-left
    sideBed(last,left)
    const y=gardenLevel(has,depth,p)
    const stairs=y>.26,steps=stairs?Math.round((y-.18)/.143):0
    const front=stairs?.543+steps*.291:.11
    if(stairs){
      b(u,y*.5,.294,span,y,.588,'#b58169')
      for(let i=0;i<steps;i++){
        const height=y-(i+1)*(y-.202)/(steps+1)
        b(u,height*.5,.694+i*.291,span,height,.294,rust)
        b(u,height,.694+i*.291,span+.017,.045,.302,'#cf8f70')
      }
      for(const dir of [-1,1]){
        const q=u+dir*(span*.5-.038)
        b(q,y+.371,.392,.057,.759,.058,tint)
        b(q,.601,front,.058,.785,.058,tint)
        b(q,(y+.2)*.5+.766,(front+.392)/2,.064,.062,Math.hypot(y-.2,front-.392),tint,Math.atan2(y-.2,front-.392))
      }
    }
    const n=Math.max(1,Math.ceil((depth-front)/.602))
    const length=(depth-front)/n
    for(let i=0;i<n;i++){
      const v=front+(i+.5)*length
      if(p.garage&&has('garden')&&span>1.6){
        for(const side of [-1,1])b(u+side*span*.31,.198,v,span*.291,.053,length-.024,'#c2b8ac')
      }else b(u,.202,v,span,.058,length-.019,stairs?'#bd806a':'#c1b3a0')
    }
    if(!has('none')){
      post(left)
      if(has('screens')){
        b(u,top*.5+.14,gate,span,top,.116,tint)
        face(u,top*.5+.147,gate+.061,span-.075,top-.092,'listones')
      }else{
        bars(kit,u,.196,gate,span,top-.047,tint,has('cross'))
        if(p.garage)b(u,top*.5+.16,gate,.074,top,.093,tint)
        if(has('spear')&&!low&&top>1.2){
          const n=Math.round(span/.152)
          for(let i=1;i<n;i++)b(left+i*span/n,top+.18,gate,.061,.073,.039,tint,0,.785)
        }
      }
      if(p.isDoor)b(right-.162,1.06,gate+.062,.163,.035,.036,brass)
      if(!framed||!spans.some(s=>s.left>right&&s.left-right<.352))post(right)
    }
    last=right
  }
  sideBed(last,half-.036)
  if(!has('none')&&half-last>.29)post(half-.099)
  for(const sign of [-1,1]){
    const boundary=green||framed?.828:.513
    b(sign*(half-.026),.164+boundary/2,depth*.5,.094,boundary,depth,wall)
    b(sign*(half-.026),.166+boundary,depth*.5,.128,.066,depth,trim)
  }
  if(green&&!planted)flowers(kit,half-.285,.531,depth*.6,.438)
  if(has('none'))label(primary.x+primary.span*.41,.526,1.673)
  else{
    const pier=spans.find(q=>q.p===primary)?.right??half
    const u=Math.min(half-.188,pier)
    b(u,1.18,gate+.124,.243,.312,.09,tint)
    if(!low)face(u,1.18,gate+.175,.207,.258,'interfono')
    label(u,gate+.156,1.522)
  }
}
