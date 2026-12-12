import {cast,allegory,wreath} from './bronzes.ts'
import {face} from './masonry.ts'
import {local,lantern} from './park-kit.ts'
import type {StructureKit} from './towers.ts'
import inventory from './gardens.json' with {type:'json'}
import {sites} from './sites.ts'

const pi=Math.PI,tau=2*pi
const white='#fff8e7',cream='#e6dbc6',gold='#bb9455',stone='#c7b599',ash='#a69275'
const dark='#283d38',bronze='#456258',green='#58796a'
const foam='#c2e9ed',stream='#95d7e1',azure='#53a3b2'
type Point=[number,number,number]
type Jet=[number,number,number,number,number,number,number]

function marble(kit:StructureKit):StructureKit{
  const shade=(c:string)=>c==='#233233'||c==='#2d403c'?'#ddd4c4':c==='#405951'?white:'#f2ead9'
  return {...kit,
    box:(x,y,z,w,h,d,c,...r)=>kit.box(x,y,z,w,h,d,shade(c),...r),
    oval:(x,y,z,w,h,d,c,...r)=>kit.oval(x,y,z,w,h,d,shade(c),...r)}
}

// Retain the actual lobed outline of the lower basin. The surveyed western
// edge forms a curved weir separating it from the upper sculpture terrace.
const lower=inventory.L46.water[0]
const basin=Array.from({length:lower.length/2},(_,i)=>[lower[2*i]/4,lower[2*i+1]/4])
const weir=[...basin.slice(26),basin[0]]
function congressPools(kit:StructureKit,near:boolean,x:number,z:number){
  const upper=[...weir,[x-9.26,z-12.19],[x-9.26,z+11.29]]
  if(!near){
    kit.cap(lower,.741,azure)
    kit.cap(upper.flatMap(([u,v])=>[u*4,v*4]),1.082,'#529ba5')
  }
  for(let i=0;i<basin.length;i++){
    const [u,v]=basin[i],[p,q]=basin[(i+1)%basin.length]
    const length=Math.hypot(p-u,q-v),r=-Math.atan2(q-v,p-u)
    const {block}=face(kit,(u+p)*.5,(v+q)*.5,r)
    if(!near)block(0,.794,0,length+.13,.957,.786,stone)
    else{
      const n=Math.ceil(length/1.103),step=length/n
      for(let j=0;j<n;j++)block((j+.5)*step-length*.5,1.267,0,step-.012,.166,.892,cream)
      for(const e of [-1,1]){
        block(0,.958,e*.392,length+.084,.077,.113,ash)
        block(0,.522,e*.386,length+.154,.162,.296,cream)
      }
      if(i>=26)for(let j=0;j<5;j++)block(0,1.187-.102*j,-.291-j*.084,length+.066,.11,.197,j===4?foam:stream)
    }
  }
  for(const e of [-1,1]){
    const v=e===1?11.13:-12.219
    if(!near)kit.box(x-.246,1.022,z+v,16.339,1.229,.916,stone)
    else for(let j=0;j<14;j++)kit.box(x+7.366-j*1.169,1.644,z+v,1.154,.179,1.074,cream)
  }
}

