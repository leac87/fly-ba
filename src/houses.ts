import {individualHouse} from './devoto-fachadas.ts'
import {cornerHouse} from './corner-houses.ts'
import type {Access} from './curb-access.ts'
import type {Finish} from './displays'
import {frontGarden,type Plant} from './front-garden.ts'
import {villaColors,villaTrim} from './villa-trim.ts'
import {devotoHouse,devotoFinish,gardenElevation} from './devoto-gardens.ts'
export type Box=(u:number,y:number,v:number,w:number,h:number,d:number,color:string,rx?:number,rz?:number)=>void
export type Panel=(u:number,y:number,v:number,w:number,h:number,finish:Finish,alt?:boolean)=>void
export type Tag=(u:number,y:number,v:number,width:number,height:number,label:string,theme:string,ink:string)=>void
export type Context={access:Access;x:number;z:number;dx:number;dz:number;home:number;wall:number;yard?:number;plant?:Plant;aerial?:boolean;villa?:string;lot?:string;low?:boolean;surface?:number}
type Style='portico'|'patio'|'chalet'|'hall'|'bandas'|'ladrillo'|'mosaico'|'jardin'
export function houseStyle(plan:{style:Style;lobby:boolean},villa?:string):Style{
  if(!villa||plan.style==='jardin'||plan.lobby)return plan.style
  return villa[0]==='c'?'portico':villa[0]==='t'?'chalet':
    villa[0]==='p'?'patio':villa[1]==='r'?'ladrillo':'bandas'
}

// Use the same floor-pitch test as the walls. The cadastral height at
// the pavement may refer to a short annex of a taller apartment building.
export function homePlan(flags:number,home:number,wall:number,width:number,corner:number,variation:number){
  const multi=!!(flags&2),floors=flags>>5,garages=flags>>2&7
  const protectedSite=(home&3)===2,review=!!(home&3)
  const pitch=floors?wall/floors:0
  const typical=protectedSite?3.89:multi?2.91:3.22
  const levels=pitch>=2.59&&pitch<=4.65?floors:Math.max(1,Math.round(wall/typical))
  const h=wall?Math.min(4.22,Math.max(Math.min(2.55,wall-.07),wall/levels-.02)):2.62
  const lobby=multi&&floors>=4
  // Upper two bits specify a return, a garage-only return or an
  // independent street entrance sharing the main garage.
  const role=home>>3,secondary=role===1||role===2
  const gate=role===1||role===3||corner||width<4.12?0:Math.min(garages>1?5.12:garages?2.96:0,width-1.94)
  const tiled=!!(home&4)
  let style:Style
  if(!wall)style='jardin'
  else if(protectedSite&&(!lobby||floors<=8))style='portico'
  else if(lobby)style='hall'
  else if(tiled&&(garages||!multi||variation<.5))style='chalet'
  else if(review&&floors<=3&&variation<.74)style=variation<.31&&h>2.96?'portico':'patio'
  else if(multi&&floors<4&&!garages&&variation<.37)style='patio'
  else if(variation<.38)style='ladrillo'
  else if(variation<.68)style='mosaico'
  else style='bandas'
  return {style,gate,h,lobby,multi,protectedSite,secondary}
}

const palette=['#c8ad97','#ddd5bf','#c8957d','#e6decb','#d8c6a4','#b5bfc1','#e6d7bd','#b69f8d','#bbc5be']
export function streetPaint(draw:number){
  return palette[Math.floor(draw*palette.length)]
}

