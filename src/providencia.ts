import {face} from './masonry.ts'
import {local} from './park-kit.ts'
import {providenciaGate as gate} from './close-views.ts'
import {cornerName,levels,nameplate,schoolLevels,schoolName} from './providencia-signs.ts'
import type {SignArtwork,StructureKit} from './towers.ts'

const pi=Math.PI,white='#f2f0e8',wall='#deded9',tile='#939dad',stone='#b7ab9e'
const iron='#282c32',shadow='#343334',silver='#959b9e',gold='#c8a05a',wood='#784530'
const blue='#1c3776',roof='#88a3b4',sash='#47585c',plaster='#f1e7d2'
type Front=ReturnType<typeof campus>

// u increases to the right as seen from Cochabamba. The public gate is
// the origin. The San José corner is to its left and the chapel is west.
function campus(k:StructureKit){
  const {x,z,angle:a}=gate
  const point=(u:number,v:number)=>local(x,z,a,u,v)
  function solid(u:number,v:number,w:number,d:number,h:number,rotation=0){
    const [px,pz]=point(u,v)
    k.solids.push({x:px,z:pz,w,d,h,rotation:a+rotation})
  }
  function label(name:string,u:number,y:number,v:number,w:number,h:number,ink:string,r=0,art?:SignArtwork){
    const [px,pz]=point(u,v)
    k.logo(name,px,y,pz,w,h,a+r,ink,art)
  }
  return {...face(k,x,z,a),point,solid,label}
}

function gates(f:Front,u:number,v:number,width:number,height:number,n:number){
  const b=f.block
  for(let j=0;j<=n;j++)b(u+width*(j/n-.5),.19+height/2,v,j===0||j===n?.072:.039,height,.069,iron)
  for(const t of [.04,.33,.67,.96])b(u,.19+height*t,v+.014,width,.045,.064,iron)
}

