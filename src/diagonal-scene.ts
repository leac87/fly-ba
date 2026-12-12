import {diagonalAngle as A,onDiagonal} from './diagonal.ts'
import type {Atlas} from './atlas'
import type {Batch} from './shapes'
import type {Sign} from './fronts'
import type {Solid} from './flight'
import type {Displays} from './displays'

const cream='#e7e1d4',lintel='#cac2b6',shadow='#685d52',buff='#b09a86',black='#272528',bronze='#4b4136'
const ivory='#faf5e8',iron='#35353a',brass='#ad8553',yellow='#d99534',glass=['#505c62','#39414b','#5d6b76','#445459']

// Facing a wall, u runs along it, v points toward the street. The three
// bays under the clock turn with the cadastral corner. Keep the island
// and all freestanding street furniture on the terrain instead.
function frame(b:Batch,u=0,v=0,angle=A){
  const p=onDiagonal(u,v),c=Math.cos(angle),s=Math.sin(angle)
  function at(a:number,d:number){
    return {x:p.x+c*a+s*d,z:p.z-s*a+c*d}
  }
  function box(a:number,y:number,d:number,w:number,h:number,k:number,color:string,rx=0,rz=0){
    const {x,z}=at(a,d)
    b.box(x,y,z,w,h,k,color,angle,rx,rz)
  }
  function oval(a:number,y:number,d:number,w:number,h:number,k:number,color:string,rz=0){
    const {x,z}=at(a,d)
    b.oval(x,y,z,w,h,k,color,angle,undefined,0,rz)
  }
  function tube(a:number,y:number,d:number,r:number,h:number,color:string){
    const {x,z}=at(a,d)
    b.column(x,y,z,r,h,color)
  }
  return {at,box,oval,tube,angle}
}
type Face=ReturnType<typeof frame>
function foundation(data:Atlas,u:number,v:number){
  const {x,z}=onDiagonal(u,v)
  return data.elevation?.height(x,z)
}

function shellTower(b:Batch,solids:Solid[],data:Atlas){
  const base=foundation(data,10,-2)
  b.foundation=base
  // Street wall, diagonal entrance and short return on Perón.
  const faces:[Face,number,number][]=[
    [frame(b,6.8,.105),31.24,10],[frame(b,25.675,-2.22,Math.PI),8.04,3],
    [frame(b,29.96,-6.8,3.67),4.99,2]
  ]
  for(const [i,[{box},w,n]] of faces.entries()){
    box(0,16.82,.089,w,33.53,.365,cream)
    box(0,3.87,.222,w,7.72,.325,buff)
    box(0,.433,.388,w,.43,.132,black)
    for(const [y,h,d,tint] of [[7.16,.17,.66,shadow],[7.44,.48,.92,buff],[7.85,.26,1.14,lintel],
        [11.65,.22,.59,cream],[29.3,.32,.67,lintel],[29.55,.13,.83,cream],
        [32.8,.56,1.17,lintel],[33.18,.19,1.37,cream],[33.5,.44,1.52,lintel]] as const){
      box(0,y,d*.48,w+.58*d,h,d,tint)
    }
    const span=w/n
    for(let j=0;j<n;j++){
      const m=span*(j-(n-1)/2)
      const bay=i===1||i===0&&j>7
      const width=span*(bay?.81:.645)
      box(m,5.91,.415,span-.46,1.93,.08,bronze)
      for(const d of [-1,0,1])box(m+d*(span-.46)/3,5.84,.465,(span-.7)/3,1.68,.04,glass[(i+j+2+d)%4])
      box(m,6.3,.49,span-.47,.078,.032,shadow)
      for(let k=0;k<7;k++){
        const y=9.76+3.434*k
        box(m,y,.304,width+.116,2.31,.106,'#756f63')
        box(m,y,.372,width,2.14,.05,glass[(j*7+k)%4])
        box(m,y-.989,.476,width+.19,.154,.322,lintel)
        box(m,y+.46,.419,width,.069,.051,bronze)
        box(m,y,.424,.061,2.13,.053,shadow)
        // Recesses, reveals and different roller heights break up the
        // reflection along the whole run of pale stone.
        for(const side of [-1,1])box(m+side*(width*.5+.076),y,.435,.124,2.395,.221,side<0?cream:lintel)
        box(m,y+1.173,.433,width+.19,.129,.283,lintel)
        if((k*5+j)%7<3){
          const h=.36+((k+j)%3)*.372
          box(m,y+1.08-h/2,.464,width,h,.054,k%2?'#aea697':'#958f81')
        }
      }
      if(j){
        box(m-span/2,4.13,.413,.46,7.22,.317,buff)
        for(let k=-1;k<=1;k++)box(m-span/2+.126*k,6.03,.577,.061,2.092,.109,'#917965')
      }
      if(bay){
        box(m-span/2,20.37,.419,.45,24.63,.444,cream)
        for(const y of [12.85,16.284,19.718,23.152,26.586])box(m,y+.632,.393,span-.38,.61,.134,'#8b8981')
      }
    }
  }
  // Clock housing and recessed spandrels. Project beyond the roof fascia
  // so the face remains legible on approach from the Obelisco.
  const {box,at}=faces[1][0]
  for(const {box,oval} of [faces[0][0]]){
    box(0,8.34,.928,31,.078,.072,iron)
    for(let k=-12;k<=12;k++){
      box(k*1.279,8.138,.93,.044,.479,.044,iron)
      if(k%3!==0)continue
      box(k*1.278,8.099,.674,.868,.24,.364,'#90705e')
      for(let d=-2;d<=2;d++)oval(k*1.278+d*.206,8.346,.661,.173,.186+(k+d)%3*.038,.163,d%2?'#698440':'#516835')
    }
  }
  const center=at(0,-3.67)
  box(0,37.41,-3.67,8.5,8.39,6.94,lintel)
  box(0,37.51,-.156,6.72,7.86,.33,cream)
  box(0,41.62,-3.64,8.94,.34,7.66,shadow)
  box(0,41.89,-3.72,8.76,.29,7.39,cream)
  for(const side of [-1,1]){
    box(side*3.719,37.63,.06,.97,7.92,.634,lintel)
    box(side*3.187,37.61,.37,.151,7.89,.134,cream)
  }
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    box(Math.sin(a)*2.06,37.77+Math.cos(a)*2.06,.116,.153,j%3?.49:.74,.152,iron,0,-a)
  }
  for(const [a,len] of [[-.816,1.09],[.997,1.72]]){
    box(Math.sin(a)*len/2,37.77+Math.cos(a)*len/2,.227,.121,len,.193,black,0,-a)
  }
  box(0,37.77,.356,.29,.29,.17,bronze)
  solids.push({...center,w:8.94,d:7.66,minY:33.15,h:42.04,rotation:Math.PI,foundation:base})
  const awning=onDiagonal(7.05,1.345)
  solids.push({...awning,w:16.84,d:2.24,minY:2.84,h:4.15,rotation:A,foundation:base})
  b.foundation=undefined
}


