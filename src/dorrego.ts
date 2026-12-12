import type {StructureKit} from './towers.ts'
import {face} from './masonry.ts'
import {lantern,local} from './park-kit.ts'
const pi=Math.PI,oak='#805439',iron='#373f40',sienna='#ad7050', brass='#c4944b',paper='#e8dabb',glass='#83b8b7'
const textiles=['#a73e36','#28685e','#c5b99e','#233f50','#954846','#805447','#4c6552']
const ceramic=['#d6c5a3','#567e94','#41a6ad','#f0e4cd','#708274','#955e48','#cc984d']
const trunks=[[17.5,-10],[-8.5,12],[-16,11],[-13,-10],[1,-9.5],[11,-10],[6,-1],[-17.5,14],[-17,-4.5],[17.5,-2.5]]
function visitor(kit:StructureKit,x:number,z:number,a:number,i:number,apron=false){
  const {block:b}=face(kit,x,z,a)
  const jacket=['#d9cbb1','#844239','#3e5664','#736461','#2e4247','#c07742','#588a88'][i%7]
  const skin=['#ae755c','#ddb399','#ac7f65','#c49976'][i%4]
  const hair=[iron,'#59423b','#c6bab1','#422d25','#835741'][i%5]
  const h=.99+.041*(i%4)
  const step=apron?0:.093*Math.sin(i)
  for(const e of [-1,1]){
    b(.098*e,.724,e*step,.15,.747,.158,i%2?iron:'#344c62',0,-e*step)
    b(.098*e,.406,e*step+.041,.156,.091,.26,hair)
    b(.232*e,h+.343,.054,.12,.347,.163,jacket,0,-.24,e*.122)
    b(.247*e,h+.178,.176,.104,.116,.278,skin,0,e*.397)
    b(.251*e,h+.166,.315,.096,.103,.099,skin)
  }
  b(0,h+.26,0,.384,.527,.279,jacket)
  if(apron)b(0,h+.131,.151,.331,.493,.043,'#5a463b')
  kit.oval(x,h+.702,z,.142,.181,.144,skin,a)
  kit.oval(x,h+.795,z,.159,.118,.164,hair,a)
  b(0,h+.685,-.111,.244,i%3?.171:.441,.102,hair)
  b(0,h+.693,.139,.033,.044,.029,skin)
  for(const e of [-1,1]){
    b(e*.052,h+.726,.133,.028,.025,.022,iron)
    b(e*.061,h+.461,.152,.056,.143,.019,paper,0,0,-e*.391)
  }
  if(i%4===1){
    kit.column(x,h+.849,z,.249,.033,paper)
    kit.column(x,h+.919,z,.165,.14,paper)
    kit.column(x,h+.881,z,.167,.042,oak)
  }
}

