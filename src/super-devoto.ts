import type {Supermarket} from './supermercados.ts'
import type {Frame,Wall} from './club-kit.ts'

const silver='#babcb6',dark='#35363a',cream='#efe8d6',red='#ad3730',jade='#285a4e'

// The glazed bays at Beiró sit below two very different retained storeys.
// The upper railings follow the shop wall, even when its cadastral volume
// is a few decimetres behind the sidewalk line.
function eaves({b,window,low,condenser}:Frame,w:number){
  b(0,7.334,.134,w,7.78,.282,'#707571')
  for(const side of [-1,1]){
    b(side*(w/2-.117),7.357,.398,.174,7.634,.413,jade)
    b(side*(w/2-.264),7.431,.481,.094,7.557,.152,'#934a29')
  }
  for(const level of [0,1]){
    const base=3.951+level*3.016
    for(let i=-1;i<=1;i++){
      const x=i*w*.292
      window(x,base+1.34,w*.232,level?1.989:1.436,'window','#8a4630',false,.406)
      if(!low)for(let j=-2;j<=2;j++)b(x+j*.244,base+1.34,.488,.035,1.346,.031,'#7f4328')
    }
    b(0,base,.761,w-.22,.232,1.087,cream)
    for(const rise of [.219,.765])b(0,base+rise,1.181,w-.254,.178,.158,cream)
    for(let i=-6;i<=6;i++){
      const x=i*(w-.465)/12
      b(x,base+.44,1.16,.135,.688,.192,cream)
      if(!low)b(x,base+.835,1.16,.174,.162,.202,cream)
    }
    for(let i=-3;i<=3;i+=2){
      const x=i*w*.147
      b(x,base+1.432,.872,.149,2.817,.171,level?red:cream)
      b(x,base+2.65,.87,.41,.176,.392,'#af9254')
    }
  }
  condenser(-1.909,5.66,.827)
  b(0,6.377,.497,3.116,.633,.328,'#665241')
  b(0,9.857,.769,w,.297,1.459,red)
  b(0,10.513,.374,w-.318,.936,2.055,jade,.435)
  b(0,11.035,-.511,w,.131,.205,'#797249')
  for(const side of [-1,1]){
    b(side*(w*.5-.399),10.17,1.19,.844,.163,.83,jade,.397,side*.422)
    b(side*(w*.5-.13),10.413,1.418,.35,.119,.64,jade,.431,side*.827)
  }
  const tiles=low?20:59
  for(let j=0;j<tiles;j++){
    const t=j/(tiles-1)-.5
    b(t*(w-.134),10.499+Math.pow(Math.abs(2*t),9)*.369,.487,low?.103:.078,.101,2.09,'#387263',.464)
    if(!low)b(t*(w-.131),10.04+Math.pow(Math.abs(2*t),9)*.369,1.445,.081,.093,.082,'#b39656')
  }
}

