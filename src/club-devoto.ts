import type {Frame,Wall} from './club-kit.ts'
import type {Club} from './clubes.ts'
const chalk='#f4efe4',stone='#b5afa0',iron='#262829',ink='#202731',navy='#1e4272'
const cobalt='#195199',red='#b52830',glass='#35434a',steel='#727a7c'

function lozano(kit:Frame,wall:Wall){
  const {b,brick,light,arch,window,bars,low}=kit
  // The ochava, the run on Pedro Lozano and the narrow bay on
  // Gualeguaychú belong to a single hall.
  function band(f:Frame,span:number,x=0){
    f.b(x,4.063,-.104,span,8.12,.583,'#8c5641')
    f.brick(x,6.102,span,3.991,.211)
    f.b(x,2.109,.138,span,4.218,.206,cobalt)
    f.b(x,2.445,.254,span,.202,.064,chalk)
    f.b(x,4.314,.213,span,.202,.177,navy)
    f.b(x,8.177,.061,span,.141,.532,'#695951')
  }
  band(kit,6.397)
  window(0,5.737,2.528,1.67,'window',stone)
  bars(0,5.719,.472,2.566,1.741,chalk,.102)
  b(0,1.457,.302,2.572,2.595,.183,chalk)
  b(0,1.462,.409,2.159,2.447,.089,'#213f81')
  for(const i of [-1,0,1])b(i*.704,1.459,.461,.024,2.387,.037,navy)
  arch(0,3.38,3.291,.494,.391,chalk)
  for(const side of [-1,1]){
    light(side*2.405,3.202)
    b(side*3.058,6.223,.239,.142,3.907,.19,'#71614f')
  }
  if(!low){
    b(-1.93,1.321,.356,.921,1.969,.161,iron)
    for(let i=0;i<6;i++)b(-1.93,1.891-i*.213,.444,.652-i%3*.089,.036,.017,i%2?chalk:'#bfaa6a')
  }
  const long=wall(-11571.25,-29,.564)
  band(long,31.665,.41)
  for(let i=0;i<7;i++){
    const u=13.542-i*4.332
    long.b(u+2.123,6.08,.243,.173,3.828,.133,'#6b6051')
    long.window(u,5.66,2.33,1.558,'window',stone)
    long.bars(u,5.66,.416,2.42,1.619,chalk,.128)
    if(i===2)long.entrance(u,1.52,2.137,chalk,'entry',true)
    else long.window(u,1.742,1.013,1.222,'lobby',chalk,true)
    if(i===0||i===4)long.condenser(u-1.123,3.514)
  }
  const side=wall(-11558,-45.75,2.159)
  band(side,4.415,.53)
  side.window(.142,5.687,1.713,1.642,'window',stone,true)
  side.window(.142,1.632,.966,1.16,'lobby',chalk,true)
}

function estudiantes(f:Frame){
  const {b,window,entrance,condenser,bars,board,low}=f
  // The pin belongs to a supermarket on 5181. The adjacent glazed gym
  // occupies the interval before the café, on the lower six-metre slab.
  b(0,7.037,.121,9.91,14.063,.237,'#b4ada2')
  b(-4.078,7.051,.239,1.726,14.052,.207,'#77746c')
  entrance(-4.055,1.31,2.758,iron)
  b(.836,1.668,.292,7.715,3.105,.196,'#8d252b')
  f.f(.819,1.542,.403,7.622,2.497,'shutter')
  b(.833,2.889,.776,7.899,.106,1.166,red,.236)
  b(.833,2.669,1.332,7.902,.194,.092,'#ac1d25')
  if(!low)board(.833,3.56,.556,7.712,1.074,'Suerte','#bd1e28',chalk,{club:'suerte'})
  window(.835,4.967,7.682,1.626,'market',iron)
  bars(.835,4.95,.43,7.721,1.774,red,.174)
  for(let j=0;j<3;j++){
    const y=5.894+j*2.663
    b(.833,y+1.27,.162,7.94,2.556,.202,j===0?'#c0aa8c':'#746d63')
    b(.833,y,.429,8.002,.146,1.136,stone)
    for(const i of [-1,0,1]){
      const x=.837+i*2.594
      window(x,y+1.177,1.841,1.96,'window',stone)
      if(j||i===-1)condenser(x+.45,y+2.036)
    }
    window(-4.041,y+1.135,1.301,1.75,'shutter',steel,false,.392)
    bars(.833,y+.449,1.005,7.847,.849,iron,.18)
  }
  b(.833,13.958,.417,8.124,.171,1.213,'#505054')
  b(8.37,3.008,.104,6.566,6.015,.241,'#565551')
  b(8.367,4.447,.255,6.555,1.472,.221,iron)
  entrance(8.37,3.203,3.316,ink,'fitness')
  for(const s of [-1,1])window(8.37+2.388*s,1.943,1.245,3.123,'fitness',steel)
  if(!low)for(let i=-1;i<=1;i++)window(8.37+i*1.489,5.554,1.321,.541,'window',stone)
}

