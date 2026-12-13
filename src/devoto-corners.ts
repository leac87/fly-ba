import type {StructureKit} from './towers.ts'
import type {Sign} from './fronts.ts'
import {notable} from './notables.ts'
import {localHeritage} from './patrimonio.ts'
import {face} from './masonry.ts'
import {relative} from './waterworks.ts'

const pi=Math.PI,ivory='#eee5d6',stone='#c8b697',gold='#af8853',ash='#867b6b',putty='#d9ccb4',
  white='#f6f1e3',slate='#4e5456',iron='#2f3534',dark='#252923',green='#284738',glass='#38494c',
  pane='#536765',brown='#764425',tile='#9c5139',tile2='#b76a4c',light='#ffe5a9',brick='#844735'
type Site=typeof localHeritage[number]
const [garcia,casa,ayerza,clinic,gallo,beiro]=localHeritage

// Printed surfaces stay in the sector sign atlas, even where the mapped
// entrance belongs to an adjacent tenant on a large parcel.
export function cornerLetters(lot:string,id:number,theta:number,signs:Sign[],grade:(x:number,z:number)=>number|undefined){
  function plate(p:Site,u:number,y:number,v:number,width:number,h:number,name:string,theme:string,ink:string,
    props:Partial<Sign>={}){
    const {x,z,a}=relative(p,u,v)
    signs.push({x,y,z,a,width,h,name,theme,ink,foundation:grade(p.x,p.z),...props})
  }
  if(lot===casa.lot&&id===-1){
    if(theta===2138)plate(casa,1.913,1.756,6.061,.486,.293,'Casa de la Villa',green,light,{letter:'brass'})
    return true
  }
  if(lot===beiro.lot&&id===-1){
    if(theta===-2545)plate(beiro,-1.962,1.865,.348,.291,.136,'4500',ivory,iron)
    return true
  }
  if(lot===clinic.lot&&id===29284){
    plate(clinic,0,4.008,.439,9.82,.649,clinic.label,'#cfd1ce','#655e54',{letter:'raised'})
    plate(clinic,-4.992,2.147,-2.62,.682,1.929,'GUARDIA','#8b2f28',white,{brand:'guardia'})
    return false
  }
  if(lot===garcia.lot){
    if(id===3553)plate(garcia,0,5.063,.464,4.94,.951,garcia.label,'#173d35','#f6df91',
      {site:id,cafe:notable.get(id),shopBay:[4.27,0]})
    return true
  }
  if(lot===gallo.lot){
    if(id===553){
      plate(gallo,0,4.977,-3.243,3.715,.575,'DELFÍN GALLO',ivory,'#857661',{letter:'raised',subtitle:'ESCUELA'})
      plate(gallo,3.364,1.883,.254,3.057,1.27,'Escuela N° 1 · Dr. Delfín Gallo',white,iron,
        {school:true,site:id,letter:'paint',subtitle:'D.E. 16 · FERNÁNDEZ DE ENCISO 4451'})
      plate(gallo,-1.693,2.829,.249,.629,.255,'4451',green,ivory)
    }
    return true
  }
  if(lot===ayerza.lot&&id===599){
    plate(ayerza,0,4.673,.634,5.332,.838,'ABEL AYERZA',ivory,'#634c38',
      {site:id,letter:'relief',school:true,subtitle:'ESCUELA N° 23 · D.E. 17'})
    plate(ayerza,2.699,2.081,.663,1.505,.686,'CECIE N° 17','#274050',white,{site:id,school:true,letter:'paint'})
    plate(ayerza,-2.685,1.89,.692,.501,.234,'3650',iron,white)
    return true
  }
  return false
}

