import {BufferGeometry,Float32BufferAttribute} from 'three'
import type {Batch} from './shapes'
import type {Atlas} from './atlas'
import type {Solid} from './flight'
import type {Sign} from './fronts'

// Seguí, looking back from Plaza Irlanda. The block also has a different
// school on Biedma. Only these four survey rings belong to this elevation.
const profiles=new Map([[-27729,3257],[-27576,3532],[-27636,3331],[-27644,3549]])
export function dillonWing(x4:number,z4:number){
  return profiles.get(x4)===z4
}
const a=-1.279,c=Math.cos(a),s=Math.sin(a)
const X=(u:number,v:number)=>-6933.5+c*u+s*v
const Z=(u:number,v:number)=>848.75-s*u+c*v
const stone='#e1dac9',milk='#f0eadd',sand='#cfc4b1',base='#bcb3a1',iron='#26302e',wood='#71452d'
const roof='#a54e34',tile='#bf6541',glass='#384b51',dark='#272d31',brass='#b19154'
const pediment=new BufferGeometry()
pediment.setAttribute('position',new Float32BufferAttribute([
  -.5,0,.5, .5,0,.5, 0,1,.5,
  .5,0,-.5, -.5,0,-.5, 0,1,-.5
],3))
pediment.computeVertexNormals()
function frame(b:Batch){
  return (u:number,y:number,v:number,w:number,h:number,d:number,tone:string,rz=0,rx=0,ry=0)=>
    b.box(X(u,v),y,Z(u,v),w,h,d,tone,a+ry,rx,rz)
}

