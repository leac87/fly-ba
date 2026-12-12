import type * as T from 'three'
import type {Front} from './atlas.ts'
import type {Batch} from './shapes.ts'
import {axis,half,lip,saltaIron,shoulder} from './salta-iron.ts'
import {saltaPanels} from './salta-art.ts'

export const saltaLot='12-051-017'
const ivory='#f0e7d7',cream='#e5d9c6',stone='#c5b9a6',shade='#84796c'
const iron='#302d30',wood='#80432c',frame='#efeade',green='#9ab174'
const sides=[-1,1]
const first=3.94
const framePosts=[-half,-shoulder,-1.41,0,1.41,shoulder,half]
const railBends=[-half,-shoulder,-2.2,-1.41,-.84,0,.84,1.41,2.2,shoulder,half]

// June 2024, facing east from Salta. Left to right as seen from the
// street. Blind positions and furnishings behind the screens are estimates.
// Heights of the roller blinds are fractions of the opening covered.
type Pot=[number,number,string,number]
type Storey={blinds:[number,number],side:string,pots:Pot[]}
const levels:Storey[]=[
  {blinds:[1,1],side:'#605752',pots:[[-3.02,.21,'#815642',.28],[.35,.16,'#79523d',.22],[3.71,.19,'#967954',.43]]},
  {blinds:[.27,.63],side:'#c2bcb2',pots:[[-2.74,.31,'#e4ded2',.67],[-.23,.24,'#886649',.65]]},
  {blinds:[1,.8],side:'#4c5961',pots:[[-.33,.12,'#a1583b',.16],[-.03,.1,'#884d61',0],[.44,.185,'#b45d3e',0],[.92,.13,'#56477b',.08],[2.68,.14,'#725a45',.3]]},
  {blinds:[.83,.94],side:'#a7b2b0',pots:[[-3.07,.19,'#a55237',.43],[2.36,.18,'#4b4740',.35],[2.75,.15,'#76523c',.4],[3.07,.21,'#604d43',.64]]},
  {blinds:[.38,.58],side:'#425466',pots:[]},
  {blinds:[.09,.25],side:'#a0afbc',pots:[]},
  {blinds:[.47,.16],side:'#51595c',pots:[]}
]

