import volumes from './classics.json' with {type:'json'}
import {sites} from './sites.ts'
import {face} from './masonry.ts'
import {lawSteps,murals} from './civic-detail.ts'
import type {StructureKit} from './towers.ts'
const pi=Math.PI,stone='#dcc9af',ivory='#efe3cb',cream='#e3d6bd',lead='#617574',bronze='#54857e',red='#b2553a',dark='#2f4149',paint='#fff1d6',cement='#a5a19a',ochre='#d8ac69',brick='#9c503a'
type Family='palace'|'deco'|'school'|'mansion'|'theatre'|'warehouse'|'hall'|'church'|'chapel'|'gothic'|'steel'|'glass'|'screen'|'market'|'mosque'|'cloister'
type Design=[Family,number,number,string,string]
const palette:Record<string,Design>={
  A06:['palace',4.34,3.13,stone,ivory], A07:['deco',3.55,2.35,cream,ivory],
  A10:['mansion',5.4,3.84,'#d7caba','#f6ecd5'], A11:['mansion',5.2,3.42,'#d1bfa6','#f8e7cf'],
  A12:['palace',4.28,3.24,'#bbab96','#e4d7bf'], A14:['palace',4.1,3.16,'#c5b4a5',ivory],
  A16:['deco',3.43,2.28,'#d4cfbe',ivory], A17:['school',4.9,3.61,'#cfb398',cream],
  A20:['palace',4.76,3.4,'#dec5a6','#f7e9d5'], A21:['mansion',4.13,3.18,'#e6d7c3','#fdf6e6'],
  A22:['theatre',3.69,2.13,'#aaa8a0','#d6d3c7'], A23:['theatre',4.4,3.24,ochre,cream],
  A24:['glass',3.31,1.56,'#47626d','#bec6bd'], A25:['theatre',4.13,3.07,stone,paint],
  A27:['hall',4.47,3.13,'#b3aaa2','#d2cabc'], A28:['gothic',5.22,3.46,'#9c8d79','#c4ae91'],
  A29:['school',4.78,3.29,'#d5bba2','#f3e2ca'], A30:['deco',3.72,2.86,'#c2b5a4','#e0ceba'],
  A31:['hall',4.73,3.41,'#d28c85','#edb5a4'], A32:['mansion',4.55,3.15,'#dccfbd',paint],
  A33:['glass',4.63,2.03,'#637b81','#ddd9c8'], A35:['warehouse',4.75,3.23,red,ochre],
  A36:['cloister',4.32,3.14,'#d09170','#e6c497'], A37:['warehouse',4.06,3.03,'#9e5944','#c99a7d'],
  A38:['steel',3.98,1.86,'#647478','#eee9dc'], A39:['school',5.27,3.96,'#e7dfca','#fff5df'],
  A40:['market',4.86,3.08,'#b08a60','#dcb689'], A41:['market',5.36,3.61,'#c5945c','#eecc91'],
  A42:['cloister',4.52,3.12,'#cab18f','#ece1c9'], A43:['church',6.28,3.94,'#b5a796','#e3d9c5'],
  A44:['chapel',5.68,3.47,ivory,paint], A45:['chapel',5.29,3.18,cream,paint],
  A46:['church',5.71,4.29,'#d0b79d',ivory], A47:['mosque',4.83,3.91,'#d1b897','#efe4c7'],
  A48:['mansion',4.83,3.31,'#e4dacc',paint], A49:['mansion',4.1,3.21,'#e3d8c5','#faf1d8'],
  A50:['screen',4.19,3.38,'#3d535e','#b4aaa1']
}
export const architecture=sites.slice(0,50).filter(s=>s.id in volumes).map(s=>({
  ...s,...volumes[s.id as keyof typeof volumes],spec:palette[s.id],
  previous:volumes[s.id as keyof typeof volumes].previous+({A06:250,A07:1125,A17:1397}[s.id]??0)
}))
function cladding(kit:StructureKit,index:number,near:boolean){
  const {edges,spec,id}=architecture[index]
  const [type,storey,width,base,trim]=spec
  const plain=type==='deco'||type==='steel'||type==='glass'
  const lancet=type==='gothic'||type==='church'||type==='chapel'||type==='mosque'
  const french=type==='mansion'||type==='palace'
  const industrial=type==='market'||type==='warehouse'
  const screen=type==='screen'
  for(const [x,z,r,len,bottom,top] of edges){
    const {block:b,opening,shaft,railing,arch}=face(kit,x,z,r)
    const h=top-bottom
    const ground=bottom<2&&h>8?4.33:0
    const low=bottom+ground
    const count=Math.max(1,Math.round(len/width)),pitch=len/count
    const floors=Math.max(1,Math.round((h-ground)/storey))
    const step=(top-low)/floors
    if(!near){
      b(0,bottom+h/2,.071,len+.025,h,.149,base)
      b(0,top,.145,len+.28,.43,.76,trim)
      if(ground)b(0,low,.27,len+.17,.24,.86,trim)
      if(plain||screen){
        for(let i=0;i<floors;i++)b(0,low+(i+.56)*step,.16,len,.57*step,.064,dark)
      }else{
        for(let i=0;i<count;i++){
          const u=pitch*(i+.5)-len/2
          b(u,low+(top-low)*.5,.159,pitch*.48,top-low,.053,dark)
        }
        for(let i=0;i<=floors;i++)b(0,low+i*step,.21,len,i===0?.2:step*.33,.114,base)
      }
      continue
    }
    const w=pitch*(plain?.813:screen?.79:lancet?.53:.568)
    for(let i=0;i<count;i++){
      const u=pitch*(i+.5)-len/2
      if(ground){
        if(type==='hall'||lancet||french)shaft(u-pitch*.48,bottom+.25,.33,Math.min(.264,pitch*.071),ground-.31,trim)
        else b(u-pitch*.48,bottom+ground*.52,.39,.183,ground,.44,trim)
        opening(u,bottom+.31,.292,Math.min(2.45,pitch*.71),2.81,trim,plain?0:.741,true)
      }
      if(screen){
        const runs=Math.max(1,Math.round((top-low)/5.81))
        for(let k=0;k<runs;k++){
          const size=(top-low)/runs,y=low+(k+.5)*size
          for(const e of [-1,1]){
            b(u+e*pitch*.465,y,1.136,.34,size,.93,trim)
            b(u,y+e*size*.41,1.15,pitch,.92,1.28,trim)
            for(const dir of [-1,1])b(u+dir*pitch*.337,y+e*size*.236,1.148,.451,size*.318,1.19,trim,0,0,e*dir*.526)
          }
          b(u,y,.257,.087,size,.154,'#8f918e')
        }
        continue
      }
      if(lancet&&top-low>7.5){
        const high=top-low
        opening(u,low+high*.23,.312,w,high*.47,trim,w*.488)
        const col=type==='chapel'?trim:'#71685c'
        b(u,low+high*.47,.53,.116,high*.48,.133,col)
        for(let j=1;j<=5;j++)b(u,low+high*(.24+j*.072),.529,w,.061,.137,col)
        arch(u,low+high*.7,.36,w*.59,.123,trim)
        if(type==='gothic'||type==='mosque'){
          for(const e of [-1,1])b(u+e*w*.263,low+high*.7+w*.39,.59,.128,w*.956,.209,trim,0,0,e*.599)
        }
        b(u-pitch*.487,(top+low)*.5,.529,.41,high,.77,trim)
        b(u-pitch*.487,top+.31,.53,.54,.7,.86,trim)
        continue
      }
      for(let k=0;k<floors;k++){
        const y=low+k*step
        if(plain){
          b(u,y+step*.54,.21,w,step*.612,.108,(i*7+k*9)%13===0?'#53626a':dark)
          for(const v of [-.5,0,.5])b(u+v*w,y+step*.54,.315,.073,step*.65,.142,v?trim:base)
          for(const v of [.27,.69,.852])b(u,y+step*v,.328,w,.072,.145,v<.6?base:trim)
          if(id==='A30'){
            // Recessed steel casements and raised vertical fins at Medicina.
            for(const e of [-1,1]){
              b(u+e*w*.269,y+step*.54,.358,.047,step*.6,.098,cream)
              b(u+e*w*.492,y+step*.54,.343,.083,step*.66,.295,trim)
            }
            b(u,y+step*.209,.383,w+.22,.148,.61,trim)
          }
          if(type==='deco'){
            b(u,y+step*.133,.238,pitch*.8,step*.196,.239,base)
            b(u-w*.541,y+step*.5,.221,.15,step,.49,trim)
          }
          continue
        }
        const bottomEdge=y+step*.168
        const archHeight=french&&k>0&&k<floors-1?.16*w:industrial?w*.29:type==='school'&&k===floors-1?.31*w:0
        opening(u,bottomEdge,.371,w,step*.625,trim,archHeight)
        if(french){
          b(u,y+step*.912,.412,w+.48,.132,.38,trim)
          for(const e of [-1,1]){
            b(u+e*w*.51,y+step*.092,.47,.177,.31,.306,trim)
            b(u+e*w*.561,y+step*.783,.46,.199,.187,.361,trim)
          }
          if(k===0||k===floors-2){
            b(u,bottomEdge-.17,.62,w+.63,.178,.981,trim)
            railing(u,bottomEdge-.074,1.05,w+.53,'#4a504e')
          }
        }else if(industrial||type==='school'){
          for(const e of [-1,1])b(u+e*w*.271,bottomEdge+step*.31,.565,.062,step*.621,.083,dark)
          for(const v of [.32,.48,.66])b(u,y+step*v,.564,w,.055,.096,dark)
          if(industrial)b(u-pitch*.5,y+step*.5,.29,.34,step,.43,base)
        }
      }
    }
    if(!plain)for(let v=0;v<len;v+=.67)b(v-len/2,top-.33,.41,.246,.25,.286,trim)
    if(industrial||french||type==='school')for(let k=0;k<floors;k++){
      b(0,low+k*step,.43,len,.178,.435,trim)
      b(0,low+k*step+.151,.397,len,.087,.338,base)
    }
  }
}