// Recessed school entrance. The metal gates fold back to the sides of
// a three-step opening. The taller paired arches belong to the next wing.
function entrance(f:Front,near:boolean){
  const {block:b,solid,label}=f
  if(!near){
    b(-7.24,1.98,-.17,7.82,3.96,.34,wall)
    b(-7.24,.69,.023,7.82,1.045,.06,tile)
    b(-7.24,.234,.045,7.82,.173,.088,'#777d7f')
    b(-3.31,4.69,-.166,15.68,1.55,.392,white)
    b(-3.31,3.93,.018,15.68,.093,.227,stone)
    b(3.93,2,-.181,1.2,4,.36,wall)
    b(0,3.535,-.74,6.68,.813,1.85,wall)
    b(0,1.57,-1.68,6.8,3.14,.19,shadow)
    b(0,1.92,-1.538,3.63,2.64,.15,wood)
    for(const e of [-1,1])b(e*2.61,1.59,-.844,1.45,3.18,1.63,'#d4cdbf')
    b(0,3.475,.316,6.13,.723,.503,'#cfc8b9')
    b(0,3.466,.579,6,.676,.043,'#eee8da')
    b(0,3.089,.298,6.8,.131,.704,iron)
    solid(-7.24,-.17,7.82,.34,5.46)
    solid(.6,-1.62,7.86,3.23,5.46)
    return
  }

  // Square grey tiles, a jointed fascia and two long sign-light arms.
  b(-1.9,.235,2.929,13.4,.043,.163,'#e5b63e')
  b(-1.9,.148,2.993,13.4,.193,.027,'#c39832')
  for(let j=1;j<26;j++)b(-11.15+j*.3,.756,.06,.008,.89,.017,'#7d8898')
  for(const y of [.466,.764,1.064])b(-7.24,y,.061,7.82,.009,.018,'#7d8898')
  for(let j=1;j<13;j++)b(-11.15+1.205*j,4.69,.036,.013,1.5,.018,'#d8d8d4')
  for(const y of [3.845,4.01,5.46])b(-3.31,y,.048,15.7,.052,.175,white)
  for(const u of [-9.8,-.95]){
    b(u,5.39,.653,.059,.067,1.47,silver,0,.138)
    b(u,5.286,1.34,.382,.226,.176,iron,0,-.61)
    b(u,5.234,1.411,.335,.16,.035,'#fff7d6',0,-.61)
    b(u,5.36,.13,.124,.24,.195,iron)
  }
  for(const u of [-2.94,-1.24,1.24,2.94]){
    b(u,3.468,.606,.012,.66,.015,'#bcb7aa')
    for(const y of [3.177,3.762])b(u,y,.617,.026,.026,.01,silver)
  }
  label(levels,-5.51,4.719,.102,10.98,.875,blue,0,schoolLevels)
  label(schoolName,0,3.466,.622,5.96,.69,blue,0,nameplate)
  for(let i=0;i<3;i++){
    const v=-.151-i*.353
    b(0,.26+i*.153,v,3.83,.155,.389,'#d4cdc1')
    b(0,.337+i*.153,v+.159,3.74,.022,.067,'#efbe46')
  }
  b(0,.551,-1.281,3.8,.19,.568,stone)
  for(const e of [-1,1]){
    gates(f,e*2.555,.108,1.49,2.86,10)
    b(e*1.855,1.638,.09,.102,2.919,.182,iron)
    for(const y of [.48,1.53,2.682])b(e*1.855,y,.22,.133,.135,.062,silver)
    for(let i=0;i<4;i++)b(e*(1.995+i*.394),1.602,-.016,.011,2.84,.044,stone)
    for(let i=1;i<=7;i++)b(e*2.628,.18+i*.363,-.015,1.39,.012,.044,stone)
    // Carved wooden leaves and narrow glazed sidelights behind the grille.
    const u=e*1.29
    b(u,1.85,-1.412,.907,2.395,.105,'#542d21')
    for(let j=0;j<3;j++)for(const side of [-1,1]){
      b(u+side*.206,1.081+j*.752,-1.34,.36,.666,.073,'#93583a')
      b(u+side*.206,1.081+j*.752,-1.299,.287,.572,.037,wood)
    }
    b(e*.388,1.834,-1.414,.755,2.365,.151,'#25282a')
    for(let j=0;j<4;j++)b(e*(.113+j*.17),1.82,-1.324,.028,2.322,.044,'#514235')
    b(e*.882,1.676,-1.24,.049,.537,.071,gold)
  }
  b(-1.912,1.495,.079,.195,.281,.084,silver)
  b(-1.912,1.53,.128,.115,.098,.016,iron)
  b(1.31,2.348,-1.221,.423,.612,.025,white)
  for(let i=0;i<7;i++)b(1.31,2.548-i*.064,-1.201,i===0?.23:.334,i===0?.034:.009,.013,i===0?blue:silver)
}

function corner(f:Front,near:boolean){
  const {block:b,solid,label,post}=f
  const turn=-pi/4
  const diag=(y:number,v:number,w:number,h:number,d:number,tone:string)=>
    b(-12.5+v*Math.sin(turn),y,-1.35+v*Math.cos(turn),w,h,d,tone,turn)
  if(!near){
    diag(1.97,-.17,4,3.94,.34,wall)
    diag(.7,.015,3.85,1.03,.071,tile)
    diag(4.734,0,3.93,1.68,.166,white)
    solid(-12.4,-1.44,3.94,.37,5.56,turn)
    b(-13.675,1.964,-26.37,.35,3.928,47.44,wall)
    b(-13.691,3.937,-26.37,.441,.111,47.53,stone)
    solid(-13.675,-26.37,.35,47.44,3.94)
    return
  }
  for(const y of [.28,3.864,3.954,5.568])diag(y,.04,3.936,.06,.16,y<1?stone:white)
  label(schoolName,-12.583,4.735,-1.267,3.86,1.637,blue,turn,cornerName)
  for(let i=0;i<12;i++){
    const v=-2.8-i*3.94
    b(-13.847,2.61,v,.14,2.416,.228,white)
    b(-13.841,1.367,v-1.97,.098,.071,3.94,stone)
    if(i%2===0)post(-13.7,5.34,v,.035,3.21,'#486359')
  }
  for(const h of [4.15,5.39,6.78])b(-13.685,h,-26.37,.034,.027,47.37,'#57665e')
  const sign='#172d46'
  b(-10.32,3.483,.062,1.376,.471,.097,sign)
  label('Cochabamba',-10.32,3.574,.126,1.19,.196,white)
  label('1400   -   1500',-10.32,3.387,.126,1.04,.133,white)
  b(-13.933,3.47,-3.576,.087,.462,1.36,sign)
  label('San José',-13.995,3.53,-3.576,.987,.223,white,-pi/2)
  // Small school noticeboard facing the sidewalk.
  for(const side of [-1,1])post(-7.411+side*.453,1.084,2.47,.036,1.83,silver)
  b(-7.411,1.375,2.47,.93,1.21,.094,silver)
  b(-7.411,1.375,2.536,.82,1.087,.045,'#f5efda')
  b(-7.411,.906,2.57,.793,.064,.036,'#d8af4b')
  label('INSCRIPCIÓN',-7.411,1.755,2.58,.703,.107,blue)
  label('ABIERTA',-7.411,1.621,2.58,.554,.127,blue)
  for(const y of [1.405,1.335,1.265,1.194,1.122])b(-7.411,y,2.572,.542,.012,.022,silver)
}

