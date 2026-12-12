import inventory from './gardens.json' with {type:'json'}
import {equestrian} from './bronzes.ts'
import {face} from './masonry.ts'
import {eachSpan,local,lantern} from './park-kit.ts'
import {sites} from './sites.ts'
import type {StructureKit} from './towers.ts'

const pi=Math.PI,tau=pi*2,iron='#354344',bronze='#425a53',verdigris='#57827a',copper='#bd8d4e',cream='#f6ebd4',white='#fff8e8',stone='#ceb89f',slate='#656467',brick='#a25037',glass='#355164',grey='#b4afa7',steel='#899999',cyan='#92c6cd'
// L10, L14 and L15 use the first dedicated version recorded by the
// collection audit, before the modeled horses, casts and plinths were replaced.
const old:Record<string,number>={L06:1220,L10:68,L14:272,L15:272,L01:28,L02:13,L03:inventory.L03.previous,L04:inventory.L04.previous,L05:28,L07:inventory.L07.previous,L09:3,L34:inventory.L34.previous}
export const icons=sites.slice(150).filter(s=>s.id<'L16'&&s.id!=='L08'||s.id==='L34').map(s=>({...s,previous:old[s.id]||0}))

type Vec=[number,number,number]
function girder(kit:StructureKit,p:Vec,q:Vec,w:number,d:number,col:string){
  const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2]
  kit.box(.5*(p[0]+q[0]),.5*(p[1]+q[1]),.5*(p[2]+q[2]),w,d,Math.hypot(dx,dy,dz),col,Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)))
}
function point(x:number,z:number,a:number,u:number,y:number,v:number):Vec{
  const [px,pz]=local(x,z,a,u,v)
  return [px,y,pz]
}