export function dillon(b:Batch,atlas:Atlas,solids:Solid[]){
  const box=frame(b),foundation=atlas.elevation?.height(-6905.375,873.5)
  b.foundation=foundation
  function solid(u:number,v:number,w:number,d:number,h:number){
    solids.push({x:X(u,v),z:Z(u,v),w,d,h,foundation,rotation:a})
  }
  // The 5.5 m survey value misses the two tall floors above basement
  // windows. Fit the tiled ridges to the actual inner and outer walls.
  function gable(u:number,v:number,w:number,d:number,eave:number,rise:number,across=false){
    const span=across?w:d,tilt=Math.atan2(rise,span/2)
    const length=Math.hypot(rise,span/2)
    for(const side of [-1,1]){
      if(across)box(u+side*w*.25,eave+rise*.5,v,length+.41,.294,d+.27,tile,-side*tilt)
      else box(u,eave+rise*.5,v+side*d*.25,w+.342,.294,length+.41,roof,0,side*tilt)
    }
    box(u,eave+rise+.107,v,across?.416:w+.51,.268,across?d+.51:.416,'#ce7451')
    b.add(pediment,X(u,v),eave,Z(u,v),span,rise,across?d:w,stone,across?a:a+Math.PI/2)
    solids.push({x:X(u,v),z:Z(u,v),w,d,h:eave+rise,minY:eave-.2,foundation,rotation:a})
  }
  gable(-19.2,-19.95,27.48,16,11.97,2.95)
  gable(27,-20,32.67,16,11.97,2.95)
  gable(78.24,-20,39.77,16,11.97,2.95)
  gable(51,-39.51,15.58,57.46,12.07,2.95,true)
  gable(92.92,-40.84,10.28,25.59,12,2.11,true)
  gable(74.82,-59.98,46.8,13.21,12,2.48)
  gable(33.13,-59.98,22.34,13.21,12,2.48)
  gable(2.48,-16.28,16.51,20.16,14.88,3.47,true)
  solid(2.48,-16.57,16.42,20.87,14.87)
  box(2.48,7.38,-16.57,16.42,14.92,20.87,stone)
  for(const [left,right] of [[-32.82,-5.66],[10.78,43.38],[58.4,98.28]]){
    const span=right-left,n=Math.round(span/3.33)
    const u=(left+right)*.5
    box(u,5.59,-11.52,span,12.69,1.21,stone)
    box(u,.442,-10.81,span,2.86,.257,base)
    for(const y of [1.96,6.48,11.63,11.93])box(u,y,-10.75,span,.203,.431,milk)
    for(let j=0;j<n;j++){
      const x=left+(j+.5)*span/n
      if(j%3===0)box(x-span/n*.5,6.92,-10.72,.53,10.06,.39,sand)
      box(x,1.127,-10.63,1.21,.766,.134,dark)
      for(const y of [4.21,8.82]){
        box(x,y,-10.91,1.62,2.8,.155,glass)
        box(x,y+1.32,-10.82,1.64,.25,.114,sand)
        box(x,y-1.442,-10.81,1.91,.128,.326,milk)
        box(x,y,-10.798,.085,2.65,.127,iron)
        box(x,y+.571,-10.8,1.65,.064,.111,iron)
      }
    }
  }
  // Recessed school portal and the separate chapel steps.
  for(const [u,v,w] of [[50.93,-10.32,15.27],[2.48,-6.021,12.61]]){
    const chapel=u<10
    box(u,6.01,v-.23,w,12.03,.639,stone)
    for(let j=0;j<10;j++){
      const h=.343+(j+1)*.161,d=(10-j)*.403
      box(u,h*.5,v+.73+d*.5,9.35-j*.312,h,d,j%2?'#a2927e':'#a89b88')
    }
    box(u,.974,v+.44,6.65,1.948,.862,sand)
    box(u,3.41,v+.15,6.15,3.31,.181,wood)
    box(u,5.23,v+.27,6.65,.432,.58,milk)
    for(const side of [-1,1]){
      box(u+side*3.08,3.44,v+.29,.272,3.45,.338,milk)
      box(u+side*1.22,3.44,v+.29,.241,3.45,.338,sand)
    }
    if(!chapel){
      for(const side of [-1,1]){
        box(u+side*6.58,6.22,v+.12,.86,11.94,.72,sand)
        for(let j=1;j<4;j++)box(u+side*(.43+j*1.25),8.42,v+.136,1.042,2.643,.201,glass)
      }
      for(const y of [6.17,10.63,11.93])box(u,y,v+.268,w+.16,.246,.626,milk)
    }
    solid(u,v+2.49,7.71,4.19,1.89)
  }
  // White gable, archivolts and radial stone tracery of the chapel at 921.
  const cx=2.48,front=-5.774
  function arc(x:number,y:number,v:number,r:number,t:number,start:number,end:number,color:string,n:number){
    for(let i=0;i<n;i++){
      const theta=start+(end-start)*(i+.5)/n
      box(x+r*Math.cos(theta),y+r*Math.sin(theta),v,2*r*Math.tan((end-start)/(n*2))+.025,t,.182,color,theta+Math.PI/2)
    }
  }
  for(const side of [-1,1]){
    box(cx+side*4.16,16.65,front-.18,9.22,.32,.617,milk,-side*.399)
    box(cx+side*4.16,16.27,front-.16,9.17,.11,.56,base,-side*.399)
    for(let j=0;j<3;j++){
      const u=cx+side*(3.6+.356*j)
      b.column(X(u,front),5.31,Z(u,front),.169,9.17,j%2?sand:milk)
      for(const y of [1.04,9.73])box(u,y,front,.388,.447,.55,milk)
    }
  }
  for(let j=0;j<5;j++)arc(cx,9.52,front+.033*j,4.404-j*.176,.173,0,Math.PI,j%2?base:milk,38)
  const rose=9.65
  b.box(X(cx,front),rose,Z(cx,front),2.15,2.15,.086,dark,a)
  for(let j=0;j<4;j++)arc(cx,rose,front+.21+j*.048,1.926-j*.142,.156,0,Math.PI*2,j%2?sand:milk,42)
  for(let j=0;j<16;j++){
    const theta=j*Math.PI/8
    box(cx+.87*Math.cos(theta),rose+.87*Math.sin(theta),front+.171,1.18,.072,.266,milk,theta)
    arc(cx+1.21*Math.cos(theta),rose+1.21*Math.sin(theta),front+.267,.216,.079,theta-Math.PI/2,theta+Math.PI/2,milk,8)
  }
  arc(cx,rose,front+.318,.364,.148,0,2*Math.PI,milk,16)
  for(let i=-2;i<=2;i++){
    const h=1.091+.226*Math.abs(i)
    box(cx+i*.862,6.67+h/2,front,.63,h,.124,glass)
    arc(cx+i*.862,6.67+h,front+.119,.381,.127,0,Math.PI,milk,9)
  }
  box(cx,6.443,front+.102,6.21,.171,.36,milk)
  for(let i=-6;i<=6;i++)arc(cx+i*.501,5.894,front+.067,.212,.088,0,Math.PI,milk,7)
  for(let i=-7;i<=7;i++)arc(cx+i*.69,15.91-Math.abs(i)*.28,front-.32,.297,.124,0,Math.PI,sand,7)
  b.foundation=undefined
}