function westWing(f:Front,near:boolean){
  const {block:b,solid,post,opening,arch,label}=f
  const cream='#f1ede3',trim='#bcae9e'
  if(!near){
    b(27.02,3.43,-3.71,45,6.86,7.42,cream)
    b(27.02,.764,.034,45,1.53,.116,stone)
    b(27.02,6.89,-3.62,45.31,.189,7.71,roof)
    for(const y of [1.54,6.13,6.28,6.77])b(27.02,y,.073,45.12,.112,.279,trim)
    solid(27.02,-3.71,45,7.42,7)
    // A separate, lower panelled garden wall in front of the bell tower.
    b(65.16,1.994,-.182,31.32,3.987,.364,cream)
    b(65.16,.756,.049,31.32,1.513,.145,stone)
    b(65.16,4.01,-.113,31.54,.116,.53,trim)
    solid(65.16,-.18,31.32,.38,4.12)
    return
  }
  for(let j=0;j<10;j++){
    const x=4.52+j*4.5
    for(let i=0;i<5;i++)arch(x+.45+i*.9,5.461,.027,.306,.094,trim,7)
    b(x,3.53,.063,.34,6.43,.193,cream)
    b(x,5.581,.19,.448,.139,.162,trim)
    if(j===0){
      arch(x+2.27,3.891,.049,1.531,.21,trim)
      for(const e of [-1,1])arch(x+2.27+e*.645,3.834,.037,.569,.125,stone)
      b(x+2.27,1.595,.099,2.719,2.973,.122,shadow)
      gates(f,x+2.27,.212,2.68,2.876,19)
      continue
    }
    if(j===4||j===5)continue
    const mid=x+2.25
    arch(mid,3.854,.076,1.187,.173,trim)
    b(mid,3.881,.121,.204,1.21,.14,trim)
    for(const e of [-1,1]){
      const u=mid+e*.454
      opening(u,2.322,.086,.626,1.494,trim,.351,false,'#2f3e48')
      for(let i=-1;i<=1;i++)b(u+i*.147,3.109,.293,.026,1.571,.051,iron)
      for(const s of [-1,1])b(u,3.106,.322,.033,.39,.037,iron,0,0,s*.62)
    }
    b(mid,2.121,.203,2.356,.084,.423,trim)
  }
  b(27.02,1.64,.096,1.93,3.262,.143,shadow)
  gates(f,27.02,.211,1.91,3.059,13)
  for(const e of [-1,1]){
    const u=27.02+e*1.242
    post(u,3.23,.333,.104,.35,iron)
    post(u,3.22,.334,.117,.246,'#ecd6a0')
    b(u,3.53,.234,.053,.084,.442,iron)
  }
  b(28.594,2.693,.173,.45,.194,.044,iron)
  label('1432',28.594,2.693,.206,.424,.151,white)
  b(40.52,1.351,.187,1.492,2.436,.14,'#543623')
  label('CENTRO SOCIAL',40.52,2.825,.274,2.429,.254,iron)
  // Shallow parapets, the three skylights and the sheet metal section
  // of the lower roof between the gate and the chapel.
  for(const v of [-.08,-7.23])b(27.02,7.097,v,45.08,.277,.21,white)
  for(const u of [4.69,19.75,30.01,49.33])b(u,7.096,-3.65,.197,.281,7.221,wall)
  for(const [u,w] of [[12.94,6.36],[22.34,2.83],[27.15,2.86]]){
    b(u,7.084,-3.77,w+.27,.341,2.747,stone)
    b(u,7.249,-3.77,w,.095,2.527,'#77919d')
    for(let j=-2;j<=2;j++)b(u+.194*w*j,7.313,-3.77,.055,.047,2.55,white)
  }
  for(let j=0;j<22;j++)b(30.54+j*.867,7.016,-3.706,.032,.085,6.976,'#a9bcc6')
  for(let i=0;i<9;i++){
    const u=51.25+3.48*i
    if(i===3){
      b(u,2.027,.089,3.429,3.784,.198,shadow)
      gates(f,u,.244,3.327,3.742,21)
      continue
    }
    b(u,2.747,.029,2.839,1.638,.09,trim)
    b(u,2.747,.089,2.686,1.494,.076,cream)
    b(u-1.709,2.802,.066,.276,2.618,.235,white)
    post(u-1.709,4.226,.033,.098,.231,trim)
  }
}