type Profile=typeof architecture[number]
function point(x:number,z:number,a:number,u:number,v:number):[number,number]{
  return [x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]
}
function hipped(kit:StructureKit,x:number,z:number,r:number,width:number,depth:number,y:number,rise:number,near:boolean,tone=lead){
  const {block:b}=face(kit,x,z,r)
  if(!near){
    for(let i=0;i<7;i++){
      const u=rise*.086*i
      b(0,y+rise*(i+.5)/7,0,width-u,rise/7+.023,depth-u,tone)
    }
    b(0,y+rise,0,width-rise*.49,.24,depth-rise*.49,'#515c63')
  }else for(const e of [-1,1]){
    const bays=Math.max(1,Math.floor(width/4.1))
    for(let i=0;i<bays;i++){
      const u=width*((i+.5)/bays-.5)
      const f=face(kit,x,z,r+(e>0?0:pi),depth/2)
      f.block(u,y+1.17,-.47,1.71,2.35,1.36,tone)
      f.opening(u,y+.36,.246,1.21,1.39,cream,.524)
      f.block(u,y+2.43,.263,.28,.36,.26,stone)
      f.block(u,y+2.7,.275,.12,.23,.13,bronze)
      f.block(u+.5*width/bays,y+rise*.48,-rise*.105,.075,rise*1.03,.096,'#46535c',0,-.282)
    }
  }
}