function tools(k:StructureKit,p:Site){
  const f=face(k,p.x,p.z,p.a)
  function wall(u:number,v:number,r=0){
    const q=relative(p,u,v,r)
    return face(k,q.x,q.z,q.a)
  }
  function mass(u:number,v:number,w:number,d:number,h:number,tone:string,r=0){
    const q=relative(p,u,v,r)
    f.block(u,h*.5-.22,v,w,h+.44,d,tone,r)
    k.solids.push({x:q.x,z:q.z,w,d,h,rotation:q.a})
  }
  function oval(u:number,y:number,v:number,r:number,t:number,d:number,col:string,a=0,tilt=0){
    const q=relative(p,u,v,a)
    k.oval(q.x,y,q.z,r,t,d,col,q.a,0,tilt)
  }
  function leaf(u:number,y:number,v:number,r:number,t:number,d:number,col:string){
    const q=relative(p,u,v)
    k.foliage(q.x,y,q.z,r,t,d,col)
  }
  function row(u:number,y:number,v:number,w:number,h:number,n:number,col:string){
    for(let j=0;j<n;j++)f.block(u+((j+.5)/n-.5)*w,y,v,.037,h,.038,col)
  }
  function lamp(x:number,y:number,v:number){
    f.block(x,y+.183,v-.096,.044,.067,.345,iron)
    f.block(x,y,v,.159,.268,.163,light)
    for(const t of [-1,1])f.block(x,y+t*.146,v,.229,.053,.217,iron)
    f.post(x,y+.251,v,.032,.207,iron)
  }
  return {...f,wall,mass,oval,leaf,row,lamp}
}