function allende(kit:Frame){
  const {b,f,brick,bars,entrance,window,light,low}=kit
  brick(0,2.286,12.73,4.023,.236)
  b(0,.59,.211,12.769,1.163,.097,'#796854')
  entrance(0,2.017,2.573,chalk,'entry',true)
  for(const s of [-1,1]){
    b(1.166*s,1.577,.378,.284,2.913,.487,chalk)
    b(.641*s,3.236,.501,1.493,.132,.418,chalk,0,-s*.421)
    b(1.18*s,.488,.484,.388,.521,.558,stone)
    light(s*1.521,2.669)
  }
  for(const x of [-4.231,3.522])window(x,2.391,x<0?2.228:1.114,1.346,'window',chalk,true,.371)
  // Above the buffet and gym a single aluminium screen runs the full lot.
  b(-6.329,5.586,.257,25.432,2.915,.588,'#c6c7c2')
  b(-6.329,4.41,.497,25.439,.259,.976,chalk)
  for(let i=0;i<12;i++){
    const u=4.657-i*1.993
    f(u,5.828,.569,1.924,1.729,i<2?'window':'fitness',i%2===0)
    b(u,6.144,.611,1.953,.057,.078,steel)
  }
  b(-6.329,7.636,.322,25.46,1.711,.641,'#484f51')
  const n=low?42:146
  for(let i=0;i<n;i++)b(6.299-(i+.5)*25.272/n,7.661,.673,.048,1.716,.179,'#a5acaa')
  b(-6.329,8.538,.378,25.48,.116,.845,'#bcbfbd')
}

function oeste(f:Frame){
  const {b,entrance,window,bars,brick,low}=f
  b(0,8.401,.129,12.928,16.75,.296,'#baafa3')
  b(0,1.764,.206,12.94,3.544,.169,'#b06b32')
  b(0,.278,.256,12.922,.288,.175,'#655b50')
  entrance(-.243,4.796,2.196,chalk,'lobby',true)
  for(const [x,width] of [[-4.333,1.896],[4.272,3.384]])window(x,1.904,width,1.647,'shutter',chalk,true,.388)
  for(let i=-2;i<=2;i++){
    const x=i*2.472
    window(x,5.449,1.7,1.736,'shutter','#8e8e84')
    b(x,4.13,.317,1.774,1.096,.137,'#999590')
  }
  b(0,6.86,.253,12.963,.178,.332,'#814c2c')
  for(let i=0;i<2;i++){
    const y=8.367+i*3.261
    brick(0,y,12.923,3.225,.282)
    for(let j=-3;j<=3;j++){
      window(j*1.744,y,1.469,2.031,'window',steel,false,.408)
      if(!low)bars(j*1.744,y,.523,1.47,2.053,steel,.493)
    }
  }
  b(0,14.98,.199,12.924,3.394,.247,'#b4aca1')
  b(0,16.746,.221,13.031,.214,.622,stone)
  b(-.176,4.054,.476,.976,1.228,.113,'#315534')
  for(const side of [-1,1])b(-.177+side*.141,4.111,.542,.399,.184,.044,'#daa84c',0,side*.472)
}

function laureles(f:Frame){
  const {b,window,bars,light}=f
  b(0,4.233,.046,9.974,8.526,.162,chalk)
  b(0,1.739,.172,9.98,3.561,.21,cobalt)
  b(0,1.093,.282,9.996,.199,.054,chalk)
  b(0,.912,.282,9.996,.158,.054,'#1f5949')
  b(0,1.492,.309,2.061,2.541,.222,chalk)
  for(const d of [-1,1]){
    b(d*.468,1.389,.448,.918,2.331,.098,'#d8d6ce')
    window(d*.469,2.053,.681,.649,'window',chalk,false,.566)
    for(const i of [-1,1])b(d*.469,2.053,.617,.031,.897,.039,chalk,0,i*.801)
    window(d*1.696,4.863,1.459,1.175,'window',chalk)
    bars(d*1.696,4.863,.49,1.617,1.349,chalk,.152)
  }
  window(3.102,1.991,1.947,1.037,'window',chalk,true,.342)
  b(0,3.599,.454,3.323,.132,.801,navy)
  b(0,6.012,.272,9.938,.154,.47,stone)
  b(0,7.167,.178,9.939,2.196,.264,'#558775')
  b(0,8.512,.201,10.069,.163,.455,stone)
  light(-2.614,2.124)
}