function waterPalace(kit:StructureKit,{box:[x,z,r,w,d]}:Profile,near:boolean){
  const {block:b}=face(kit,x,z,r)
  if(!near){
    b(0,10.46,0,w,20.92,d,'#b85e42')
    b(0,21.1,0,w+.81,.66,d+.81,ochre)
    b(0,22.63,0,w-4,2.86,d-4,'#647678')
    b(0,24.08,0,19,.21,19,'#634d3f')
    kit.solids.push({x,z,w,d,h:24,rotation:r})
  }
  for(let j=0;j<4;j++){
    const a=r+pi/2*j
    const [cx,cz]=point(x,z,a,0,(j%2?w:d)/2)
    const {block:t,opening,shaft,arch,post}=face(kit,cx,cz,a)
    const len=j%2?d:w
    const pitch=len/23
    hipped(kit,...point(cx,cz,a,0,-5.94),a,len,12,21.48,4,near)
    for(const u of [-9,0,9]){
      const [px,pz]=point(cx,cz,a,pitch*u,-5.56)
      const roofWidth=pitch*3.1
      hipped(kit,px,pz,a,roofWidth,14.6,21.41,7.5,near,'#535d69')
      if(!near){
        t(pitch*u,11,-.63,roofWidth,22,3.17,red)
        kit.solids.push({x:px,z:pz,w:roofWidth,d:14.6,h:29,rotation:a})
        for(const side of [-1,1]){
          post(u*pitch+side*5.29,28,-.51,.093,4.5,bronze)
          post(u*pitch+side*5.29,29.1,-.51,.3,.48,ochre)
        }
      }
    }
    for(let i=-11;i<=11;i++){
      const u=i*pitch,protrudes=Math.abs(i)<=1||Math.abs(Math.abs(i)-9)<=1
      const v=protrudes?1:.033
      if(!near){
        t(u,1.15,v,pitch+.014,2.31,.32,'#847a70')
        for(const y of [5,11.4,17.7])t(u,y,v+.08,2.05,3.67,.19,dark)
        for(const y of [2.4,8.49,14.68,20.59])t(u,y,v+.12,pitch+.042,.52,.55,ochre)
        t(u-pitch/2,11,v+.176,.525,19,.451,ochre)
        continue
      }
      for(const [floor,y] of [2.56,9.14,15.08].entries()){
        const entry=floor===0&&Math.abs(i)<=1
        opening(u,entry?.18:y+.3,v+.23,entry?2.77:2.04,entry?5.34:3.49,'#e7b779',entry?1.35:1.01,entry)
        for(const e of [-1,1]){
          shaft(u+e*1.51,y,v+.51,.185,4.85,protrudes?'#74a5a0':'#cf853f')
          for(let k=0;k<6;k++){
            const kx=u+e*(.29+.339*k)
            t(kx,y+5.28,v+.244,.313,.36,.306,k%2===0?'#4c8593':'#50828c')
            t(kx,y+5.28,v+.438,.16,.159,.067,k%2===0?cream:ochre,0,0,pi/4)
          }
        }
        arch(u,y+3.76,v+.382,1.252,.123,'#e2a44d')
        t(u,y+5.08,v+.594,.54,.64,.17,'#326779')
        t(u,y+5.16,v+.684,.32,.346,.09,ochre,0,0,pi/4)
        t(u,y+5.67,v+.412,pitch,.175,.564,cream)
        for(let n=-4;n<=4;n++)t(u+n*.462,y+5.908,v+.54,.18,.275,.307,'#dba562')
      }
    }
  }
}
function library(kit:StructureKit,{box:[x,z,r,w,d]}:Profile,near:boolean){
  const {block:b}=face(kit,x,z,r)
  if(!near){
    b(0,2.1,0,31,4.2,46,dark)
    b(0,4.16,0,36,.99,51,cement)
    b(0,7,-6,18,6,34,'#5c635f')
    for(const e of [-1,1])for(const f of [-1,1]){
      b(e*11.4,13.2,f*14,6.4,26.4,8,'#aaa699')
      b(e*11.4,13.4,f*14,3.8,26.8,8.7,'#7d827e')
      b(e*11.4,19,f*21,5,4,13,cement,0,-f*.59)
    }
    for(const [y,bh,bw,bd,tone] of [[19,3,31,49,cement],[21,1.6,37,58,'#878781'],[24.5,5,w,d-4,'#c3bfb4'],[29,4,w-1,d-2,dark],[32,2,w,d,cement],[34.5,3,w-6,d-10,dark],[36.6,1.7,w-3,d-6,'#c3bfb4'],[38,2,17,38,cement]] as const)b(0,y,0,bw,bh,bd,tone)
    kit.solids.push({x,z,w,d,h:38.95,rotation:r})
  }
  for(let j=0;j<4;j++){
    const F=face(kit,x,z,r+j*pi/2),W=j%2?d:w,D=j%2?w:d
    if(!near){
      for(const n of [-.38,-.145,.145,.38])F.block(n*W,27,D/2,.93,12,2.73,cement)
    }else{
      const N=Math.floor(W/1.51)
      for(let i=0;i<N;i++){
        const u=(i+.5-N/2)*(W-1.3)/N
        F.block(u,29,D/2-.436,.131,4,.257,'#9e9585')
        F.block(u,29.96,D/2-.402,1.56,.126,.153,cement)
        F.block(u,24.36,D/2-(j%2?-.05:1.95),.044,5,.139,'#888982')
        F.block(u,26.7,D/2,.19,.55,1.95,cement)
        if(Math.abs(u)<(W-9)/2)F.block(u,34.5,D/2-(j%2?2.94:4.94),.109,3.1,.238,cement)
      }
      for(let k=0;k<4;k++)F.block(0,31.16+.534*k,D/2+.09,W,.114,.263,'#817f78')
      F.railing(0,37.45,D/2-(j%2?1.76:3.2),W-8)
      if(j%2===0)for(let n=-6;n<=6;n++)F.opening(n*2.33,.21,23.12,1.96,3.15,cement,0,!n)
    }
  }
}

