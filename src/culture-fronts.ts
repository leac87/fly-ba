import type {Batch} from './shapes'
import type {Sign} from './fronts'
import type {PlayArt} from './cartel-art'
import type {Displays} from './displays'
import {housesBySite} from './playhouses'
import {stageSites} from './carteleras'
import {shopStyle} from './shops'
import {mall,teatro,aconcagua,biblioteca,localPoint} from './devoto-culture'

const iron='#29282a',gold='#c59c5f',cream='#fff2d4',slate='#223441'
type Wall={x:number;z:number;a:number}
export function joinery(p:Wall,b:Batch,signs:Sign[],site:number,displays:Displays){
  const point=(u:number,v:number)=>localPoint(p,u,v)
  function box(u:number,y:number,v:number,w:number,h:number,d:number,tone:string,rz=0){
    const {x,z}=point(u,v)
    if(w>0&&h>0)b.box(x,y,z,w,h,d,tone,p.a,0,rz)
  }
  function print(u:number,y:number,v:number,w:number,h:number,art:PlayArt,name='',theme=iron,ink=cream,seed=0,main=false,turn=0){
    const {x,z}=point(u,v)
    signs.push({foundation:b.foundation,site:main?site:undefined,x,y,z,a:p.a+turn,width:w,h,name,theme,ink,art,seed:Math.abs(site+seed)})
  }
  function board(u:number,y:number,v:number,w:number,h:number,art:PlayArt,name:string,bg=iron,ink=cream){
    box(u,y,v-.102,w+.087,h+.079,.163,bg)
    print(u,y,v,w,h,art,name,bg,ink,0,true)
  }
  function doors(u:number,w:number,h:number,v:number,metal:string,mode:'books'|'theatre'|'mall'|'glass'|'art',bays:number){
    box(u,h*.5,v-.227,w,h,.38,iron)
    const step=w/bays,left=u-w*.5,axis=Math.floor((bays-1)/2)
    for(let i=0;i<bays;i++){
      const at=left+(i+.5)*step
      const foyer=mode==='theatre'||mode==='art'
      const opening=i===axis||bays%2===0&&i===axis+1||foyer&&bays>=5&&Math.abs(i-axis)<=(bays>=9?2:1)
      if(mode==='mall'||mode==='glass'){
        const {x,z}=point(at,v)
        displays.add(x,h*.5+.046,z,p.a,step-.044,h-.131,opening?'lobby':'window',i%2===1)
      }else{
        const ticket=mode==='theatre'&&!opening&&i===0
        const role=mode==='books'?opening?'reading':'spines':ticket?'tickets':'foyer'
        print(at,h*.5+.038,v,step-.051,h-.122,role,'',iron,cream,i*7+(mode==='books'?i%2:0))
        if(foyer&&!ticket&&!opening&&(i===bays-1||bays>6&&i===1)){
          const width=Math.min(1.17,step*.81,h*.37)
          box(at,h*.511,v+.069,width+.118,width*1.43+.124,.105,metal)
          print(at,h*.511,v+.134,width,width*1.43,'poster','',iron,cream,7*i)
        }
        if(ticket)box(at,h*.412,v+.132,step,.079,.297,gold)
      }
      if(opening){
        for(const e of [-1,1]){
          box(at+e*step*.124,1.107,v+.093,.045,.585,.113,metal)
          for(const y of [.91,1.31])box(at+e*step*.124,y,v+.082,.1,.033,.117,metal)
        }
        box(at,h*.5,v+.032,.043,h,.075,metal)
        box(at,.175,v+.048,step-.086,.193,.086,metal)
      }
    }
    for(let j=0;j<=bays;j++)box(left+j*step,h*.5,v+.029,.086,h,.117,metal)
    for(const y of [.058,h-.054])box(u,y,v+.028,w+.073,.109,.125,metal)
    if(h>2.92)box(u,h-.514,v+.052,w,.066,.092,metal)
  }
  return {box,print,board,doors}
}
// The mall's registered shops used to form fourteen isolated storefronts,
// including a full-size takeaway counter in the service lane. Most are
// interior tenants. Put them on the paired directories by the main doors.
const tenants=[42281,38281,42609,35713,37620,5667,5670,30576,5669]
export function neighborhoodDoor(lot:string,site:number,name:string,b:Batch,signs:Sign[],panes:Displays){
  if(lot==='87-056-000G'&&site===37391){
    const {x,z,a}=localPoint(mall,10.62,.965)
    signs.push({site,x,z,a,y:1,width:3.19,h:.481,name:'Havanna',theme:'#f1bc36',ink:'#4b281d',
      brand:'havanna',shopBay:[3.19,0]})
    return true
  }
  if(lot==='87-056-000H'){
    const {box,board,doors,print}=joinery(mall,b,signs,site,panes)
    if(site===29894){
      board(0,9.24,.978,15.86,2.73,'mall','Devoto Shopping','#bb3033','#fffdfa')
      doors(0,10.9,4.19,.873,'#a39b8c','mall',6)
      for(const x of [-10.62,10.62])box(x,2.09,.81,3.46,3.18,.219,iron)
      for(const e of [-1,1]){
        box(e*5.69,2.079,.864,.41,4.16,.6,iron)
        print(6.82*e,2.07,.855,1.6,2.58,'poster','',iron,cream,e*5)
      }
      for(const x of [-3.6,3.6])print(x,3.91,.991,1.65,.32,'letters','3365')
      print(-34,12.53,.942,6.83,10.12,'vertical','devoto shopping','#b42c33','#fff3e2')
    }else if(site===4273){
      board(-16,9.16,.971,11.36,2.36,'slab','Cinema Devoto','#18222b','#ffcf73')
      for(let j=0;j<5;j++)print(-30+j*2.41,5.91,.785,2.12,2.96,j===2?'reel':'poster','',iron,cream,7*j)
    }else if(site===5673){
      doors(23,7.47,3.05,.836,'#aa8e67','mall',4)
      board(23,3.57,1.06,7.33,1.07,'print','The Coffee Store','#372626')
      signs[signs.length-1].shopBay=[7.47,0]
    }else if(site===5671)board(-38.21,5.85,.923,10.87,1.2,'letters','Starbucks Coffee','#143d33')
    else if(site===5668)board(36.49,3.56,1.02,9.58,1.27,'letters',"McDonald's",'#aa2927','#ffdc69')
    else if(tenants.includes(site)){
      const j=tenants.indexOf(site)
      print(j<5?-10.62:10.62,3.2-j%5*.55,.965,3.19,.481,'letters',name,j%2?slate:iron,cream,0,true)
    }
    return true
  }
  if(lot==='83-106B-000'){
    if(site===15549){
      const {board,print}=joinery(biblioteca,b,signs,site,panes)
      board(2.74,3.426,.597,4.582,.717,'print','Biblioteca Roque Sáenz Peña','#354c40')
      print(-2.74,3.36,.63,3.02,.493,'letters','Fomento Villa Devoto','#e6dcc2','#465746')
    }
    return true
  }
  if(site===4034&&lot==='83-121A-000'){
    const {board,doors,box,print}=joinery(teatro,b,signs,site,panes)
    board(-1,4.49,2.629,11.56,.81,'slab','Teatro Devoto',iron,'#ffedb2')
    doors(-1,10.23,3.96,.519,gold,'theatre',7)
    for(const x of [-6.48,4.48])box(x,1.98,.511,.57,3.96,.66,iron)
    print(4.48,2.01,.881,.523,.323,'letters','3815')
    return true
  }
  if(site===26845&&lot==='83-223-004C'){
    const {board,doors,box}=joinery(aconcagua,b,signs,site,panes)
    doors(0,6.04,3.24,.391,'#868e90','glass',4)
    box(0,4.17,.224,6.1,.975,.171,'#eeeadc')
    board(0,4.32,.367,5.535,.666,'deco','Aconcagua','#eeeadc','#4f5659')
    return true
  }
  return false
}