function cafe(k:StructureKit,near:boolean){
  const {block:b,wall,mass,leaf,post,oval}=tools(k,garcia)
  // The ochava has a separate angle. The two long walls are not parallel
  // to the short Sanabria face carrying the name.
  const q=relative(garcia,3.024,0,.773),angle=.773
  const body=tools(k,{...garcia,...q})
  if(!near){
    body.mass(4.888,-5.122,9.76,10.226,5.538,putty)
    body.mass(-2.179,-10.672,4.4,12.84,5.542,putty)
    body.mass(1.013,-13.641,2.57,6.683,5.491,putty)
    mass(0,-1.616,6.074,3.413,5.541,putty)
    for(let i=0;i<6;i++){
      const depth=(i+.5)*.754+.13
      b(0,2.761,-depth,5.918+depth*1.906,5.522,.789,putty)
    }
    body.block(3.53,5.581,-5.949,3.76,.169,4.669,ash)
    body.block(3.53,5.692,-5.949,3.442,.09,4.335,pane)
    for(let j=0;j<4;j++)body.block(2.17+j*.918,5.773,-5.949,.083,.11,4.43,ivory)
    b(0,5.035,.151,5.063,1.087,.331,green)
    // Freestanding green canvas shades on both streets.
    for(const e of [-1,1]){
      const side=wall(e*3.025,0,e>0?.773:-.761)
      const x=e*(e>0?6.18:7.11),length=e>0?5.98:8.12
      side.block(x,3.059,1.147,length,.122,2.397,green,0,.16)
      side.block(x,2.734,2.286,length,.327,.089,green)
      for(const t of [-1,1])side.post(x+t*(length*.5-.061),1.441,2.263,.041,2.858,green)
    }
    post(4.873,.69,-.227,.199,1.398,'#952e29')
    oval(4.873,1.403,-.227,.242,.141,.244,'#832823')
    return
  }
  function frontage(s:ReturnType<typeof face>,w:number,n:number,corner=false){
    const b=s.block
    for(const [y,h,d,c] of [[.591,1.219,.274,'#95673b'],[1.235,.084,.349,'#784620'],
      [4.214,.247,.494,brown],[4.429,.151,.622,stone],[4.558,.069,.756,brown],[5.532,.136,.512,ivory]] as const)
      b(0,y,.124,w,h,d,c)
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5),door=corner&&j===1,r=Math.min(2.381,w/n-.378),base=door?.12:.731
      b(u,2.188,.196,r+.188,3.627,.162,brown)
      b(u,(base+3.07)*.5,.303,r,3.07-base,.076,'#492f24')
      b(u,3.392,.327,r,.485,.108,'#efbc6e')
      for(let i=0;i<4;i++)b(u+r*((i+.5)/4-.5),3.399,.394,.032,.563,.058,brown)
      if(!door&&(corner||j===0))for(let a=0;a<2;a++){
        b(u,1.449+a*.784,.373,r,.054,.112,'#aa703d')
        for(let m=0;m<7;m++){
          const x=u+r*((m+1)/8-.5),ht=.261+(m*29%17)*.009
          b(x,1.483+a*.784+ht*.5,.357,.095,ht,.076,[green,'#96644a','#ad7e31'][m%3])
          b(x,1.483+a*.784+ht,.359,.049,.153,.077,'#bd994f')
        }
      }
      if(!corner&&j){
        // Framed portraits between the transom and the marble table tops.
        b(u,1.914,.332,r-.153,1.981,.079,j%2?'#78533b':'#96694b')
        for(const e of [-1,1]){
          const x=u+r*e*.193,y=2.238+e*.076
          b(x,y,.38,.621,.726,.049,'#3b3022')
          b(x,y,.414,.546,.646,.036,'#c7a779')
          b(x,y-.093,.444,.365,.32,.028,j%2?'#614232':'#554732')
          b(x,y+.085,.461,.178,.214,.031,'#81563e')
          b(u+r*e*.298,1.324,.401,.264,.353,.093,brown)
        }
        b(u,1.141,.423,r*.666,.095,.136,ivory)
      }
      b(u,2.794,.365,r*.937,.194,.066,'#c6843e')
      for(const e of [-1,1]){
        b(u+e*r*.492,1.927,.414,.087,3.334,.118,brown)
        if(door)b(u+e*.109,1.024,.516,.037,.571,.045,gold)
      }
      if(door){
        b(u,1.944,.363,r*.952,1.883,.058,'#384440')
        for(const e of [-1,1]){
          b(u+e*r*.236,2.176,.405,r*.422,.069,.057,brown)
          b(u+e*r*.208,2.341,.415,.059,.711,.044,'#79817a',0,0,-.379)
        }
        b(u,1.691,.461,.069,2.939,.112,brown)
        b(u,.548,.483,r,.86,.114,'#593021')
      }else{
        for(let i=0;i<9;i++)b(u+r*(i-4)/9,1.006,.481,.029,.711,.042,iron)
        for(const y of [.737,1.273])b(u,y,.478,r,.046,.054,iron)
      }
      if(!corner){
        b(u,5.048,.081,1.144,.516,.15,brown)
        for(let i=0;i<5;i++)s.post(u+(i-2)*.217,5.041,.176,.056,.451,stone)
      }
      if(j<n-1){
        const x=u+w/(2*n)
        b(x,3.1,.513,.221,.361,.157,light)
        b(x,3.322,.446,.276,.105,.333,iron)
      }
    }
  }
  frontage(wall(0,.083),6.055,3,true)
  frontage(wall(6.508,-3.42,angle),9.739,4)
  frontage(wall(-7.651,-4.43,-.761),12.812,5)
  for(const e of [-1,1]){
    b(e*2.483,.32,.831,.792,.618,.886,stone)
    for(let i=0;i<6;i++)leaf(e*2.491+.169*Math.sin(i*2),.72+i*.258,.866,.414,.478,.365,i%2?'#42572e':'#57713b')
    const side=wall(e*3.025,0,e>0?.773:-.761)
    for(let i=0;i<(e<0?3:2);i++){
      const x=e*(4.334+2.462*i)
      side.post(x,.412,1.295,.054,.764,iron)
      side.post(x,.761,1.295,.382,.078,stone)
      side.post(x,.827,1.295,.073,.112,ivory)
      for(const t of [-1,1]){
        side.block(x+t*.649,.473,1.3,.432,.064,.416,brown)
        side.block(x+t*.831,.72,1.3,.069,.365,.422,green)
        for(const m of [-1,1])side.block(x+t*.66,.228,1.3+.161*m,.076,.459,.047,iron)
      }
    }
    for(let j=0;j<13;j++){
      const u=e*(3.533+j*.432)
      side.block(u,2.604+.12*Math.sin(j*.562),2.207,.066,.107,.076,light)
    }
  }
}