function fortabat(kit:StructureKit,{box:[x,z,r,w,d]}:Profile,near:boolean){
  const {block:b}=face(kit,x,z,r)
  const R=w/2
  if(!near){
    b(0,4.22,0,w,8.44,d,'#ae987b')
    b(0,6.21,0,w+.12,3.7,d+.12,'#2f5262')
    kit.solids.push({x,z,w,d,h:8.45+R,rotation:r})
  }
  for(let i=0;i<28;i++){
    const a=pi*(i+.5)/28
    if(!near){
      b((R-.18)*Math.cos(a),8.38+(R-.18)*Math.sin(a),0,R*pi/28+.06,.31,d-1,'#6791a2',0,0,a-pi/2)
      continue
    }
    const p=(R+.09)*Math.cos(a),h=8.38+(R+.09)*Math.sin(a)
    for(let k=-15;k<=15;k++)b(p,h,(d-1)*k/30,1,.321,k%5?.135:.296,paint,0,0,a-pi/2)
    if(i<20)b((R+.46)*Math.cos(a),8.38+(R+.46)*Math.sin(a),0,.736,.126,d-.52,'#d6d9d3',0,0,a-pi/2+.52)
  }
  for(const e of [-1,1]){
    const {block:t,opening,arch}=face(kit,x,z,r+(e>0?0:pi),d/2)
    for(let k=-14;k<=14;k++){
      const h=Math.sqrt((R-.13)**2-(k*.564)**2)
      if(near)t(k*.564,8.38+h*.5,-.206,.086,h,.165,'#dadcce')
      else t(k*.564,8.38+h*.5,-.45,.571,h,.28,dark)
    }
    if(!near)continue
    arch(0,8.38,-.228,R,.43,paint,29)
    for(let k=-2;k<=2;k++)opening(k*2.67,.41,.12,2.41,3.51,cement,0,!k)
    for(let n=-29;n<=29;n++){
      b(e*(R+.07),6.26,(d-1)*n/58,.178,3.7,.111,ivory)
      if(n%3===0)b(e*(R+.17),4.32,(d-1)*n/58,.452,8.64,.36,stone)
    }
    for(let k=0;k<8;k++)b(e*(R+.151),4.56+k*.44,0,.129,.056,d,ivory)
  }
}
function ministry(kit:StructureKit,{ring,box:[x,z,a,w,d]}:Profile,near:boolean){
  murals(kit,x,z,a,near)
  const {block:b,post}=face(kit,x,z,a)
  if(!near){
    kit.cap(ring,64,cement)
    kit.solids.push({x,z,w,d,h:64,rotation:a,outline:[128,0,...ring.map(n=>n/2)]})
    for(let j=0;j<4;j++){
      b(-4,66.25+4.5*j,0,23-2*j,4.5,45-j*4.57,cream)
      b(-4,68.33+4.5*j,0,23.5-2*j,.26,45.4-j*4.57,stone)
    }
    b(-4,84.5,0,11,5,16,ivory)
    post(-4,90,0,.165,12,dark)
    kit.solids.push({x:x-4*Math.cos(a),z:z+4*Math.sin(a),w:23,d:45,h:82,rotation:a})
  }
  for(let i=0,k=ring.length-2;i<ring.length;k=i,i+=2){
    const dx=(ring[i]-ring[k])/4,dz=(ring[i+1]-ring[k+1])/4,L=Math.hypot(dx,dz)
    const {block:t,opening}=face(kit,(ring[i]+ring[k])/8,(ring[i+1]+ring[k+1])/8,Math.atan2(-dz,dx))
    const count=Math.max(1,Math.round(L/2.13)),pitch=L/count
    if(!near){
      t(0,32,-.35,L+.47,64,.74,'#d4cdbc')
      if(L>5)for(let n=0;n<count;n++)t((n+.5-count*.5)*pitch,33,.068,pitch*.609,58,.141,dark)
      for(let j=0;j<18;j++)t(0,5.6+3.36*j,.126,L,1.49,.159,cream)
      continue
    }
    for(let n=0;n<count;n++){
      const u=(n+.5-count*.5)*pitch
      t(u-pitch*.48,34,.165,.192,59,.266,ivory)
      if(L<4)continue
      opening(u,.37,.17,pitch*.74,4.41,stone,0,true)
      for(let j=0;j<17;j++){
        t(u,7.28+j*3.36,.208,.068,1.96,.12,cement)
        t(u,7.69+j*3.36,.222,pitch*.64,.066,.11,ivory)
        t(u,6.33+j*3.36,.267,pitch*.72,.121,.25,ivory)
      }
    }
  }
  if(near)for(let j=0;j<4;j++){
    const side=j%2===1,W=side?45:23,D=side?23:45,angle=a+j*pi/2
    const {block:t}=face(kit,...point(x,z,a,-4,0),angle)
    for(let k=0;k<4;k++){
      const len=W-k*(side?4.57:2),v=(D-k*(side?2:4.57))/2,N=Math.floor(len/2.3)
      for(let i=0;i<N;i++){
        const u=(i+.5-N/2)*len/N
        t(u,66.2+k*4.5,v+.03,1.37,2,.14,dark)
        t(u,66.2+k*4.5,v+.231,.073,2,.083,stone)
      }
    }
  }
}