function chapel(k:StructureKit,f:Front,near:boolean){
  const {block:b,point,solid,opening,arch}=f
  const u=62.5,front=-5.6,trim='#cbb899'
  if(!near){
    b(u,5.39,-29.14,15.76,10.78,38.04,plaster)
    solid(u,-29.14,15.76,38.04,12.68)
    for(const e of [-1,1]){
      b(u+e*3.947,11.61,-29.14,8.158,.229,38.42,'#bbc5c8',0,0,-e*.24)
      for(let i=0;i<9;i++)b(u+e*(i+.5)*.87,10.743+(8.6-i)*.1,-10.19,.89,.227+(8.6-i)*.2,.254,plaster)
    }
    b(u,8.421,front-2.53,5.291,16.842,5.06,plaster)
    solid(u,front-2.53,5.291,5.06,17)
    for(const h of [5.81,10.46,16.43,16.906])b(u,h,front-2.53,5.765,.247,5.472,trim)
    const [x,z]=point(u,front-2.53)
    k.spire(x,21.45,z,3.133,9.117,'#aa967a')
    b(u,26.353,front-2.53,.084,1.478,.089,iron)
    b(u,26.635,front-2.53,.805,.103,.093,iron)
    return
  }
  opening(u,.31,front+.1,2.512,2.721,trim,1.249,true,wood)
  arch(u,3.061,front+.277,1.61,.258,trim)
  for(const e of [-1,1]){
    opening(u+e*.711,11.956,front+.062,.893,2.338,trim,.484,false,shadow)
    for(let i=0;i<10;i++)b(u+e*.711,12.03+i*.229,front+.282,.859,.079,.236,stone,0,.28)
    b(u+e*2.357,8.482,front+.057,.459,16,.389,trim)
    for(const h of [2.34,7.36])opening(u+e*5.01,h,-9.972,.984,2.182,trim,.516)
    for(let i=0;i<7;i++)b(u+e*7.817,4.143,-11.29-i*5.769,.596,8.264,.894,trim)
    const [x,z]=point(u+e*2.367,front-.22)
    k.spire(x,17.385,z,.258,.871,trim)
  }
  arch(u,7.407,front+.043,1.16,.148,trim)
  opening(u,6.331,front+.092,1.563,1.083,trim,.78)
}