export function dillonStreet(b:Batch,atlas:Atlas,signs:Sign[]){
  const box=frame(b)
  const foundation=atlas.elevation?.height(-6905.375,873.5)
  b.foundation=foundation
  function board(u:number,y:number,v:number,w:number,h:number,name:string,theme:string,ink:string,school=false){
    signs.push({x:X(u,v),y,z:Z(u,v),foundation,a,width:w,h,name,theme,ink,school,site:school?942:undefined})
  }
  for(const [u,v] of [[2.48,-6.021],[50.93,-10.32]]){
    for(let j=0;j<6;j++){
      const x=u+(j-2.5)*.957
      for(let k=0;k<5;k++){
        box(x,2.35+k*.56,v+.266,.805,.496,.058,'#573322')
        box(x,2.35+k*.56,v+.301,.691,.392,.052,'#855334')
      }
      box(x+.329,3.238,v+.351,.058,.328,.082,brass)
    }
    for(const side of [-1,1]){
      const x=u+side*(u<10?5.26:4.82)
      box(x,4.602,v+.263,.368,.676,.405,iron)
      box(x,4.612,v+.473,.232,.434,.056,'#ded5b1')
      box(x,4.979,v+.274,.492,.102,.499,iron)
      for(let k=0;k<5;k++)
        box(u+side*(3.126+k*.326),2.34-.321*k,v+1.22+k*.803,.057,.94,.074,iron)
      box(u+side*3.78,2.212,v+2.83,.089,.093,3.748,iron,0,.381)
    }
    for(let i=-1;i<=1;i++)box(u+i*.343,.327,v+4.521,.206,.056,.263,'#d6a344')
  }
  board(53.03,3.17,-9.92,1.655,.573,'Instituto Monseñor Dillon','#533828','#e8d7ae',true)
  b.foundation=undefined
  for(const [l,r] of [[-39,1.15],[3.81,49.46],[52.4,103.4]]){
    const n=Math.ceil((r-l)/3.23),step=(r-l)/n
    for(let j=0;j<n;j++){
      const u=l+(j+.5)*step
      box(u,.558,0,step+.023,.775,.404,sand)
      box(u,.565,.204,step-.36,.456,.051,stone)
      box(u,.949,0,step+.049,.091,.471,milk)
      box(u-step*.5,1.884,0,.11,2.021,.135,iron)
      for(let k=0;k<16;k++)box(u+((k+.5)/16-.5)*step,1.89,0,.036,1.873,.043,iron)
      for(const y of [1.12,2.45,2.61])box(u,y,0,step+.021,.047,.067,iron)
    }
  }
  for(const [u,number] of [[2.48,921],[50.93,863]]){
    box(u,.517,0,2.707,.61,.136,iron)
    for(let j=-7;j<=7;j++)box(u+j*.18,1.86,0,.044,2.178-.053*Math.abs(j),.092,iron)
    for(const side of [-1,1]){
      box(u+side*1.38,1.73,0,.149,3.053,.161,iron)
      box(u+side*.69,2.842,0,1.48,.074,.106,iron,-.28*side)
    }
    box(u,1.922,.042,2.82,.077,.081,iron)
    signs.push({x:X(u+.967,.105),y:1.808,z:Z(u+.967,.105),a,width:.524,h:.224,
      name:String(number),theme:'#f0ebde',ink:'#26282b'})
    box(u,.207,-3.14,7.24,.158,6.38,'#ada59b')
  }
  for(const [l,r] of [[-34,-3.72],[8.81,44.58],[57.32,96]]){
    box((l+r)/2,.167,-5.41,r-l,.172,10.33,'#718c45')
    for(let x=l+1;x<r-1;x+=2.91)b.crown(X(x,-2.66),.672,Z(x,-2.66),1.68,.56,.767,'#4c6a3c',a)
  }
  for(const u of [-31,-21,-10.72,11,21.8,35,43.41,59,66.3,74.6,88.7,97]){
    const h=7.4+1.26*Math.cos(u)
    b.column(X(u,3.11),h*.406,Z(u,3.11),.299,h*.812,'#605045')
    for(const side of [-1,1]){
      box(u+side*.7,h*.64,3.11,.317,3.157,.294,'#655249',-side*.521)
      b.crown(X(u+side*1.753,3.11),h,Z(u+side*1.753,3.11),3.28,3.331,3.16,side<0?'#527339':'#698441',u)
    }
    b.crown(X(u,2),h+2.68,Z(u,2),4.02,3.411,3.427,'#76964a',u*.36)
  }
}
