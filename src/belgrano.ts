import * as T from 'three'
import {Batch,paint,panel} from './shapes'
import type {Solid} from './flight'

// Local +x follows Juramento eastward and +z follows Cabildo southward.
// Each bay is located on its surveyed parcel edge, including the ochavas.
const angle=.566,c=Math.cos(angle),s=Math.sin(angle),pi=Math.PI
const X=-6651,Z=-4964
const slate='#28313b',silver='#c1c2b7',glass='#30566a'
const red='#bb3432',ivory='#f7f1de',blue='#263f75'
export const cornerParcels=new Set(['39-097-001','39-098-015B','25-003A-002A','25-004-011B'])
export function cabildoCrossing(x:number,z:number){
  return Math.abs(x-X)<125&&Math.abs(z-Z)<125&&Math.abs(c*(x-X)-s*(z-Z))<3.4
}
export function belgrano(parent:T.Group,solids:Solid[],paving?:Batch){
  const group=new T.Group(),b=new Batch()
  group.position.set(X,0,Z);group.rotation.y=angle
  parent.add(group)
  function section(u:number,v:number,theta:number,width:number){
    const a=Math.sin(theta),e=Math.cos(theta)
    function box(x:number,y:number,z:number,w:number,h:number,d:number,tint:string){
      b.box(u+x*e+z*a,y,v-x*a+z*e,w,h,d,tint,theta)
    }
    function label(text:string,y:number,depth:number,w:number,h:number,bg:string,ink:string,face='900 73px Arial',x=0){
      const tex=paint(512,96,ctx=>{
        ctx.fillStyle=bg;ctx.fillRect(0,0,512,96)
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=face
        ctx.fillStyle=ink;ctx.fillText(text,256,51,474)
      })
      panel(group,tex,u+e*x+a*depth,y,v-a*x+e*depth,w,h,theta,0,true)
    }
    function shop(base:string,n:number){
      box(0,1.88,-.21,width,3.58,.49,base)
      const w=width/n
      for(let j=0;j<n;j++){
        const x=w*(j+.5)-width/2
        box(x,1.56,.08,w-.13,2.72,.19,glass)
        box(x,2.77,.195,w-.22,.084,.034,'#f7cb8d')
        box(x,.42,.19,w-.12,.37,.05,base)
        box(x,1.12,.2,w-.12,.065,.09,silver)
        if(j===Math.floor(n/2)){
          box(x,1.53,.22,.067,2.72,.08,slate)
          box(x+.14,1.41,.33,.048,.41,.05,'#d7b579')
        }else{
          for(let k=0;k<6;k++)box(x+(k-2.5)*w/7,1.39,.25,w*.106,.27+.15*((k+j)%3),.061,
            ['#9c4131','#fcdfa0','#a8bcbe','#d49151','#577373','#e6ceb4'][k])
        }
      }
      box(0,3.39,.19,width,.82,.46,base)
      box(0,3.88,.36,width+.1,.18,1.14,silver)
    }
    return {box,label,shop}
  }

  // Black metal rails and red awning of Accademia della Pizza.
  for(const [x,z,a,w] of [[-19.8,11.1,pi*.75,6.46],[-17.59,17.56,pi*.5,8.63],[-29.16,8.84,pi,14.46]]){
    const {shop,box,label}=section(x,z,a,w)
    shop('#382625',Math.round(w/1.8))
    box(0,2.99,1,w+.25,.28,2.36,red)
    box(0,2.82,2.19,w+.31,.15,.17,'#bf5046')
    box(0,4.09,.3,w+.18,1.11,.21,slate)
    for(let i=-2;i<=2;i++)box(0,4.08+i*.222,.49,w+.2,.055,.1,'#4b4842')
    label(a===pi*.75?'ACCADEMIA':a===pi?'PIZZERÍA':'della pizza',4.11,.63,Math.min(w-.3,6.8),.95,
      '#242324',a===pi*.75?'#f7534d':ivory,a===pi/2?'italic bold 76px Georgia':'bold 74px Arial')
    for(const side of [-1,1]){
      const p=side*w*.39
      box(p,.48,.89,.47,.65,.47,red)
      box(p,.99,.87,.59,.57,.56,'#527c37')
    }
  }
  b.box(-26.52,2,15.2,8.88,3.94,12.15,'#5c443b')
  b.box(-21.18,2,18.14,6.44,3.98,8.9,'#44322c')
  b.box(-27.03,4.31,17.22,15.22,.35,10.13,slate)
  const sports=section(-17.48,26.04,pi/2,9.88)
  sports.shop(slate,5)
  sports.box(0,9.91,-1.4,10,12.08,3,'#3f4b4d')
  sports.box(0,10,.16,8.39,9.84,.23,'#6792a0')
  for(let i=-3;i<=3;i++)sports.box(i*1.18,10,.4,.093,9.92,.17,silver)
  sports.label('Dexter',4.75,.66,9.76,1.77,'#25252a','#ed3645','italic 900 85px Arial')
  const mural=section(-35.09,18.86,pi,28)
  mural.box(0,10.12,-.66,28,11.51,2.1,'#857c6c')
  mural.box(0,9.77,.57,27.16,9.6,.16,'#3b5660')
  mural.label('Dexter',10.61,.74,15.74,4.5,'#294856','#ea4a48','italic 900 85px Arial')

  // Open 25 and the blue wall over the kiosk.
  for(const [x,z,a,w] of [[-19.38,-9.45,pi/4,6.79],[-17.05,-16.88,pi/2,10.64],[-29.85,-7.7,0,16.48]]){
    const {shop,box,label}=section(x,z,a,w)
    shop('#694244',Math.round(w/1.53))
    box(0,6.43,-.15,w+.1,5.27,.7,blue)
    box(0,9.11,-.07,w+.36,.24,.8,'#4e5360')
    for(const k of [-1,1])box(k*w*.32,6.95,.25,w*.246,.74,.13,'#384d62')
    label('Energizer',4.33,.61,Math.min(7.73,w),1.13,'#f3f2e9','#22252b','italic 900 74px Arial')
    if(a===pi/4){
      label('OPEN 25 HS!',3.46,.61,5.78,.67,'#951d36','#fff3bb')
      for(let k=-2;k<=2;k++)box(k*1.1,8.38,.96,.06,.079,1.56,slate)
    }else if(a===pi/2){
      label('Rakis',3.4,.58,4.68,.81,'#27252a',ivory,'bold 72px Georgia',2.4)
      label('Gloom',3.4,.58,4.68,.81,'#212029',ivory,'bold 75px Arial',-2.4)
    }else label('Pancho Factory',3.39,.59,8.1,.8,'#983337',ivory)
  }
  // The white fascias and upper book displays of El Ateneo.
  for(const [x,z,a,w] of [[19.55,20.32,-pi*.75,6.15],[17.29,29,-pi/2,13],[31.41,17.95,pi,19.7]]){
    const {box,shop,label}=section(x,z,a,w)
    shop('#543e2b',Math.round(w/1.69))
    box(0,7.71,.07,w+.09,8.82,.52,'#f3ecdd')
    box(0,9.01,.31,w,2.7,.28,glass)
    for(let i=-w/2;i<w/2;i+=1.4)box(i,8.99,.52,.057,2.9,.09,slate)
    for(const h of [4,7.54,10.46,12.06])box(0,h,.55,w+.24,.135,.97,silver)
    box(0,3.87,1.09,w+.24,.21,2.76,slate)
    label('El Ateneo',11.21,.57,Math.min(w-.18,7.53),1.42,'#eee9dc','#153056','italic bold 74px Georgia')
    label('Brioche Dorée',3.46,.58,Math.min(w-.18,7.69),.77,'#54382a','#f0c38e','bold 68px Georgia')
    for(let i=0;i<Math.floor(w/1.7);i++){
      const tint=['#b68361','#9c4d31','#e2bd6c','#82563d'][i%4]
      box(-w*.5+1+i*1.7,5.88,.41,1.44,1.63,.2,tint)
      box(-w*.5+1+i*1.7,5.95,.53,1.22,1.04,.12,'#efd4bb')
    }
  }
  // The opposite two-storey block has narrow vertical piers and dark glazing.
  for(const [x,z,a,w] of [[19.6,-10.18,-pi/4,6.55],[17.36,-17.54,-pi/2,10.29],[29.4,-7.84,0,15.36]]){
    const {box,label,shop}=section(x,z,a,w)
    shop('#394145',Math.ceil(w/1.83))
    box(0,6.85,.21,w,3.56,.34,'#564a44')
    for(let k=-w/2;k<w/2;k+=1.36)box(k,6.85,.52,.21,3.58,.46,ivory)
    box(0,5.12,.4,w+.17,.43,.91,'#316994')
    box(0,4.37,.37,w,.61,.59,'#dfd7c5')
    box(0,8.65,.23,w+.23,.35,.88,'#bfb1a6')
    if(a===-pi/4)label('Roma',3.44,.74,5.93,.9,'#5e402e','#f8ecd6','italic bold 76px Georgia')
    if(a===-pi/2){
      label('Sweet',3.41,.64,5,.81,'#36323a',ivory,'italic bold 73px Georgia',-2.51)
      label('Clona',3.41,.64,5,.81,'#312d2d',ivory,'bold 71px Arial',2.51)
    }
  }

  // Coloured pedestrian crossings and separated colectivo lanes.
  b.ground(0,1,25.1,211,'#50565e',.236)
  for(const side of [-1,1]){
    for(const d of [-1,1]){
      const u=side*14.593,v=d*59+4
      if(paving)paving.ground(X+u*c+v*s,Z-u*s+v*c,4.047,82,'#afa99e',.21,angle)
      else b.ground(u,v,4.047,82,'#afa99e',.21)
    }
    b.ground(1,side*14+4,24.6,4.16,'#568bae',.261)
    for(let i=-10;i<=12;i+=2)b.ground(i+.25,side*14+4,1.06,4.16,'#eee9dd',.272)
    b.ground(side*1.79,4,3.17,23.61,'#ae4a45',.257)
    for(const end of [-1,1]){
      b.ground(side*3.61,end*57+4,.22,73,'#edbd51',.27)
      for(let k=24;k<94;k+=7)b.ground(side*7.95,end*k+4,.17,3.04,ivory,.271)
    }
    for(const end of [-1,1]){
      const u=side*13.09,v=4+end*12.08
      b.column(u,3.16,v,.084,6.32,slate)
      b.box(u-side*2.1,6.22,v,4.27,.14,.155,slate)
      b.box(u-side*4.12,5.62,v,.61,1.69,.53,slate)
      for(let k=0;k<3;k++)b.oval(u-side*4.12,6.16-.51*k,v+end*.29,.18,.18,.081,k===0?'#c8422c':'#1f2527')
    }
  }
  for(const [u,v] of [[-12.78,15.12],[13.37,-12.92]]){
    b.box(u,1.44,v,2.01,2.39,3.92,'#375745')
    b.box(u,2.73,v,2.39,.22,4.27,'#305040')
    for(let k=-6;k<=6;k++)b.box(u-Math.sign(u)*1.01,1.44,v+k*.28,.08,2.16,.077,'#5c7566')
  }
  for(const [u,v,w,d,h] of [[-21.6,16,8.26,9.6,4.3],[-25.6,15.33,5.6,13.2,4.28],[-20.4,26,5.81,9.7,15.7]]){
    solids.push({x:X+c*u+s*v,z:Z-s*u+c*v,w,d,h,rotation:angle})
  }
  b.mount(group)
}