// Pale rationalist YPF elevation and the tall door reveals opposite.
// Layer the glazing in front of the survey wall, then return the stone
// around it. This leaves the original volume and its roof shape intact.
function avenueOffices(b:Batch,data:Atlas){
  function offices(face:Face,w:number,h:number,n:number,bank:boolean){
    const {box}=face,span=w/n,tone=bank?'#e0dbcd':'#e4e0da'
    box(0,h/2,.118,w,h-.028,.442,tone)
    box(0,3.99,.286,w,7.97,.359,bank?'#a99a87':'#cec6b9')
    box(0,.506,.491,w,.61,.093,shadow)
    for(const y of [7.96,10.92,h-2.76,h-.43,h]){
      box(0,y,.49,w+.317,y===7.96?.57:.27,y===7.96?1.44:.83,lintel)
      box(0,y+.18,.468,w+.42,.161,y===7.96?1.583:1.03,tone)
    }
    const levels=bank?7:8
    for(let j=0;j<n;j++){
      const a=span*(j-(n-1)/2),sw=span*(bank?.752:.59)
      for(let k=0;k<levels;k++){
        const y=9.529+k*(h-10.6)/levels
        box(a,y,.357,sw+.14,1.817,.107,'#5f5f59')
        box(a,y,.421,sw,1.59,.065,glass[(k+j)%4])
        box(a,y-.141,.463,sw,.056,.048,lintel)
        box(a,y-.936,.461,sw+.217,.091,.256,cream)
        box(a,y+.944,.48,sw+.24,.131,.37,tone)
        for(const side of [-1,1])box(a+side*(sw*.5+.074),y,.46,.137,1.86,.295,side>0?lintel:tone)
        const shade=.16+((k*3+j*7)%9)*.144
        box(a,y+.813-shade*.5,.48,sw,shade,.063,['#a49e8e','#d2cdc3','#817f74'][(j+k)%3])
      }
      if(bank){
        box(a-span*.5,19.65,.51,.518,21.69,.571,cream)
        box(a-span*.5,19.65,.825,.226,21.71,.111,lintel)
      }else{
        box(a,5.95,.519,sw,1.34,.15,'#474342')
        box(a,5.95,.61,sw,.082,.061,shadow)
      }
    }
  }
  b.foundation=foundation(data,30,31)
  const ypf=frame(b,31.02,30.27,A-Math.PI+.0027)
  offices(ypf,59.62,37.5,17,false)
  for(let i=-4;i<=4;i++){
    const m=i*6.601,entry=i===1
    ypf.box(m,entry?2.97:2.2,.515,5.23,entry?5.85:2.73,.095,bronze)
    if(entry){
      for(const side of [-1,1]){
        ypf.box(m+side*1.882,3.76,.642,.49,7.27,.63,lintel)
        ypf.box(m+side*1.278,2.54,.586,1.83,4.47,.088,'#43362c')
      }
      ypf.box(m,3.57,.652,1.75,6.53,.766,'#a5a096')
    }else{
      for(let k=-8;k<=8;k++)ypf.box(m+k*.307,2.17,.592,.025,2.64,.038,'#302927')
      for(let k=-2;k<=2;k++)ypf.box(m,2.18+k*.535,.602,5.21,.044,.038,'#5b4e44')
    }
  }
  b.foundation=foundation(data,72,-2)
  const volta=frame(b,83.82,.16)
  offices(volta,51.2,33.5,14,true)
  for(let j=0;j<9;j++){
    const m=(j-4)*5.61
    volta.box(m,3.839,.55,4.69,6.67,.27,brass)
    for(const u of [-1.41,0,1.41]){
      volta.box(m+u,3.87,.719,1.18,6.18,.049,glass[(j+3)%4])
      volta.box(m+u,4.895,.756,1.26,.233,.129,brass)
    }
    if(j!==8)volta.box(m+2.804,3.891,.556,.953,7.15,.68,'#b4a892')
  }
  const entry=frame(b,53.47,-5.33,1.279)
  offices(entry,5.38,30.75,2,true)
  for(const side of [-1,1])entry.box(side*2.21,4.725,.86,.793,9.41,1.64,lintel)
  entry.box(0,8.64,.86,4.996,1.83,1.641,lintel)
  entry.box(0,3.972,.882,3.788,7.52,.374,brass)
  entry.box(0,3.972,1.123,3.455,7.21,.141,iron)
  for(let j=-9;j<=9;j++)entry.box(j*.171,2.787,1.242,.036,5.137,.044,'#686159')
  b.foundation=undefined
}