export function fountainJets(id:string,x:number,z:number):Jet[]{
  const list:Jet[]=[]
  if(id==='L12'){
    for(let i=0;i<26;i++){
      const [u,v]=basin[i],[tx,tz]=basin[i+1]
      const n=Math.max(1,Math.round(Math.hypot(tx-u,tz-v)/2.629))
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,px=u+t*(tx-u),pz=v+t*(tz-v)
        const dx=x+24-px,dz=z-.684-pz,d=Math.hypot(dx,dz)
        list.push([px+.726*dx/d,1.13,pz+.726*dz/d,px+4.118*dx/d,.766,pz+4.118*dz/d,1.025+.139*Math.cos(i)])
      }
    }
    for(const e of [-1,1]){
      for(let i=-3;i<=3;i++){
        const f=i*.157
        list.push([x+1.878,1.36,z+e*(5.367+f),x+6.434,1.095,z+e*(5.38+f*2.6),1.843-.16*Math.abs(i)])
      }
    }
  }else{
    const large=id==='L11',r=large?14.1:7.14,N=large?32:24
    for(let j=0;j<N;j++){
      const a=tau*(j+.5)/N,s=Math.sin(a),c=Math.cos(a)
      const from=large?6.337:2.493,to=r-(large?1.977:1.275)
      list.push([x+from*s,large?1.687:1.126,z+from*c,x+to*s,.793,z+to*c,large?1.206:.696])
    }
  }
  return list
}
export const pools=sites.filter(s=>s.id==='L11'||s.id==='L12'||s.id==='L13').map(({id,x,z})=>({x,z,arcs:fountainJets(id,x,z)}))
export function jetPoint([x,y,z,dx,dy,dz,h]:Jet,t:number):Point{
  return [x+(dx-x)*t,y+(dy-y)*t+4*t*(1-t)*h,z+(dz-z)*t]
}
function spray(kit:StructureKit,id:string,x:number,z:number){
  for(const arc of fountainJets(id,x,z)){
    const [u,h,v,tx,ty,tz]=arc
    kit.column(u,h*.5,v,.097,h,bronze)
    kit.column(u,h-.046,v,.135,.093,gold)
    const n=18
    let [px,py,pz]=jetPoint(arc,0)
    for(let j=1;j<=n;j++){
      const [qx,qy,qz]=jetPoint(arc,j/n),dx=qx-px,dy=qy-py,dz=qz-pz
      kit.box((px+qx)*.5,(py+qy)*.5,(pz+qz)*.5,.043+j*.0009,.042,Math.hypot(dx,dy,dz)+.011,
        j>16?foam:stream,Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)))
      px=qx;py=qy;pz=qz
    }
    kit.oval(tx,ty+.034,tz,.273,.126,.243,foam)
    for(let i=0;i<23;i++){
      const a=i*tau/23,r=.47+.016*Math.sin(i*4)
      kit.box(tx+r*Math.sin(a),ty+.02,tz+r*Math.cos(a),.107,.014,.029,stream,a)
    }
  }
}
function pool(kit:StructureKit,id:string,near:boolean,x:number,z:number,rx:number,rz:number){
  const path:number[]=[],sample=120,h=id==='L12'?.741:.787
  for(let i=0;i<sample;i++){
    const a=tau*i/sample,c=Math.cos(a),s=Math.sin(a),px=x+rx*s,pz=z+rz*c
    path.push(px*4,pz*4)
    const r=Math.atan2(rz*s,rx*c),w=tau*Math.hypot(rx*c,rz*s)/sample
    const {block:b}=face(kit,px,pz,r)
    if(!near)b(0,.751,0,w+.04,.817,.756,stone)
    else{
      b(0,1.165,0,w-.014,.157,.879,cream)
      b(0,.992,.382,w+.012,.083,.124,ash)
      b(0,.538,.446,w+.014,.167,.237,cream)
      if(i%3===0)b(0,.812,.401,.312,.298,.071,stone)
    }
  }
  if(!near)kit.cap(path,h,azure)
}

