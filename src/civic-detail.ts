import {face} from './masonry.ts'
import type {StructureKit} from './towers.ts'
import {local} from './park-kit.ts'

const pi=Math.PI,cream='#f6e5c9',bronze='#614733',glass='#29424d',stone='#cbb598',iron='#364546',brass='#c19250',green='#427566'

// Outlines for the two MOP elevations, in metres from the centre of
// each steel assembly. Separate pieces give the line work real depth.
export function murals(k:StructureKit,x:number,z:number,a:number,near:boolean){
  for(const north of [true,false]){
    const {block:b}=face(k,x,z,north?a:a+pi,24.993)
    const ink='#262c2c'
    if(near){
      for(let i=-6;i<=6;i++){
        b(i*1.887,41.81,-.239,.057,29,.051,'#978e7f')
        for(let h=28;h<=55;h+=3.36)b(i*1.887,h,-.219,.081,.081,.468,iron)
      }
      continue
    }
    const lines=north?[
      [-11,-14,-10,-9,-5,-6,-6,-2,-9,1,-9,4,-8,6,-8,9,-6,12,-2,14,2,14,6,12,8,9,8,6,7,4,9,1.6,8,.9,7,.8,7.5,-.1,6.9,-.7,7,-1.5,6.3,-2.1,6,-4.4,4.5,-5.1,1,-4.2,.5,-7,6,-10,8,-14],
      [-8,5,-11,5,-12,3,-11,.5,-9,-1,-6,0,-4,3,-2,5,1,5,4,7,5,10,7.5,9],
      [-9,3,-6,5,-4,9,0,9,4,12,5,12],
      [-8,6,-7,8,-4,11,1,11,4,12],
      [-4,2,-2,3,-1,2,-1,.4,-2,-.7,-3,.1,-3,1],
      [2,3.7,4.5,4.4,6.2,3.8],[3.8,2.6,5.1,2,6.4,2.4],[5.31,2.48,5.31,1.94],
      [4,-.86,6,-.21,7.31,-.19],[4.1,-.92,5.84,-1.53,6.64,-1.51],
      [-3,-1,-2,-2.4,1,-4.2],[-6,-5,-1,-9,.56,-6.6],[-10,-9,-5,-9,-1,-14],
      [11.9,-14,11.5,-4.2,9.5,-2.7,9.4,-1,10.2,-.3,11.6,-.79,12.4,-2.6,11.5,-4.2],[9.7,-2.1,11.6,-1.41]
    ]:[
      [-12,-14,-10,-10,-4,-7,-4,-4,-7,0,-8,6,-6,11,-2,13.4,3,14,7,12,9,8,8,3,10,1,10,-1,8,-2,6,-2,4,-5,4,-7,10,-10,12,-14],
      [-7,3,-6,7,-4,9,0,10,5,12,7,11],[7,11,5,7,5,4,6,1,5,-3,2,-6,0,-6.8,-2,-6,-4,-4],
      [-8,6,-4,11,2,12,5,13],[8,8,6,7,6,5,8,3],[5,1,6,2,7,1,6,-1,5,-1.5],
      [-5.4,3.1,-3.5,3.7,-1.3,3.1],[.3,3.1,2.4,3.71,4.1,3.2],
      [-5,1.9,-3.34,2.3,-1.6,1.76],[.49,1.8,2.5,2.29,4.4,1.91],
      [-3.36,2.36,-3.36,1.66],[2.26,2.32,2.26,1.66],
      [-.47,2,-1.2,.1,-1.5,-.52,-.55,-.91,.61,-.59],
      [-3.33,-1.42,-1,-2.17,.4,-2,2.93,-1.19,1.1,-3.17,-.79,-3.4,-2.15,-2.72,-3.33,-1.42],
      [-4,-7,-1,-10,3,-10,4,-7],[-7.3,-9,-5,-13],[7,-8.7,4,-14]
    ]
    lines.forEach((line,j)=>{
      const t=j<3?.582:.383
      for(let i=2;i<line.length;i+=2){
        const u=line[i-2],v=line[i-1],du=line[i]-u,dv=line[i+1]-v
        b(u+du/2,42+v+dv/2,.19+j*.001,Math.hypot(du,dv)+t*.45,t,.327,ink,0,0,Math.atan2(dv,du))
      }
    })
  }
}