function circulo(f:Frame){
  const {b,window,entrance,bars,low}=f
  const slate='#606f7a',terra='#ae624d'
  // Two adjoining lots meet beneath the chain-link enclosure.
  b(-4.264,1.467,.071,18.743,2.933,.293,terra)
  b(2.983,3.244,.067,4.401,.643,.31,terra)
  b(3.872,1.122,.256,1.174,2.197,.138,'#4b3733')
  b(15.104,2.338,.06,19.978,4.65,.273,slate)
  b(15.115,4.101,.165,20.112,1.664,.369,'#e0e0dd')
  b(15.117,4.982,.149,20.227,.185,.553,chalk)
  for(const x of [6.198,10.785,19.124,23.871])window(x,2.086,1.071,2.14,'window',iron)
  entrance(14.906,5.657,2.977,iron,'lobby')
  bars(14.945,.882,.774,5.74,1.284,steel,.25)
  if(!low)for(let i=0;i<5;i++){
    const u=12.644+i*1.124
    b(u,.68,.726,1.051,.301,.511,'#844031')
    b(u,.928,.71,.989,.328,.386,'#465e35')
  }
}

function kimberley(f:Frame){
  const {b,bars,light,low,window}=f
  const blue='#317fb3'
  b(0,1.776,.124,5.544,3.643,.213,chalk)
  b(0,.864,.221,5.538,1.637,.112,blue)
  b(.017,1.567,.292,2.073,2.749,.167,'#1a5574')
  for(const s of [-1,1]){
    bars(0,s===-1?.657:2.44,.418,2.051,.783,blue,.136)
    b(1.1*s,1.531,.306,.178,2.781,.224,blue)
  }
  b(0,1.54,.422,.047,2.781,.071,ink)
  b(0,2.895,.426,3.84,.082,.606,steel)
  light(-2.197,2.428)
  b(4.306,1.386,.05,3.14,2.786,.223,chalk)
  b(4.31,.839,.182,3.153,1.641,.213,blue)
  for(let j=0;j<4;j++){
    const u=6.654+j*4.417
    b(u,7.531,-10.553,4.452,3.883,.276,'#e3e0d6')
    f.f(u,8.348,-10.389,2.409,1.193,'window')
    if(!low)b(u,8.465,-10.343,2.43,.059,.052,iron)
  }
  window(-1.956,2.15,1.014,.782,'window',chalk,true,.28)
}

function residencia(f:Frame){
  const {b,brick,window,bars,entrance,low}=f,green='#225749'
  b(0,3.928,.066,17.701,7.856,.309,green)
  brick(0,4.417,17.754,1.713,.26)
  const n=low?17:79
  for(let j=0;j<n;j++)b(((j+.5)/n-.5)*17.71,6.608,.248,.028,2.648,.062,'#4a776a')
  for(let i=0;i<6;i++)window(-7.742+i*2.164,1.932,1.989,2.733,'fitness',steel,false,.376)
  b(6.248,1.869,.236,4.601,3.508,.226,iron)
  entrance(6.122,3.989,3.025,steel,'entry')
  for(let i=0;i<5;i++)bars(-7.022+i*3.513,1.398,.644,3.465,2.313,green,.183)
  b(-.024,3.516,.342,17.804,.268,.422,'#a29d93')
  for(const d of [-1,1])b(8.684*d,4.117,.331,.117,7.678,.163,steel)
}
// The San Martín platform looks across a service lane to the pitches.
// Leave the lane open and mount the yellow lettering on the low net,
// clear of the platform roof and of the pedestrian opening to its right.
function comunicaciones(f:Frame){
  const {b,low}=f
  const yellow='#e9b343',post='#4a514c',mesh='#766e5a'
  for(const [u,w] of [[-3.007,18.426],[10.635,3.089]]){
    b(u,.305,-.022,w,.536,.182,'#343337')
    b(u,.586,-.012,w,.106,.19,yellow)
    for(const y of [.71,1.87,3.157,6.436])b(u,y,-.023,w,.034,.032,post)
    const n=Math.round(w/(low?.992:.327))
    for(let j=1;j<n;j++)b(u+w*(j/n-.5),1.878,.037,.016,2.578,.022,mesh)
    if(!low)for(let j=1;j<=12;j++)b(u,.615+j*.2,.031,w,.012,.015,mesh)
  }
  for(const [i,u] of [-12.22,-7.63,-3.02,1.616,6.207,9.096,12.18].entries()){
    const h=i<5?8.277:3.982
    b(u,h/2,0,.087,h,.104,post)
    b(u,.486,.048,.218,.957,.217,i%2?iron:yellow)
    if(i===0||i===4){
      b(u,4.96,-1.177,.113,9.91,.117,post)
      b(u,9.942,-1.177,1.58,.062,.119,post)
      for(const s of [-1,1]){
        b(u+s*.511,10.155,-1.183,.621,.392,.235,iron,-.548)
        b(u+s*.511,10.091,-1.301,.571,.311,.047,stone,-.548)
      }
    }
  }
  b(-2.98,8.244,0,18.449,.043,.044,post)
  b(7.649,3.14,.072,2.913,.067,.11,post)
  f.bars(7.645,1.619,.05,2.764,2.876,post,.158)
  for(const u of [6.763,8.49])b(u,.497,-.075,1.126,.781,.118,yellow)
  b(-1.001,1.537,.171,12.147,1.576,.151,'#ba9759')
  b(-1.001,1.536,.333,12.072,1.534,.176,'#e8d9a5')
}