// Surfacing horses, with the submerged hindquarters lost in foam.
function charger(kit:StructureKit,near:boolean,x:number,z:number,a:number,y:number,s:number,turn:number){
  const {volume:o,span,curve}=cast(kit,x,z,a,y,s)
  const chin:Point=[.993,1.602,.149*turn]
  if(!near){
    o([-.301,.278,0],.991,.526,.471,bronze,.624)
    o([.077,.633,0],.464,.61,.442)
    span([.064,.653,0],[.398,2.067,0],.298,.353)
    span([.353,1.974,0],chin,.178,.224)
    o([.497,1.901,.03],.263,.279,.227)
    o(chin,.178,.167,.174)
    for(const e of [-1,1]){
      const shoulder:Point=[0,.819,.296*e],knee:Point=[.877,.881+e*.206,.36*e]
      const foot:Point=[.693,.401+e*.176,.377*e]
      span(shoulder,knee,.129,.151)
      span(knee,foot,.081,.077)
      o(foot,.133,.111,.112,dark,.78)
      span([.281,2.101,e*.119],[.224,2.373,e*.177],.068,.054)
    }
    return
  }
  for(const e of [-1,1]){
    o([.641,1.996,.183*e+.047*turn],.058,.041,.046,dark)
    o([1.088,1.663,.121*e+.146*turn],.046,.026,.034,dark)
    for(let k=0;k<17;k++){
      const t=k/17,u=.242-.429*t,h=2.157-.741*t-.536*t*t
      curve([u,h,.07*e],[u-.397,h+.114,.236*e],[u-.569,h-.231,.156*e],.056,k%3?green:bronze,6)
    }
    const lip:Point=[.923,1.564,.139*e+.149*turn]
    curve(lip,[.46,1.669,.247*e],[.303,2.139,e*.139],.047,dark,8)
    curve(lip,[.049,1.221,e*.649],[-.794,1.394,e*.42],.03,green,14)
  }
}
function nereidas(kit:StructureKit,near:boolean,x:number,z:number){
  const ivory=marble(kit)
  pool(kit,'L13',near,x,z,7.14,7.14)
  if(!near){
    kit.solids.push({x,z,w:4.77,d:4.77,h:6.53,rotation:0})
    kit.column(x,2.293,z,.792,3.251,cream)
    kit.oval(x,4.044,z,1.482,.406,1.496,white)
  }else spray(kit,'L13',x,z)
  // Fluted shell supporting the upper group, repeated at water level.
  for(let j=0;j<96;j++){
    const a=j*tau/96,c=Math.cos(a),s=Math.sin(a)
    const {block:b}=face(kit,x,z,a)
    const rim=1.476+.133*Math.cos(a*12)
    if(!near)b(0,4.247,rim,.121,.252,.369,white,0,-.379)
    else{
      for(let k=0;k<6;k++){
        const t=(k+.5)/6
        b(0,3.454+.862*t*t,rim*t,.036+.076*t,.131,.318,k%2?cream:white,0,-Math.atan(t))
      }
      for(let k=0;k<5;k++){
        const t=(k+.5)/5
        b(0,.576+1.01*t*t,1.103+1.261*t,.097+.088*t,.172,.371,j%4?white:cream,0,-Math.atan(t*1.67))
      }
      kit.oval(x+rim*s,4.392+.09*Math.cos(a*12),z+rim*c,.093,.094,.165,white,a)
    }
  }
  for(let i=0;i<3;i++){
    const a=tau*i/3+.38
    const [u,v]=local(x,z,a,0,3.726)
    charger(ivory,near,u,v,a-pi*.284,.971,1.131,i-1)
    allegory(ivory,near,...local(x,z,a,-1.247,2.911),a+.67,1.153,1.083,i+2,i===0)
    if(!near){
      kit.solids.push({x:u,z:v,w:2.54,d:1.841,h:3.568,rotation:a})
      for(let k=0;k<13;k++){
        const [px,pz]=local(x,z,a,Math.sin(k*4)*1.47,3.266+Math.cos(k*1.31))
        kit.oval(px,1.109,pz,.784,.417+.435*Math.cos(k)**2,.779,k%2?cream:white,a)
      }
    }
  }
  for(const e of [-1,1])allegory(ivory,near,x+.828*e,z-.32*e,pi/2*e+.46,1.472,1.183,e+1)
  allegory(ivory,near,x,z,1.081,4.246,1.047,3)
}