// The two houses occupy corners. One has a three-bay façade behind a
// palm garden, the other a glazed semicircle directly on the diagonal.
function villa(k:StructureKit,near:boolean){
  const {block:b,post,leaf,wall,mass,lamp,opening,shaft,oval,arch,row}=tools(k,casa)
  if(!near){
    mass(0,-6.79,13.214,13.47,9.922,ivory)
    mass(-1.873,-9.882,6.184,6.883,11.85,stone)
    for(const [y,w] of [[.456,13.428],[4.703,13.588],[5.091,13.423],[9.173,13.451],[9.657,13.921],[9.93,14.223]])
      b(0,y,-6.775,w,.245,w+.225,white)
    for(const i of [-1,1]){
      b(0,10.41,-6.76+i*6.632,13.359,.918,.232,stone)
      b(i*6.51,10.416,-6.754,.237,.924,13.493,stone)
      b(i*6.548,10.945,-6.756,.445,.203,13.665,white)
      b(0,10.946,-6.76+i*6.723,13.797,.207,.439,white)
      for(let j=0;j<4;j++){
        for(const y of [2.589,7.112])b(i*6.632,y,-1.794-j*3.236,.17,2.677,1.198,glass)
      }
      for(const x of [1.586,5.643])b(i*x,2.512,0,.373,4.934,.323,white)
      for(const u of [-3.91,0,3.91])b(u,i>0?7.116:2.423,.012,1.24,2.582,.18,glass)
      post(i*1.702,2.588,1.528,.202,4.38,white)
      b(i*1.907,1.186,5.697,.57,2.524,.613,stone)
      b(i*1.918,2.449,5.697,.698,.174,.797,white)
      b(i*5.361,.517,5.654,6.534,1.063,.329,ash)
      b(i*5.361,1.474,5.654,6.534,1.264,.143,green)
      b(i*5.428,1.413,5.177,6.208,1.748,.498,'#465736')
      b(i*4.46,.087,3.178,5.63,.136,4.74,'#71844a')
      const x=i*5.422
      post(x,2.472,3.045,.202,4.969,'#73513a')
      leaf(x,4.876,3.045,.56,.476,.547,'#526633')
      for(let j=0;j<11;j++){
        const t=2*pi*j/11,dx=Math.sin(t),dz=Math.cos(t)
        oval(x+dx*1.261,4.662+.38*(j%3),3.045+dz*1.261,1.721,.148,.341,j%2?'#63793f':'#415b31',t-pi/2,(j%4-2)*.211)
      }
    }
    b(0,4.871,.892,4.102,.409,2.337,white)
    b(0,5.322,1.939,3.921,.669,.209,putty)
    b(0,5.711,1.945,4.139,.144,.322,white)
    b(0,.071,3.223,3.412,.146,5.262,stone)
    return
  }
  for(const side of [-1,1]){
    for(let j=0;j<17;j++){
      const t=j*2*pi/17,x=side*5.422
      for(let i=0;i<5;i++){
        const r=.251+.44*i
        oval(x+Math.sin(t)*r,4.85+.72*Math.sin(r*1.6)-r*(j%4)*.141,3.045+r*Math.cos(t),
          .436,.086,.136,j%3?'#5e732e':'#375630',t-pi/2,.72*Math.cos(1.6*r)-.13*(j%4))
      }
    }
    const f=wall(side*6.606,-6.77,side*pi/2)
    for(let i=0;i<4;i++)for(const y of [1.286,5.876])f.opening(side*(i*3.236-4.976),y,.115,1.185,2.473,white,.183)
    for(let j=0;j<24;j++)b(side*6.784,9.379,-.473-j*.557,.446,.329,.196,white)
    shaft(side*1.702,.53,1.533,.201,4.062,white)
    for(let t=0;t<7;t++)b(side*1.902,.338+t*.294,5.693,.584,.246,.629,putty)
    lamp(side*1.913,2.857,5.721)
    lamp(side*1.157,3.016,.612)
    for(const y of [1.128,2.127])b(side*5.32,y,5.839,6.468,.06,.055,iron)
    row(side*5.339,1.731,5.809,6.398,1.328,39,iron)
    for(let j=0;j<20;j++)leaf(side*(2.64+.293*j),1.87+.164*Math.sin(j),5.366,.327,.452,.393,j%2?'#516631':'#426036')
    for(let j=0;j<12;j++)post(side*5.422,1.304+j*.321,3.045,.234,.048,'#896040')
    for(let j=0;j<10;j++)b(side*6.131,.691+j*.425,.088,.853,.376,.221,putty)
  }
  for(const x of [-3.91,0,3.91]){
    opening(x,x?1.11:.613,.128,1.28,x?2.219:2.611,white,.635,!x,x?pane:'#482c29')
    opening(x,5.765,.132,1.23,2.506,white)
    b(x,8.554,.213,1.904,.177,.407,white)
    for(const side of [-1,1])b(x+side*.44,8.82,.22,.982,.168,.358,white,0,0,-side*.343)
    arch(x,3.289,.162,.869,.14,stone,13)
    for(const h of [1.813,2.642,6.642,7.309])b(x,h,.362,1.274,.059,.046,iron)
  }
  for(let j=0;j<25;j++)b((j-12)*.548,9.363,.229,.19,.398,.43,white)
  for(let j=0;j<5;j++)b(0,.121+j*.114,3.016-.316*j,3.135,.164,.397,putty)
}