// Triangular pedestrian island. A static, simplified bronze silhouette
// stands on the plinth, with a curved stone back and a low plaque.
function island(b:Batch,solids:Solid[]){
  const {box,oval,at}=frame(b,39.65,1.61,A+.331),patina='#383c38'
  box(0,.929,0,1.15,1.352,1.022,'#b9b3a5')
  box(0,1.641,0,1.26,.072,1.073,shadow)
  for(let k=-2;k<=2;k++){
    const p=onDiagonal(39.65,1.61)
    const d=k*.146,a=A+.331+d
    const x=p.x+Math.sin(A+.331)*4.263-4.825*Math.sin(a)
    const z=p.z+Math.cos(A+.331)*4.263-4.825*Math.cos(a)
    b.box(x,2.648,z,.743,4.81,.416,k%2?'#c6bcab':'#cfc7b9',a)
  }
  solids.push({...at(0,-.45),w:3.47,d:.495,h:5.06,rotation:A+.331},{...at(0,.145),w:1.24,d:1.21,h:4.03,rotation:A+.331})
  for(const d of [-1,1]){
    oval(d*.141,1.75,.191,.127,.063,.222,patina)
    box(d*.141,2.296,.109,.179,1.037,.243,patina,.07*d,.023*d)
    oval(d*.141,2.226,.151,.105,.32,.101,'#42463f')
  }
  oval(0,2.984,.053,.356,.536,.208,patina)
  oval(0,3.29,.057,.426,.167,.183,patina)
  oval(0,3.613,.072,.183,.237,.189,patina)
  oval(0,3.735,.032,.197,.158,.174,'#303532')
  oval(-.438,3.451,.091,.124,.327,.106,patina,.87)
  oval(-.669,3.78,.142,.082,.294,.089,patina,.27)
  oval(-.744,4.08,.15,.082,.134,.073,patina,.21)
  oval(.414,3.062,.088,.109,.344,.116,patina,.31)
  oval(.518,2.655,.102,.079,.232,.119,patina)
  box(.563,2.311,.092,.24,.492,.201,patina)
  const ledge=frame(b)
  ledge.box(39,.268,5.483,13.02,.09,.18,yellow)
  ledge.box(39,.495,4.775,.99,.523,.69,bronze)
  ledge.box(39,.805,4.775,.98,.086,.73,'#858474',.282)
  for(let j=0;j<7;j++){
    const u=33.04+1.69*j+(j>=4?1.479:0)
    for(let k=0;k<5;k++)ledge.tube(u,.318+k*.13,4.593,.314+.026*k,.141,k%2?'#736f65':'#716b5d')
    ledge.tube(u,.874,4.593,.447,.12,shadow)
    ledge.tube(u,.947,4.593,.377,.041,'#43382d')
    const height=.48+(j*7%5)*.184
    ledge.tube(u,1+height*.291,4.593,.028,height*.664,shadow)
    for(let t=0;t<17;t++){
      const r=t*2.4
      const upright=j===5||j===2
      const radius=upright?.134:.18+.108*Math.sin(j+t)
      ledge.oval(u+radius*Math.cos(r),1.02+height*(upright?.29:.65+.201*Math.sin(t*2)),4.59+radius*Math.sin(r),
        upright?.045:.125,height*(upright?.54:.179),.101,['#607e44','#6c8541','#4a652e'][(t+j)%3],.98*Math.cos(r))
    }
  }
  for(let j=0;j<9;j++){
    const m=31+j*2
    ledge.tube(m,.462,6.349,.053,.625,yellow)
    ledge.tube(m,.745,6.349,.056,.056,ivory)
    ledge.tube(m,.208,6.349,.137,.068,yellow)
  }
  for(const [u,v,dx,dz,n] of [[31.8,2.92,1.69,-1.33,5],[46.84,2.94,-1.28,-1.81,4],
    [27.41,-.7,1.94,-1.42,4],[54.81,2.33,-1.31,-1.79,6]]){
    for(let j=0;j<n;j++)ledge.oval(u+dx*j,.239,v+dz*j,.183,.33,.188,iron)
  }
}