// La Carta Magna. Four lower bronzes face outward from the corners.
// A rising band of pale figures leads to the group above the frieze.
function cartaMagna(kit:StructureKit,near:boolean,x:number,z:number){
  const ivory=marble(kit),a=.556
  const {block:b}=face(kit,x,z,a)
  pool(kit,'L11',near,x,z,14.1,14.1)
  if(!near){
    kit.solids.push({x,z,w:9.62,d:9.83,h:8.24,rotation:a},{x,z,w:5.191,d:5.32,h:24.5,rotation:a})
    for(let j=0;j<9;j++)b(0,1.006+j*.289,0,11.78-j*.577,.312,11.78-j*.577,j%3?stone:cream)
    for(let j=0;j<21;j++){
      const w=3.739+3.956*Math.exp(-j*.127)
      b(0,3.664+j*.637,0,w,.694,w,white)
    }
    for(let j=0;j<6;j++)b(0,16.874+j*.483,0,4.442-.334*j,.513,4.442-.334*j,white)
    kit.column(x,19.671,z,1.474,.644,cream)
  }else spray(kit,'L11',x,z)
  for(let j=0;j<4;j++){
    const r=a+j*pi*.5
    const {block}=face(kit,x,z,r)
    const corner=local(x,z,r,5.89,5.89)
    if(!near){
      kit.solids.push({x:corner[0],z:corner[1],w:3.713,d:3.264,h:5.27,rotation:r+pi/4})
      for(const [u,h,v] of [[-1.832,3.12,4.191],[1.162,4.52,3.68],[.626,6.98,2.967],[-.138,15.904,1.708]]){
        block(u,h-.966,v,1.951,1.945,1.706,white)
        block(u,h-.158,v,2.234,.309,1.901,cream)
      }
      for(let k=0;k<4;k++)block(5.87,1.029+.248*k,5.87,4.183-k*.358,.277,4.301-k*.372,stone,pi/4)
    }
    allegory(kit,near,...corner,r+.736,1.828,1.766,j+2,true)
    allegory(ivory,near,...local(x,z,r,-1.832,4.191),r-.376,3.087,1.811,j)
    allegory(ivory,near,...local(x,z,r,1.162,3.68),r+.386,4.493,1.69,j+1,true)
    allegory(ivory,near,...local(x,z,r,.626,2.967),r-.07,6.963,1.561,j)
    allegory(ivory,near,...local(x,z,r,-.138,1.708),r,15.831,1.698,j+2,true)
    if(near){
      for(let k=-5;k<=5;k++){
        const u=k*.348
        block(u,12.674,2.422,.296,3.116,.293,white,0,-.061)
        for(const t of [11.138,14.227,14.591])block(u,t,2.519,.329,.248,.443,cream)
        const slope=Math.sin(k*1.87+j)
        block(u,14.982,2.121,.284,.726,.392,white,0,-.069,slope*.236)
        const [px,pz]=local(x,z,r,u+slope*.076,2.224)
        kit.oval(px,15.452,pz,.147,.201,.141,cream)
      }
      for(const h of [8.526,9.35,11.169,14.323,15.617,16.129]){
        const v=h<10?2.947:h<14?2.572:2.281
        block(0,h,v,v*2+.317,.16,.426,cream)
        block(0,h+.114,v+.196,v*2+.455,.064,.191,white)
      }
      for(const e of [-1,1]){
        block(e*2.13,12.869,2.29,.32,3.834,.461,cream,0,.018)
        for(let k=0;k<19;k++){
          const u=e*(1.444-.072*k)
          block(u,9.711+Math.sin(k*.185)*.661,2.973,.106,.267,.154,white,0,0,e*(-.507+.039*k))
        }
      }
    }
  }
  allegory(ivory,near,x,z,a,19.862,2.076,1)
}
function condor(kit:StructureKit,near:boolean,x:number,z:number,a:number,y:number){
  const {volume:o,span}=cast(kit,x,z,a,y,1)
  if(!near){
    o([0,.544,0],.261,.491,.528,bronze)
    o([0,.97,.439],.174,.174,.228,green)
    o([0,.951,.637],.074,.073,.171,dark)
  }
  for(const e of [-1,1]){
    if(!near){
      span([.097*e,.73,.035],[1.256*e,1.48,.042],.23,.171,bronze)
      span([1.144*e,1.44,.042],[2.248*e,1.216,-.09],.187,.11,green)
    }else for(let k=0;k<23;k++){
      const t=k/22
      const u=e*(.208+1.961*t),h=.77+.757*Math.sin(t*2.422)
      span([u,h,.103],[u+.114*e,h-.224,-.53-.346*t],.083,.061,k%3?bronze:green)
      span([u,h,.116],[u+.147*e,h-.093,-.186],.079,.054,k%2?dark:bronze)
    }
  }
}
function congress(kit:StructureKit,near:boolean,x:number,z:number){
  const {block:b}=face(kit,x,z,pi/2)
  congressPools(kit,near,x,z)
  if(!near){
    kit.solids.push({x:x-13,z,w:6.84,d:6.97,h:15.43,rotation:0},
      {x:x-12,z,w:13.32,d:19.77,h:5.637,rotation:0})
    b(0,2.84,-12,20.6,4.934,12.302,stone)
    b(0,5.329,-12,21.422,.426,12.715,cream)
    b(0,7.717,-13,5.469,4.449,5.784,stone)
    for(const h of [5.644,6.152,9.201,9.662,9.974])b(0,h,-13,6.028,.263,6.369,cream)
    for(let i=0;i<15;i++){
      b(0,.583+i*.33,-25.36+.492*i,12.846,.34,.513,cream)
      for(const e of [-1,1])b(e*(17.433-i*.485),.584+i*.333,-13.248,.51,.34,8.41,cream)
    }
  }else{
    spray(kit,'L12',x,z)
    const [xx,zz]=local(x-13,z,pi/2,0,3.094)
    wreath(kit,xx,zz,pi/2,7.724,1.09)
    for(let j=-11;j<=11;j++){
      b(j*.858,5.904,-18.131,.23,.776,.261,cream)
      b(j*.858,6.29,-18.137,.367,.13,.348,stone)
    }
    b(0,6.431,-18.132,19.841,.219,.439,cream)
    b(0,3.104,-5.773,10.144,3.078,.396,ash)
    for(let i=0;i<12;i++){
      b(0,1.131+i*.245,-3.83-i*.158,8.731,.236,.65,stone)
      b(0,1.262+i*.245,-3.891-i*.158,8.58,.034,.579,stream)
    }
  }
  allegory(kit,near,x-13,z,-pi/2,10.115,2.423,1)
  for(const e of [-1,1]){
    if(!near){
      kit.solids.push({x:x-8.944,z:z+e*8.741,w:7.996,d:5.19,h:7.221,rotation:0})
      b(e*8.741,2.594,-8.944,5.186,4.183,7.963,stone)
      b(e*8.741,4.703,-8.944,5.33,.371,8.311,cream)
      for(let i=0;i<6;i++)b(e*4.047,5.704+i*.441,-13,1.753-i*.136,.535,2.814-i*.133,stone)
    }else{
      lantern(kit,x-17.218,z+e*10.181,3.684,5.499)
    }
    condor(kit,near,x-13,z+e*4.11,pi/2,8.18)
    allegory(kit,near,x-8.961,z+e*8.629,pi*.521,4.875,1.063,e+1)
    allegory(kit,near,x-4.286,z+e*5.723,pi*.5+e*.231,1.246,1.414,2+e,true)
    for(let k=0;k<2;k++){
      const u=x-2.73+1.287*k,v=z+e*(7.89-4.291*k)
      charger(kit,near,u,v,-e*.076,.958,k?.862:1.157,e)
      if(!near){
        kit.solids.push({x:u,z:v,w:2.916,d:1.163,h:k?3:3.779,rotation:pi-e*.076})
        for(let j=-2;j<=2;j++)kit.oval(u+j*.588,1.173,v+.671*Math.cos(j),1.069,.467,1.141,bronze)
      }
    }
    for(let k=0;k<5;k++){
      const t=(k+.28)*.252
      const px=x-10+8.66*Math.sin(t),pz=z+e*(11.047+6.55*t)
      if(!near){
        kit.box(px,1.813,pz,3.482,2.786,4.113,stone,-e*t)
        kit.box(px,3.219,pz,3.657,.245,4.359,cream,-e*t)
      }
      allegory(kit,near,px,pz,pi/2-e*t,3.29,.592,k+e,k%2===0)
    }
    if(near)for(const d of [-24.1,-9.324])lantern(kit,x+d,z+e*(d< -20?7.5:19.131),4.71)
  }
}
export function fountain(kit:StructureKit,id:string,near:boolean,x:number,z:number){
  if(id==='L11')cartaMagna(kit,near,x,z)
  else if(id==='L12')congress(kit,near,x,z)
  else nereidas(kit,near,x,z)
}