function retiro(kit:StructureKit,near:boolean){
  const a=-.36
  // Match the setbacks of the existing stepped crown in heritage.ts.
  for(const [offset,w,d,top,lower] of [[-14.8,9.22,14.5,68.5,12],[14.8,9.22,14.5,68.5,12],[-9,6.74,19.6,87.8,12],[9,6.74,19.6,87.8,12],[0,12.03,21.6,104.48,12],[0,9,14.6,111.7,104.48],[0,6,9,117.55,111.7]]){
    const [cx,cz]=point(682,-886,a,offset,0)
    for(let k=0;k<4;k++){
      const len=k%2?d:w,depth=k%2?w:d
      const {block:b,railing}=face(kit,cx,cz,a+k*pi/2,depth*.5)
      let start=lower
      if(k%2&&lower<90){
        if(offset&&(k===1)===(offset<0))continue
        if(!offset)start=88
        else if(Math.abs(offset)===9)start=69
      }
      if(!near){
        b(0,top+.53,.13,len+.31,.55,.27,cream)
        b(-len*.48,(top+start)/2,.149,.45,top-start,.46,ivory)
        continue
      }
      railing(0,top+.28,.19,len-.134,cement)
      for(let y=35-6*3.57;y<top-1.9;y+=3.57){
        if(y<start)continue
        const n=Math.ceil((len-.55)/1.77)
        for(let i=0;i<n;i++){
          const pitch=(len-.55)/n,u=pitch*(i+.5-n/2)
          b(u,y,.13,pitch-.14,1.59,.11,'#304448')
          for(const e of [-1,1]){
            b(u+e*(pitch*.5-.059),y,.273,.109,1.68,.19,stone)
            b(u+e*pitch*.243,y,.22,pitch*.429,1.47,.093,(i+k)%5?'#546369':'#8d9088')
            b(u,y+e*.806,.29,pitch,.097,.37,ivory)
            b(u+e*pitch*.248,y+.43,.31,pitch*.47,.058,.073,'#ccd3cd')
            b(u+e*(pitch*.5-.164),y,.295,.046,1.51,.071,cream)
          }
          b(u,y,.29,.074,1.61,.146,ivory)
          b(u,y-.953,.122,pitch,.165,.318,cream)
          b(u,y-.886,.38,pitch,.07,.168,stone)
        }
      }
    }
  }
}
function corner(kit:StructureKit,x:number,z:number,y:number,r:number,tall:number,near:boolean,tone:string,tip:string,flavor='lantern'){
  const sides=12
  if(!near){
    kit.column(x,y+tall*.49,z,r,tall,tone)
    kit.column(x,y+.232,z,r*1.2,.46,ivory)
    kit.column(x,y+tall-.27,z,r*1.16,.67,cream)
    if(flavor==='steeple')kit.spire(x,y+tall+r*1.64,z,r*1.26,r*3.41,tip)
    else kit.oval(x,y+tall,z,r*1.12,r*1.5,r*1.12,tip)
    const finial=y+tall+r*(flavor==='steeple'?3.34:1.48)
    kit.column(x,finial+.61,z,r*.06,1.91,ochre)
    if(flavor==='bell'||flavor==='steeple')kit.box(x,finial+1.13,z,1.43,.169,.142,ochre)
    kit.solids.push({x,z,w:r*2,d:r*2,h:finial,rotation:0})
  }
  for(let n=0;n<sides;n++){
    const a=pi*2*(n+.5)/sides
    const {block:b,arch}=face(kit,x,z,a,r*.967)
    const w=r*.532
    if(!near)b(0,y+tall*.442,.025,w*.57,tall*.59,.071,dark)
    else{
      arch(0,y+tall*.72,.15,w*.301,.121,ivory,11)
      for(const e of [-1,1]){
        b(e*w*.337,y+tall*.44,.13,.132,tall*.61,.231,cream)
        b(0,y+tall*(.45+e*.31),.141,w*.75,.161,.321,ivory)
      }
      if(flavor==='bell'||flavor==='steeple')for(let k=0;k<9;k++)b(0,y+tall*(.213+k*.05),.134,w*.53,tall*.028,.176,'#705e48',0,-.351)
      else b(0,y+tall*.443,.135,.059,tall*.58,.118,bronze)
      if(flavor!=='steeple')for(let j=0;j<9;j++){
        const t=pi*(j+.5)/18
        b(0,y+tall+1.48*r*Math.sin(t),r*(1.099*Math.cos(t)-.967),.077,.115,r*.274,bronze,0,pi/2-t)
      }
    }
  }
}
function proa(kit:StructureKit,near:boolean){
  const x=1603,z=4081.625,a=1.263
  const {block:b,railing,post,opening}=face(kit,x,z,a)
  if(!near){
    b(0,4.73,.61,22.96,9.46,.68,paint)
    b(0,6.45,1.02,21.6,4,.33,'#597687')
    b(0,11.3,-5.85,18.3,5.1,10,'#42616c')
    b(0,13.85,-5.85,20,.38,11.2,paint)
    b(0,9.4,-3,22.81,.46,9.63,paint)
    return
  }
  for(let j=-4;j<=4;j++){
    opening(j*2.42,.237,1.051,2.11,3.58,paint,0,!j,'#3a555b')
    for(const e of [-1,1]){
      b(j*2.42+e*.602,6.52,1.214,.075,4,.184,paint)
      b(j*2.42,6.52+e*1.34,1.214,2.42,.082,.166,paint)
    }
    b(j*2.42+1.18,6.52,1.26,.216,4,.364,paint)
  }
  for(const e of [-1,1])for(let j=-5;j<=5;j++){
    b(e*9.17,11.73,-5.85+j,.128,4.21,.11,paint)
    b(j*1.82,11.73,-5.85+e*5,.12,4.21,.12,paint)
  }
  for(let i=-10;i<=10;i++){
    b(i,8.28,1.243,.726,.078,.464,ivory)
    b(i,8.14,1.303,.075,.374,.123,slate,0,-.413)
  }
  railing(0,9.61,1.65,22.6,'#a8acaf')
  for(let j=0;j<6;j++){
    const u=j*3.13-7.85
    post(u,10.07,.34,.062,.9,lead)
    post(u,10.54,.34,.489,.071,ivory)
    for(const e of [-1,1]){
      b(u+e*.89,10.11,.31,.443,.083,.53,lead)
      b(u+e*1.11,10.31,.31,.07,.58,.53,lead)
      for(const v of [-.17,.17])for(const k of [-.183,.183])b(u+e*.89+v,9.86,k+.31,.051,.49,.049,lead)
    }
  }
  // Glass enclosure and the return of the terrace on either side.
  for(const e of [-1,1]){
    const [px,pz]=point(x,z,a,e*9.21,-5.85)
    const rail=face(kit,px,pz,a+e*pi/2)
    rail.railing(0,9.61,1.87,13.8,cement)
    for(let j=-4;j<=4;j++){
      const u=j*1.098
      rail.block(u,11.7,.064,.962,3.71,.047,j%2?'#586f75':'#486373')
      for(const f of [-1,1]){
        rail.block(u+f*.48,11.71,.108,.052,3.742,.092,cream)
        rail.block(u,11.71+f*1.223,.118,.98,.061,.097,cream)
      }
    }
    for(let j=0;j<29;j++){
      const u=(j-14)*.64
      b(u,13.61,-5.844+e*5.376,.147,.22,1.06,ivory)
      b(u,13.4,-5.844+e*5.247,.059,.077,.991,lead,0,-e*.38)
    }
  }
  kit.logo('PROA',...labelLocation(x,z,a,0,8.961,1.51),4,.798,a,'#212526')
}
function labelLocation(x:number,z:number,a:number,u:number,y:number,v:number):[number,number,number]{
  const [cx,cz]=point(x,z,a,u,v)
  return [cx,y,cz]
}

const slate='#354045'