// Resolve the same swatch before the two render paths start drawing
// different geometry. Preserve the draw order of the existing doors.
export function houseMaterials(x:number,z:number,style:Style,lobby:boolean,villa:string|undefined,paint:string,rand:()=>number){
  const classic=style==='portico',patio=style==='patio',tiled=style==='chalet'
  const phase=(Math.imul(Math.round(x*4),16777619)^Math.imul(Math.round(z*4),982451653))>>>0
  const alt=rand()<.5
  const pick=(colors:string[])=>colors[Math.floor(rand()*colors.length)]
  const metal=pick(['#263432','#343535','#474139','#28333b','#30302d'])
  const stone=classic?'#b9a78c':patio?'#9d8e77':lobby?'#777674':alt?'#857972':'#976f58'
  const trim=classic||patio?pick(['#e8d8bd','#ded9c9','#e2cdae']):lobby?'#bcb3a6':alt?'#efe4d1':'#d4cabc'
  const color=villa?villaColors[villa[1]]:classic?'#cbb69b':tiled?['#e8dec5','#efeadd','#c99c80','#e3d2b3'][phase>>8&3]:patio?pick(['#bcc7bd','#b0b7b2','#c59479','#d5ba93','#e3d3b5','#adbfca']):paint
  return {phase,alt,metal,stone,trim,color}
}