// Five small displays per counter. Rotate through clocks, records, framed
// prints, pottery, cameras, stackable books, soda siphons and candle holders.
function wares(kit:StructureKit,x:number,z:number,a:number,i:number){
  const {block:b,post}=face(kit,x,z,a)
  const ink='#1f3138',gold='#e9c570',silver='#c2c6b9'
  const coin=(u:number,h:number,v:number,r:number,d:number,c:string)=>{
    const [px,pz]=local(x,z,a,u,v)
    kit.oval(px,h,pz,r,r,d,c,a)
  }
  const pattern=(n:number)=>ceramic[(i+n)%ceramic.length]
  const t=1.209
  switch(i%8){
    case 0:{
      b(0,t+.039,0,.522,.073,.242,oak)
      b(0,t+.191,0,.398,.268,.221,sienna)
      coin(0,t+.311,0,.207,.122,oak)
      coin(0,t+.3,.088,.181,.064,brass)
      coin(0,t+.3,.134,.157,.032,paper)
      for(let j=0;j<12;j++){
        const r=j*pi/6
        b(.133*Math.sin(r),t+.3+.133*Math.cos(r),.159,.012,.027,.018,ink,0,0,-r)
      }
      b(.026,t+.34,.172,.012,.114,.012,iron,0,0,-.593)
      b(-.055,t+.318,.168,.014,.117,.013,iron,0,0,1.27)
      break
    }
    case 1:{
      b(0,t+.08,0,.421,.159,.346,oak)
      for(let j=0;j<10;j++){
        b(0,t+.213+j*.003,.099-j*.023,.339,.372,.019,pattern(j),0,-.24)
      }
      coin(0,t+.239,.157,.141,.019,ink)
      coin(0,t+.245,.174,.052,.019,ceramic[6])
      coin(0,t+.245,.193,.013,.008,ink)
      break
    }
    case 2:{
      b(0,t+.272,-.09,.461,.541,.057,oak)
      b(0,t+.278,-.053,.409,.491,.032,paper)
      b(0,t+.285,-.029,.344,.394,.035,'#7db1ba')
      b(0,t+.147,-.008,.34,.121,.025,'#6d8c7c')
      coin(-.085,t+.393,-.001,.049,.014,gold)
      for(let j=0;j<6;j++){
        const h=.061+.024*((j+i)%5)
        b((j-2.5)*.05,t+.157+h*.5,.014,.049,h,.021,pattern(j))
        b((j-2.5)*.05,t+.17+h*.5,.031,.028,.023,.01,ink)
      }
      break
    }
    case 3:{
      for(const e of [-1,1]){
        const u=.124*e,r=.083,h=.287+e*.042
        const w=pattern(e+1)
        post(u,t+h*.438,0,r,h*.876,w)
        const [px,pz]=local(x,z,a,u,0)
        kit.oval(px,t+h*.623,pz,.117,h*.426,.117,w)
        post(u,t+h,0,.052,.164,w)
        for(const k of [.264,.361,1.21])post(u,t+h*k,0,k>1?.072:.091,.019,brass)
        post(u,t+h*1.24,0,.041,.014,iron)
      }
      break
    }
    case 4:{
      for(const k of [0,1]){
        const h=t+.111+k*.213
        b(0,h,-.038,.383,.205,.179,ink)
        b(0,h+.057,-.038,.388,.064,.186,silver)
        b(0,h+.1,-.038,.153,.077,.151,iron)
        coin(0,h,.073,.093,.091,iron)
        coin(0,h,.153,.075,.029,silver)
        coin(0,h,.174,.057,.023,'#203949')
        coin(.013,h+.012,.196,.018,.006,glass)
        for(const e of [-1,1])post(.133*e,h+.109,-.041,.036,.023,silver)
      }
      break
    }
    case 5:{
      for(let j=0;j<6;j++){
        const r=Math.sin(j+i)*.147,h=t+.049+j*.069
        b(0,h,0,.381,.063,.269,pattern(j),r)
        b(-.019*Math.sin(r),h,0,.391,.044,.234,paper,r)
        b(.133*Math.sin(r),h,.133*Math.cos(r),.132,.027,.013,gold,r)
      }
      break
    }
    case 6:{
      for(const e of [-1,1]){
        const u=e*.119,k=e>0?glass:'#2e8288'
        post(u,t+.18,0,.091,.34,k)
        for(let j=0;j<5;j++)post(u,t+.324+j*.014,0,.096-j*.013,.023,k)
        post(u,t+.424,0,.041,.106,silver)
        b(u+.032,t+.461,0,.166,.032,.044,silver)
        b(u+.107,t+.426,0,.029,.073,.039,iron)
        b(u-.061,t+.189,.071,.026,.249,.028,'#dcedcf')
        for(const h of [.041,.071,.266,.294])post(u,t+h,0,.097,.011,k)
      }
      break
    }
    default:{
      for(let j=-1;j<=1;j++){
        const h=.365-.089*Math.abs(j),u=j*.164
        post(u,t+.026,0,.076,.049,brass)
        post(u,t+h/2,0,.023,h,brass)
        for(const k of [.206,.739,.829])post(u,t+h*k,0,.046,.038,gold)
        post(u,t+h,0,.064,.054,brass)
        post(u,t+h+.084,0,.029,.152,paper)
      }
    }
  }
}