function stage(kit:StructureKit,id:string,near:boolean){
  const glass=id==='A22'||id==='A24'
  const [x,z,a,width]=id==='A22'?[242.5,-22.13,.018,37.2]:volumes[id as 'A23'|'A24'|'A25'].front
  const {block:b,opening,shaft,arch,railing}=face(kit,x,z,a)
  const style:Record<string,[string,number,string,string]>={
    A22:['GRAN REX',19.6,'#cabb9f','#e9d6bc'],
    A23:['TEATRO NACIONAL CERVANTES',20.7,'#bd8548','#eedcbb'],
    A24:['TEATRO SAN MARTÍN',31.69,'#97988d','#cecfbf'],
    A25:['AVENIDA',16.8,'#e4d5b4','#fff0d8']
  }
  const [label,h,tone,trim]=style[id],w=width
  const portico=id==='A23'
  const bays=portico?7:id==='A25'?5:13
  if(!near){
    b(0,h/2,-.92,w,h,3.56,tone)
    b(0,h-.32,1,w+.63,.65,.81,trim)
    b(0,2.32,.933,w-.95,4.59,.241,'#23333c')
    const [cx,cz]=point(x,z,a,0,-.92)
    kit.solids.push({x:cx,z:cz,w,d:3.56,h,rotation:a})
    if(glass){
      b(0,(h+3.22)*.5,.99,w-3,h-6.07,.504,'#39505c')
      b(0,4.41,2.31,w+.05,.48,3.415,slate)
      for(let i=-6;i<=6;i++)b(i*(w-3)/13,(h+3.22)*.5,1.25,.161,h-6.07,.172,trim)
    }else{
      for(let i=0;i<bays;i++)b((i+.5-bays/2)*w/bays,10,.961,2.49,8,.331,'#42494b')
      if(portico)hipped(kit,...point(x,z,a,0,-5.7),a,w,12.8,h,3.74,false,'#975741')
    }
    return
  }
  if(glass){
    const rex=id==='A22',pitch=(w-3)/26
    for(let i=-6;i<=6;i++){
      opening(i*2*pitch,.18,1.192,pitch*1.81,3.86,slate,0,true)
      for(let k=0;k<5;k++)b(i*2*pitch+pitch*(k-2)*.36,4.211,3.74,.121,.067,.154,paint)
    }
    for(let k=0;k<=26;k++)b((k-13)*pitch,(h+3.22)*.5,1.324,.087,h-6.07,.096,ivory)
    const rows=rex?6:14
    for(let j=0;j<=rows;j++){
      const yy=4.686+(h-6.13)*j/rows
      b(0,yy,1.364,w-3,j%2?.095:.192,.231,trim)
      if(!rex&&j%2===0)b(0,yy+.197,1.422,w-3,.29,.52,cement)
    }
    b(0,4.848,3.952,w,.924,.312,'#22272b')
    if(rex){
      b(0,5.854,3.694,15.6,2.72,.361,'#212329')
      kit.logo(label,...labelLocation(x,z,a,0,5.872,3.912),14.1,2.33,a,'#ed4230')
    }else kit.logo(label,...labelLocation(x,z,a,0,4.88,4.126),15,.8,a,ivory)
    return
  }
  if(portico)hipped(kit,...point(x,z,a,0,-5.7),a,w,12.8,h,3.74,true,'#975741')
  const pitch=w/bays
  for(let i=0;i<bays;i++){
    const u=pitch*(i+.5-bays/2)
    opening(u,.31,1.158,2.61,3.058,trim,1.304,true)
    for(const e of [-1,1]){
      shaft(u+e*1.82,.29,1.56,.229,4.53,trim)
      shaft(u+e*1.68,6.28,1.65,.153,4.38,trim)
      b(u+e*1.82,11.38,1.422,.27,.82,.462,trim)
    }
    opening(u,6.62,1.162,2.27,3.119,trim,.69)
    b(u,6.42,1.82,3.92,.293,1.76,trim)
    railing(u,6.566,2.627,3.82)
    arch(u,10.222,1.262,1.55,.163,trim)
    if(portico){
      opening(u,12.44,1.161,1.79,2.8,trim)
      for(let j=-1;j<=1;j++)opening(u+1.377*j,17.24,1.023,.91,1.66,trim,.41)
      for(let j=-4;j<=4;j++)b(u+j*.49,16.51,1.531,.271,.53,.381,trim)
    }else opening(u,12.431,1.164,1.838,2.35,trim,.783)
    b(u,h+.213,1.018,.411,.91,.445,trim)
  }
  if(portico){
    b(0,5.553,1.642,w,.867,1.2,trim)
    kit.logo(label,...labelLocation(x,z,a,0,5.563,2.257),15.88,.728,a,brick)
  }else{
    b(0,4.477,2.582,w,.457,3.128,dark)
    b(0,4.925,4.141,w,.918,.238,'#752f2a')
    kit.logo(label,...labelLocation(x,z,a,0,4.936,4.289),6.44,.804,a,ivory)
  }
}
function portico(kit:StructureKit,near:boolean,law:boolean){
  if(law)lawSteps(kit,near)
  const [x,z,a,w,h,num,steps]=law?[-845.625,-2363.625,-.55483,76,21,14,20]:[-936.52,-2224.13,-.416,24.51,17.25,6,12]
  const {block:b,post,opening}=face(kit,x,z,a,law?4.48:1.83)
  const stone=law?'#bdb1a2':'#dc9790'
  const y0=steps*.15
  if(!near){
    b(0,h*.5,-3.413,w,h,5.78,stone)
    b(0,(h+y0)*.5,.53,w-.33,h-y0,.61,stone)
    b(0,y0/2,2.87,w,y0,8.34,stone)
    b(0,h-1.588,2.59,w,3.172,7.45,stone)
    for(const y of [h-3.26,h-.625,h-.12])b(0,y,2.76,w+.58,.344,7.88,law?'#d0c8bb':'#eda39a')
  }
  for(let i=0;i<num;i++){
    const u=(i+.5-num*.5)*(w-1.6)/num
    const H=h-3.35-y0,R=law?1.058:.677
    if(!near){
      post(u,y0+H*.5,4.253,R,H,stone)
      post(u,y0+H-.73,4.253,R*1.12,.5,stone)
      b(u,y0+H-.133,4.253,R*2.58,.523,R*2.58,stone)
    }else{
      for(let j=0;j<24;j++){
        const t=j*pi/12
        post(u+(R-.043)*Math.sin(t),y0+H*.465,4.253+(R-.043)*Math.cos(t),.075,H*.931,law?'#a99e8f':'#c98980')
      }
      for(let j=0;j<5;j++)post(u,y0+H-1.41+j*.094,4.253,R+.081,.061,cream)
    }
  }
  if(near){
    for(let i=-1;i<=1;i++)opening(i*(law?10.46:6.61),y0+.04,.904,law?4.52:3.61,law?7.48:5.92,stone,0,true,'#443632')
    for(let k=0;k<steps;k++){
      const height=(k+1)*.15
      b(0,height*.5,6.959+(steps-k)*.43,w,height,.479,cement)
      b(0,height,6.959+(steps-k)*.43,w,.054,.503,cream)
    }
    for(let k=0;k<w-.54;k+=.66)b(k-w/2+.447,h-.994,6.369,.273,.427,.427,stone)
    kit.logo(law?'FACULTAD DE DERECHO':'MUSEO NACIONAL DE BELLAS ARTES',...labelLocation(x,z,a,0,h-2.004,(law?4.48:1.83)+6.361),law?25.12:18.31,law?1.282:.96,a,law?'#655948':'#642e2b')
  }
}