function obelisco(kit:StructureKit,near:boolean){
  // Match the taper of the shaft in plaza.ts at the four lookout windows.
  const legends=[['SEGUNDA FUNDACIÓN','POR JUAN DE GARAY','XI DE JUNIO DE MDLXXX'],['BUENOS AIRES','A LA REPÚBLICA','MDXXXVI'],[],['CAPITAL FEDERAL']]
  const radius=(y:number)=>3.48-(y-1.3)*1.33/60.8
  for(let j=0;j<4;j++){
    const angle=j*pi*.5
    const {block:b}=face(kit,0,0,angle)
    if(!near){
      b(0,62.04,2.17,4.34,.079,.116,'#eee9db')
      for(const e of [-1,1]){
        b(e*.42,60.326,2.292,.071,1.677,.143,white,0,-.022)
        b(0,60.327+e*.821,2.313,.918,.077,.168,cream)
      }
      continue
    }
    for(let k=0;k<4;k++){
      const length=12-k*1.3
      b(0,.665+.22*k,length*.5,length,.063,.073,'#d2c7af')
      for(let i=1;i<11;i++)b(length*(i/11-.5),.545+.22*k,length*.5+.006,.014,.172,.025,'#d3c9b7')
    }
    // Thin, alternating construction joints along the painted concrete.
    for(let level=0;level<44;level++){
      const h=1.63+level*1.348,r=radius(h)
      b(0,h,r+.009,2*r-.022,.014,.017,'#f0ebde')
      if(h<12)for(let m=-2;m<=2;m++)b((m+(level%2)*.46)*r*.335,h+.672,r-.003,.012,1.322,.018,'#f3ecde',0,-.0219)
    }
    for(let k=-2;k<=2;k++){
      b(k*.146,60.324,2.348,.021,1.562,.04,'#60686b')
      b(0,60.318+k*.281,2.355,.751,.024,.043,'#828889')
    }
    for(const e of [-1,1])for(let i=0;i<3;i++){
      b(e*(.488+.068*i),60.327,2.26,.062,1.777,.091,cream,0,-.022)
      b(e*(2.711+.862*i),1.028,4.53,.58,.114,.76,iron)
      b(e*(2.711+.862*i),1.103,4.53,.47,.087,.617,'#c3c7b7')
    }
    for(const [k,label] of legends[j].entries()){
      const y=11.446-k*.443
      kit.logo(label,...point(0,0,angle,0,y,radius(y)+.022),Math.min(3.64,label.length*.186),.306,angle,'#b5afa1')
    }
    if(j===2){
      for(const e of [-1,1]){
        b(e*.636,2.66,3.526,.086,2.677,.163,cream)
        b(e*.107,2.356,3.618,.037,.406,.079,copper)
      }
      for(let k=-4;k<=4;k++)b(k*.13,2.584,3.561,.024,2.48,.051,'#514942')
      for(const y of [1.45,2.82,3.331,3.868])b(0,y,3.592,1.224,.055,.049,iron)
      b(0,3.997,3.481,1.481,.145,.283,white)
    }
  }
}
function flower(kit:StructureKit,near:boolean){
  const x=-1017,z=-2499
  if(!near){
    kit.column(x,.367,z,4.9,1.11,steel)
    kit.column(x,2.749,z,1.8,4.25,slate)
    kit.solids.push({x,z,w:16.5,d:16.5,h:20.86,rotation:0})
  }
  for(let j=0;j<6;j++){
    const a=pi*j/3
    const {block:b,post}=face(kit,x,z,a)
    if(!near){
      post(0,18.284,2,.45,.746,'#e2c775')
      b(0,4.663,1.466,1.199,7.673,1.1,steel,0,.462)
    }else{
      // Profile ribs use the same ellipsoid as the aluminium shells.
      function xyz(t:number,u:number):Vec{
        const h=11.624*Math.sin(t),v=1.47*Math.cos(t)*Math.cos(u)
        return point(x,z,a,5.11*Math.cos(t)*Math.sin(u),11.4+h*Math.cos(.57)-v*Math.sin(.57),6+h*Math.sin(.57)+v*Math.cos(.57))
      }
      for(let i=0;i<12;i++){
        const u=tau*i/12
        for(let k=-9;k<9;k++)girder(kit,xyz(k*pi/18,u),xyz((k+1)*pi/18,u),.044,.046,i%3?'#92a8ae':'#edf1e9')
      }
      for(let k=0;k<7;k++)post(0,1.131+k*.596,2,.369,.109,slate)
    }
  }
  for(let k=0;k<96;k++){
    const {block:b}=face(kit,x,z,tau*k/96)
    if(!near)b(0,.506,26.14,1.764,.384,.711,grey)
    else{
      b(0,.716,26.14,1.689,.057,.794,cream)
      if(!(k%8))b(0,.594,25.642,.379,.124,.22,iron)
    }
  }
}
function planetarium(kit:StructureKit,near:boolean){
  const x=-2573,z=-3915
  if(!near){
    kit.column(x,4.154,z,6.42,7.62,glass)
    for(const h of [2.47,5.471,7.55])kit.column(x,h,z,6.77,.44,grey)
  }
  for(let k=0;k<108;k++){
    const a=k*tau/108
    const {block:b,post}=face(kit,x,z,a)
    if(!near){
      b(0,9.968,21.041,.097,3.629,.137,grey)
      if(k%3===0)b(0,7.382,20.542,.33,.945,4.87,stone)
      continue
    }
    b(0,9.832,21.197,1.231,.076,.101,steel)
    for(const y of [8.696,11.217])b(0,y,21.156,1.216,.128,.103,'#5b6b6a')
    for(const e of [-1,1]){
      b(e*.079,9.788,21.22,.048,2.556,.066,cream)
      b(0,9.952,21.188,.04,3.151,.053,steel,0,0,e*.385)
    }
    for(let j=0;j<3;j++){
      b(0,8.018+.177*j,23.079,1.288,.043,.074,j%2?cyan:cream)
      b(0,11.613+.177*j,23.079,1.288,.043,.074,j%2?cyan:cream)
    }
    b(0,1.297,35.86,2.097,.066,.075,slate)
    b(0,.738,35.86,2.098,.067,.074,slate)
    post(0,.97,35.86,.043,.849,slate)
    post(0,4.372,6.415,.064,7.638,white)
    for(let j=0;j<4;j++)b(0,3.516+.146*j,6.469,.392,.05,.076,grey)
    // Geodesic bands with intermittent lamps on the dome skirt.
    for(let k=0;k<16;k++){
      const t=(k+.5)*pi/32
      b(0,11.7+17.133*Math.sin(t),18.048*Math.cos(t),.04,.076,1.81,k%2?'#ddeae5':'#c2d6d7',0,pi/2-t)
      if(k%2===0)b(0,11.716+17.149*Math.sin(t),18.054*Math.cos(t),1.063*Math.cos(t),.067,.062,white)
    }
  }
  for(let i=0;i<3;i++){
    const a=i*tau/3
    const {block:b}=face(kit,x,z,a)
    if(!near){
      b(0,1.537,24.115,5.1,.519,23.92,grey,0,.091)
      b(0,2.122,10.45,5.77,4.38,7.04,cream)
    }else{
      for(let n=0;n<43;n++)b(0,2.858-n*.046,12.48+n*.539,5.1,.034,.052,'#6e6b66')
      for(const e of [-1,1]){
        b(e*2.447,2.84,24.115,.077,.103,23.92,steel,0,.091)
        for(let k=0;k<39;k++)b(e*2.447,3.38-k*.057,12.633+k*.608,.072,1.069,.073,steel)
      }
    }
  }
}
function clockTower(kit:StructureKit,near:boolean){
  const x=779,z=-1241
  if(!near){
    kit.column(x,58.917,z,5.999,.472,cream)
    kit.column(x,61.17,z,5.931,.453,verdigris)
  }
  for(let j=0;j<4;j++){
    const a=j*pi/2
    const {block:b,shaft,arch,opening,railing}=face(kit,x,z,a,5.644)
    if(!near){
      for(const e of [-1,1]){
        b(e*4.991,29,.041,.861,47,.733,stone)
        b(e*4.94,6.213,.311,1.094,11.294,1.376,cream)
      }
      b(0,6.614,.079,6.99,11.746,.399,stone)
      b(0,6.924,.393,3.524,9.26,.286,iron)
      for(const h of [14.232,26.922,29.231,39.18,52.144])b(0,h,.278,12.12,.189,1.051,cream)
      continue
    }
    // Retain the original hand-painted dial. Model its cast frame and minute marks.
    for(let i=0;i<60;i++){
      const t=i*pi/30
      b(3.46*Math.sin(t),46+3.46*Math.cos(t),.138,.371,.224,.167,copper,0,0,-t)
      b(3.664*Math.sin(t),46+3.664*Math.cos(t),.13,.403,.188,.265,cream,0,0,-t)
      b(3.082*Math.sin(t),46+3.082*Math.cos(t),.129,i%5?.037:.098,i%5?.123:.259,.041,iron,0,0,-t)
    }
    for(const e of [-1,1]){
      shaft(e*3.327,1.013,.956,.411,9.671,cream)
      shaft(e*3.486,29.337,.425,.361,8.666,cream)
      arch(e*1.8,37.82,.417,.849,.184,cream)
      for(let i=0;i<12;i++)b(e*1.8,32.19+.467*i,.344,1.631,.137,.371,iron,0,-.341)
      for(let i=0;i<27;i++)b(e*5.044,14.15+.94*i,.398,1.055,.763,.532,stone)
    }
    for(let i=0;i<47;i++)b(0,14.23+i*.298,.019,9.193,.036,.054,'#814732')
    for(const y of [17.683,23.74])opening(0,y,.079,1.568,2.47,stone,.651)
    opening(0,1.044,.69,3.576,6.163,cream,1.721,true)
    arch(0,7.184,.947,2.24,.318,cream)
    for(let i=0;i<6;i++)b(0,.328+i*.125,1.918-i*.269,8.763,.133,.821,grey)
    railing(0,51.542,.478,11.874,cream)
    for(let k=-10;k<=10;k++)for(const h of [12.296,27.31,39.35,50.39])b(k*.537,h,.542,.253,.388,.431,cream)
  }
}