// Rows face the aisles, leaving space around the ten mapped tree trunks.
// Locations of traders and the selection of antiques are illustrative.
export const pitches:{x:number;z:number;a:number}[]=[]
for(const z of [-14.43,-11.91,-2.867,2.867,10.7,13.22]){
  const a=(z< -14||z===2.867||z===10.7)?pi:0
  for(let j=-6;j<6;j++){
    const x=(j+.5)*3.135+(j<0?-1.106:1.106),v=z+.028*x
    if(Math.abs(z)<4&&Math.abs(x)<5.2)continue
    if(trunks.some(([u,t])=>Math.abs(u-x)<2.186&&Math.abs(t-v)<1.941))continue
    pitches.push({x:x+804,z:v+1899,a:a-.028})
  }
}
function stand(kit:StructureKit,near:boolean,x:number,z:number,a:number,i:number){
  const {block:b}=face(kit,x,z,a)
  const cloth=textiles[i%textiles.length]
  const cover=[paper,'#c8c9ac','#f2efe2','#e1d4b7','#cdbd99'][i%5]
  const h=2.625+(i*17%8)*.021
  if(!near){
    for(const e of [-1,1])b(0,h+.134,e*.563,3.026,.051,1.237,cover,0,e*.263)
    b(0,.793,.717,2.826,.792,.727,cloth)
    return
  }
  b(0,1.17,.717,2.933,.077,.831,cloth)
  b(0,.548,.051,1.493,.362,.428,oak)
  for(let j=0;j<7;j++)b(-.64+.21*j,.574,.268,.184,.296,.052,sienna)
  for(const e of [-1,1]){
    b(0,h-.025,e*1.129,3.039,.061,.072,iron)
    b(e*1.426,1.47,0,.036,.041,2.107,iron)
    for(const q of [-1,1]){
      b(e*1.436,h*.5+.218,q*1.066,.046,h-.156,.048,iron)
      b(e*1.438,h+.113,q*.568,.054,.061,1.203,oak,0,q*.266)
      b(e*1.418,h-.247,q*.883,.056,.052,.582,iron,0,-q*.789)
    }
  }
  for(let j=-7;j<=7;j++){
    b(j*.198,h-.104,1.167,.2,.24,.041,(j+i)%4===0?cloth:cover)
    b(j*.186,.779,1.095,.046,.742,.043,j%3===0?oak:cloth)
    b(j*.186,.405,1.092,.187,.062,.046,cover)
  }
  for(let j=-2;j<=2;j++){
    const [px,pz]=local(x,z,a,j*.534,.809)
    wares(kit,px,pz,a+.079*Math.sin(j*i),i*11+7+j)
  }
  if(i%3!==1)visitor(kit,...local(x,z,a,.639*Math.sin(i),-.229),a+.162*Math.sin(i*7),i+34,true)
  if(i%4===1&&Math.abs(z-1899)>5)visitor(kit,...local(x,z,a,-.844,1.793),a+pi-.358,i+89)
}