// The street edge in the footprint runs from (-797,5434) to (-798,5473)
// in quarter metres. The directory pin rounds its midpoint to (-798,5454).
export function saltaFacade(batch:Batch,row:Front,parent?:T.Group,air=false){
  const x=row[0]/4+.125,z=row[1]/4-.125,a=row[2]/1000,w=row[3]/4-.05,h=row[8]/4
  const c=Math.cos(a),s=Math.sin(a),pitch=(h-first)/levels.length
  const X=(u:number,v:number)=>x+c*u+s*v,Z=(u:number,v:number)=>z-s*u+c*v
  function box(u:number,y:number,v:number,W:number,H:number,D:number,tint:string,rz=0,turn=0){
    batch.box(X(u,v),y,Z(u,v),W,H,D,tint,a+turn,0,rz)
  }
  function oval(u:number,y:number,v:number,r:number,t:number,d:number,tint:string,angle=0){
    batch.oval(X(u,v),y,Z(u,v),r,t,d,tint,a,undefined,0,angle)
  }
  // Fit straight segments between adjacent points of a bowed front.
  function segment(l:number,r:number,y:number,v:number,end:number,H:number,D:number,tint:string){
    box((l+r)/2,y,(v+end)/2,Math.hypot(r-l,end-v)+.003,H,D,tint,0,Math.atan2(v-end,r-l))
  }
  const ironwork=saltaIron()
  function slab(y:number,color:string){
    for(const [key,tint] of [['slab',ivory],['bead','#b0a492'],['rail',color]] as const){
      if(air&&key!=='slab')continue
      batch.add(ironwork[key],X(axis,0),y,Z(axis,0),1,1,1,tint,a)
    }
  }
  // The full-width masonry terrace is unique to the first floor.
  box(0,first-.16,.706,w-.12,.32,1.44,ivory)
  box(0,first+1.01,1.294,w-.17,.127,.248,stone)
  const {panel,mount}=saltaPanels()
  function compressor(u:number,y:number,depth:number,scale=1){
    const v=.194+depth/2,r=scale*.219
    box(u,y,v,.814*scale,.55*scale,depth,'#d7d3c8')
    if(air)return
    box(u+.285*scale,y+.185*scale,v+depth/2,.158,.052,.018,'#638593')
    const at=u-.132*scale
    oval(at,y,v+depth/2,r,r,.009,'#615f58')
    panel('fan',at-r,at+r,y-r,y+r,.208+depth)
    for(const e of sides){
      box(u+e*.272*scale,y-.305*scale,v,.052,.051,depth+.094,shade)
      box(u+e*.272*scale,y-.176*scale,.258,.052,.364*scale,.053,shade)
    }
    for(let j=0;j<5;j++)box(u+.393*scale,y-.09+j*.044,v,.04,.018,depth*.68,shade)
  }
  function opening(u:number,y:number,W:number,H:number,drop:number,tone:string,grate=false){
    const mid=y+H/2,top=y+H
    box(u,mid,.189,W,H,.04,tone)
    if(air){
      if(drop)box(u,top-H*drop/2,.257,W,H*drop,.036,stone)
      return
    }
    box(u,mid,.153,W+.185,H+.18,.057,shade)
    for(const e of sides){
      box(u+e*(W/2+.05),mid,.225,.1,H+.205,.167,frame)
      box(u+e*(W/2+.122),mid,.181,.045,H+.267,.084,cream)
      if(e<0)box(u+e*W*.232,mid,.211,W*.42,H-.12,.011,'#787a76')
      box(u+e*W*.459,mid,.221,.039,H,.055,stone)
    }
    box(u,mid,.228,.043,H,.065,frame)
    box(u,top+.046,.232,W+.211,.104,.165,ivory)
    box(u,top+.113,.194,W+.279,.045,.131,cream)
    box(u,y-.033,.238,W+.24,.071,.205,stone)
    if(drop){
      const low=top-H*drop
      const width=W-.026
      box(u,(top+low)/2,.257,width,H*drop,.036,cream)
      panel('blind',u-width/2,u+width/2,low,top,.28,.28,0,1,drop)
      box(u,low+.016,.282,width,.035,.042,stone)
    }
    if(grate){
      const bars=Math.floor(W/.119)
      for(let j=1;j<bars;j++)box(u+W*(j/bars-.5),mid,.322,.019,H,.022,frame)
      for(let j=1;j<=4;j++)box(u,y+j*H/5,.323,W,.018,.019,frame)
    }
  }

  function pot([offset,r,tint,height]:Pot,y:number,terrace=false){
    const u=(terrace?0:axis)+offset,v=(terrace?1.12:lip(offset)-.165)-r
    if(air){
      box(u,y+r*.7,v,1.8*r,1.4*r,1.8*r,tint)
      if(height)box(u,y+r*1.4+height*.45,v,1.7*r,height*.9,1.7*r,'#52693c')
      return
    }
    const tube=(alt:number,radius:number,H:number,col:string)=>batch.column(X(u,v),alt,Z(u,v),radius,H,col)
    tube(y+r*.68,r*.89,1.36*r,tint)
    tube(y+r*1.34,r,.25*r,tint)
    tube(y+r*1.475,r*.86,.032,'#49372c')
    if(!height)return
    const base=y+1.47*r
    for(let j=-2;j<=2;j++){
      const length=height*(.51+.39*Math.cos(j*2.76))
      const k=j*r*.46
      box(u+k/2,base+length/2,v,.014,Math.hypot(k,length),.017,'#55603b',-Math.atan2(k,length))
      for(const e of sides)oval(u+k+e*.041,base+length,v+.055*e,.045,.116,.053,e>0?'#728044':'#425d37',-.77*e)
    }
  }

  function railing(y:number,level:number){
    const tint=level===6?'#b5be88':iron
    slab(y,tint)
    if(air){
      // Follow the slab even when the forged scrolls are too small to read.
      for(const [i,u] of railBends.entries()){
        const v=lip(u)-.068
        if(u!==0)box(axis+u,y+.51,v,.061,1.02,.061,tint)
        if(i===0)continue
        const l=railBends[i-1],start=lip(l)-.068
        for(const q of [.105,1.01])segment(axis+l,axis+u,y+q,start,v,.064,.071,tint)
      }
      for(const e of sides){
        box(axis+e*half,y+1.01,.77,.069,.064,lip(half)-.23,tint)
        box(axis+e*half,y+.51,.77,.057,1.02,.057,tint)
        box(axis,y+.55+e*.31,lip(0)-.068,.052,.3,.05,tint)
      }
      for(let j=0;j<8;j++){
        const angle=j*Math.PI/4
        box(axis+.165*Math.sin(angle),y+.55-.165*Math.cos(angle),lip(0)-.068,.143,.052,.05,tint,angle)
      }
      return
    }
    for(const e of sides){
      const end=axis+e*half,d=lip(half)-.068
      box(end,y-.104,(d+.14)/2,.034,.204,d-.015,cream)
      for(const u of [.84,shoulder,half]){
        box(axis+e*u,y+.515,lip(u)-.068,.041,1.029,.043,tint)
        box(axis+e*u,y+.135,lip(u)-.068,.06,.047,.07,shade)
      }
      for(let j=1;j<=12;j++){
        const u=.84+(shoulder-.84)*j/13
        box(axis+e*u,y+.543,lip(u)-.068,.019,.778,.026,tint)
      }
      for(const q of [.076,.931,1.01])box(end,y+q,(d+.173)/2,.046,.038,d-.171,tint)
      for(let j=0;j<8;j++)box(end,y+.54,.235+j*(d-.23)/8,.023,.936,.023,tint)
      if(level===2)box(end-e*.031,y+.53,(d+.173)/2,.033,.891,d-.172,'#9b9c97')
    }
    for(const e of sides)box(axis,y+.54+e*.283,lip(0)-.068,.028,.217,.028,tint)
  }

  function second(y:number){
    const top=y+pitch-.207
    // Grey sheet behind the scrollwork, then a separate green steel cage.
    const sections=air?5:20
    for(let i=-sections;i<sections;i++){
      const l=i*half/sections,r=(i+1)*half/sections
      segment(axis+l,axis+r,y+.534,lip(l)-.136,lip(r)-.136,.878,.029,i<0?'#9b9e9e':'#adaca3')
    }
    for(const [i,u] of framePosts.entries()){
      const v=lip(u)-.086
      box(axis+u,(top+y+1)/2,v,.036,top-y-1,.044,green)
      if(i===0)continue
      const l=framePosts[i-1],start=lip(l)-.086
      for(const q of [y+1.018,y+1.79,top-.025])segment(axis+l,axis+u,q,start,v,.028,.032,green)
      if(air)continue
      panel('wire',axis+l,axis+u,y+1.027,top,start+.011,v+.011,0,(u-l)/2.41)
      for(const t of [.24,.73])box(axis+l+t*(u-l),y+1.764,start+t*(v-start)+.018,.026,.068,.027,iron)
    }
    for(const e of sides){
      const x=axis+e*half,v=lip(half)-.086
      if(!air)panel('wire',x,x,y+1.027,top,.21,v,0,.5)
      for(const q of [y+1.04,y+1.79,top-.025])box(x,q,(v+.19)/2,.035,.027,v-.17,green)
      box(x,(top+y+1)/2,.231,.043,top-y-1,.046,green)
    }
    // A rolled-down green shade on the right sits behind a patchwork of
    // clipped foliage. The open strip at upper left exposes the compressor.
    box(axis+1.542,y+1.659,.973,3.066,1.529,.052,'#597e62')
    box(axis+1.542,y+.907,.986,3.085,.055,.06,'#395446')
    for(const [l,r,low,high,v,end] of [
      [-3.3,-2.23,.83,1.68,1.17,1.058],[-2.19,-1.75,1.36,1.64,1.05,1.081],
      [-1.72,-.97,.97,1.72,1.09,1.18],[-.94,-.19,1.33,1.692,1.187,1.307],
      [-.91,-.13,.98,1.288,1.182,1.294],[-.36,1.16,1.03,2.338,1.317,1.153],
      [1.16,2.16,.98,1.779,1.155,1.086],[2.11,3.28,.95,2.277,1.072,1.175]
    ]){
      if(air)segment(axis+l,axis+r,y+(low+high)/2,v,end,high-low,.035,'#47684a')
      else panel('leaves',axis+l,axis+r,y+low,y+high,v,end)
    }
    if(air)return
    for(const u of [-2.2,-.97,-.26,1.17,2.13]){
      for(let j=0;j<6;j++)oval(axis+u+.043*Math.sin(j*4),y+1.63-.105*j,lip(u)-.217,.039,.073,.035,j%2?'#385f45':'#56815b',Math.sin(j*2))
    }
  }

  function fifth(y:number){
    const top=y+pitch-.206
    for(let j=0;j<6;j++){
      const u=axis+half*(j/2.5-1)
      box(u,(y+1+top)/2,1.215,.032,top-y-1,.061,'#49474b')
      if(j&&!air)panel('wire',u-half/2.5,u,y+1,top,1.209,1.209,0,.55)
    }
    for(const q of [y+1,y+1.71,top-.034])box(axis,q,1.215,half*2,.036,.046,'#49474b')
    box(axis,top-.135,1.092,6.597,.137,.166,'#913c4e')
    box(axis,top-.315,1.067,6.56,.228,.039,'#e5d6bd')
    if(air)return
    for(let i=-11;i<=11;i++)oval(axis+i*.281,top-.415,1.067,.146,.059,.021,cream)
    box(axis,top-.392,1.048,6.55,.023,.053,'#73404b')
    for(const e of sides)box(axis+e*1.628,top-.29,1.104,3.209,.033,.032,shade,e*.075)
  }

  // Full-height stucco, two balcony openings and a narrow independent
  // run of service windows at the right edge of the property.
  box(0,h/2,.01,w,h,.222,ivory)
  for(const e of sides)box(e*(w/2-.074),h/2,.146,.108,h,.107,cream)
  for(const [i,storey] of levels.entries()){
    const level=i+1,y=first+pitch*i
    if(!air)panel('lime',-w/2,w/2,y,y+pitch,.129)
    const main=level===1
    opening(axis-1.51,y+(main?.65:.04),1.54,main?1.417:2.109,storey.blinds[0],'#59676c',main)
    opening(axis+1.54,y+.04,1.733,2.11,storey.blinds[1],'#435860',main)
    opening(3.679,y+.925,.743,1.064,0,storey.side,main)
    if(!air&&i>=2)box(3.65,y+1.447,.249,.731,1.027,.019,storey.side)
    if(!air&&i===5)box(3.65,y+1.447,.281,.036,1.027,.029,frame)
    if(!air&&i>=4){
      box(3.042,y+1.935,.217,.203,.134,.043,shade)
      for(let j=0;j<4;j++)box(3.042,y+1.885+j*.032,.251,.213,.011,.042,cream)
    }
    if(main){
      box(0,y+.133,1.287,w-.165,.281,.211,ivory)
      for(let j=-8;j<=8;j++)box(j*.551,y+.611,1.3,.301,.713,.171,ivory)
      for(const e of sides){
        box(e*4.643,y+.612,1.267,.298,.728,.184,cream)
        for(let j=0;j<3;j++)box(e*4.645,y+.551,.293+.412*j,.17,.942,.233,ivory)
        box(e*4.645,y+1.027,.712,.211,.139,1.382,stone)
      }
      for(let j=0;j<3;j++)box(0,y+.947+j*.066,1.295,w-.164,.047,.278+j*.051,j===1?shade:cream)
      compressor(2.591,y+1.97,.373)
    }else railing(y,level)
    if(level===2){compressor(axis-.171,y+1.981,.323,.88);second(y)}
    if(level===3)compressor(axis+.149,y+2.023,.385,1.07)
    if(level===4)compressor(axis,y+2.081,.368,.912)
    if(level===5){compressor(axis-2.916,y+1.236,.337,.83);fifth(y)}
    if(level===6)compressor(axis+.234,y+2.113,.362,.83)
    for(const p of storey.pots)pot(p,y,main)
  }

  // Two closed shops at 666, then the inset double timber door at 668.
  const granite='#67433c',door=3.48
  box(0,1.556,.06,w,3.092,.185,granite)
  box(-2.778,1.608,.278,3.265,2.81,.185,shade)
  box(.696,1.312,.252,2.575,2.307,.145,'#463e3b')
  box(.696,2.731,.278,2.575,.534,.138,'#a03228')
  box(door,1.557,.204,1.942,2.85,.095,air?wood:'#392d27')
  if(air){
    box(0,h+.057,.279,w,.25,.557,ivory)
    return
  }

  // Exposed service runs, small flues and the stepped coping.
  for(const u of [2.681,4.541,4.601]){
    box(u,first+pitch*3.5,.198,.018,pitch*7,.023,shade)
    for(let j=0;j<14;j++)box(u,first+.531+j*pitch/2,.217,.056,.022,.045,stone)
  }
  for(const i of [1,4,6]){
    const y=first+pitch*i
    for(const e of sides)box(3.604+e*.46,y+.384,.225,.952,.017,.022,shade,e*.165)
  }
  box(2.985,h-2.143,.4,.134,1.131,.157,'#9fa8ac')
  box(2.985,h-1.59,.276,.135,.159,.389,'#858f92')
  for(const [offset,width,tint] of [[-.287,.376,stone],[-.215,.433,ivory],[-.105,.508,cream],[.057,.557,ivory],[.211,.583,stone]] as const)
    box(0,h+offset,width/2,w+.05,.155,width,tint)

  box(0,3.351,.168,w,.654,.314,cream)
  for(const [u,width] of [[-4.635,.431],[-.867,.553],[2.241,.521],[4.571,.484]]){
    box(u,1.541,.333,width,3.037,.51,granite)
    for(let j=1;j<6;j++)box(u,.033+j*.491,.592,width,.009,.015,'#513833')
  }
  panel('shutter',-4.387,-1.157,.173,2.962,.393)
  for(const u of [-4.373,-1.179])box(u,1.582,.446,.087,2.82,.17,iron)
  box(-2.779,3.011,.473,3.28,.079,.191,wood)
  compressor(-4.269,3.342,.565,1.01)
  for(let j=0;j<=6;j++)box(-.57+j*.42,2.716,.383,.04,.587,.082,iron)
  for(const q of [.206,2.436,2.997])box(.697,q,.417,2.578,.076,.082,iron)
  for(const u of [-.519,.451,1.935])box(u,1.332,.411,.062,2.214,.09,iron)
  for(let j=0;j<2;j++)for(let k=0;k<2;k++)panel('grille',-.55+j*1.26,.71+j*1.26,.182+k*1.408,1.59+k*1.408,.467)
  box(door,2.692,.277,1.91,.548,.078,'#776b50')
  for(const e of sides){
    const u=door+e*.454
    box(u,1.31,.298,.901,2.231,.121,wood)
    box(u,1.477,.361,.769,1.686,.042,iron)
    box(u,1.477,.398,.706,1.617,.043,e<0?'#5a4f39':'#4d4942')
    for(let j=0;j<3;j++)panel('grille',u-.355,u+.355,.669+j*.538,1.207+j*.538,.431)
    box(u,1.247,.443,.761,.034,.048,iron)
    box(u,.408,.367,.753,.278,.034,'#643b29')
    box(u,.239,.403,.883,.159,.064,'#89766a')
    box(u+e*.421,1.325,.389,.068,2.281,.058,'#965a36')
  }
  box(door,2.398,.385,1.915,.102,.097,wood)
  box(door-.075,1.228,.464,.065,.281,.083,iron)
  oval(door-.075,1.301,.553,.056,.056,.064,'#b38c53')
  box(door,.157,.463,2.013,.149,.611,stone)
  box(4.526,1.435,.623,.235,.497,.078,iron)
  for(let i=0;i<8;i++)for(const e of sides)box(4.526+e*.048,1.271+i*.045,.667,.062,.023,.021,stone)
  box(door,3.617,.784,.174,.166,.185,iron)
  if(parent)mount(parent,x,batch.foundation??0,z,a)
}