function dome(kit:StructureKit,x:number,z:number,y:number,r:number,tone:string,near:boolean,spire=true){
  if(!near){
    kit.column(x,y-.83,z,r*1.018,2.57,ivory)
    kit.oval(x,y,z,r,r*1.115,r,tone)
    kit.column(x,y+r*1.119,z,r*.118,1.86,ochre)
    kit.solids.push({x,z,w:r*2,d:r*2,h:y+r*1.115,rotation:0})
    if(spire){
      kit.column(x,y+r*1.11+1,z,.108,3.24,ochre)
      kit.box(x,y+r*1.11+1.81,z,1.62,.174,.203,ochre)
    }
    return
  }
  for(let i=0;i<20;i++){
    const angle=i*pi/10
    const {block:b}=face(kit,x,z,angle)
    for(let k=0;k<13;k++){
      const t=(k+.5)*pi/26
      b(0,y+r*1.119*Math.sin(t),r*Math.cos(t),.134,.171,r*.143,bronze,0,pi/2-t)
    }
    b(0,y-1.11,r*1.002,r*.152,1.187,.175,dark)
  }
}
function basilicas(kit:StructureKit,id:string,near:boolean){
  if(id==='A47'){
    dome(kit,-3770,-3661,11.1,9.92,'#46675d',near,false)
    for(const [x,z] of [[-3791,-3638],[-3797,-3675]]){
      corner(kit,x,z,24.87,2.16,8.68,near,stone,lead,'lantern')
      if(!near){
        kit.column(x,16,z,3.181,18,'#c2a677')
        for(let y=22;y<26;y+=.5)kit.column(x,y,z,3.83+(y-22)*.21,.52,cream)
        kit.spire(x,36.84,z,1.87,6.87,bronze)
      }else for(let i=0;i<16;i++){
        const {railing,block:b}=face(kit,x,z,i*pi/8)
        b(0,16.2,3.211,.251,11.76,.159,ivory)
        railing(0,25.79,4.296,1.697,bronze)
      }
    }
    return
  }
  if(id==='A43'){
    corner(kit,718.76,-853.56,33.63,3.741,5.88,near,cream,lead,'steeple')
    for(const x of [722.9,754.36])for(const z of [-844.87,-862.21])corner(kit,x,z,x<740?24.81:21.5,2.19,3.82,near,stone,lead,'steeple')
    dome(kit,755.39,-853.89,24.5,6.17,lead,near)
  }
  if(id==='A44'){
    corner(kit,-866.71,-1910.12,10.69,3.136,7.29,near,paint,'#63829b','bell')
    const f=face(kit,-865.37,-1913.1,1.165)
    if(!near){
      f.block(0,6.14,0,12.2,12.28,2.22,paint)
      f.block(0,11.48,0,6.56,4.46,2.22,paint)
      f.post(0,14.54,0,.095,3.27,dark)
      f.block(0,15.194,0,1.82,.123,.167,dark)
    }else{
      f.opening(0,.25,1.166,2.72,3.93,ivory,1.23,true)
      f.opening(0,7.21,1.166,1.283,1.793,ivory,.62)
      for(const e of [-1,1]){
        f.block(e*4.2,5.29,1.132,.79,10.53,.539,ivory)
        f.block(e*3.22,12.49,.21,7.887,.525,2.24,paint,0,0,-e*.36)
      }
    }
  }
  if(id==='A45'){
    dome(kit,653.17,779.84,21.12,7.31,'#635e56',near)
    for(const z of [767.54,788])corner(kit,693,z,26.31,3.34,5.13,near,cream,'#656661','bell')
  }
  if(id==='A46'){
    dome(kit,849,848,21.1,7.14,lead,near)
    for(const x of [843.1,855.97])corner(kit,x,780,25.87,3.6,6.12,near,stone,'#606565','bell')
  }
}
function shopping(kit:StructureKit,id:string,near:boolean){
  if(id==='A20'){
    const x=647,z=-466
    dome(kit,x,z,20.92,11,'#5c7375',near,false)
    for(let j=0;j<4;j++){
      const {block:b}=face(kit,x,z,.021+j*pi/2)
      for(let e of [-1,1]){
        if(!near)b(e*2.49,20.83,25,5.51,.39,38,'#7d9596',0,0,-e*.406)
        else for(let i=0;i<25;i++)b(e*2.49,21.08,6.59+i*1.55,5.51,.196,.172,dark,0,0,-e*.406)
      }
    }
  }
  if(id==='A21'){
    const [x,z,a]=[-999.6,535.71,1.032]
    corner(kit,x,z,20.71,4.88,13.63,near,ivory,'#717e77','lantern')
    const {block:b,post}=face(kit,x,z,a)
    if(!near){
      post(0,44.78,0,.11,10.23,bronze)
      b(0,19.5,5.19,1.34,1.34,1.62,ochre)
    }
    for(let j=0;j<4;j++){
      const t=.612+j*pi/2,c=Math.cos(t),s=Math.sin(t)
      if(!near)b(-s*3.46,19.5+c*3.46,6.18,1.18,6.67,.176,'#91734c',0,0,t)
      else{
        for(const u of [-.59,.59])b(u*c-s*3.46,19.5+u*s+c*3.46,6.34,.108,6.66,.12,ochre,0,0,t)
        for(let k=0;k<14;k++)b(-s*(.9+k*.43),19.5+c*(.9+k*.43),6.36,1.17,.137,.148,stone,0,0,t)
      }
    }
  }
  if(id==='A41'){
    const {block:b,arch,opening}=face(kit,-2697.3,-112.406,.004)
    for(let i=-2;i<=2;i++){
      const u=i*19.54,R=i?8.94:10.14
      if(!near){
        b(u,11.67,-3.46,19.55,23.43,8.24,'#d7b78b')
        b(u,14.27,.999,R*1.73,18.37,.511,'#48565c')
        b(u,2.519,1.03,19.56,5.038,.54,'#ac8d6b')
        for(let k=0;k<25;k++){
          const a=pi*(k+.5)/25
          b(u+R*Math.cos(a),23.37+R*Math.sin(a),-17.86,pi*R/25+.14,.75,39.26,stone,0,0,a-pi/2)
          b(u+R*.914*Math.cos(a),23.33+R*.465*Math.sin(a),1.07,R*2.89/25,R*.94*Math.sin(a)+.01,.44,'#4d6368')
        }
      }else{
        for(let k=0;k<3;k++)arch(u,23.32,1.843-.19*k,R-.512*k,.549,k===1?ochre:cream,31)
        for(let k=-8;k<=8;k++){
          const height=18.29+Math.sqrt(Math.max(0,(R-1.2)**2-(k*.903)**2))
          b(u+k*.903,5.03+height/2,1.479,.151,height,.376,cement)
        }
        for(let k=0;k<=9;k++)b(u,5.08+2*k,1.439,R*1.741,.149,.41,ochre)
        for(let k=-2;k<=2;k++)opening(u+k*3.19,.27,1.111,2.7,4.21,cream,0,true)
        for(const e of [-1,1])b(u+e*9.132,13.238,1.45,1.433,26.47,1.141,ochre)
      }
    }
    if(near){
      b(0,6.64,1.93,21.16,3.89,.51,'#405564')
      b(0,4.77,3.1,22,.256,4.46,stone)
      for(let i=-4;i<=4;i++)b(i*2.44,4.178,3.62,.804,.049,.268,ivory)
      kit.logo('ABASTO',-2697.3,6.939,-110.119,15.31,2.83,.004,paint)
      kit.logo('BUENOS AIRES',-2697.3,5.534,-110.134,8.2,.604,.004,paint)
    }
  }
}