export function house(w:number,door:number,flags:number,paint:string,corner:number,rand:()=>number,
  box:Box,panel:Panel,tag:Tag,site:Context){
  if(w<1.05)return
  const {access,x,z,dx,dz,home,wall}=site
  if(cornerHouse(site,w,door,box,panel,tag))return
  const plan=homePlan(flags,home,wall,w,corner,rand())
  const {gate,h,lobby,multi,protectedSite,secondary}=plan
  const villa=site.villa
  const studied=site.lot&&devotoHouse(site.lot,x,z)||undefined
  if(studied&&individualHouse(studied,w,door,site,box,panel,tag))return
  const style=studied?(studied.features.includes('cornice')?'portico':
    studied.features.includes('hip')||studied.features.includes('tile')?'chalet':
    studied.finish==='brick'||studied.finish==='red'?'ladrillo':
    studied.features.includes('mosaic')?'mosaico':'bandas'):houseStyle(plan,villa)
  if(h<1.86)return
  const classic=style==='portico',patio=style==='patio',tiled=style==='chalet'
  const garden=style==='jardin',band=style==='bandas',mosaic=style==='mosaico'
  // The survey says how many homes and garage bays share a facade. For
  // details it doesn't record, keep a stable finish that survives revisits.
  const finish=houseMaterials(x,z,style,lobby,villa,paint,rand)
  const {phase,alt}=finish
  const {metal,stone,trim,color}=studied?devotoFinish(studied):finish
  const lightwork=!lobby&&!classic&&phase%7<2
  const glassGate=!classic&&!patio&&!lobby&&gate>2.27&&(phase>>5&7)===1
  const pale=phase&64?'#e5ded1':'#c6c8bd'
  const border=w*.5
  const dw=Math.min(gate?w-gate-.93:w-.38,lobby?2.14:garden?1.06:classic?1.35:1.02+rand()*.21)
  const dh=Math.min(h-.36,lobby?2.77:classic?3.24:patio?2.79:2.28+rand()*.18)
  const central=studied?!gate&&!studied.side:!garden&&!gate&&w>=6.54&&(lobby||classic&&rand()<.33||!classic&&(phase>>8&7)<(multi?2:3))
  const entry=central?0:-border+dw*.5+Math.min(.46,(w-dw)*.28)
  const garage=border-gate*.5-.21
  const preferred=studied?.side?studied.side*(gate?1:-1):rand()<.51?1:-1
  const side=access.along(x,z,dx,dz,secondary?0:entry,garage,gate,preferred)
  const block:Box=(u,y,v,width,height,d,t,rx=0,rz=0)=>box(side*u,y,v,width,height,d,t,rx,side*rz)
  const face:Panel=(u,y,v,width,height,t,second=alt)=>panel(side*u,y,v,width,height,t,second)
  const plate=(u:number,y:number,v:number)=>{
    if(!door||corner||w<1.94)return
    if(site.yard&&site.yard>=2.1&&!secondary){
      // Keep the number readable on the pedestrian gate across the garden.
      u=entry-.071
      y=1.226
      v=site.yard+.057
    }
    block(u,y,v-.02,.374,.208,.082,metal)
    tag(side*u,y,v+.027,.356,.192,String(door),classic?'#20384c':'#192f40','#fff5df')
  }
  const coating=(left:number,right:number,y:number,tall:number,v:number,finish:Finish,pitch=4)=>{
    const span=right-left
    if(span<.16||tall<.12)return
    const n=Math.ceil(span/pitch)
    for(let i=0;i<n;i++)face(left+span*(i+.5)/n,y,v,span/n,tall,finish)
  }
  const intercom=(u:number,v:number)=>{
    if(lobby||multi){
      const high=lobby?.548:.339,wide=lobby?.243:.178
      block(u,1.42,v,wide+.018,high+.012,.067,metal)
      face(u,1.42,v+.042,wide,high,'interfono',!lobby)
    }else{
      block(u,1.42,v,.103,.175,.043,metal)
      block(u,1.42,v+.03,.048,.059,.025,'#b6a480')
    }
  }
  const gateFinish:Finish=studied?(studied.frame==='wood'?'cochera':studied.frame==='iron'?'porton':
    studied.frame==='white'||studied.frame==='aluminium'?'shutter':'listones'):glassGate||classic||patio?'porton':lightwork?'metal':
    (phase>>9&7)===1?'shutter':tiled||style==='ladrillo'?'cochera':'listones'
  const makeGarage=(high:number)=>{
    if(!gate)return
    access.reserve(x+side*garage*dx,z+side*garage*dz,dx,dz,gate)
    block(garage,high*.5+.144,.18,gate,high,.119,metal)
    const bays=gate>4.72?2:1
    for(let i=0;i<bays;i++){
      const center=garage+gate*((i+.5)/bays-.5)
      face(center,high*.5+.144,.249,gate/bays-.082,high-.086,gateFinish,lightwork||alt||i>0)
      if(glassGate){
        for(let j=0;j<=4;j++)block(center+gate/bays*(j/4-.5),high*.5+.144,.283,.064,high,.056,pale)
        for(const y of [.24,.69,high+.095])block(center,y,.283,gate/bays,.079,.058,pale)
      }else if(gateFinish==='metal'){
        block(center,high-.138,.269,gate/bays-.17,.264,.029,'#394749')
        for(let j=-3;j<=3;j++)block(center+j*gate/bays*.123,high-.138,.29,.038,.266,.049,pale)
      }
    }
    block(garage,high+.166,.264,gate+.13,.117,.31,stone)
    block(garage,.145,.343,gate,.069,.67,'#a39789')
  }
  if(garden){
    // A fence keeps the setback open. Never fill it with an invented house.
    const left=secondary?-border+.101:entry+dw*.5+.14,right=border-gate-.31
    for(const at of secondary?[left,border-.101]:[-border+.101,left,border-.101]){
      block(at,1.23,.045,.208,2.33,.263,color)
      block(at,2.414,.045,.271,.11,.335,trim)
    }
    if(!secondary){
      block(entry,1.21,.073,dw,2.15,.118,metal)
      face(entry,1.21,.145,dw-.064,2.08,alt?'pasillo':'vidrio')
      plate(entry,1.785,.159)
    }
    makeGarage(2.14)
    const span=right-left-.09
    if(span>.25){
      const u=(right+left+.09)*.5
      const base=alt?.59:.91
      block(u,base*.5+.121,0,span,base,.249,color)
      coating(left+.09,right,base*.5+.13,base-.03,.132,alt?'laja':'brick')
      for(const y of [base+.123,2.17])block(u,y,.061,span,.074,.118,metal)
      const n=Math.min(66,Math.round(span/.189))
      for(let i=0;i<n;i++)block(u+span*((i+.5)/n-.5),1.18+base*.5,.048,.036,2.13-base,.04,metal)
    }
    return
  }
  block(0,h*.5,.043,w,h-.024,.183,color)
  if(studied?(studied.finish==='brick'||studied.finish==='red'):villa&&villa[1]==='r'){
    coating(-border,border,h*.5,h-.042,.142,'brick')
  }else if(!studied&&!villa&&(classic||lobby||style==='ladrillo'||tiled&&(phase>>8&3)===2)){
    coating(-border,border,h*.5,h-.042,.142,classic?'simil':lobby?'tiles':'brick')
  }
  const base=classic?.73:patio?.61:mosaic?.92:band?.41:.53
  block(0,base*.5+.11,.155,w,base,.066,stone)
  coating(-border,border,base*.5+.11,base-.042,.196,mosaic?'venecitas':classic?'simil':tiled?'laja':'stone',mosaic?1.54:3.82)
  block(0,h-.079,.236,w,.156,.412,trim)
  if(classic||patio){
    block(0,h-.194,.179,w,.073,.331,stone)
    if(classic){
      for(const edge of [-1,1]){
        const u=edge*(border-.123)
        block(u,h*.5,.223,.211,h-.116,.176,trim)
        for(const y of [.41,h-.328])block(u,y,.237,.27,.235,.247,stone)
      }
      if(w>4.7)for(let i=0;i<Math.floor(w/.59);i++){
        const u=(i+.5)*w/Math.floor(w/.59)-border
        block(u,h-.232,.315,.118,.157,.149,trim)
      }
    }
  }else if(tiled&&!studied){
    // The vertical fascia carries the rounded ends of the pantiles.
    block(0,h-.225,.391,w,.142,.721,'#704233',.23)
    coating(-border,border,h-.184,.223,.764,'tejas',2.15)
    block(0,h-.34,.723,w,.062,.112,metal)
  }else if(band||lobby){
    block(0,h-.202,.419,w,.122,.793,metal)
    block(0,h-.153,.819,w,.106,.049,trim)
  }
  if(secondary){
    makeGarage(Math.min(h-.414,lobby?2.53:2.27))
    windows(-border+.221,border-gate-(gate?.391:.221))
    return
  }
  const doorStyle:Finish=lobby?'porter':classic?'zaguan':band?'vidrio':tiled?'tablero':
    patio?alt?'zaguan':'pasillo':multi&&rand()<.65?'pasillo':mosaic?'vidrio':'tablero'
  const top=dh+.144
  block(entry,dh*.5+.144,.187,dw,dh,.07,metal)
  face(entry,dh*.5+.144,.236,dw-.095,dh-.084,doorStyle)
  block(entry,.162,.334,dw+.202,.094,.644,trim)
  for(const d of [-1,1]){
    const u=entry+d*(dw*.5+.041)
    block(u,dh*.5+.143,.251,.109,dh+.015,.229,classic||patio?trim:stone)
    if(lobby||classic||d===1){
      const grab=lobby?.105:classic?.078:dw*.311
      block(entry+d*grab,1.24,.286,.046,lobby?.973:classic?.443:.226,.079,lobby?'#c6c3b6':'#b8a37a')
    }
  }
  block(entry,top+.044,.246,dw+.274,.123,.286,trim)
  if((classic||patio)&&dw>1&&dh>2.16){
    // Fan of iron muntins across the transom. The outer frame ends
    // inside the door jambs, even on a narrow PH entrance.
    const r=Math.min(.329,dw*.32)
    const foot=top-r-.096
    block(entry,foot,.292,dw-.093,.067,.081,metal)
    for(let i=-3;i<=3;i++){
      const t=i*Math.PI/8
      block(entry+Math.sin(t)*r*.5,foot+Math.cos(t)*r*.5,.296,.023,r,.034,metal,0,-t)
    }
    for(let i=-4;i<4;i++){
      const t=(i+.5)*Math.PI/8
      block(entry+Math.sin(t)*r,foot+Math.cos(t)*r,.3,r*.412,.031,.042,metal,0,-t)
    }
    block(entry,foot+.025,.322,.087,.082,.04,'#ba9860')
  }else if(lobby&&dw>1.5){
    // Timber soffit and recessed downlights inside the existing canopy.
    for(let k=-2;k<=2;k++)block(entry,h-.276,.537+k*.106,dw+.14,.032,.091,k%2?'#945d41':'#b08256')
    for(const sign of [-1,1])block(entry+sign*dw*.321,h-.298,.595,.158,.019,.134,'#ffe7b2')
  }
  if(!classic&&!band&&!lobby&&!tiled&&w>3.25&&top<h-.19&&(central||phase%4===1)){
    // Shallow folded awning with a rolled edge and two wall brackets.
    const span=dw+Math.min(.57,entry*2+w-dw-.091)
    block(entry,top+.042,.534,span,.067,.852,alt?stone:pale,.243)
    block(entry,top-.058,.938,span,.074,.06,metal)
    for(const sign of [-1,1])block(entry+sign*span*.421,top-.191,.481,.043,.053,.633,metal,-.624)
  }
  const info=entry+dw*.5+.32
  if(info<border-.19&&(!gate||info<garage-gate*.5-.177)){
    plate(info,Math.min(1.92,h-.29),.177)
    intercom(info,.171)
  }else plate(entry,Math.min(1.81,h-.34),.255)
  makeGarage(Math.min(h-.414,lobby?2.53:2.27))

  const gardenPlant=site.plant
  if(studied)gardenElevation(studied,w,h,entry,dw,gate,garage,block,face,
    gardenPlant?(u,y,v,r,t,d,col)=>gardenPlant(side*u,y,v,r,t,d,col):undefined,!!site.low)
  if(villa&&!corner&&w>=3.11) villaTrim(villa,w,h,gate,garage,entry,dw,top,block,
    gardenPlant?(u,y,v,r,t,d,col)=>gardenPlant(side*u,y,v,r,t,d,col):undefined,face)

  if(site.yard&&site.plant&&!corner){
    const plant=site.plant
    access.garden(x,z,dx,dz,w,site.yard)
    frontGarden(site.yard,w,entry,dw,garage,gate,metal,trim,stone,block,
      (u,y,v,r,t,d,col)=>plant(side*u,y,v,r,t,d,col),phase/4294967296,classic,lobby,face,
      site.surface,side,!!(site.low||site.aerial),!!studied,studied?.features.some(f=>f==='garden'||f==='vine'))
    if(gate)access.reserve(x+side*garage*dx-site.yard*dz,z+side*garage*dz+site.yard*dx,dx,dz,gate)
  }

  function windows(left:number,right:number){
    const span=right-left
    if(span<.687)return
    const n=Math.max(1,Math.round(span/(classic?2.48:band?3.73:2.95)))
    const pitch=span/n
    const wh=Math.min(lobby?2.53:classic?2.28:patio?1.89:1.49,h-(lobby?.57:classic?.99:1.18))
    const low=lobby?.243:classic?.626:patio?.787:Math.min(base+.33,h-wh-.354)
    const sy=low+wh*.5
    for(let i=0;i<n;i++){
      const u=left+(i+.5)*pitch
      const width=Math.min(pitch-(lobby?.089:Math.min(.49,pitch*.24)),classic?1.43:patio?1.73:band?3.32:2.77)
      const finish:Finish=lobby?'hall-glass':classic&&protectedSite&&i%2===1?'vitral':
        classic||patio?'postigos':band?'cortina':'persiana'
      block(u,sy,.213,width,wh,.099,metal)
      face(u,sy,.274,width-.109,wh-.098,finish,lobby?alt:i%2===0?alt:!alt)
      block(u,low,.288,width+.18,.115,.406,trim)
      if(lobby){
        block(u,sy,.303,.041,wh,.062,metal)
        if(width>1.35&&wh>1.72){
          // Screen one side of the hall, leaving the glass and entry clear.
          const edge=(i%2?-1:1)*(width/2-.13)
          for(let j=0;j<4;j++)block(u+edge-(i%2?-1:1)*j*.137,sy,.374,.049,wh-.112,.146,
            phase&32?'#a26e4f':'#525853')
          block(u,low+.233,.489,width-.14,.382,.328,stone)
          block(u,low+.413,.489,width-.106,.061,.372,trim)
          for(let j=-2;j<=2;j++){
            const height=.255+.081*Math.cos(j*3+phase)
            const q=u+width*.167*j
            if(site.plant)site.plant(side*q,low+.43+height*.48,.516,width*.119,height*.876,.172,j%2?'#426747':'#769348')
            else block(q,low+.43+height*.5,.516,width*.183,height,.284,j%2?'#426747':'#769348')
          }
        }
        continue
      }
      if(classic||patio){
        for(const d of [-1,1])block(u+d*(width*.5+.023),sy,.251,.09,wh,.21,trim)
        block(u,low+wh+.054,.315,width+.25,.132,.338,trim)
        if(classic)block(u,low+wh+.061,.434,.156,.244,.157,stone)
      }else if(band)block(u,low+wh,.292,width+.162,.156,.446,trim)
      // Low iron guards with a projecting sill. The transom remains open.
      const guard=wh*(classic?.386:patio&&!lightwork?.607:lightwork?.955:.89)
      const bars=Math.min(13,Math.max(3,Math.floor(width/.192)))
      const iron=lightwork?pale:metal
      if(!classic&&!patio&&(phase>>13&3)===0){
        for(let j=0;j<=6;j++)block(u,low+guard*j/6,.391,width,.041,.054,iron)
        for(const s of [-1,0,1])block(u+s*width*.498,low+guard*.5,.386,.043,guard,.057,iron)
      }else{
        for(let j=0;j<bars;j++)block(u+width*((j+.5)/bars-.5),low+guard*.5,.389,.032,guard,.04,iron)
        block(u,low+guard,.391,width+.079,.051,.071,iron)
        block(u,low+guard*(lightwork?.47:.8),.391,width+.021,.028,.046,iron)
      }
      if(!classic&&width>1.012&&(phase>>15&7)===2){
        const roll=wh*(.42+.18*(i%3))
        block(u,low+wh-roll*.5,.312,width-.052,roll,.035,pale)
        for(let j=.081;j<roll;j+=.081)block(u,low+wh-j,.334,width-.051,.013,.016,'#948e82')
        block(u,low+wh-roll,.335,width-.038,.045,.046,trim)
      }
      // A canvas sunshade with a striped valance. Its two stays end on
      // the wall beside the grille. Keep below the next balcony slab.
      if(!classic&&!tiled&&!corner&&width>1.16&&low+wh>2.37&&h-low-wh>.178&&
        ((phase>>>17)+i)%4===0){
        const fabric=['#356553','#af5947','#46637c','#c48c44'][phase>>>12&3]
        const y=low+wh+.07
        const n=Math.floor(width/.48)*2+1,bay=(width+.12)/n
        for(let k=0;k<n;k++){
          const q=u+bay*(k-(n-1)/2),cloth=k%2?'#f7e8c9':fabric
          block(q,y-.134,.625,bay+.002,.044,.768,cloth,.356)
          block(q,y-.332,.984,bay+.002,k%2?.131:.172,.043,cloth)
        }
        for(const e of [-1,1])block(u+e*(width/2+.046),y-.452,.613,.031,.043,.792,metal,-.432)
      }
      if(width>1.16&&rand()<(site.yard?.29:.53)){
        const pot=rand()<.5?'#b26849':'#82604d'
        block(u,low+.139,.5,width*.66,.187,.199,pot)
        block(u,low+.217,.51,width*.7,.046,.224,'#cb906c')
        for(let k=0;k<5;k++){
          const bx=u+width*(k-2)*.112
          const y=low+.269+rand()*.05,t=.126+rand()*.1,leaf=k%2?'#708e4b':'#405e45'
          if(site.plant){
            site.plant(side*bx,y,.514,width*.093,t*.73,.134,leaf)
            if(k%2===0)site.plant(side*bx,y+t*.57,.556,.083,.071,.078,alt?'#dd535a':'#f1cca6')
          }else block(bx,y,.514,width*.144,t,.141,leaf)
        }
      }
    }
  }
  if(central)windows(-border+.221,entry-dw*.5-.179)
  windows(entry+dw*.5+.579,border-gate-(gate?.391:.221))
}