function residence(k:StructureKit,near:boolean){
  const {block:b,post,wall,mass,leaf,row,oval}=tools(k,beiro)
  const body=tools(k,{...beiro,x:-12267,z:-378.75,a:-2.545})
  if(!near){
    body.mass(-.566,-6.154,14.457,7.676,5.804,'#c5ad82')
    body.mass(5.372,-10.814,6.217,5.44,5.27,stone)
    body.mass(6.012,-16.906,5.58,6.99,4.6,putty)
    body.block(-.566,5.879,-6.17,14.932,.392,8.162,ash)
    for(let j=0;j<4;j++)body.block(-6.448+j*2.863,3.012,-2.226,1.504,2.864,.191,glass)
    post(0,3.091,-5.642,2.949,6.249,stone)
    for(const y of [.796,4.488,5.442,5.784])post(0,y,-5.642,3.063,.242,ivory)
    for(let j=-3;j<=3;j++){
      const a=j*.394
      b(Math.sin(a)*2.926,2.896,-5.642+Math.cos(a)*2.926,1.041,3.022,.181,glass,a)
    }
    for(const e of [-1,1]){
      b(e*1.967,1.645,0,.692,3.41,.628,stone)
      b(e*1.967,3.271,0,.854,.259,.843,putty)
      oval(e*1.967,3.65,0,.362,.387,.369,ash)
      b(e*.798,.492,0,1.59,1.018,.124,'#bdb9a7')
      b(e*4.435,1.035,-1.872,5.692,2.148,.212,green,e*.763)
      leaf(e*4.307,2.377,-1.919,1.773,2.174,1.54,'#465433')
      leaf(e*5.579,3.964,-3.859,2.142,3.413,2.678,'#3b5430')
    }
    return
  }
  for(let j=-3;j<=3;j++){
    const a=j*.394
    const f=wall(Math.sin(a)*3.006,-5.642+Math.cos(a)*3.006,a)
    f.opening(0,1.353,.04,.927,3.029,putty,0,j===0)
    f.shaft(.569,1.09,.098,.087,3.494,ivory)
    for(const y of [1.789,2.857,3.92])f.block(0,y,.291,1.063,.066,.084,iron)
    for(const offset of [-.384,0,.384])f.block(offset,5.271,.127,.132,.214,.331,ivory)
  }
  const gate='#888779'
  row(0,1.817,.127,3.121,1.918,21,gate)
  for(const y of [.163,.921,1.142,1.618,2.34,2.613])b(0,y,.148,3.258,.044,.062,gate)
  for(const e of [-1,1]){
    for(const y of [.39,.97,2.971])b(e*1.966,y,0,.737,.121,.743,putty)
    for(let j=0;j<31;j++){
      const a=1.834*j
      leaf(e*(3.974+1.514*Math.sin(a)),1.25+(j%8)*.498,-1.831+Math.cos(a)*1.582,
        .624,.853,.64,['#4c633b','#607539','#384b26'][j%3])
    }
    for(let j=0;j<16;j++){
      const a=pi*j/8
      b(e*.488+Math.cos(a)*.206,1.613+.206*Math.sin(a),.227,.096,.026,.038,putty,0,0,a+pi/2)
    }
    for(let j=0;j<12;j++){
      const x=e*(.069+j*.134),y=2.757+.241*Math.cos(j*.279)
      b(x,y,.091,.166,.061,.041,gate,0,0,-e*.466*Math.sin(j*.279))
      post(x,y-.328,.132,.013,.731,gate)
      b(x,.887-.127*(j%3),.097,.051,.238,.025,'#995e39')
    }
    b(e*.903,.416,.086,1.064,.592,.082,'#a79a80')
    b(e*.903,.412,.133,.975,.476,.033,'#bdbeb5')
  }
}