function historicRoof(kit:StructureKit,site:Profile,near:boolean){
  const {id}=site
  const roofs:Record<string,number[][]>={
    A10:[[425,-854,.014,53,18,23.53,5.7]],
    A11:[[353,-1077,1.54,28,14,11.19,4.7],[375,-1092,.013,47,14,10.46,5.6],[400,-1077,1.54,27,14,11.19,4.7]],
    A14:[[628.9,546,-.014,27.3,18,34.46,5.31]],
    A32:[[-1666,-2424,-.398,44.71,22,8.43,5.71]],
    A48:[[-356.23,-1622.75,-.728,34.93,24,18.68,5.63]],
    A49:[[-559.41,-1805.32,-.727,64.26,25,33.23,5.31]]
  }
  for(const [x,z,a,w,d,y,h] of roofs[id]||[]){
    hipped(kit,x,z,a,w,d,y,h,near)
    if(!near)kit.solids.push({x,z,w,d,h:y+h,rotation:a})
  }
  if(id==='A48'||id==='A49'){
    const [x,z,a,w]=volumes[id].front
    const {block:b,shaft,railing,opening}=face(kit,x,z,a)
    const hotel=id==='A49',h=hotel?33.6:19.45
    if(!near){
      b(0,h*.5,-2.181,w,h,5.14,cream)
      b(0,4.88,1.71,11.7,.39,4.42,hotel?dark:stone)
      for(const y of [4.62,10.23,h-1,h])b(0,y,.72,w+.48,.25,.93,paint)
    }else{
      const n=hotel?17:9
      for(let k=0;k<n;k++){
        const u=w*((k+.5)/n-.5)
        opening(u,.344,.63,2.091,3.137,stone,.661,Math.abs(u)<4)
        for(let j=0;j<(hotel?7:3);j++){
          const y=5.64+j*(hotel?3.89:4.37)
          opening(u,y,.629,1.91,2.54,paint,j?0:.64)
          if(j===0||j===(hotel?6:2)){
            b(u,y-.116,.926,2.64,.221,1.236,paint)
            railing(u,y,1.476,2.47)
          }
        }
        if(Math.abs(u)<9)shaft(u+1.903,4.989,.84,.357,hotel?8.37:9.1,paint)
      }
      if(hotel)kit.logo('ALVEAR PALACE HOTEL',...labelLocation(x,z,a,0,5.446,3.852),9.1,.769,a,ochre)
    }
  }
  if(id==='A06'&&near){
    for(const y of [51,55,62,66,71,76.27,79.42]){
      const r=y<54?13.48:y<66?11.23:y<79?9.75:8.61
      for(let j=0;j<16;j++){
        const f=face(kit,-420,624,j*pi/8,r-.072)
        f.arch(0,y-1.17,0,.817,.145,cream)
        for(const e of [-1,1]){
          f.shaft(e*1.092,y-3.43,.027,.114,2.63,stone)
          f.block(e*.299,y-1.87,.039,.055,2.069,.061,lead)
        }
        f.railing(0,y-3.019,.383,2.16)
      }
    }
  }
  if(id==='A40')dome(kit,736.46,1765.87,12.27,5.48,lead,near,false)
  if(id==='A16'&&!near){
    kit.column(1035,135,-451,.397,16,slate)
    for(let k=0;k<7;k++)kit.column(1035,130+2*k,-451,.589,.68,k%2?red:cream)
  }
  if(id==='A35'){
    const [x,z]=[2106.7,2866.4]
    if(!near){
      kit.column(x,32,z,2.24,17,brick)
      kit.column(x,40.37,z,2.53,.72,ochre)
      kit.solids.push({x,z,w:4.51,d:4.51,h:40.74,rotation:0})
    }else for(let i=0;i<9;i++)kit.column(x,24.78+i*1.77,z,2.273,.149,i%2?dark:red)
  }
  if(id==='A28'){
    for(const [x,z,h] of [[-1278.35,-1749,39.5],[-1262,-1721,30.5],[-1304,-1765,30.5]]){
      for(const e of [-1,1])for(const f of [-1,1]){
        const [px,pz]=point(x,z,.754,e*5.72,f*5.73)
        if(!near){
          kit.box(px,h-1,pz,1.43,6,1.43,stone,.754)
          kit.spire(px,h+3.67,pz,.858,3.34,cement)
        }else for(let i=0;i<4;i++)kit.box(px,h-2.39+i*1.451,pz,1.71,.181,1.71,cream,.754)
      }
    }
  }
}

export function classic(i:number,kit:StructureKit,near:boolean){
  const site=architecture[i]
  switch(site.id){
    case 'A09':return waterPalace(kit,site,near)
    case 'A15':return ministry(kit,site,near)
    case 'A26':return library(kit,site,near)
    case 'A34':return fortabat(kit,site,near)
  }
  cladding(kit,i,near)
  historicRoof(kit,site,near)
  if(site.id>='A43'&&site.id<='A47')basilicas(kit,site.id,near)
  if(['A20','A21','A41'].includes(site.id))shopping(kit,site.id,near)
  if(site.id>='A22'&&site.id<='A25')stage(kit,site.id,near)
  if(site.id==='A27'||site.id==='A31')portico(kit,near,site.id==='A27')
  if(site.id==='A07')retiro(kit,near)
  if(site.id==='A38')proa(kit,near)
}

