import {grounds,type Landmark} from './sites.ts'
import type {Solid} from './flight.ts'

export type Block=(x:number,y:number,z:number,w:number,h:number,d:number,tone:string,a?:number,rx?:number,rz?:number)=>void
export type Chair=(x:number,y:number,z:number,a:number,tone:string)=>void
export type Lettering=(text:string,x:number,y:number,z:number,w:number,h:number,a:number,ink:string,back:string)=>void
export interface Kit{box:Block;coarse:Block;chair:Chair;sign:Lettering;solids:Solid[]}
const pi=Math.PI, white='#f3f1e7',cement='#b9b6ac',steel='#77848a',glass='#284355',coal='#202830',red='#c92534',blue='#104596',gold='#ffc32c'
// Five-column lettering is set out in pitch coordinates. It continues
// through the seams between adjacent banks without covering the aisles.
const letters:Record<string,number[]>={
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
  J:[31,2,2,2,2,18,12],R:[30,17,17,30,20,18,17],P:[30,17,17,30,16,16,16]
}
function mosaic(word:string,u:number,row:number){
  const i=Math.floor(u/1.83+11.5)
  if(i<0||i>=23||row<0||row>6)return false
  return !!(letters[word[Math.floor(i/6)]][row]&(16>>(i%6)))
}
type Club=[string,string,string,string,number[],number,number?]
// Local stand depths (+Z,+X,-Z,-X), covered side, number of courses.
// Small grounds have short or absent end stands and uncovered terraces.
export const clubs:Club[]=[
 ['RIVER PLATE','#565962',white,red,[], -1],
 ['BOCA JUNIORS','#123b8c',gold,blue,[], -1],
 ['VÉLEZ SARSFIELD','#193f84',white,'#307cc0',[23,44,24,46],3,2],
 ['SAN LORENZO','#162d65','#c7293f','#10234a',[43,36,0,42],3,2],
 ['HURACÁN',red,white,'#ac1d2c',[34,28,35,26],3,2],
 ['ARGENTINOS JUNIORS','#cb2536',white,'#ab1933',[0,15,8,14],1],
 ['FERRO CARRIL OESTE','#23634b',white,'#17533e',[17,13,31,26],3],
 ['ATLANTA','#144397',gold,'#2154a0',[14,0,13,29],3],
 ['NUEVA CHICAGO','#197042','#1b2326','#258755',[20,17,24,26],3],
 ['ALL BOYS','#272934',white,'#444851',[9,13,4,13],1],
 ['DEFENSORES DE BELGRANO','#aa2735','#242533','#bf2432',[7,10,6,0],1],
 ['BARRACAS CENTRAL',red,white,'#a62032',[7,10,5,14],3],
 ['DEPORTIVO ESPAÑOL','#bf2933','#164a85','#db3341',[19,16,18,21],1],
 ['COMUNICACIONES','#e6b21d','#2f3034','#f9cf32',[0,9,0,15],3],
 ['SACACHISPAS','#8868a4',white,'#a77bcf',[7,9,0,8],1],
 ['VICTORIANO ARENAS','#62afd6',white,'#5599be',[0,8,0,5],-1],
 ['DEPORTIVO RIESTRA','#302e32',white,'#383b42',[6,8,0,11],3],
 ['GENERAL LAMADRID','#294b85',white,'#3e6599',[5,7,5,10],3],
 ['BUENOS AIRES LAWN TENNIS CLUB','#305649','#ece7d1','#214939',[],-1],
 ['PARQUE ROCA','#34689b','#f5e5c9','#64abd3',[],-1],
]
export function stadium(index:number,kit:Kit,near:boolean){
  const {box,coarse,chair,sign,solids}=kit
  const site=grounds[index],river=index===0,boca=index===1,tennis=index>=18
  const [name,main,light,accent,depths,cover,courses=1]=clubs[index]
  const [,,,a,width,length]=site.courts![0]
  const W=tennis?5.485:width/2,D=tennis?11.885:length/2
  const ca=Math.cos(a),sa=Math.sin(a)
  const wall=(x:number,z:number,w:number,d:number,h:number,r:number)=>{
    if(!near)solids.push({x:site.x+ca*x+sa*z,z:site.z-sa*x+ca*z,w,d,h,rotation:r+a})
  }
  const grass='#477f47'
  const arc=(x:number,z:number,r:number,lo:number,hi:number,n:number)=>{
    for(let i=0;i<n;i++){
      const dir=lo+(hi-lo)*(i+.5)/n
      box(x+r*Math.sin(dir),.452,z+r*Math.cos(dir),r*(hi-lo)/n+.025,.015,.14,white,dir)
    }
  }
  if(!near){
    if(tennis){
      const surface=index===18?'#c16a44':'#3d839c'
      box(0,.305,0,20,.25,36,surface)
      for(const s of [-1,1]){
        for(const w of [4.115,W])box(s*w,.45,0,.085,.015,D*2,white)
        box(0,.45,s*D,W*2,.015,.095,white)
        box(0,.45,s*6.4,8.23,.015,.08,white)
        box(s*6.37,.97,0,.1,1.19,.1,coal)
      }
      box(0,.45,0,.076,.015,12.8,white)
      box(0,.94,0,12.71,1,.05,'#343a38');box(0,1.47,0,12.79,.076,.089,white)
    }else{
      box(0,.27,0,W*2+8,.28,D*2+8,grass)
      for(let k=0;k<18;k++)box(0,.42,(k-8.5)*D/9,2*W,.02,D/9,k%2?'#66a456':'#55974d')
      for(const side of [-1,1]){
        box(side*W,.45,0,.155,.02,2*D,white)
        box(0,.45,side*D,W*2,.02,.155,white)
        for(const [w,l] of [[20.16,16.5],[9.16,5.5]]){
          box(0,.45,side*(D-l),2*w,.02,.15,white)
          for(const end of [-1,1])box(end*w,.45,side*(D-l/2),.15,.02,l,white)
        }
        box(0,.456,side*(D-11),.34,.02,.34,white)
        arc(0,side*(D-11),9.15,side>0?pi-.925:-.925,side>0?pi+.925:.925,17)
        for(const end of [-1,1]){
          box(end*3.66,1.67,side*D,.125,2.46,.125,white)
          box(end*3.66,.5,side*(D+1.05),.07,.07,2.1,white)
          box(end*W,1.15,side*D,.05,1.54,.05,white)
          box(end*(W+.18),1.84,side*D,.38,.25,.026,'#ffda31')
        }
        box(0,2.9,side*D,7.44,.125,.125,white)
      }
      box(0,.45,0,W*2,.02,.155,white)
      box(0,.454,0,.38,.02,.38,white)
      arc(0,0,9.15,0,pi*2,48)
    }
  }else if(!tennis){
    for(const s of [-1,1]){
      for(const e of [-1,1]){
        const start=Math.atan2(-e,-s)-pi/4
        arc(e*W,s*D,1,start,start+pi/2,7)
        for(let i=0;i<=12;i++)box(e*3.64,1.67,s*(D+2.05*i/12),.019,2.4,.019,white)
        box(e*3.7,1.78,s*(D+2.1),.061,2.72,.061,steel)
      }
      for(let k=0;k<15;k++){
        const y=.5+k*.168
        box(0,y,s*(D+2.05),7.33,.021,.021,white)
        for(const e of [-1,1])box(e*3.645,y,s*(D+1.02),.021,.021,2.04,white)
      }
      for(let i=-22;i<=22;i++){
        box(i*.166,1.68,s*(D+2.05),.019,2.38,.019,white)
        box(i*.166,2.867,s*(D+1.02),.019,.021,2.05,white)
      }
      for(let i=1;i<=12;i++)box(0,2.867,s*(D+.17*i),7.32,.018,.018,white)
      // Recessed team benches on the edge of the technical area.
      const side=cover===1?1:-1
      box(side*(W+3),2.38,s*11,2.1,.11,9,main,0,0,-side*.14)
      box(side*(W+3.89),1.32,s*11,.13,1.98,9,glass)
      for(let j=-4;j<=4;j++)box(side*(W+3.84),1.32,s*11+j,.2,2,.075,steel)
      for(let j=0;j<14;j++)chair(side*(W+3.2),.43,s*11+(j-6.5)*.597,side*pi/2,main)
    }
  }
  // Transform to the tangent and outward normal of a section of stand.
  function bay(x:number,z:number,r:number){
    const c=Math.cos(r),s=Math.sin(r)
    const block:Block=(u,y,v,w,h,d,tone,ry=0,rx=0,rz=0)=>box(x+c*u+s*v,y,z-s*u+c*v,w,h,d,tone,r+ry,rx,rz)
    const simple:Block=(u,y,v,w,h,d,tone,ry=0,rx=0,rz=0)=>coarse(x+c*u+s*v,y,z-s*u+c*v,w,h,d,tone,r+ry,rx,rz)
    const seat=(u:number,y:number,v:number,color:string)=>chair(x+c*u+s*v,y,z-s*u+c*v,r,color)
    const banner=(text:string,u:number,y:number,v:number,w:number,h:number,inside:boolean,ink:string,back:string)=>
      sign(text,x+c*u+s*v,y,z-s*u+c*v,w,h,inside?r+pi:r,ink,back)
    return {block,seat,banner,simple}
  }
  const bayCount=(width:number)=>Math.max(1,Math.round(width/9))
  function gate(x:number,z:number,r:number,w:number,h:number,entrance:boolean){
    const {block,banner}=bay(x,z,r)
    if(!near){
      block(0,h/2,0,w+.2,h,1.25,boca?main:cement)
      block(0,h*.76,.7,w+.2,h*.19,.43,boca?gold:river?red:main)
      block(0,h-.1,.12,w+.16,.34,2.4,light)
      block(0,h/2,.93,.61,h+.41,1.38,boca?blue:cement)
      if(river||boca){
        for(const l of [.31,.58]){
          block(0,h*l,1.5,w+.18,.62,2.3,boca?gold:white)
          block(0,h*l+1.14,2.55,w+.18,.79,.21,boca?main:red)
        }
      }
      return
    }
    if(river||boca){
      for(const l of [.31,.58]){
        for(let i=-4;i<=4;i++)block(i*w/9,h*l+.76,2.55,.073,1.12,.069,steel)
        block(0,h*l+1.63,2.55,w+.1,.094,.087,steel)
      }
    }
    const dh=Math.min(3.52,h*.58)
    block(0,dh/2,.69,w*.79,dh,.19,coal)
    for(let j=0;j<=12;j++)block((j-6)*w*.063,dh/2,.81,.056,dh,.088,steel)
    block(0,dh+.15,1.1,w*.84,.32,1.13,main)
    for(const e of [-1,1]){
      block(e*w*.41,h/2,1,.18,h,.37,cement)
      block(e*w*.31,dh+.38,1.56,.57,.13,.22,white)
    }
    if(h>7){
      const levels=Math.ceil((h-dh)/3.15)
      for(let l=0;l<levels;l++){
        const y=dh+1.74+l*(h-dh)/levels
        if(Math.abs(y-.76*h)<.095*h+.72||y+.75>h)continue
        block(0,y,.668,w*.79,1.25,.13,glass)
        for(let j=-3;j<=3;j++)block(j*w*.115,y,.76,.07,1.33,.094,white)
      }
    }
    if(entrance&&h>3.9)banner(name,0,h*.8,1.92,Math.min(h*2.9,20,w*2.77),Math.min(2.19,h*.17),false,light,main)
  }
  function fence(x:number,z:number,r:number,w:number){
    const {block}=bay(x,z,r)
    if(!near){block(0,.9,0,w,1,.18,main);return}
    // Welded wire panels flanking the pitch.
    for(let j=0;j<Math.floor(w*3);j++)block(j/3-w/2,2,0,.014,1.33,.014,'#909794')
    const bays=Math.ceil(w/2.7)
    for(let i=0;i<=bays;i++)block(w*(i/bays-.5),1.46,0,.064,2.52,.065,steel)
    for(const y of [1.55,2.1,2.67])block(0,y,0,w,.034,.05,steel)
  }
  if(river||boca||tennis){
    // Straight terraces joined by circular ends. The cut on the east
    // side of La Bombonera makes room for its stack of private galleries.
    const halfX=river?19:boca?18:index===18?12:14
    const halfZ=river?36:boca?37:index===18?19:29
    const arcParts=river?15:boca?10:index===18?4:8
    const rows=river?[25,12,29]:boca?[24,24,24]:index===18?[25]:[20,19]
    const run=river?.771:boca?.716:index===18?.735:.866
    const front=river?31:boca?24:index===18?.5:1.2
    const tierRetreat=boca?9.55:0
    let back=front,y=1.09
    const section=(radius:number,fn:(x:number,z:number,r:number,w:number,aisle:boolean,k:number)=>void)=>{
      let k=0
      for(let s=0;s<4;s++){
        const theta=s*pi/2,nx=Math.sin(theta),nz=Math.cos(theta)
        const hw=s%2?halfZ:halfX,d=(s%2?halfX:halfZ)+radius
        const bays=bayCount(hw*2)
        if(!boca||s!==1){
          for(let j=0;j<bays;j++){
            const offset=hw*((j+.5)*2/bays-1)
            fn(d*nx+nz*offset,d*nz-nx*offset,theta,hw*2/bays,j%2===0,k++)
          }
        }
        if(boca&&s<2)continue
        for(let j=0;j<arcParts;j++){
          const r=theta+(j+.5)*pi/(2*arcParts),L=radius*Math.tan(pi/(4*arcParts))*2
          fn((s===0||s===1?1:-1)*halfX+radius*Math.sin(r),(s===0||s===3?1:-1)*halfZ+radius*Math.cos(r),r,L,j%3===0,k++)
        }
      }
    }
    const levels:{radius:number,y:number}[]=[]
    rows.forEach((count,t)=>{
      const step=river?[.317,.41,.471][t]:boca?[.379,.417,.457][t]:.4
      if(t){back+=river?1.85:1.6-tierRetreat;y+=river?1.8:1.56}
      levels.push({radius:back,y})
      const base=back
      for(let i=0;i<count;i++,y+=step,back+=run){
        const stripe=river&&t===2&&Math.abs(i-14)<2
        const baseColor=river?(t===1?'#727378':stripe?red:'#505660'):boca?((i>8&&i<15)?light:main):i%10===0?light:main
        section(back,(x,z,r,w,aisle,k)=>{
          const {block,seat,simple}=bay(x,z,r)
          const col=river&&t===2&&Math.abs(Math.sin(r))>.68?
            (Math.abs(i-14-z*Math.sign(x)*.184)<2.8?red:'#555963'):baseColor
          if(!near){
            // At long range each group of treads reads as a single bank.
            if(i%4===0){
              const n=Math.min(4,count-i)
              const lift=step*(n-1)*.5
              simple(0,y+lift-.6,run*(n-1)/2,w+(r%(pi/2)===0?.12:run*n*pi/(2*arcParts)),1.45,n*run+.48,col,0,-Math.atan2(step,run))
            }
            return
          }
          block(0,y-.207,0,w+.12,.418,run+.08,river?'#797e83':col)
          if(aisle){
            block(0,y+.04,0,1,.105,run+.07,cement)
            if(i%3===0)block(0,y+.52,0,.078,.98,.074,steel)
            block(0,y+1.01,0,.068,.061,Math.hypot(run,step)+.07,steel,0,-Math.atan2(step,run))
          }
          const n=Math.floor(w/.51)
          for(let j=0;j<n;j++){
            const u=w*((j+.5)/n-.5)
            if(aisle&&Math.abs(u)<.68)continue
            let tone=river&&i%6===0&&j%3===0&&!stripe&&col!==red?'#72787d':col
            if(t===2&&Math.abs(Math.sin(r))>.999){
              const across=(z-u*Math.sin(r))*Math.sign(x)
              if(mosaic(boca?'CABJ':'CARP',across,Math.floor(((boca?22:25)-i)/3)))tone=boca?gold:white
              else if(boca&&Math.abs(across)<22)tone=main
            }
            seat(u,y+.02,.026,tone)
          }
        })
      }
      section(base-.44,(x,z,r,w,_,k)=>{
        const {block}=bay(x,z,r)
        if(!near){
          block(0,y-count*step-.61,0,w+.2,1.57,.6,t?main:glass)
          if(t)block(0,y-count*step-1.63,0,w+.21,1,.36,boca?gold:glass)
          return
        }
        const l=y-count*step
        for(const h of [.47,.93])block(0,l+h,0,w+.06,.049,.056,steel)
        const struts=Math.ceil(w/1.7)
        for(let i=0;i<struts;i++)block((i/struts-.5)*w,l+.43,0,.056,1.04,.073,steel)
        if(t>0&&k%2===0)block(0,l-1.39,-.36,.12,1.47,.12,cement)
      })
      section((base+back)*.5,(x,z,r,w)=>wall(x,z,w+.78,back-base,y-step,r))
    })
    section(back+.25,(x,z,r,w,_,k)=>gate(x,z,r,w,y+.91,k%12===3))
    if(river||boca){
      const color=river?red:blue,accent=river?white:gold
      const radius=halfZ+back
      // End screens, catwalk and an open steel truss above the top row.
      for(const e of [-1,1]){
        const r=e===1?pi:0,z=e*(radius-1.65)
        const {block:t,banner}=bay(0,z,r)
        if(!near){
          t(0,y+5.35,0,20.55,8.85,1.11,coal)
          t(0,y+5.43,.618,19.84,8.26,.183,'#122935')
          t(0,y+9.821,.34,20.77,.267,1.96,accent)
          for(let j=-2;j<=2;j++)t(j*4.15,y+3.84,-.804,.38,10.594,.477,steel)
          wall(0,z,20.77,2.46,y+10.1,r)
          banner(river?'RIVER PLATE':'BOCA JUNIORS',0,y+7.81,.78,19.37,2.516,false,accent,color)
        }else{
          banner('0   –   0',0,y+4.027,.796,12.754,4.158,false,white,'#122935')
          for(let j=-9;j<=9;j++)t(j,y+5.31,-1.21,.089,8.66,.091,steel)
          for(let j=-4;j<=4;j++)t(j*2.05,y+5.31,-1.243,.131,8.61,.166,steel,0,0,j%2?.232:-.232)
          for(const s of [-1,1]){
            t(s*8.56,y+4.175,.822,.41,3.67,.075,color)
            t(s*7.891,y+4.175,.822,.41,3.67,.075,accent)
          }
        }
      }
      section(back-.46,(x,z,r,w,_,i)=>{
        const {block:t}=bay(x,z,r)
        if(!near){
          t(0,y+1.41,0,w+.14,.24,.31,steel)
          t(0,y+2.82,0,w+.14,.24,.31,steel)
          t(0,y+1.45,.143,.17,3.13,.173,steel)
        }else{
          const count=Math.max(2,Math.round(w/1.51))
          for(let j=0;j<count;j++){
            const u=w*((j+.5)/count-.5)
            t(u,y+2.101,0,Math.hypot(w/count,1.416),.092,.118,steel,0,0,(j%2?1:-1)*Math.atan2(1.416,w/count))
            if(i%3!==1){
              t(u,y+2.62,-.344,1.143,.611,.417,coal,0,-.342)
              for(const d of [-1,1])t(u+d*.247,y+2.544,-.565,.43,.45,.112,'#fff6d8',0,-.342)
            }
          }
        }
      })
      // Advertising boards and steward gates are behind the touchlines.
      if(near)for(const e of [-1,1]){
        const edge=boca&&e>0?34.71:W+4.51
        for(let i=-10;i<=10;i++){
          if(e<0&&Math.abs(i)>0&&Math.abs(i)<4)continue
          box(e*edge,.948,i*4.94,.161,.943,4.901,i%4?color:accent)
          box(e*edge,1.443,i*4.94,.214,.089,4.94,coal)
          for(let j=-2;j<=2;j++)box(e*(edge-.097),.922,i*4.94+j*.83,.047,.592,.183,accent,0,-.447)
        }
        for(let i=-5;i<=5;i++){
          const zz=e*(D+5.64)
          box(i*6.44,.92,zz,6.393,.992,.198,i%2?color:accent)
          box(i*6.44,1.45,zz,6.44,.098,.229,coal)
        }
        const {block:t,banner}=bay(0,e*(halfZ+levels[1].radius-.939),e===1?pi:0)
        t(0,levels[1].y-.299,.026,36.51,1.214,.166,accent)
        banner(river?(e>0?'SÍVORI':'CENTENARIO'):(e>0?'LA BOCA':'1905'),0,levels[1].y-.269,.123,17.218,1.196,false,accent,color)
      }
    }
    if(boca){
      if(!near){
        wall(40.58,0,112,8.92,31.4,pi/2)
        box(40.58,15.46,0,8.93,30.9,112,main)
        box(39.9,31.22,0,12.37,.66,113,blue)
      }
      for(let i=0;i<9;i++){
        const h=3.67+3.04*i
        if(!near){
          box(36,h,0,1.1,2.21,111,glass)
          box(35.9,h-1.17,0,1.93,.89,112,i===4||i===5?gold:main)
        }else{
          box(35,h-.59,0,.08,.064,112,cement)
          for(let j=-35;j<=35;j++){
            box(35.41,h,j*1.56,.19,2.12,j%3===0?.22:.064,j%3===0?main:steel)
            if(j%3===0)box(35,h-.95,j*1.56,.08,.78,.094,steel)
            box(45.11,h,j*1.56,.24,1.47,1.41,glass)
          }
        }
      }
      if(!near){
        for(let m=-6;m<=6;m++){
          box(45.27,15.56,m*8.65,.74,30.65,.65,blue)
          if(m%3===0)box(45.62,15.56,m*8.65,1.18,30.7,2.15,main)
        }
        for(const h of [4,12.9,22.11,29.81])box(45.68,h,0,1.32,.92,112,gold)
        for(let j=0;j<8;j++)box(45.06,5.84+j*3.04,0,.35,1.99,111,glass)
      }else{
        sign('CLUB ATLÉTICO BOCA JUNIORS',46.47,16,0,43,3.2,pi/2,gold,main)
        for(let j=-8;j<=8;j++)box(45.23,2,j*6.25,.6,3.75,4.85,coal)
      }
      if(near)sign('BOCA JUNIORS',34.85,30.25,0,30,2.04,-pi/2,gold,blue)
      if(near){
        for(let j=-11;j<=11;j++){
          const z=j*4.68
          for(let h=0;h<9;h++){
            const y=3.67+h*3.04
            box(34.972,y+.952,z,.615,.158,4.63,h===4?gold:blue)
            box(35.043,y-.232,z,.082,.064,4.621,steel)
            for(let l=-2;l<=2;l++)box(35.066,y-.56,z+l*.861,.061,.731,.072,steel)
            if((h+j)%4===0)box(35.322,y+.281,z,.093,.663,3.876,'#577185')
          }
        }
        sign('C A B J',34.714,16.689,0,15.2,3.419,-pi/2,blue,gold)
      }
      for(const side of [-1,1]){
        if(!near){
          // The corner access towers connect the private boxes to the end terraces.
          box(39.94,15.49,side*58.57,9.89,30.96,5.42,blue)
          wall(39.94,side*58.57,9.89,5.42,31,0)
          for(let j=0;j<9;j++){
            box(34.918,3.62+j*3.04,side*58.64,.19,2.165,3.93,glass)
            box(34.78,2.361+j*3.04,side*58.64,.437,.356,5.36,j%3?main:gold)
            box(39.94,3.62+j*3.04,side*61.303,8.962,1.53,.131,glass)
          }
          box(27,(y+.9)/2,side*(halfZ+back-1),18,y+.9,2,main)
          box(35.3,(y+.9)/2,side*(halfZ+(front+back)/2),1.2,y+.9,back-front+1,blue)
          wall(27,side*(halfZ+(front+back)/2),18,back-front,y,0)
          for(const l of [6,16,27]){
            box(27,l,side*(halfZ+back+.17),18,.87,.48,gold)
            box(36.02,l,side*(halfZ+(front+back)/2),.55,.87,back-front,gold)
            for(let j=-2;j<=2;j++)box(27+j*3.3,l+3.16,side*(halfZ+back+.09),2.46,3.55,.29,glass)
          }
        }
        for(let i=0;i<rows.length;i++){
          const {radius,y:base}=levels[i]
          const rise=[.379,.417,.457][i]
          for(let j=0;j<24;j++){
            const dy=base+j*rise,dz=side*(halfZ+radius+j*run),tone=j>8&&j<15?gold:main
            if(!near)box(26.6,dy-.49,dz,17.35,1,run+.09,tone)
            else for(let m=-15;m<=15;m++)if(Math.abs(m)>1)chair(26.6+m*.51,dy,dz,side>0?0:pi,tone)
          }
        }
      }
    }
    if(near){
      for(const s of [-1,1]){
        const r=s===1?pi:0
        if(!tennis){
          const yy=levels[2].y-.9
          sign(river?(s>0?'RIVER PLATE':'1901'):'BOCA JUNIORS',0,yy,s*(halfZ+levels[2].radius-1),s>0?32:21,1.64,r,river?white:gold,river?red:blue)
          if(river)sign('C A R P',s*(halfX+levels[2].radius-1),yy,0,25,1.64,-s*pi/2,white,red)
        }else{
          sign(name,0,1.14,s*(halfZ+front-.83),16,1.1,r,white,main)
          for(const j of [-1,1])chair(j*6.9,.43,s*5,j*pi/2,main)
        }
      }
    }
    if(index===19){
      // Parque Roca has a retractable cover, shown in its open position.
      for(const side of [-1,1]){
        if(!near)box(side*40,36,0,25,1.25,98,white)
        for(let j=-6;j<=6;j++){
          if(!near){
            box(side*51,17.9,j*8,.77,36,.9,steel)
            box(side*40,34.1,j*8,25,.41,.54,white)
          }else for(let m=0;m<10;m++)box(side*(28.75+m*2.5),34.84,j*8,3.03,.14,.16,steel,0,0,m%2?.574:-.574)
        }
      }
    }
  }else{
    // Side-specific runs keep small venues out of the neighbouring streets.
    for(let s=0;s<4;s++){
      const r=s*pi/2,sn=Math.sin(r),cs=Math.cos(r),side=s%2===1
      const width=side?2*D:2*W
      const span=width*(index===10&&s===1?.33:index===6&&s===3?.8:index===15?.68:index===8&&s===1?.57:1)
      const bayN=bayCount(span)
      const front=(side?W:D)+(depths[s]>=17?6:side?4.33:3.45)
      const run=depths[s],rise=run>25?.423:.39
      const {block,banner,seat,simple}=bay(sn*front,cs*front,r)
      fence(sn*(front-.62),cs*(front-.62),r,width)
      if(!run)continue
      const count=Math.max(5,Math.round(run/.77))
      const step=run/count
      const split=courses===2&&count>=23?Math.round(count*.52):count
      const top=count*rise+(split<count?2.2:0)+1
      const roof=cover===s
      wall(sn*(front+run/2),cs*(front+run/2),span,run,top+(roof?4.65:.8),r)
      for(let j=0;j<count;j++){
        const color=(index===7||index===8||index===10||index===11||index===15||index===16)?
          main:j>count*.37&&j<count*.61?light:j<=split?main:accent
        const v=j*step,h=1.12+j*rise+(j>=split?2.2:0)
        if(!near){
          if(j%3===0)simple(0,h-.47,v+step,span,1.49,step*3+.15,color,0,-Math.atan2(rise,step))
          if(j===split)block(0,h-1.71,v,span,2.49,.78,glass)
          continue
        }
        block(0,h-.239,v,span,.478,step+.024,color)
        for(let k=0;k<bayN;k++){
          const u=(k+.5-bayN/2)*span/bayN
          const w=span/bayN,seats=Math.floor((w-1.14)/.515)
          const tone=[7,8,10,11,15,16].includes(index)&&k%2?light:color
          const terrace=index>=12&&s!==(cover===-1?1:cover)||index>=6&&index<=11&&s%2===0
          const aisle=u-w/2+.56
          block(aisle,h+.044,v,1.06,.093,step+.035,cement)
          if(j%3===0)block(aisle,h+.52,v,.064,.98,.072,steel)
          block(aisle,h+.986,v,.064,.061,Math.hypot(rise,step)+.054,steel,0,-Math.atan2(rise,step))
          if(terrace){
            if(j%5===1){
              block(u+.54,h+1,v,4.28,.084,.089,light)
              for(const e of [-1,1])block(u+.54+e*2.08,h+.55,v,.087,1.02,.073,light)
            }
          }else{
            for(let n=0;n<seats;n++)seat(u+.54+(n-(seats-1)/2)*.515,h+.015,v,tone)
          }
        }
      }
      if(near){
        for(const y of [1.43,1.89])block(0,y,-.55,span,.052,.055,steel)
        for(let j=0;j<=bayN*4;j++)block(span*(j/(bayN*4)-.5),1.34,-.54,.077,1.19,.075,steel)
        if(split<count)banner(name,0,split*rise-.13,split*step-.48,Math.min(40,span*.63),1.57,true,light,main)
      }
      for(let i=0;i<bayN;i++){
        const u=(i+.5-bayN/2)*span/bayN
        gate(sn*(front+run)+cs*u,cs*(front+run)-sn*u,r,span/bayN,top+.36,i===Math.floor(bayN/2)&&side)
      }
      if(roof){
        const d=Math.min(25,run+2.23)
        if(!near){
          block(0,top+4.22,run-d/2,span+1,.43,d+1,white,0,.069)
          block(0,top+4.22+d*.034,run-d-.38,span+1,.98,.28,main)
        }else banner(name,0,top+4.22+d*.034,run-d-.54,Math.min(27,span*.61),.93,true,light,main)
        for(let j=0;j<=bayN;j++){
          const u=(j-bayN/2)*span/bayN
          if(!near){
            block(u,top+1.45,run,.31,5.1,.28,steel)
            block(u,top+3.12,run-d/2,.18,.18,d,white,0,.069)
          }else for(let m=0;m<12;m++){
            const v=(m+.5)/12*d
            block(u,top+3.63-(v-d/2)*.069,run-d+v,.132,.121,Math.hypot(1,d/12),white,0,Math.atan2(m%2?1:-1,d/12))
          }
        }
      }
    }
  }
  // End curves connect the lower terraces to the long side stands.
  if([2,3,4,12].includes(index)){
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const radius=Math.min(sx>0?depths[1]:depths[3],sz>0?depths[0]:depths[2])
      if(radius===0)continue
      const rows=Math.floor(radius/.79)
      for(let j=0;j<8;j++){
        const r=Math.atan2(sx,sz)+sx*sz*((j+.5)/8-.5)*pi/2
        const dx=Math.sin(r),dz=Math.cos(r)
        const at=(d:number)=>bay(sx*W+dx*d,sz*D+dz*d,r)
        const end=radius+5.7
        if(!near){
          const h=rows*.4+1
          at(end).block(0,h/2,0,end*.206,h,1.1,cement)
          at(end).block(0,h-.37,0,end*.206,.83,1.56,main)
          wall(sx*W+dx*(radius/2+6),sz*D+dz*(radius/2+6),end*.19,radius,h,r)
        }
        for(let i=0;i<rows;i++){
          const d=6+i*.79,w=d*.197,y=1.06+i*.409
          const {block,seat,simple}=at(d)
          const tone=i>rows*.37&&i<rows*.61?light:main
          if(!near){if(i%3===0)simple(0,y-.32,.67,w+.54,1.38,2.72,tone,0,-.475);continue}
          block(0,y-.22,0,w+.11,.45,.88,tone)
          const n=Math.floor(w/.516)
          for(let k=0;k<n;k++){
            const u=w*((k+.5)/n-.5)
            if(j%3!==1||Math.abs(u)>.55)seat(u,y,0,tone)
            else block(u,y+.04,0,.53,.12,.81,cement)
          }
        }
      }
    }
  }
  if(!tennis){
    const H=river?39:boca?37:Math.max(17,Math.max(...depths)*.63+7)
    const L=river?8:boca?6:4
    for(let j=0;j<L;j++){
      const r=river||boca?(j+.5)*pi*2/L:pi*.25+j*pi*.5
      const x=river?Math.sin(r)*99:boca?(Math.sin(r)>0?39:-63):Math.sign(Math.sin(r))*(W+5)
      const z=river?Math.cos(r)*119:boca?Math.cos(r)*85:Math.sign(Math.cos(r))*(D+4.66)
      const {block}=bay(x,z,r)
      if(!near){
        block(0,H/2,0,.56,H,.61,steel)
        block(0,H,0,9.13,2.7,.68,coal)
        block(0,H,-.36,8.77,2.42,.16,white)
      }else{
        for(let i=-6;i<=6;i++)for(let m=-1;m<=1;m++){
          block(i*.678,H+m*.806,-.53,.583,.72,.18,steel)
          block(i*.678,H+m*.806,-.66,.469,.56,.1,'#fff8d4',0,-.18)
        }
        for(const e of [-1,1])block(e*.43,H*.51,0,.086,H*.98,.112,steel)
        for(let k=1;k<H-1;k++)block(0,k,0,1.12,.084,.141,steel)
      }
    }
  }
}