// Clay tile ridges, eaves and contrasting shutter leaves connect the
// low wings to the more elaborate entrance on the street.
function campus(k:StructureKit,p:Site,near:boolean){
  const {block:b,post,wall,mass,opening,arch,lamp,leaf,row,oval}=tools(k,p)
  const hospital=p===clinic,primary=p===gallo
  const w=hospital?39.77:primary?49.61:69.28,d=hospital?13.67:primary?12.916:12.54
  const front=hospital?-5.274:primary?-4:-2.674
  const h=hospital?10.48:primary?10.71:6.153,main=hospital?9.539:primary?16.27:11.873
  const col=primary?'#eae6dd':hospital?'#deceaa':'#ebd6b5',base=primary?'#887f69':hospital?'#b4a383':brick
  const bays=hospital?8:primary?10:16,step=(w-main)*.5/bays
  const panels=primary||hospital?2:1
  function tiles(u:number,y:number,v:number,width:number,depth:number){
    const rise=Math.min(2.479,depth*.178),slope=Math.atan2(rise,depth*.5)
    for(const e of [-1,1]){
      const z=v+e*depth*.25,len=Math.hypot(depth*.5,rise)+.463
      if(!near){
        b(u,y+rise*.5,z,width+.648,.247,len,tile,0,e*slope)
        b(u,y-.052,v+e*(depth*.5+.182),width+.722,.243,.157,brown)
        for(const side of [-1,1])b(u+side*width*.5,y+.717,z,.25,rise*.69,depth*.494,col)
      }else for(let i=0;i<14;i++){
        const t=(i+.5)/14
        b(u,y+rise*t+.137,v+e*depth*.5*(1-t),width+.593,.061,.125,i%3?tile2:'#934b39',0,e*slope)
      }
    }
    if(!near)b(u,y+rise+.121,v,width+.772,.281,.287,tile2)
  }
  if(!near){
    mass(0,front-d*.5,w,d,h,col)
    b(0,.728,front,w,1.461,.297,base)
    b(0,h-.236,front,w+.49,.376,.413,ivory)
    if(primary){
      b(0,h+.26,front-d*.5,w+.396,.432,d+.481,ash)
      b(0,h+.83,front,w,.989,.626,col)
      for(const y of [5.353,5.691,10.103,11.445])b(0,y,front,w+.461,.192,.638,white)
      for(const e of [-1,1])mass(e*20.54,-19,10,12.22,5.39,putty,e*.761)
    }else tiles(0,h,front-d*.5,w,d)
    if(hospital){
      b(0,h*.5,front,main,h,.925,col)
      tiles(0,h+.086,front-2.911,main,6.93)
      b(0,4.014,-1.827,24.642,.773,4.456,'#c8c7ba')
      for(const x of [-11.912,-6.723,6.723,11.912])post(x,1.81,.17,.063,3.761,white)
      b(0,.162,-2.19,7.415,.327,4.193,ash)
      b(0,.314,-3.32,7.252,.45,2.117,putty)
      for(const e of [-1,1]){
        mass(e*15.036,-24.146,9.561,11.266,10.19,col)
        tiles(e*15.036,10.246,-24.315,9.66,11.143)
        b(e*16.61,h*.5,front+.579,6.521,h,1.532,col)
        tiles(e*16.61,h-.021,front-1.506,6.691,5.99)
        b(e*6.999,.476,-1.32,5.521,.959,1.779,'#536830')
      }
    }else if(primary){
      for(const e of [-1,1]){
        b(e*3.045,h*.5,front+.259,1.449,h,.384,white)
        b(e*2.992,1.343,.012,3.798,2.721,.412,ivory)
        b(e*2.994,.411,.024,3.8,.878,.43,base)
        b(e*1.383,1.638,.004,.684,3.344,.454,col)
        b(e*1.384,3.297,0,.853,.179,.576,white)
      }
      b(0,.552,.027,2.192,1.017,.115,green)
      b(0,2.742,front+.194,2.206,5.004,.389,white)
    }else{
      mass(0,-26.328,47,16.239,7.745,col)
      tiles(0,7.75,-26.33,47,16.2)
      b(0,3.092,-1.287,main,6.214,3.644,col)
      tiles(0,6.251,-2.961,main+.162,6.835)
      for(const e of [-1,1]){
        b(e*(w+main)*.25,.399,-1.428,(w-main)*.5,.629,2.542,'#768747')
        b(e*(w+main)*.25,.436,-.334,(w-main)*.5,.91,.251,brick)
        for(let j=0;j<=8;j++){
          b(e*(main*.5+j*(w-main)/16),1.443,-.294,.307,2.939,.345,col)
        }
      }
    }
  }
  function shutter(x:number,low:number,v:number,height:number,width:number,closed:boolean){
    if(!near){
      b(x,low+height*.5,v,width,height,.177,closed?green:glass)
      b(x,low-.088,v,width+.245,.164,.331,putty)
    }else{
      for(const e of [-1,1])b(x+e*(width*.5+.064),low+height*.5,v+.149,.129,height+.239,.172,ivory)
      b(x,low+height+.043,v+.148,width+.235,.169,.187,white)
      b(x,low+height*.5,v+.114,.081,height,.063,iron)
      if(closed)for(let i=1;i<15;i++)b(x,low+height*i/15,v+.146,width-.047,.056,.065,'#46604b',.134)
      else for(let i=1;i<4;i++)b(x,low+i*height/4,v+.13,width,.056,.064,iron)
    }
  }
  for(const e of [-1,1]){
    for(let j=0;j<bays;j++){
      const x=e*(main*.5+step*(j+.5))
      const v=front+(hospital&&j>=bays-3?1.394:.062)
      for(let level=0;level<panels;level++){
        shutter(x,1.326+level*5.003,v,primary?2.924:2.758,step*.552,(j+level)%3!==0)
      }
      if(!near&&hospital&&j%3===0)b(x+e*.831,6.782,v+.342,.741,.536,.663,slate)
      if(near&&!hospital){
        b(x,1.464,.01,.083,2.857,.105,iron)
        leaf(x,.423,-1.239,.862,.529,.744,j%2?'#637644':'#476433')
      }
    }
    if(!hospital){
      const start=primary?4.968:main*.5
      const width=w*.5-start
      if(near)row(e*(start+width*.5),1.736,.024,width,1.959,Math.floor(width/.175),iron)
      for(const y of [.93,2.363,2.574])b(e*(start+width*.5),y,.05,width,.047,.063,iron)
      if(primary&&!near)b(e*(start+width*.5),.447,.01,width,.92,.315,base)
    }
    if(!near){
      for(let j=0;j<5;j++)for(let f=0;f<panels;f++)b(e*w*.5,2.65+f*5,front-d*(j+.5)/5,.178,2.517,1.235,glass)
    }else{
      const edge=wall(e*w*.5,front-d*.5,e*pi/2)
      for(let j=0;j<5;j++)edge.opening(e*d*((j+.5)/5-.5),1.412,.126,1.218,2.489,ivory)
    }
  }
  if(hospital){
    for(const x of [-2.472,0,2.472]){
      shutter(x,6.463,front+.556,2.792,1.369,x!==0)
      if(!near){
        b(x,1.588,front+.586,1.978,2.301,.239,dark)
        oval(x,2.644,front+.559,.992,.889,.126,dark)
      }else opening(x,.502,front+.736,1.958,2.067,ash,.941)
    }
    if(near){
      b(-4.993,2.07,-2.736,.739,3.34,.188,'#a69d8f')
      for(const e of [-1,1]){
        for(let j=0;j<5;j++)post(e*3.792,1.02,-.478-j*.913,.033,.917,iron)
        for(const y of [.872,1.428])b(e*3.792,y,-2.287,.052,.064,4.172,slate)
        for(let j=0;j<5;j++)leaf(e*(4.948+j*.91),.923,-1.45,.628,.376,.951,'#49652d')
        for(let j=0;j<10;j++)b(e*(1.094+j*1.217),3.572,-1.775,.094,.158,4.113,white)
      }
      for(let j=0;j<4;j++)b(0,.074+j*.115,-.285-j*.384,7.356,.174,.428,stone)
      for(let i=0;i<4;i++)b(8.13,4.09,-.647-i*.898,5.668,.056,.452,slate)
    }
    return
  }
  if(primary){
    for(const e of [-1,1]){
      for(const x of [4.441,5.843,7.234])for(const y of [1.233,6.43])shutter(x*e,y,front+.079,3.126,1.038,true)
      if(near){
        for(let j=0;j<23;j++)b(e*3.045,.557+j*.431,front+.449,1.474,.036,.044,ash)
        for(let j=0;j<17;j++)post(e*(3.985+j*.227),6.059,front+.185,.051,.502,ivory)
        lamp(e*1.688,3.579,front+.668)
      }
    }
    shutter(0,6.431,front+.118,3.091,2.074,false)
    if(near){
      opening(0,.227,front+.477,1.946,3.092,ivory,.976,false,green)
      arch(0,3.31,front+.509,1.226,.214,white)
      oval(0,3.726,front+.693,.34,.438,.049,ivory)
      oval(0,3.726,front+.747,.264,.353,.036,'#7799ad')
      b(0,7.912,front+.542,.058,5.92,.058,iron)
      b(.371,10.273,front+.552,.711,1.479,.038,'#88b0c8')
      b(.371,10.273,front+.578,.71,.489,.038,white)
      row(0,1.91,.126,2.057,1.533,17,iron)
      for(const y of [.117,.98,1.146,2.326,2.551])b(0,y,.156,2.175,.061,.092,iron)
      for(const e of [-1,1])b(e*.521,.547,.151,.92,.783,.068,'#365539')
    }
  }else{
    for(const e of [-1,1]){
      shutter(e*4.222,1.032,.583,2.966,1.453,false)
      if(near){
        lamp(e*1.965,3.363,.811)
        for(let j=0;j<12;j++)b(e*(2.345+j*.306),5.669,.665,.137,.196,.476,brown)
      }
    }
    if(!near)b(0,1.886,.531,3.159,3.72,.21,brown)
    else{
      opening(0,.134,.742,3.097,3.43,ivory,.523,true,green)
      b(0,4.748,.432,5.697,1.192,.319,col)
      for(let j=0;j<4;j++)b(0,.087+.081*j,1.451-.206*j,4.38,.124,.263,putty)
    }
  }
}

export const neighborhoodHeritage=localHeritage.map(p=>({x:p.x,z:p.z,
  draw:(k:StructureKit,near:boolean)=>{
    if(p===garcia)cafe(k,near)
    else if(p===casa)villa(k,near)
    else if(p===beiro)residence(k,near)
    else campus(k,p,near)
  }
}))