function cafe(kit:StructureKit,x:number,z:number,a:number,i:number,near:boolean){
  const cloth=i%3?paper:'#9a3731'
  if(!near){
    kit.spire(x,2.924,z,2.041,.946,cloth)
    kit.column(x,1.724,z,.036,3.283,oak)
    kit.column(x,1.051,z,.609,.077,oak)
    kit.column(x,.69,z,.117,.716,iron)
    return
  }
  for(let k=0;k<12;k++){
    const {block:t}=face(kit,x,z,k*pi/6)
    t(0,2.932,.991,.044,.046,2.118,oak,0,.428)
    t(0,2.404,1.953,1.059,.169,.071,cloth)
  }
  for(let k=0;k<4;k++){
    const {block:t,post}=face(kit,x,z,k*pi/2+a)
    t(0,.782,.936,.443,.062,.49,sienna)
    for(const e of [-1,1]){
      for(const f of [-1,1])t(e*.193,.562,.936+f*.189,.058,.482,.049,iron)
      t(e*.19,1.037,1.141,.054,.589,.047,iron)
    }
    for(let l=0;l<3;l++)t(0,.937+l*.142,1.141,.446,.074,.047,oak)
    if(k===1||k===3){
      post(0,1.097,.401,.128,.018,paper)
      post(0,1.162,.402,.073,.126,paper)
      post(0,1.223,.402,.066,.007,'#4d3329')
      t(.081,1.172,.411,.062,.031,.054,paper)
    }
  }
}
function tango(kit:StructureKit){
  // A couple frozen mid-stride, viewed across the open centre of the fair.
  const lead='#22303a',red='#ba342f',skin='#bd8766'
  function line(p:number[],q:number[],r:number,d:number,k:string){
    const [x,y,z]=p,[u,h,v]=q,dx=u-x,dh=h-y,dz=v-z
    kit.box(804+(x+u)/2,(y+h)/2,1899+(z+v)/2,r,d,Math.hypot(dx,dh,dz)+.047,k,
      Math.atan2(dx,dz),-Math.atan2(dh,Math.hypot(dx,dz)))
  }
  for(const e of [-1,1]){
    const k=e===1?lead:red,x=.112*e,z=.172*e
    const h=e>0?1.939:1.867
    kit.oval(804+x,h,1899+z,.138,.184,.144,skin)
    kit.oval(804+x,h+.092,1899+z+e*.032,.15,.113,.147,iron)
    if(e===1){
      kit.column(804+x,2.064,1899+z,.234,.047,iron)
      kit.column(804+x,2.122,1899+z,.141,.141,lead)
      line([x,1.703,z-.134],[x,1.412,z-.179],.036,.043,paper)
    }else{
      kit.oval(804+x,1.904,1899+z-.141,.119,.123,.116,iron)
      kit.oval(804+x+.097,1.952,1899+z-.154,.059,.062,.066,red)
      kit.spire(804+x,1.035,1899+z-.073,.326,.683,k)
    }
    kit.oval(804+x,1.449,1899+z,.214,.433,.152,k)
    for(const f of [-1,1]){
      const knee=[x+f*.126,.801,z-e*.096+f*.201]
      const toe=[x+f*.158,.416,z+f*.409]
      line([x+f*.086,1.181,z],knee,.151,.142,k)
      line(knee,toe,.117,.104,e>0?lead:skin)
      line(toe,[toe[0],.397,toe[2]-e*.132],.111,.081,e>0?iron:red)
      const elbow=f>0?[.369,1.491,e*.236]:[-.279,1.586,e*.125]
      line([x+f*.137,1.629,z],elbow,.112,.103,e>0?k:skin)
      line(elbow,f>0?[.541,1.797,.009]:[-.222,1.506,-e*.211],.088,.098,e>0?k:skin)
    }
  }
  kit.oval(804.542,1.809,1899,.073,.098,.067,skin)
}
export function plazaDorrego(kit:StructureKit,near:boolean){
  // The square is longer along the east-west axis. Keep its northern
  // edge just inside the diagonal line of the surveyed kerb.
  const {block:b}=face(kit,804,1899,0)
  if(!near)b(0,.254,.241,50.66,.143,35.47,'#976f5d')
  else for(let j=-36;j<=36;j++){
    const v=j*.477+.24
    for(let k=-41;k<=41;k++){
      const u=k*.61+(j%2)*.205
      const border=Math.abs(j)===35||Math.abs(k)===40
      const color=border?'#e3cc9f':['#bf9275','#bd8f72','#b68a73','#bd9379','#bb9077'][Math.abs(j*1727+k*1993+j*k*37)%5]
      b(u,.337,v,.594,.026,.459,color)
    }
  }
  for(const [i,p] of pitches.entries())stand(kit,near,p.x,p.z,p.a,i)
  for(const e of [-1,1])for(let i=-3;i<=3;i++){
    cafe(kit,804+e*22.49,1899+i*4.71,i*.341,i+7+e,near)
  }
  if(near){
    for(const [u,v] of trunks){
      b(u,.372,v,1.547,.041,1.548,'#6a5545')
      for(const e of [-1,1]){
        b(u+e*.809,.417,v,.115,.154,1.724,'#a7917d')
        b(u,.414,v+e*.811,1.538,.151,.106,'#cab19a')
      }
    }
    for(const u of [-19,19])for(const v of [-6.52,6.52])lantern(kit,804+u,1899+v,3.68)
    for(let j=0;j<8;j++){
      const a=j*pi/4
      visitor(kit,804+2.46*Math.sin(a),1899+2.83*Math.cos(a),a+pi+.13*Math.cos(j),j+123)
    }
    tango(kit)
  }
}