// A directory entry may be a second spelling or the back of an existing
// shop. Leave the real entry in place and treat the other bay as a return.
export function stageDoor(lot:string,site:number,b:Batch,signs:Sign[],panes:Displays,x:number,z:number,a:number,w:number){
  if((site===17146&&lot==='83-001A-012')||(site===15425&&lot==='5-054A-028N')){
    const {doors,box}=joinery({x,z,a},b,signs,site,panes)
    const book=site===17146
    doors(0,w,book?2.24:3.16,.336,book?'#314331':'#9b8f82',book?'books':'glass',book?5:3)
    box(0,book?2.45:3.432,.21,w,.513,.338,book?'#3a4c41':'#c9b8a2')
    return true
  }
  const p=housesBySite.get(site)
  if(!p||p.lot!==lot)return false
  const {doors,box,print,board}=joinery(p,b,signs,site,panes)
  const {span,door,style,color,ink,y,number,depth:d}=p
  const opera=site===2046,lola=site===27834,curved=opera||site===29444
  const metal=lola||site===28188||site===27575?gold:site===1893?'#bcbebe':iron
  const h=y-.525,bays=Math.max(1,Math.floor(span/3.7)*2+1)
  doors(door,span,h,.456,metal,'theatre',bays)
  for(const e of [-1,1])box(door+e*(span*.5-.081),h*.5,.46,.224,h,.432,metal)
  print(door+span*.5-.137,2.09,.721,.447,.24,'letters',String(number),metal,cream)
  const width=p.w*(curved?.67:site===10154||site===27575?.747:.951)
  board(0,y,d+(curved?.77:.123),width,.971,style,p.label,color,ink)
  if(curved)for(let j=0;j<7;j++)box(0,y-.598-j*.015,d+.499-j*.21,p.w*(.83-j*.085),.059,.072,j%2?gold:cream)
  if(site===1892){
    for(let j=-1;j<=1;j++)print(j*5.35,9.11,.62,5.34,7.15,'poster','',iron,cream,j*7)
  }else if(opera){
    for(const e of [-1,1])for(const y of [6.8,10.6]){
      box(e*8.08,y,.624,2.54,3.63,.202,iron)
      print(e*8.08,y,.746,2.41,3.42,'poster','',iron,cream,e*5+Math.round(y))
    }
    print(0,9.97,.809,7.81,9.31,'poster')
  }else if(site===11170||site===1893){
    const x=site===11170?-6.23:3.31
    box(x,8.574,.729,1.33,7.65,.474,color)
    print(x,8.574,.997,1.28,7.52,'vertical',site===11170?'ASTROS':'LORCA',color,ink)
  }else if(site===28188){
    print(0,5.69,.501,13.21,1.159,'letters','Sancor Seguros','#dbccab','#594135')
  }else if(!lola&&site!==2047){
    const size=site===29444?4.01:site===19595?2.55:site===27575?3.68:3.25
    for(let j=-1;j<=1;j++){
      const u=j*size*1.18,v=site===27575?.79:.586
      box(u,y+size*.725+1.09,v,size+.135,size*1.403,.155,metal)
      print(u,y+size*.725+1.09,v+.097,size,size*1.365,'poster','',iron,cream,j*7)
    }
  }
  return true
}