export function devotoClub(p:Club,f:Frame,wall:Wall){
  const {b,window,entrance,bars,brick,condenser,low}=f
  switch(p.plan){
    case 'Comu':comunicaciones(f);break
    case 'Lozano':lozano(f,wall);break
    case 'Union':allende(f);break
    case 'Estudiantes':estudiantes(f);break
    case 'Oeste':oeste(f);break
    case 'Kimberley':kimberley(f);break
    case 'Circulo':circulo(f);break
    case 'Laureles':laureles(f);break
    case 'Residencial':residencia(f);break
    case 'Habana':
      b(0,1.589,.129,4.27,3.278,.217,chalk)
      brick(0,1.504,3.998,1.893,.325)
      entrance(0,1.519,2.246,ink)
      b(0,3.371,.091,4.319,.097,.409,stone)
      break
    case 'Fenix':
      brick(-1.881,3.352,10.813,6.652,.208)
      b(4.284,3.414,.177,3.966,6.882,.146,'#bdbbb4')
      b(.062,5.12,.131,3.602,3.105,.247,iron)
      window(.028,5.201,2.884,2.714,'fitness',iron)
      entrance(0,3.028,2.912,iron)
      b(0,3.192,.867,4.117,.119,1.697,iron)
      window(4.313,4.129,.771,2.124,'tiles',stone,true)
      b(.02,6.853,.075,12.485,.139,.419,steel)
      break
    case 'Tenis':
      brick(0,3.098,7.808,6.216,.225)
      b(0,3.418,.28,7.961,.141,.411,chalk)
      b(0,6.217,.332,7.991,.152,.421,iron)
      entrance(-2.174,1.547,2.297,chalk)
      window(1.524,2.49,3.757,.625,'window',chalk)
      b(-2.168,2.714,.572,2.163,.098,1.23,iron)
      break
    case 'GEVD':
      brick(0,7.918,8.452,15.785,.187)
      entrance(0,2.571,2.817,'#3e3228')
      for(const s of [-1,1]){
        window(2.739*s,1.625,1.631,2.357,'fitness',iron)
        window(s*2.16,8.361,1.774,7.315,'window',iron)
        if(!low)for(let i=0;i<5;i++)b(s*2.16,5.012+i*1.535,.425,1.829,.056,.059,iron)
      }
      b(0,3.892,.564,6.022,.119,1.171,'#403a34')
      b(0,15.761,.205,8.548,.207,.441,stone)
      break
    case 'Madero':
      b(0,2.398,.084,14.033,4.831,.196,chalk)
      for(let i=0;i<4;i++){
        const u=-5.758+i*2.655
        window(u,1.902,2.247,2.736,i===0?'window':'fitness',steel)
        b(u,1.004,.441,2.237,.068,.024,stone)
      }
      entrance(5.096,3.381,2.898,chalk)
      b(4.899,3.496,.327,4.152,1.131,.361,chalk)
      break
    case 'Libertad':
      b(0,4.29,.112,3.447,8.575,.286,'#545257')
      entrance(0,2.281,2.289,iron,'lobby')
      for(let i=0;i<6;i++)b(0,.289+i*.129,.841-i*.093,1.964,.124,.141,steel)
      window(-.432,5.762,1.613,1.993,'fitness',stone)
      bars(-.436,5.291,.523,1.935,1.078,ink)
      condenser(.998,5.219);condenser(.998,5.846)
      b(0,7.86,.193,3.45,.131,.534,stone)
      break
    default:return false
  }
  return true
}