export function upperDevoto(p:Supermarket,wall:Frame){
  const {b,window,condenser,bars,low}=wall,{w,form}=p
  if(form==='eaves')eaves(wall,w)
  if(form==='balcony'||form==='slats'||form==='ochre'){
    const ochre=form==='ochre',slats=form==='slats',top=ochre?6.886:slats?6.324:6.708
    const render=ochre?'#da9e37':slats?'#b0a897':'#93877c'
    b(0,(top+3.57)/2,.103,w,top-3.57,.259,render)
    if(p.h<5)b(0,(top+2.61)/2,-1.611,w,top-2.61,3.292,render)
    for(const i of ochre?[0]:[-1,1]){
      window(i*w*.205,5.097,w*(ochre?.519:.339),1.764,ochre?'shutter':'window',cream,false,.286)
      if(!ochre&&!low)for(let j=0;j<6;j++)
        b(i*w*.205,5.841-j*.074,.403,w*.346,.056,.046,silver)
    }
    b(0,3.858,.733,w,.189,1.277,render)
    if(slats){
      for(let i=0;i<=6;i++)b(w*(i/6-.5)*.966,4.89,1.282,.082,2.125,.132,'#735947')
      for(let i=0;i<(low?10:30);i++)b(0,3.957+i*(low?.196:.065),1.378,w-.28,low?.113:.041,.055,'#866e55')
    }else{
      bars(0,4.44,1.29,w-.167,1.08,ochre?dark:silver,ochre?.114:.371)
      if(!ochre){
        condenser(w*.289,4.334,.82)
        for(const rise of [4.168,4.388,4.693])b(0,rise,1.31,w-.138,.031,.046,silver)
      }
    }
    b(0,top-.128,.346,w,.265,.72,render)
    if(ochre){
      b(0,6.372,.33,w,.088,.322,'#ffca65')
      bars(0,7.226,.259,w-.194,.686,dark)
    }
  }
  if(form==='flags'&&!low){
    for(const x of [-w*.4,-.374]){
      b(x,.275,.892,.389,.102,.434,dark)
      b(x,1.128,.911,.022,1.804,.028,silver)
      b(x+.196,1.386,.912,.367,1.064,.046,'#d13235',0,.073)
      b(x+.159,1.863,.913,.27,.246,.045,'#d13235',0,.311)
      b(x+.192,1.408,.948,.213,.063,.024,cream)
    }
  }
}

// The main marker on Calderón belongs to the loading side. Carry the
// fascia around the chamfer and keep the shop by the optician on Beiró.
export function marketReturn(turn:Wall){
  const wall=turn(-13043.261,403.12,2.325),{b,f,low,board}=wall
  b(0,2.233,.19,17.56,4.42,.304,'#30383a')
  for(let i=-2;i<=2;i++){
    const u=i*3.468
    f(u,1.683,.369,3.308,2.688,i<1?'metal':'market',i===1)
    b(u,1.73,.438,.081,2.78,.116,silver)
    b(u,1.277,.434,3.321,.047,.046,silver)
  }
  b(0,3.145,.794,17.69,.167,1.314,dark)
  b(0,3.955,1.206,17.63,1.588,.441,'#e7e5e1')
  for(let i=-3;i<=3;i++)b(i*2.389,3.041,1.217,.338,.03,.162,'#ffedc3')
  if(!low){
    board(5.64,2.432,.624,3.48,.818,'ABIERTO 24 HS.','#bc3032',cream)
    for(let i=0;i<3;i++)f(3.473+i*1.497,1.129,.578,1.203,.964,'grocer',i===1)
  }
  const end=turn(-13025,422.5,2.325)
  end.b(0,2.161,.25,7.92,4.333,.49,'#b8b7b4')
  end.f(0,1.882,.53,5.877,3.42,'metal')
  end.b(0,3.652,.553,6.137,.189,.413,red)
}

// Grey tile, four poster frames and louvres continue along Nazarre.
export function lopeReturn(turn:Wall){
  const wall=turn(-12691.38,971.123,.813),{b,low,f}=wall
  b(0,2.826,-.768,18.844,5.654,1.718,'#b6b7b5')
  b(0,1.068,.153,18.84,2.135,.159,'#c6c8c5')
  for(let i=0;i<4;i++){
    const u=-7.216+i*1.235
    b(u,1.458,.317,.956,1.273,.141,dark)
    f(u,1.46,.395,.844,1.157,'market',i%2===1)
  }
  for(const u of [1.176,4.53]){
    b(u,2.857,.291,2.719,4.911,.218,'#303335')
    for(let j=0;j<(low?8:30);j++)b(u,.59+j*(low?.604:.157),.424,2.707,.047,.068,'#747572')
  }
  if(!low){
    for(let i=0;i<10;i++)b(0,2.215+i*.338,.103,18.762,.013,.018,'#9e9e9a')
    for(let i=0;i<36;i++)b(-9.21+i*.519,3.833,.104,.015,3.305,.017,'#9e9e9a')
  }
}