// Hide only the surveyed buildings inside the new stand envelopes.
export function inGround(site:Landmark,x:number,z:number){
  const [,,,angle,w,l]=site.courts![0]
  const c=Math.cos(angle),s=Math.sin(angle),dx=x-site.x,dz=z-site.z
  const u=dx*c-dz*s,v=dx*s+dz*c
  if(site.id==='S01')return (Math.max(0,Math.abs(u)-19)**2+Math.max(0,Math.abs(v)-36)**2)<86**2
  if(site.id==='S02')return u<45.5&&Math.abs(v)<96&&u> -79
  if(site.id==='S19')return Math.abs(u)<34&&Math.abs(v)<41
  if(site.id==='S20')return Math.abs(u)<56&&Math.abs(v)<70
  const [s0,s1,s2,s3]=clubs[Number(site.id.slice(1))-1][4]
  if(['S03','S04','S05','S13'].includes(site.id)){
    const radius=Math.min(u>0?s1:s3,v>0?s0:s2)
    if(radius>0&&Math.hypot(Math.max(0,Math.abs(u)-w/2),Math.max(0,Math.abs(v)-l/2))<radius+5)return true
  }
  return Math.abs(v)<l/2+4&&Math.abs(u)<w/2+7+(u>0?s1:s3)||
    Math.abs(u)<w/2+4&&Math.abs(v)<l/2+7+(v>0?s0:s2)
}