export function lawSteps(k:StructureKit,near:boolean){
  const a=-.55483,x=-845.625,z=-2363.625
  const {block:b,post,railing}=face(k,x,z,a,4.48)
  if(!near){
    for(const e of [-1,1]){
      b(e*38.28,1.618,10.791,1.21,3.219,10.21,'#b4a493')
      b(e*38.28,3.239,10.791,1.372,.223,10.4,cream)
    }
    return
  }
  for(let m=-6;m<=6;m++){
    const u=m*74.4/14
    b(u,17.443,2.99,4.88,.118,4.79,'#88786b')
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      b(u+i*.901,17.291,2.89+j*.861,.821,.173,.789,stone)
      b(u+i*.901,17.171,2.89+j*.861,.56,.09,.56,'#aa9582')
    }
  }
  for(const u of [-31.88,-21.26,21.26,31.88]){
    for(let i=0;i<=5;i++)post(u,3.484-i*.593,7.62+i*1.62,.056,1.119,bronze)
    b(u,2.571,11.614,.081,.089,8.84,bronze,0,.35)
  }
  for(let i=-3;i<=3;i++){
    const u=i*10.46
    if(Math.abs(i)>1){
      b(u,7.641,.997,4.87,7.681,.202,glass)
      for(let t=-3;t<=3;t++)b(u+t*.689,7.641,1.143,.081,7.77,.126,bronze)
      for(let t=0;t<5;t++)b(u,4.71+t*1.382,1.143,4.89,.079,.126,bronze)
      railing(u,3.27,1.432,4.59)
    }
    for(const e of [-1,1]){
      post(u+3.224*e,7.912,1.526,.153,2.1,brass)
      b(u+3.224*e,7.911,1.603,.292,1.674,.226,'#fff3c8')
    }
  }
  for(const e of [-1,1]){
    const [px,pz]=local(x,z,a,e*34,18.8)
    k.column(px,10.342,pz,.102,20.31,cream)
    for(let j=0;j<9;j++)for(let r=0;r<3;r++)b(e*34+.296+j*.509,19.37-r*.763,14.27+.316*Math.sin(j*.94),.558,.776,.059,r===1?cream:'#6fbad9',-.471*Math.cos(j*.94))
  }
}

export function eastPortico(k:StructureKit,near:boolean){
  if(!near)return
  const {block:b,post,opening,railing}=face(k,-1006,623,pi/2)
  for(let j=-2;j<=2;j++){
    const u=j*4.72
    opening(u,4.13,.626,2.831,6.947,stone,1.396,true,'#523d30')
    opening(u,14.129,.632,2.879,4.489,cream,1.367)
    railing(u,13.88,1.13,3.398,iron)
    for(let i=-4;i<=4;i++)b(u+.29*i,9.66,.917,.048,3.178,.089,brass)
    for(const side of [-1,1]){
      for(const y of [5.019,6.33,7.635]){
        b(u+side*.614,y,.945,1.041,1.093,.084,'#79513b')
        b(u+side*.614,y,.994,.873,.923,.079,'#492c25')
      }
      post(u+side*.119,5.634,1.106,.046,.909,brass)
    }
  }
  for(let j=0;j<6;j++){
    const u=(j-2.5)*4.72
    for(let i=0;i<24;i++){
      const t=i*pi/12
      post(u+1.09*Math.cos(t),13.02,4+1.09*Math.sin(t),.077,14.71,stone)
      post(u+1.276*Math.cos(t),20.406,4+1.276*Math.sin(t),.129,.816,cream)
      post(u+1.428*Math.cos(t),21.47,4+1.428*Math.sin(t),.118,.413,stone)
      // Two staggered rows of acanthus leaves around each bell.
      for(let m=0;m<2;m++){
        const angle=t+m*pi/24
        const leaf=face(k,-1002,623-u,angle)
        leaf.block(0,20.341+m*.548,1.307+m*.18,.243,.698,.186,cream,0,.428)
        leaf.block(0,20.71+m*.546,1.481+m*.184,.214,.151,.241,stone,0,.717)
      }
    }
    for(let i=0;i<6;i++)post(u,5.75+i*.083,4,1.279-i*.03,.078,cream)
  }
  for(let i=-18;i<=18;i++){
    const u=i*.779
    b(u,23.201,6.621,.331,.264,.37,stone)
    b(u,26.852,6.171,.343,.203,.281,cream)
  }
  // Central medallion and paired laurel branches sit inside the tympanum.
  const basRelief=(u:number,y:number,w:number,h:number,tilt:number,color:string)=>{
    k.oval(-1000.878,y,623-u,w,h,.253,color,pi/2,0,tilt)
  }
  basRelief(0,28.821,1.067,1.359,0,stone)
  for(const e of [-1,1]){
    b(e*7.17,27.042,5.474,14.75,.162,.677,cream)
    b(e*7.193,28.693,5.541,14.742,.163,.611,cream,0,0,-e*.302)
    for(let i=0;i<19;i++){
      const t=i/18
      basRelief(e*(1.347+10.093*t),27.704+1.854*(1-t)**3,.687,.307-t*.186,e*(.487-t*.431),i%2?stone:cream)
      if(i<12)basRelief(e*(1.56+10.093*t),27.417+1.347*(1-t)**3,.489,.195,-e*.34,cream)
    }
  }
  for(let j=0;j<32;j++){
    const a=j*pi/16
    b(Math.cos(a),28.821+1.227*Math.sin(a),5.438,.268,.119,.184,cream,0,0,a+pi/2)
  }
  k.logo('CONGRESO DE LA NACIÓN',-999.268,24.54,623,19.34,.881,pi/2,bronze)
  for(let j=0;j<24;j++){
    const f=face(k,-1048.25,624.75,j*pi/12)
    f.railing(0,32.81,16.37,4.32,green)
    f.arch(0,46.96,13.58,1.089,.168,cream)
    for(const h of [39.43,42.61,45.81])f.block(0,h,13.622,1.971,.133,.21,green)
    f.block(0,42.61,13.622,.089,9.42,.212,green)
  }
}