// Archive colors describe the street elevation, not necessarily the
// current tenant. For gaps, derive a palette from the block and program.
const swatches:Record<string,[string,string,string]>={
  c:['#343131','#eee6cf','#8e8170'],k:['#202429','#e6e3db','#585a57'],
  b:['#395976','#fff6e8','#ced8dd'],w:['#e7e0d4','#302925','#b6aa95'],
  r:['#912e37','#fff0d4','#693131'],s:['#9ca5a7','#212e36','#e5e5dc'],
  o:['#704433','#f4dda9','#b89168'],g:['#364e40','#eee8ce','#a3aa99'],
  n:['#26394c','#fbf5e2','#aa9971'],y:['#e8b941','#332221','#cc822f'],
  l:['#67546a','#fff2d5','#c2b4af'],t:['#237879','#fff1da','#8ab7aa']
}
const special:Record<number,[string,PlayArt,string?]>={
  2611:['r','letters','Paseo La Plaza'],10731:['k','slab'],12801:['w','script'],
  10730:['w','print'],25256:['k','letters'],26635:['r','gallery'],36720:['g','script'],
  46201:['o','print'],33795:['w','letters'],8573:['b','gallery'],38706:['g','print'],
  44921:['k','print'],32238:['t','letters'],36023:['s','gallery'],26924:['n','print']
}
const libraryTypes=new Set(['books','bookstore','library'])
const stageTypes=new Set(['theatre','cinema'])
const galleries=new Set(['cultural_center','arts_centre','gallery','museum'])
export function localCulture(p:Wall,b:Batch,signs:Sign[],displays:Displays,
  lot:string,site:number,kind:string,name:string,w:number,h:number,n:number,wall:boolean){
  const books=libraryTypes.has(kind),music=kind==='music_and_dvd_store',stage=stageTypes.has(kind)
  const art=galleries.has(kind)
  if(!books&&!music&&!stage&&!art||!name||w<1.06)return false
  const known=stageSites.get(site)
  if(known&&known.lot!==lot)return false
  if(site===20686||!known&&shopStyle(name.toLowerCase(),kind))return false
  if(site===1875&&lot==='21-051-000'){
    const wall={x:-3295.097,z:-2841.313,a:-2.2825}
    const {doors,board,box,print}=joinery(wall,b,signs,site,displays)
    box(0,4.15,.131,19.06,8.276,.498,'#e8e5d9')
    doors(0,5.22,3.37,.486,iron,'theatre',4)
    board(0,3.947,.816,7.818,1.021,'letters','Teatro Sarmiento')
    box(0,4.537,.604,8.133,.134,1.739,'#474642')
    for(const e of [-1,1]){
      for(const u of [4.57,6.64]){
        box(u*e,2.175,.46,1.786,2.648,.261,iron)
        print(u*e,2.18,.628,1.668,2.522,'poster','',iron,cream,Math.round(e*u*4))
      }
      box(8.73*e,4.123,.38,.552,8.246,.561,'#c2b8a8')
    }
    box(0,8.213,.215,19.174,.242,.742,'#bfbbad')
    return true
  }
  // Preserve isolated museums and fences, and retail units with another
  // primary use (a café, kiosk, copy shop or toy store).
  if(!known&&(!wall&&art||books&&/kiosco|kiosko|cotillon|juguet|impresiones|hotel/i.test(name)))return false
  const {box,board,print,doors}=joinery(p,b,signs,site,displays)
  const custom=special[site],label=custom?.[2]??known?.label??name
  const seed=Math.abs(Math.imul(site,43937)+Math.round(p.x*7-p.z*11))
  const key=custom?.[0]||known?.color||(music?'krlcb':stage?'krbno':books?'gownbl':'ctwbs')[seed%5]
  const [tone,ink,trim]=swatches[key]
  const metal=key==='w'||key==='s'||key==='y'?ink:seed%3?iron:trim
  const look:PlayArt=custom?.[1]??(stage?kind==='cinema'?'slab':w>6?'deco':'letters':music?'letters':
    art?'gallery':kind==='library'?'print':(['print','script','letters','gallery'] as const)[seed%4])
  const mounted=stage&&w>3.04||site===2611
  // Park and campus entrances retain open space beside a directory totem.
  if(!wall&&(art||w>11||kind==='library')&&site!==2611){
    const size=Math.min(3.45,w*.91)
    for(const e of [-1,1])box(e*size*.407,1.43,.13,.09,2.86,.115,metal)
    box(0,1.89,.161,size,1.79,.186,tone)
    board(0,2.39,.294,size-.066,.65,look,label,tone,ink)
    print(-size*.29,1.535,.284,Math.min(.677,size*.28),.906,books?'spines':'poster')
    print(size*.101,1.46,.288,Math.min(.687,size*.28),.883,stage?'reel':books?'reading':'poster','',tone,ink,11)
    return true
  }
  const fascia=Math.min(stage?.89:art?.74:.658,Math.max(.485,w*.207))
  const top=Math.max(2.157,Math.min(h-fascia,stage?3.269:2.68+seed%6*.069))
  const count=2*Math.min(4,Math.max(0,Math.floor(w/(books?3.3:3.08))))+1
  const jamb=Math.min(.38,w*.058)
  const leaf=art&&!stage?Math.min(w-.18,Math.max(1.397,w*.362)):w-2*jamb
  box(0,top*.5,.021,w,top,.406,trim)
  if(art){
    // Quiet public and independent cultural buildings, with bulletin cases
    // set into a masonry pier. Leave the lobby visible through the leaves.
    doors(0,leaf,top,.35,metal,'glass',leaf>3.4?3:1)
    const span=(w-leaf)*.5-.282
    if(span>.56)for(const e of [-1,1]){
      const u=e*(w+leaf)*.25
      const bw=Math.min(span,1.096)
      box(u,1.56,.261,bw+.118,1.64,.201,tone)
      print(u,1.56,.391,bw,1.53,'poster','',tone,ink,e*7)
      box(u,2.429,.395,bw+.23,.084,.469,metal)
    }
    for(const e of [-1,1])box(e*(w*.5-.064),top*.5,.217,.118,top,.192,tone)
  }else{
    doors(0,leaf,top,.344,metal,books?'books':music?'art':'theatre',count)
    for(const e of [-1,1]){
      const side=e*(w-jamb)*.5
      box(side,top*.5,.226,jamb,top,.419,tone)
      box(side,.28,.258,jamb+.018,.52,.438,metal)
      if(books&&w>3.84){
        const shelf=(leaf-leaf/count)*.49
        const u=e*(leaf-shelf)*.5
        box(u,.265,.448,shelf,.481,.268,tone)
        box(u,.542,.485,shelf,.081,.327,trim)
      }
      if(music&&w>3.45){
        const width=Math.min(1.11,w*.236)
        print(e*leaf*.323,1.632,.533,width,width,'record','',tone,ink,e*11)
      }
    }
  }
  const depth=mounted?Math.min(1.53,.63+w*.092):.539
  if(mounted){
    box(0,top+fascia*.5,depth*.5,w,fascia,depth,metal)
    box(0,top+.067,depth*.5,w+.056,.113,depth+.134,cream)
    const bulbs=Math.min(20,Math.floor(w/.41))
    for(let i=0;i<bulbs;i++)box((i+.5)*w/bulbs-w*.5,top-.009,depth*.735,.089,.041,.113,'#ffebac')
  }else{
    box(0,top+fascia*.52,.197,w,fascia,.486,trim)
    if(books&&w>4.7&&seed%3===1){
      box(0,top+fascia+.067,.599,w+.026,.135,1.309,tone)
      for(let i=-2;i<=2;i++)box(i*w*.192,top+fascia+.147,.635,.057,.056,1.221,trim)
    }
  }
  board(0,top+fascia*.546,depth+.095,w-.099,fascia*.916,look,label,tone,ink)
  const main=signs[signs.length-1]
  if(!art)main.shopBay=[w,0]
  if(n>0&&n<20000&&w>=2.7){
    const u=w/2-.211
    if(art)box(u,2.004,.322,.398,.268,.152,metal)
    print(u,2.004,.497,.396,.207,'letters',String(n),metal,cream)
  }
  if(site===2611||site===10731||site===12801||site===26635){
    const base=top+fascia+.04
    if(site===2611){
      // Red steel threshold into the garden passage beside McCafé.
      for(const e of [-1,1]){
        box(e*(w*.5-.088),2.041,.521,.169,4.08,.261,'#94322b')
        for(let j=0;j<4;j++)box(e*(w*.5-.16),.54+j*.165,.742,.26,.128,.482,'#49613b')
      }
      box(0,4.071,.549,w,.193,.355,'#a04736')
    }else if(site===10731){
      box(0,base+1.1,.231,w,2.29,.404,iron)
      for(let i=-1;i<=1;i++)print(i*w/3,base+1.1,.457,w/3-.048,2.11,'poster','',tone,ink,i*8)
    }else{
      for(const e of [-1,1])box(e*w*.36,base-.31,.729,.066,.79,.087,trim)
    }
  }
  return true
}