function intersection(b:Batch){
  const {box,at,tube}=frame(b)
  const stripe=(u:number,v:number,a:number,d:number)=>{
    const n=Math.round(Math.hypot(a-u,d-v)/1.08)
    const angle=A+Math.atan2(a-u,d-v)
    for(let k=0;k<n;k++){
      const t=(k+.5)/n,p=at(u+(a-u)*t,v+(d-v)*t)
      b.ground(p.x,p.z,3.13,.511,'#ebe8df',.212,angle)
    }
  }
  stripe(4.1,5.66,-6.5,25.29)
  stripe(65.3,5.19,75.15,25.22)
  stripe(27.69,-.375,32.28,3.085)
  stripe(46.57,2.61,54.17,-1.83)
  stripe(36.09,-1.61,31.69,-6.04)
  stripe(43.89,-2.66,50.34,-7.33)
  for(const [u,v] of [[-8.48,20.29],[76.71,10.53]]){
    box(u,.208,v,.411,.019,9.1,ivory)
  }
  for(const sign of [-1,1]){
    const u=sign===1?2.71:73.53,v=sign===1?4.07:26.4
    tube(u,2.978,v,.102,5.63,iron)
    tube(u,.56,v,.178,.641,iron)
    box(u,5.689,v+sign*2.338,.139,.127,4.788,iron)
    box(u,5.09,v+sign*.664,.12,1.941,.12,iron,.767*sign)
    for(const n of [1.05,4.31]){
      const light=frame(b,u,v+sign*n,A-sign*Math.PI/2)
      light.box(0,5.138,0,.479,1.297,.318,black)
      for(let i=0;i<3;i++){
        const y=5.54-.41*i
        light.oval(0,y,.174,.147,.147,.043,i===2?'#63e998':'#211f1f')
        light.box(0,y+.17,.277,.346,.05,.268,black)
      }
    }
  }
  for(const [u,v] of [[8.56,21.4],[49.41,10.16],[79.28,20.39]]){
    const d=v>16?1:-1
    box(u,.193,v,2.74,.025,.204,ivory)
    for(const edge of [-1,1]){
      const p=at(u+d*.82,v+edge*.235)
      b.box(p.x,.193,p.z,1.18,.027,.172,ivory,A+edge*d*.43)
    }
  }
}

export function diagonalShell(b:Batch,solids:Solid[],data:Atlas){
  shellTower(b,solids,data)
  avenueOffices(b,data)
  island(b,solids)
  intersection(b)
}