export function casa(k:StructureKit,near:boolean){
  if(!near)return
  const pink='#e9947a',peach='#ffccb0'
  const {block:b,post,arch,railing,opening}=face(k,970.8,548,-pi/2)
  // Retain the coloured returns between the balcony bays and around the arch.
  for(const [u,w,n] of [[-37.2,14.31,3],[-20.43,16.84,4],[-4.22,13.33,3],[28.95,13.81,3],[40.95,8.42,2]]){
    b(u,7.462,1.813,w,.342,1.641,peach)
    for(let j=0;j<n;j++){
      const m=u+((j+.5)/n-.5)*w
      opening(m,7.804,1.487,2.209,3.674,peach,1.076,false,'#614143')
      for(const e of [-1,1]){
        post(m+e*1.683,10.629,1.99,.169,5.997,peach)
        b(m+e*1.673,7.026,1.691,.327,.743,.592,pink,0,.47)
      }
      if(u<0){
        railing(m,7.643,2.551,w/n-.087,'#614a46')
        opening(m,1.347,1.489,2.141,3.657,peach,1.013,false,'#493737')
        for(let j=-5;j<=5;j++)post(m+j*.181,3.35,1.817,.027,3.914,iron)
        for(let j=0;j<3;j++)b(m,1.932+j*1.27,1.84,2.013,.051,.078,iron)
        b(m,1.316,1.659,2.618,.239,.914,peach)
      }
      else for(let l=-4;l<=4;l++)post(m+l*w/n*.105,8.147,2.477,.086,.91,peach)
      b(m,8.64,2.481,w/n,.111,.161,peach)
    }
  }
  for(const e of [-1,1]){
    for(let j=0;j<18;j++)b(9.47+e*(j+.5)*.207,4.57,1.806,.064,7.376,.114,iron)
    for(let j=0;j<4;j++)b(9.47+e*1.91,1.27+j*2.066,1.823,3.873,.083,.124,bronze)
  }
  arch(9.474,8.496,1.685,4.376,.254,peach,39)
  for(let j=0;j<23;j++){
    const a=pi*(j+.5)/23
    b(9.471+3.67*Math.cos(a),8.482+3.67*Math.sin(a),1.878,.513,.431,.321,pink,0,0,a-pi/2)
  }
  for(const e of [-1,1])for(let j=0;j<6;j++){
    const [px,pz]=local(1055.34,546+e*35.512,pi/2,(j-2.5)*5,0)
    const f=face(k,px,pz,pi/2)
    for(const y of [2.09,8.03,14.09])f.opening(0,y,.407,2.43,3.57,peach,.46)
    f.railing(0,8.28,1.16,3.274)
  }
}

export function colon(k:StructureKit,near:boolean){
  if(!near)return
  const {block:b,post,arch,railing}=face(k,-72.32,-300.55,pi/2)
  for(let i=-6;i<=6;i++){
    const u=i*4.45
    for(let l=-3;l<=3;l++)b(u+l*.301,3.704,1.366,.037,1.135,.056,brass)
    for(const e of [-1,1]){
      b(u+e*1.221,2.294,1.319,.151,4.273,.29,stone)
      b(u+e*.115,1.471,1.451,.057,.671,.097,brass)
      b(u+e*.55,1.076,1.364,.693,1.48,.161,bronze)
    }
    arch(u,12.892,1.173,1.62,.189,stone)
    railing(u,9.182,1.435,3.221,iron)
  }
  b(0,5.264,4.741,14.441,.823,.213,'#384641')
  k.logo('TEATRO  COLÓN',-67.429,5.296,-300.55,9.29,.668,pi/2,'#ffdf91')
  for(let i=-14;i<=14;i++){
    b(i*.474,5.434,1.943,.086,.103,5.711,green)
    post(i*.474,4.889,4.557,.087,.179,'#ffe2a3')
  }
  for(const e of [-1,1]){
    for(let i=0;i<6;i++)post(e*6.61,.34+.187*i,3.973,.243-i*.019,.18,brass)
    for(let j=0;j<21;j++)b(e*9.784,37.983,-11.081-j*2.386,22.722,.137,.144,green,0,0,-e*.45)
    for(let j=0;j<5;j++){
      const f=face(k,-149-j*7.12,-300.55+e*29.241,e>0?0:pi)
      for(const y of [1.166,8.647,15.312])f.opening(0,y,.43,3.79,4.662,stone,1.207)
    }
  }
}
