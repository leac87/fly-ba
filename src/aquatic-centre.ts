import {BoxGeometry} from 'three'
import {bright,type Batch} from './shapes.ts'
import type {Solid} from './flight'

// Parque Olímpico de la Juventud. The two mapped pools postdate the
// original building survey. The city's 130 x 65 m hall follows their axis.
const luminaire=new BoxGeometry()
const angle=.1045,c=Math.cos(angle),s=Math.sin(angle)
const X=(u:number,v:number)=>-5976.8+c*u+s*v
const Z=(u:number,v:number)=>7282.2+c*v-s*u
const frame='#d8dedf',navy='#293f50',white='#f6f5eb',steel='#a9b7bd'
const blue='#1687b7',ice='#c7e2e4'
function tools(b:Batch){
  function box(u:number,y:number,v:number,w:number,h:number,d:number,t:string,rx=0,rz=0){
    b.box(X(u,v),y,Z(u,v),w,h,d,t,angle,rx,rz)
  }
  return box
}

export function natatorio(b:Batch,solids:Solid[]){
  const box=tools(b)
  function mass(u:number,v:number,w:number,d:number,h:number,minY=0){
    solids.push({x:X(u,v),z:Z(u,v),w,d,h,minY,rotation:angle})
  }
  mass(0,0,130,65,17.48,14.87)
  mass(-64.7,0,.6,65,15)
  mass(64.7,0,.6,65,15)
  // A continuous interior floor and the external arrival apron.
  box(0,.128,0,130,.33,65,'#dcd8ca')
  box(-81,.078,0,32,.22,58,'#c6c4b9')
  box(68,.078,0,6,.22,62,'#c6c4b9')
  for(const side of [-1,1]){
    mass(0,32.24*side,130,.56,15)
    for(const end of [false,true]){
      function band(y:number,h:number,offset:number,depth:number,color:string){
        if(end)box((64.58+offset)*side,y,0,depth,h,65,color)
        else box(0,y,(32.12+offset)*side,130,h,depth,color)
      }
      band(2.29,4.31,0,.44,'#467283')
      band(.47,.57,0,.64,steel)
      band(4.56,.57,0,.75,navy)
      band(10.13,10.9,0,.45,'#b2cdd1')
      band(15.47,.85,0,.91,frame)
      for(const h of [2.67,8.26,11.79])band(h,.093,0,.55,frame)
      const bays=end?10:20
      for(let j=0;j<=bays;j++){
        const q=(j-bays*.5)*6.45
        if(end)box(64.6*side,7.83,q,.73,15.6,.268,white)
        else box(q,7.83,32.16*side,.25,15.6,.72,white)
      }
    }
    box(0,16.33,side*16.26,130.4,.59,32.68,'#9cb4c0',side*.042)
    box(0,15.83,side*32.53,130.6,.46,.384,'#677e8a')
    for(let i=0;i<5;i++){
      const x=(i-2)*20
      box(x,17.53,side*1.47,.48,1.23,1.96,'#5c717b')
    }
  }
  box(0,17.17,0,130.1,.31,1.05,'#839ba5')
  box(-66.4,4.53,0,4.82,.34,18.71,frame)
  box(-65,2.28,0,.54,4.4,16,navy)
  for(const q of [-5.6,-2.8,0,2.8,5.6]){
    box(-65.37,2.04,q,.28,3.55,2.51,'#78a8b4')
    box(-65.55,1.99,q,.1,3.48,.097,steel)
  }
  mass(48.8,0,4.1,5,10.8)
  mass(-11,-26,94,10,4.42)
}

export function natatorioInterior(b:Batch){
  const box=tools(b)
  // Structural bays, continuous clerestory, roof seams and light strips.
  for(let i=-9;i<=9;i++){
    const u=i*6.45
    box(u,14.49,0,.268,.29,64,steel)
    for(const side of [-1,1]){
      box(u,15.37,side*16,.158,1.38,32,frame,side*.042)
      box(u,14.02,side*31.28,.71,2.29,.672,frame)
      box(u,7.41,side*31.55,.47,14.51,.48,white)
      box(u,16.66,side*16.26,.129,.134,32.6,'#829eab',side*.042)
    }
    for(let j=-3;j<=3;j++){
      const v=j*9
      b.add(luminaire,X(u,v),14.21,Z(u,v),.59,.164,2.74,white,angle,0,0,bright,false)
    }
  }
  for(const side of [-1,1]){
    for(let i=-63;i<=63;i+=1.5){
      box(i,10.01,31.875*side,.057,10.19,.064,ice)
      if(i%3===0)box(i,2.51,31.86*side,.073,3.39,.116,navy)
    }
    for(let i=-30;i<=30;i+=1.5)box(64.328*side,10.01,i,.066,10.19,.055,ice)
    for(const v of [13.85,16.25,19.25])box(0,.312,v*side,115,.029,.092,steel)
    box(0,4.56,31.7*side,128,.312,.14,blue)
    for(let j=-5;j<=5;j++)box(0,.311,side*(2+j*5),128,.018,.023,'#b8bcb8')
  }
  // Raked spectator bank opposite the deck.
  for(let row=0;row<9;row++){
    const v=-21.42-row*1.05,y=.58+row*.437
    box(-11,y*.5,v,94,y,1.048,frame)
    for(let j=0;j<8;j++){
      const u=-52.1+j*11.76,col=(row+j)%3?'#287ca8':'#419ccb'
      box(u,y+.162,v,10.24,.22,.56,col)
      box(u,y+.39,v-.27,10.24,.55,.12,col)
    }
  }
  for(const end of [-1,1]){
    // Starting platforms on both ends, with the same pitch as lane centres.
    const x=-19.25+end*26.23
    for(let j=0;j<10;j++){
      const v=.48+(j-4.5)*2.42
      box(x,.733,v,.432,.702,.43,steel)
      box(x,1.078,v,.733,.108,.576,white)
      box(x,1.138,v,.684,.058,.543,blue)
      box(x+end*.23,1.224,v,.082,.193,.511,navy,0,end*.31)
    }
    for(const v of [-13.24,14.28])box(-19.25+end*20.6,1.995,v,.081,3.47,.081,steel)
    for(let i=0;i<54;i++)box(-19.25+end*20.6,3.58,-13.05+.51*i,.037,.231,.459,i%2?blue:white)
    for(const u of [-19.25,30.6]){
      box(u,2.74,31.62*end,24,2.52,.16,blue)
      for(let j=0;j<15;j++)box(u-11.2+1.6*j,2.65,31.51*end,.51,2.42,.045,'#37b2c5',0,-.46)
    }
  }
  // Diving end with cantilevered platforms, rails and access landings.
  box(49.27,5.43,.45,1.9,10.34,3.28,frame)
  for(const [y,v] of [[3.44,-4.36],[5.44,4.5],[7.94,-1.58],[10.44,1.22]]){
    box(48.13,y,v,7.8,.338,2.52,white)
    box(44.48,y+.128,v,.57,.116,2.49,blue)
    for(const side of [-1,1]){
      for(const u of [46,48,50,51.8])box(u,y+.64,v+side*1.17,.071,1.02,.075,steel)
      box(48.9,y+1.144,v+side*1.17,5.89,.089,.093,steel)
    }
    box(50.14,y*.5,v,1.18,y,1.02,steel)
  }
  for(const v of [-7.01,-5.21,6.36,8.16]){
    box(45.55,1.63,v,5.52,.12,.61,'#66c8c7')
    box(47.34,.912,v,.439,1.42,.54,frame)
  }
}