function mujer(kit:StructureKit,near:boolean){
  const angle=.044
  const {block:b,post}=face(kit,1484,546,angle)
  if(!near){
    for(const e of [-1,1]){
      b(0,4.933,e*2.941,174.7,.493,.173,white)
      b(0,6.417,e*2.821,174.561,.1,.139,white)
      for(let i=-29;i<=29;i++)b(3*i,5.688,e*2.817,.141,1.57,.151,white)
    }
    return
  }
  for(let j=-269;j<=269;j++)b(j*.322,5.281,0,.296,.033,4.851,j%3?'#ac7550':'#b1794e')
  for(const side of [-1,1]){
    for(let j=0;j<5;j++)b(0,5.393+j*.189,side*2.823,174.79,.038,.039,'#b4bdb6')
    for(let j=-86;j<=86;j++){
      b(j,5.784,side*2.791,.073,1.283,.123,white)
      b(j,5.319,side*2.791,.155,.137,.268,grey)
      b(j,6.358,side*2.783,.115,.104,.16,steel)
    }
    for(let k=0;k<20;k++)b(-49+3.3*k,5.678,side*.158,.581,.329,.171,steel)
  }
  for(const u of [-52,24,57]){
    const r=u===24?6:2
    for(let j=0;j<14;j++)post(u,.273+j*.219,0,r+.053,.073,cream)
  }
}
function transporter(kit:StructureKit,near:boolean){
  // Axis follows the historic steel crossing, separate from the road bridge.
  const [x,z,r]=inventory.L06.box,a=r-pi/2
  const {block:b,post}=face(kit,x,z,a)
  const P=(u:number,y:number,v:number)=>point(x,z,a,u,y,v)
  const metal='#393f3e',edge='#535754'
  if(!near){
    kit.solids.push({x,z,w:103,d:10.32,h:43.9,rotation:a,minY:36.4})
    for(const e of [-1,1]){
      const [px,pz]=local(x,z,a,38.5*e,0)
      kit.solids.push({x:px,z:pz,w:9.64,d:14,h:44,rotation:a})
      b(38.5*e,1.51,0,11.54,3,17.18,grey)
      b(38.5*e,3.08,0,10.99,.337,17.47,cream)
      for(const s of [-1,1]){
        for(const k of [-1,1])girder(kit,P(e*38.5+k*4.41,3,s*7.133),P(e*38.5+k*2.6,38,s*4.8),.779,.784,metal)
        for(let i=0;i<7;i++){
          const h=3.31+i*4.97,w=4.41-i*.256,v=7.13-i*.33
          b(e*38.5,h,v*s,w*2,.39,.376,metal)
          b(e*38.5+s*w,h,0,.39,.37,2*v,metal)
          for(const k of [-1,1]){
            girder(kit,P(e*38.5-w*k,h,v*s),P(e*38.5+(w-.256)*k,h+4.97,(v-.33)*s),.184,.231,metal)
            girder(kit,P(e*38.5+w*s,h,v*k),P(e*38.5+(w-.256)*s,h+4.97,-(v-.33)*k),.146,.234,metal)
          }
        }
      }
      for(const y of [36.5,43.56])b(0,y,e*4.816,103.012,.713,.524,metal)
      for(let i=-10;i<=10;i++){
        b(i*5.12,40.117,e*4.811,.314,7.051,.373,metal)
        b(i*5.12,36.414,0,.455,.471,9.786,metal)
        if(i<10)for(const k of [-1,1])b(i*5.12+2.56,40.017,e*4.828,.248,8.713,.213,edge,0,0,k*.621)
      }
    }
    // The historic car remains docked. Its rigid suspension, tram rails
    // and timber passenger shelters sit clear of the central channel.
    const car=-26.21
    b(car,3.231,0,12,.731,8,metal)
    for(const e of [-1,1]){
      b(car,6.341,e*3.147,11.86,.277,1.713,'#754632')
      b(car,4.459,e*3.776,11.72,1.802,.154,'#9c5735')
      b(car,35.657,e*3.744,12.289,.786,.42,edge)
      for(const u of [-5.66,0,5.66]){
        b(car+u,20.941,e*3.776,.179,29.312,.167,iron)
        const [px,pz]=local(x,z,a,car+u,e*3.776)
        kit.solids.push({x:px,z:pz,w:.189,d:.174,h:36.5,minY:6.247,rotation:a})
      }
      for(let j=0;j<5;j++){
        const h=6.447+j*5.772
        b(car,h,e*3.776,11.54,.143,.166,edge)
        for(const k of [-1,1])girder(kit,P(car+k*5.66,h+(j%2?0:5.772),e*3.776),P(car,h+(j%2?5.772:0),e*3.776),.129,.143,metal)
      }
    }
    const [cx,cz]=local(x,z,a,car,0)
    kit.solids.push({x:cx,z:cz,w:12,d:8,h:6.529,minY:2.871,rotation:a})
    return
  }
  const car=-26.21,rust='#805133',wood='#af6b41',pale='#d6c5a4',pin='#96958c'
  for(let j=0;j<63;j++){
    const u=car+((j+.5)/63-.5)*11.931
    b(u,3.622,0,.183,.088,7.82,[wood,'#a86a45','#b3784a'][j%3])
    for(const e of [-1,1])for(const k of [-1,1])post(u,3.672,e*.714+k*.097,.024,.026,pin)
  }
  for(const e of [-1,1]){
    b(car,3.708,e*.714,12,.085,.082,slate)
    b(car,3.671,e*.714,12,.062,.146,iron)
    for(const h of [2.94,3.478])b(car,h,4*e,12.024,.072,.178,edge)
    for(const v of [2.432,3.851]){
      b(car,6.462,v*e,11.93,.104,.122,pale)
      for(const h of [3.761,4.159,4.946,6.183])b(car,h,v*e,11.894,.106,.127,rust)
      if(v<3)for(let j=-9;j<=9;j++)b(car+j*.591,4.493,e*v,.049,1.573,.06,iron)
    }
    for(let j=0;j<17;j++){
      const u=car+(j-8)*.676
      b(u,5.57,3.846*e,.616,1.201,.052,j%3?glass:'#4f676d')
      b(u+.322,4.938,3.933*e,.052,2.471,.151,pale)
      b(u,5.594,3.939*e,.581,.034,.037,pale)
      b(u,5.534,3.941*e,.034,1.128,.056,pale)
      b(u,4.583,e*3.867,.563,.592,.098,wood)
      b(u,4.581,e*3.93,.444,.486,.052,rust)
      for(const k of [-1,1])b(u+k*.135,4.574,e*3.969,.026,.448,.042,wood)
      b(u,6.531,e*3.144,.059,.077,1.618,pale)
    }
    for(let j=-23;j<=23;j++)b(car+j*.25,3.224,e*4.014,.059,.064,.047,pin)
    for(const k of [-1,1]){
      const xx=car+k*5.617
      b(xx,4.228,0,.059,.091,4.755,steel)
      for(let j=-10;j<=10;j++)b(xx,3.972,j*.216,.049,.597,.049,edge)
      for(let j=0;j<2;j++){
        const u=car+k*(3.979+j*.941)
        kit.oval(...P(u,35.827,3.978*e),.416,.416,.111,slate,a)
        kit.oval(...P(u,35.827,4.081*e),.157,.157,.099,pin,a)
      }
    }
    // Catwalk, running rails and paired lattice girders.
    for(const h of [36.092,36.876,43.171,43.949])b(0,h,e*4.82,103.1,.094,.766,edge)
    b(0,35.961,e*3.752,102.7,.126,.15,slate)
    for(let j=0;j<253;j++){
      const u=((j+.5)/253-.5)*102.7
      b(u,43.991,e*4.008,.381,.067,1.028,slate)
      if(j%3===0)b(u,44.527,e*4.643,.061,1.147,.061,edge)
    }
    for(let j=0;j<3;j++)b(0,44.177+j*.447,e*4.647,102.817,.067,.082,edge)
    for(let j=-10;j<=10;j++){
      const u=j*5.12
      for(const h of [36.518,43.588]){
        b(u,h,e*5.152,.988,.885,.132,edge)
        for(let row=-2;row<=2;row++)for(let col=-2;col<=2;col++)
          b(u+.187*col,h+row*.161,e*5.234,.062,.063,.058,pin)
      }
      for(const q of [-1,1]){
        b(u+q*.171,40.044,e*4.811,.059,6.388,.471,edge)
        for(let k=-14;k<=14;k++)b(u+q*.109,40.044+k*.211,e*5.014,.057,.058,.057,pin)
      }
      if(j===10)continue
      for(const q of [-1,1]){
        const t=q*.621
        b(u+2.56,40.017,e*4.947,.287,8.714,.049,slate,0,0,t)
        for(let k=-13;k<=13;k++){
          const dy=.291*k
          b(u+2.56-Math.sin(t)*dy,40.017+Math.cos(t)*dy,e*4.995,.061,.061,.045,pin,0,0,t)
        }
      }
      girder(kit,P(u,43.489,4.584*e),P(u+5.12,43.489,-4.584*e),.146,.166,slate)
    }
    // Tapered tower legs with riveted splice plates on both faces.
    const center=e*38.5
    for(const q of [-1,1])for(const side of [-1,1]){
      for(let level=0;level<8;level++){
        const w=4.41-level*.256,v=7.13-level*.33,h=3.31+level*4.97
        b(center+q*w,h,side*v,1.062,.873,1.071,edge)
        for(let m=-2;m<=2;m++)for(let n=-2;n<=2;n++){
          b(center+q*w+m*.196,h+n*.157,side*(v+.549),.071,.068,.056,pin)
          b(center+q*(w+.552),h+n*.157,side*v+m*.196,.066,.068,.069,pin)
        }
        if(level<7)for(let j=0;j<13;j++){
          const t=(j+.5)/13
          b(center+q*(w-.256*t),h+4.97*t,side*(v-.33*t+.392),.065,.069,.053,pin)
          b(center+q*(w-.256*t+.39),h+4.97*t,side*(v-.33*t),.058,.072,.071,pin)
        }
      }
    }
    for(let i=0;i<96;i++)b(center,3.225+.349*i,6.6-.023*i,1.081,.059,.149,grey)
    for(const q of [-1,1])b(center+q*.513,19.963,5.512,.093,33.63,.083,edge,0,-.067)
    for(let level=0;level<7;level++){
      const h=3.23+level*4.97,v=6.6-.33*level
      b(center,h,v,2.711,.113,1.461,slate)
      for(const q of [-1,1]){
        for(let j=0;j<4;j++)b(center+q*(.564+j*.224),h+.503,v+.697,.038,1.01,.039,edge)
        b(center+q*.929,h+1.015,v+.697,.876,.045,.048,edge)
      }
    }
  }
}
function caminito(kit:StructureKit,near:boolean){
  const colors=['#239393','#c84233','#eed049','#3379a5','#c56c37','#63a569','#b83b34','#e29929','#276883']
  for(const [j,entry] of inventory.L07.edges.entries()){
    const [x,z,a,len,H]=entry as number[]
    const {block:b,railing,opening}=face(kit,x,z,a)
    const floors=Math.max(1,Math.round(H/3.015)),step=H/floors
    const count=Math.max(1,Math.round(len/2.772)),pitch=len/count
    for(let f=0;f<floors;f++){
      const y=f*step
      if(!near){
        b(0,y+step-.099,.21,len+.23,.174,.55,cream)
        if(f>0)b(0,y+.057,.494,len,.126,1.084,iron)
      }
      for(let k=0;k<count;k++){
        const u=(k+.5-count/2)*pitch
        const paint=colors[(j*7+Math.floor(k/2)*4+f*2)%colors.length],trim=colors[(j+3+f+k)%colors.length]
        const w=Math.min(1.39,pitch*.57)
        const door=!f&&k%2===0,winBottom=door?.289:.559
        if(!near){
          b(u,y+step*.5,.103,pitch+.027,step,.247,paint)
          b(u,y+step*.5,.257,w,step*.629,.133,glass)
          continue
        }
        const ribs=Math.ceil(pitch/.138)
        for(let k=0;k<ribs;k++){
          const m=pitch*((k+.5)/ribs-.5)
          if(Math.abs(m)<w/2+.16){
            b(u+m,y+step-.27,.25,.053,.449,.079,paint)
          }else b(u+m,y+step*.5,.25,.061,step,.083,paint)
        }
        opening(u,y+winBottom,.323,w,step*.63,cream,0,door)
        for(const e of [-1,1]){
          const panel=door?paint:trim
          b(u+e*w*.691,y+winBottom+step*.307,.506,w*.233,step*.634,.128,panel)
          if(!door)for(let l=0;l<9;l++)b(u+e*w*.691,y+winBottom+.13+l*step*.062,.588,w*.237,.066,.07,panel,0,-.293)
        }
        if(f){
          railing(u,y+.159,.971,pitch-.06,iron)
          b(u,y-.263,.632,.085,.084,.999,iron,0,-.76)
          if((j+k+f)%3===0){
            b(u,y+1.103,1.047,.872,.177,.279,'#a04424')
            for(let l=-2;l<=2;l++){
              const [px,pz]=local(x,z,a,u+l*.163,1.084)
              kit.foliage(px,y+1.27,pz,.167,.221,.149,'#68934d')
              kit.oval(px,y+1.43,pz,.127,.102,.136,l%2?'#f76256':'#f4e6b4')
            }
          }
        }
      }
    }
    if(!near)b(0,H+.032,.213,len+.25,.134,.757,iron)
  }
  eachSpan(inventory.L07.route,(x,z,a,w,i)=>{
    const {block:b}=face(kit,x,z,a)
    if(!near)b(0,.267,0,w+.55,.076,5.18,'#a89e8f')
    else{
      for(let n=0;n<w;n+=.326)b(n-w/2,.319,0,.029,.017,5.184,'#877f74')
      if(i%2)lantern(kit,...local(x,z,a,-w/3,2.69),3.702)
    }
  })
}