export function diagonalShops(b:Batch,signs:Sign[],displays:Displays,data:Atlas){
  b.foundation=displays.foundation=foundation(data,10,-2)
  const cafe=frame(b),bank=frame(b,25.675,-2.22,Math.PI)
  function mark(f:Face,u:number,y:number,v:number,width:number,h:number,name:string,site?:number,brand?:string){
    const s:Sign={...f.at(u,v),a:f.angle,foundation:b.foundation,y,width,h,name,site,brand,theme:black,ink:ivory}
    if(brand==='cafe'){
      s.theme=buff;s.boedo='martinez';s.shopBay=[15.48,3.41]
    }
    signs.push(s)
  }
  for(const u of [-6.69,-2.95,18.34,20.82]){
    const w=u<0?3.4:2.25
    cafe.box(u,1.881,.448,w,3.241,.139,iron)
    for(let j=0;j<14;j++)cafe.box(u,.441+j*.216,.536,w-.162,.198,.054,j<10?'#848580':'#72736f')
  }
  for(let j=0;j<5;j++){
    const m=.794+j*3.121
    const p=cafe.at(m,.55)
    cafe.box(m,1.958,.439,2.77,3.719,.196,black)
    displays.add(p.x,2.031,p.z,A,2.622,2.497,'cafeteria',j%2!==0)
    cafe.box(m,.635,.559,2.737,.845,.127,'#423e3c')
    cafe.box(m,3.508,1.399,2.934,.109,2.069,'#302e31',.448)
    cafe.box(m,3.047,2.329,2.936,.228,.072,black)
    for(const side of [-1,1])cafe.box(m+1.438*side,3.474,1.396,.038,.107,2.085,bronze,.448)
  }
  for(const d of [-1,1]){
    cafe.box(10.21+d*.65,1.741,.611,1.245,3.016,.059,'#343635')
    cafe.box(10.21+d*.17,1.697,.727,.044,.861,.063,brass)
  }
  mark(cafe,7.04,4.311,.687,3.49,.743,'Café Martínez',15577,'cafe')
  cafe.box(15.06,4.062,1.166,.073,.073,1.351,black)
  cafe.oval(15.065,3.994,1.767,.076,.457,.457,'#25252b')
  for(const face of [-1,1]){
    const angle=A+face*Math.PI/2
    const badge=frame(b,15.065+face*.082,1.767,angle)
    mark(badge,0,3.987,0,.492,.527,'M')
  }
  cafe.box(19.38,4.025,.559,5.411,.825,.313,black)
  mark(cafe,19.381,4.024,.737,2.432,.633,'BBVA',11485,'bbva')
  for(let n=-1;n<=1;n++){
    const m=n*2.654
    bank.box(m,1.94,.506,2.286,3.333,.219,bronze)
    if(n===0){
      bank.box(m,1.879,.651,1.961,2.972,.076,'#322e2a')
      for(const side of [-1,1]){
        bank.box(m+side*.452,2.121,.699,.841,1.91,.041,glass[1])
        bank.box(m+side*.272,1.593,.76,.052,.677,.081,brass)
      }
    }else for(let j=0;j<19;j++)bank.box(m,.424+j*.17,.647,2.11,.152,.059,'#8f9192')
    bank.box(m,4.041,.566,2.34,.762,.29,black)
    mark(bank,m,4.051,.735,1.82,.531,'BBVA',undefined,'bbva')
  }
  mark(bank,-1.25,1.887,.755,.396,.329,'788',41774)
  b.foundation=displays.foundation=foundation(data,30,31)
  mark(frame(b,24.413,30.285,A-Math.PI),0,2.778,1.091,.565,.364,'777',37361)
  b.foundation=displays.foundation=undefined
  // Bicycle hoops, recycling container and yellow bay boundary.
  for(let j=0;j<4;j++){
    const m=4.81+j*.927
    for(const side of [-1,1])cafe.tube(m+side*.325,.577,3.89,.03,.706,'#848785')
    cafe.box(m,.926,3.89,.684,.052,.055,'#9e9f9b')
  }
  cafe.box(7.68,.772,6.24,2.09,1.158,1.383,'#828588')
  cafe.oval(7.68,1.333,6.24,1.054,.461,.712,'#a3a4a1')
  cafe.box(7.68,.282,6.24,2.174,.247,1.479,shadow)
  for(const side of [-1,1]){
    for(let k=0;k<3;k++)cafe.box(7.68+side*1.047,.792+.147*k,6.446,.028,.084,.738,k===1?ivory:'#b34c43',.412)
    cafe.box(7.68+side*1.618,.186,6.49,.085,.033,2.488,yellow)
  }
  cafe.box(7.68,.185,7.73,3.28,.033,.084,yellow)
}