// Pale blue metal roofs over the two-storey teaching wings around the
// courtyard. The front wing sits well behind the low wall and signage.
function classrooms(f:Front,near:boolean){
  const {block:b,solid}=f
  if(!near){
    for(const [u,v,w,d] of [[26,-15.18,46.84,11.41],[7.68,-39.086,8.2,36.401],[44.34,-39.086,10.158,36.401],[25.526,-51.89,27.519,10.792]]){
      b(u,5.862,v,w,11.724,d,plaster)
      solid(u,v,w,d,12.96)
      b(u,11.686,v,w+.327,.3,d+.318,white)
      const side=d>w
      for(const e of [-1,1]){
        if(side)b(u+e*w/4,12.281,v,w*.524,.184,d+.489,roof,0,0,-e*.21)
        else b(u,12.281,v+d*e/4,w+.489,.184,d*.524,roof,0,e*.19)
      }
    }
    // Covered play areas beside the San José wall.
    for(const v of [-7,-21]){
      b(-8.61,3.728,v,9.419,.123,6.33,'#2b82a4',0,0,.058)
      for(const e of [-1,1])for(const t of [-1,1])b(-8.61+4.61*e,1.82,v+2.97*t,.072,3.68,.072,iron)
    }
    b(-.989,1.903,-5.56,7.51,3.806,7.79,wall)
    solid(-.989,-5.56,7.51,7.79,3.79)
    return
  }
  for(const y of [5.69,10.95,11.45])b(26,y,-9.388,47.241,.19,.398,white)
  for(const v of [-15.18,-51.89])b(26,12.897,v,v===-15.18?47.264:27.99,.121,.345,'#bacad0')
  for(const x of [7.68,44.34])b(x,12.844,-39.08,.361,.126,36.472,'#bacad0')
  for(let j=0;j<12;j++){
    const x=5.188+j*3.794
    for(const y of [3.52,8.668]){
      b(x,y,-9.422,1.892,2.911,.194,white)
      b(x,y,-9.281,1.57,2.632,.141,sash)
      b(x,y-1.37,-9.091,1.946,.158,.514,stone)
      if(j%4===0||j===6)for(let i=0;i<12;i++)b(x,y-1.217+i*.216,-9.155,1.556,.129,.113,'#c0bfb3')
      else{
        b(x,y,-9.161,.069,2.637,.088,wall)
        b(x,y+.57,-9.147,1.558,.085,.1,wall)
      }
    }
  }
  for(const e of [-1,1]){
    b(26+e*3.71,12.253,-9.178,7.611,.283,.383,white,0,0,-e*.209)
    for(let j=0;j<12;j++)b(26+e*(j+.5)*.617,11.68+(11.5-j)*.065,-9.393,.627,(11.5-j)*.13+.14,.336,plaster)
  }
  // Classroom windows along the inside of the quadrangle, above the
  // existing surveyed low roof. Keep the inner gallery open to the sky.
  for(const v of [-20.955,-46.433])for(const y of [4.78,8.758]){
    b(25.52,y-1.365,v,27.6,.159,.285,white)
    for(let i=0;i<8;i++){
      const u=13.62+i*3.407
      b(u,y,v,1.684,2.539,.174,white)
      b(u,y,v,1.373,2.312,.238,sash)
      b(u,y+.417,v,1.396,.071,.256,wall)
    }
  }
  for(const x of [11.786,39.226])for(const y of [4.78,8.758]){
    b(x,y-1.365,-33.69,.284,.163,25.431,white)
    for(let i=0;i<7;i++)b(x,y,-22.76-i*3.625,.26,2.337,1.389,sash)
  }
  // Checkerboard paving in the netted yard along San José.
  for(let i=0;i<8;i++)for(let j=0;j<16;j++){
    b(-12.61+1.874*i,.131,-25.21-j*1.537,1.875,.112,1.539,(i+j)%2?'#b69e81':'#d6c6a1')
  }
  // Shutters in the end wall visible over the court from San José.
  for(let j=0;j<12;j++)for(const y of [3.738,8.688]){
    const v=-11.42-j*3.854
    b(3.501,y,v,.2,2.81,1.93,white)
    b(3.382,y,v,.095,2.549,1.649,sash)
    for(let l=0;l<8;l++)b(3.296,y-1.091+l*.313,v,.11,.144,1.633,stone)
  }
}

// Use the city tree renderer, including its bark, foliage, pavement cuts
// and sightline checks. These two street trees and the courtyard cypress
// are absent from the address-based row on this side of Cochabamba.
export function providenciaTrees(){
  return [[-5.48,2.36,13,2,20],[3.71,2.36,12,5,31],[-10.34,-11.38,14,21,43]].map(([u,v,h,type,cm])=>{
    const [x,z]=local(gate.x,gate.z,gate.angle,u,v)
    return [x*2,z*2,h,0,1,(type<<8)|cm]
  })
}

export function providencia(k:StructureKit,near:boolean){
  const f=campus(k)
  entrance(f,near)
  corner(f,near)
  westWing(f,near)
  classrooms(f,near)
  chapel(k,f,near)
}