function spatial(kit:StructureKit,near:boolean){
  const x=-6634.25,z=7345.75
  if(!near){
    kit.column(x,91,z,4.66,182,'#c7c8bf')
    kit.column(x,185.5,z,2.196,9,white)
    kit.column(x,198.5,z,.439,19,iron)
    kit.solids.push({x,z,w:9.4,d:9.4,h:190,rotation:0})
    kit.solids.push({x,z,w:.89,d:.89,h:208,rotation:0,minY:190})
    for(const [u,v,px,pz] of inventory.L34.cables){
      const dx=(px-u)/4,dz=(pz-v)/4
      const base:Vec=[px/4,.561,pz/4]
      for(const y of [84,128,175])girder(kit,base,[x,y,z],.167,.172,steel)
      kit.box(px/4,1.382,pz/4,4.27,2.764,3.18,grey,Math.atan2(dx,dz))
    }
  }
  for(const [h,r] of [[80,13.47],[128,18.32],[176,14.88]]){
    const base=.168
    if(!near)kit.solids.push({x,z,w:r*1.9,d:r*1.9,rotation:base,h:h+6.49,minY:h-6.3})
    for(let j=0;j<6;j++){
      const a=base+j*pi/3
      const {block:b}=face(kit,x,z,a)
      const L=r*Math.cos(pi/6)
      if(!near){
        b(0,h+1.8,L*.5,r,4.8,L,'#b4b5aa')
        b(0,h+1.88,L,r,3.53,.296,glass)
        for(const d of [-.741,4.48])b(0,h+d,L*.5,r+.171,.954,L+.87,white)
        b(0,h-2.31,L*.52,r*.289,2.4,L*1.122,cream,0,-.342)
        for(const e of [-1,1])b(e*r*.477,h+1.74,L,.739,5.521,.921,white)
      }else{
        const f=face(kit,x,z,a,L)
        for(let k=-6;k<=6;k++){
          b(k*r/13,h+1.874,L+.266,.154,3.929,.265,cream)
          b(k*r/13,h+5.184,L+.193,.109,.783,.162,steel)
        }
        for(const y of [.21,2.67,3.61,5.55])b(0,h+y,L+.236,r,.103,.161,steel)
        f.railing(0,h-.209,.664,r-.268,white)
        for(let k=-4;k<=4;k++)b(k*r/11,h-1.288,L*.842,.149,.261,L*.452,white,0,-.324)
      }
    }
  }
  for(let j=0;j<6;j++){
    const {block:b}=face(kit,x,z,.168+j*pi/3)
    if(!near){
      b(0,89,4.372,1.561,178,.879,j%2?slate:blueSteel)
      for(const e of [-1,1])b(e*1.38,89,4.319,.687,178,.823,white)
    }else for(let k=0;k<60;k++){
      b(0,1.37+k*2.94,4.911,2.47,.131,.17,steel)
      for(const e of [-1,1])b(e*1.275,1.37+k*2.94,4.757,.119,2.94,.113,grey)
    }
  }
}
const blueSteel='#4b6975'
export function steps(kit:StructureKit,x:number,z:number,a:number,w:number,d:number,y:number,n:number,near:boolean){
  const {block:b}=face(kit,x,z,a)
  if(!near){
    b(0,.479+y*.146,0,w,y*.34,d,grey)
    b(0,.47+y*.667,0,w*.746,y*.674,d*.746,stone)
    b(0,.431+y,0,w*.884,.34,d*.884,cream)
  }else{
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      b(0,.467+y*.307*t,0,w*(1.27-.26*t),y*.31/n,d*(1.27-.26*t),i%2?stone:cream)
    }
    for(const e of [-1,1]){
      b(0,.499+y*.669,e*d*.38,w*.517,y*.441,.141,'#bca78e')
      b(0,.499+y*.669,e*d*.399,w*.419,y*.324,.095,bronze)
      for(let j=-5;j<=5;j++)b(j*w*.037,.441+y*.69,e*d*.411,.075,.089,.061,copper)
    }
  }
}
export function horse(kit:StructureKit,near:boolean,x:number,z:number,a:number,y:number,s:number,color=bronze){
  const P=(u:number,h:number,v:number)=>point(x,z,a,u*s,y+h*s,v*s)
  const joint=(u:number,h:number,v:number,w:number,r:number,d:number)=>kit.oval(...P(u,h,v),w*s,r*s,d*s,color,a)
  if(!near){
    joint(0,1.39,0,1.05,.471,.428)
    joint(-.664,1.394,0,.546,.498,.484)
    joint(.807,1.493,0,.467,.552,.4)
    joint(1.084,1.941,0,.319,.661,.314)
    joint(1.379,2.269,0,.442,.287,.273)
    for(const e of [-1,1]){
      const f=e*.245
      girder(kit,P(-.729,1.39,f),P(-.797,.756,f),.262*s,.263*s,color)
      girder(kit,P(-.797,.756,f),P(-.761+e*.29,.05,f),.135*s,.167*s,color)
      girder(kit,P(.719,1.324,f),P(1.183,.849+e*.481,f),.224*s,.207*s,color)
      girder(kit,P(1.183,.849+e*.481,f),P(1.09+e*.251,.46+e*.383,f),.151*s,.156*s,color)
    }
    girder(kit,P(-1.015,1.654,0),P(-1.527,.383,0),.179*s,.218*s,color)
    return
  }
  joint(1.657,2.128,0,.286,.175,.199)
  for(const e of [-1,1]){
    joint(1.281,2.539,e*.142,.07,.16,.072)
    joint(1.424,2.391,e*.26,.061,.058,.038)
    joint(-.761+e*.29,.111,e*.245,.152,.104,.132)
    joint(1.09+e*.251,.46+e*.383,e*.245,.147,.091,.129)
  }
  for(let j=0;j<8;j++)joint(.716+.065*j,1.836+.101*j,0,.119,.15,.209)
}
export function pedestal(kit:StructureKit,near:boolean,x:number,z:number,a:number,y:number,r:number,color:string){
  const {column}=kit
  if(!near){
    column(x,.52+y/2,z,r,y,color)
    column(x,.56+y,z,r*1.21,.392,cream)
    for(const h of [.91,1.41,y*.68])column(x,h,z,r*1.23,.226,stone)
    return
  }
  for(let i=0;i<24;i++){
    const {block:b}=face(kit,x,z,a+tau*i/24)
    b(0,y*.575,r,.127,y*.514,.141,cream)
    b(0,y+.237,r*1.057,.161,.29,.249,copper)
    for(const k of [1.761,y*.889])b(0,k,r,.28*r,.083,.221,stone)
  }
}
export function statue(kit:StructureKit,near:boolean,x:number,z:number,a:number,y:number,s:number,col:string){
  // Small faceted drapery and plinths. No portraits on monuments.
  if(!near){
    kit.column(x,y+.085*s,z,.623*s,.17*s,col)
    kit.spire(x,y+.762*s,z,.529*s,1.479*s,col)
    kit.oval(x,y+1.473*s,z,.327*s,.618*s,.266*s,col,a)
    kit.oval(x,y+2.156*s,z,.182*s,.223*s,.173*s,col,a)
    for(const e of [-1,1])girder(kit,point(x,z,a,e*.182*s,y+1.832*s,0),point(x,z,a,e*.523*s,y+(1.741+.323*e)*s,.09*s),.197*s,.188*s,col)
    return
  }
  for(let j=0;j<12;j++){
    const f=face(kit,x,z,a+j*pi/6)
    f.block(0,y+.724*s,.304*s,.077*s,1.147*s,.103*s,col,0,-.299)
  }
}
function monument(kit:StructureKit,id:string,near:boolean,x:number,z:number){
  if(id==='L09'){
    if(!near){
      kit.solids.push({x,z,w:4.85,d:4.85,h:18.99,rotation:0})
      for(let k=0;k<4;k++)kit.box(x,.565+.237*k,z,8.13-.642*k,.24,8.13-.642*k,cream)
      kit.box(x,2.968,z,4.85,3.451,4.85,white)
      for(const h of [1.34,1.753,4.63,4.832,5.056])kit.box(x,h,z,5.24,.19,5.24,cream)
      // Square masonry courses taper into the cap.
      for(let n=0;n<24;n++)kit.box(x,5.027+(n+.5)*.436,z,3.881-n*.084,.448,3.881-n*.084,white)
      for(let j=0;j<4;j++){
        const {block:b}=face(kit,x,z,j*pi/2)
        b(0,3.26,2.448,2.54,1.92,.081,cream)
      }
      kit.box(x,15.68,z,2.147,.479,2.147,cream)
    }else for(let j=0;j<4;j++){
      const {block:b}=face(kit,x,z,j*pi/2)
      for(const e of [-1,1]){
        b(e*1.397,3.119,2.473,.141,2.61,.137,stone)
        b(0,3.119+e*1.186,2.477,2.766,.124,.168,stone)
      }
      for(let k=-6;k<=6;k++)b(k*.376,4.4,2.501,.17,.21,.229,cream)
    }
    statue(kit,near,x,z,pi/2,15.923,1.281,white)
    if(near)kit.logo('25 DE MAYO',x+2.562,3.185,z,1.678,.223,pi/2,copper)
    return
  }
  if(id==='L12'){
    if(!near)kit.oval(x+8,.381,z,25.71,.29,20.316,'#73a9ae')
    for(let i=0;i<64;i++){
      const a=tau*i/64,px=x+8+25.669*Math.sin(a),pz=z+20.3*Math.cos(a)
      if(!near)kit.box(px,.631,pz,2.71,.748,1.081,stone,Math.atan2(20.3*Math.sin(a),25.669*Math.cos(a)))
      else if(i%2===0){
        const {block:b}=face(kit,px,pz,a)
        for(let j=0;j<9;j++){
          const t=(j+.5)/9
          b(0,.974+1.27*4*t*(1-t),-2.1*t,.058,.053,.612,cyan,0,Math.atan(2.42*(1-2*t)))
        }
      }
    }
    steps(kit,x-12,z,pi/2,19,12,5.15,9,near)
    for(const side of [-1,1]){
      steps(kit,x-9,z+side*8.24,pi/2,5.19,7.66,3.96,8,near)
      statue(kit,near,x-9,z+side*8.24,pi/2,4.63,1.134,bronze)
      for(let k=0;k<4;k++){
        const t=(k+.28)*.29
        const px=x-10+7.2*Math.sin(t),pz=z+side*(11.3+6.26*t)
        if(!near)kit.box(px,1.952,pz,3.41,3.11,4.17,stone,-side*t)
        statue(kit,near,px,pz,pi/2,3.54,.655,bronze)
      }
    }
    pedestal(kit,near,x-13,z,0,9.348,2.39,stone)
    statue(kit,near,x-13,z,pi/2,10.05,2.286,bronze)
    if(!near)kit.solids.push({x:x-12,z,w:7,d:7,h:15.5,rotation:0})
    return
  }
  if(id==='L11'||id==='L13'){
    const tall=id==='L11',r=tall?14.1:7.14
    if(!near){
      kit.column(x,.524,z,r,.462,cream)
      kit.column(x,.766,z,r-.239,.063,'#79adae')
      kit.solids.push({x,z,w:r*.654,d:r*.654,h:tall?24.4:6.49,rotation:0})
    }
    for(let i=0;i<60;i++){
      const f=face(kit,x,z,tau*i/60)
      if(!near)f.block(0,.776,r,r*.109,.692,.569,white)
      else{
        f.block(0,1.144,r,r*.103,.139,.741,cream)
        if(!tall)f.block(0,1.42,r*.418,.227,2.641,.271,white,0,.851)
        if(i%3===0)for(let j=0;j<9;j++){
          const k=j/8
          f.block(0,1.22+3.871*k*(1-k),r*(.32+.511*k),.045,.063,.11*r,cyan,0,-Math.atan(7.59*(1-2*k)/r))
        }
      }
    }
    if(tall){
      pedestal(kit,near,x,z,.56,18.28,2.769,white)
      for(let i=0;i<4;i++){
        const a=i*pi/2
        statue(kit,near,x+8.51*Math.sin(a),z+8.51*Math.cos(a),a,1.19,1.898,bronze)
        statue(kit,near,x+3.32*Math.sin(a),z+3.32*Math.cos(a),a,1.08,2.63,white)
      }
      statue(kit,near,x,z,.526,18.873,2.349,white)
    }else{
      for(let i=0;i<3;i++){
        const a=tau*i/3
        horse(kit,near,...local(x,z,a,0,3.83),a,1.11,1.028,white)
        statue(kit,near,...local(x,z,a,0,1.51),a,1.09,1.283,cream)
      }
      if(!near)kit.oval(x,3.813,z,1.756,.537,1.762,white)
      statue(kit,near,x,z,1.1,4.174,1.085,cream)
    }
    return
  }
  equestrian(kit,id==='L14'?'retiro':id==='L15'?'alvear':'mayo',near,x,z)
}
export function icon(i:number,kit:StructureKit,near:boolean){
  const {x,z,id}=icons[i]
  switch(id){
    case 'L01':return obelisco(kit,near)
    case 'L02':return flower(kit,near)
    case 'L03':return planetarium(kit,near)
    case 'L04':return clockTower(kit,near)
    case 'L05':return mujer(kit,near)
    case 'L06':return transporter(kit,near)
    case 'L07':return caminito(kit,near)
    case 'L34':return spatial(kit,near)
    case 'L10':return monument(kit,id,near,925.25,559.38)
    default:return monument(kit,id,near,x,z)
  }
}

