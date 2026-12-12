import type {StructureKit} from './towers.ts'
import {face} from './masonry.ts'
import {local} from './park-kit.ts'

const pi=Math.PI,white='#e4eeec',silver='#abc2cc',rail='#475f71',ink='#172c40'
const panes=['#426478','#487484','#39677b','#51869d','#6092a3','#69a3bb','#77adc4','#95c3d1']
type Wall=ReturnType<typeof face>

// Glazing follows the tangent of each surveyed section. Neighbouring panes
// share a reflection colour, but individual blinds stop at different heights.
function curtain({block:b}:Wall,length:number,levels:number,base:number,top:number,near:boolean,macro=false){
  const count=Math.max(1,Math.round(length/(macro?1.37:1.52))),w=length/count,h=(top-base)/levels
  if(!near){
    b(0,(top+base)/2,-.1,length+.09,top-base,.23,macro?'#30738f':'#36647b')
    for(let f=0;f<=levels;f++){
      b(0,base+h*f,.053,length+.11,.42,.19,macro?'#578597':'#708fa2')
      b(0,base+h*f+.19,.162,length+.1,.066,.18,silver)
    }
    return
  }
  for(let i=0;i<=count;i++){
    const u=i*w-length/2
    b(u,(top+base)/2,.143,.063,top-base,.174,macro?rail:silver)
    if(i===count)break
    for(let f=0;f<levels;f++){
      const y=base+f*h,t=(31*i+73*f+Math.floor(length*11))%53
      const index=Math.min(7,Math.max(0,Math.floor(1.6+4.7*f/levels+1.13*Math.cos(i*.48+f*.29))+(t%3)-1))
      const v=u+w/2
      b(v,y+h*.5,.049,w-.028,h-.408,.065,panes[index])
      b(v,y+h*.79,.114,w,.043,.062,rail)
      b(v,y+.368,.119,w,.047,.096,silver)
      if(t%6===0||t===9){
        const drop=(.12+(t%7)*.081)*h
        b(v,y+h-.24-drop*.5,.091,w-.117,drop,.017,'#a2babe')
        b(v,y+h-.24-drop,.106,w-.09,.047,.056,white)
      }
      if(!macro){
        b(v,y+h-.43,.308,w,.055,.54,silver)
        b(v,y+h-.38,.598,w,.118,.039,white)
      }
    }
  }
}

function vestibule(k:StructureKit,x:number,z:number,a:number,near:boolean,label:string){
  const {block:b,post}=face(k,x,z,a)
  if(!near){
    b(0,2.83,.3,13.41,5.62,.65,ink)
    b(0,4.05,2.16,14,.26,4.45,white)
    for(const e of [-1,1])post(e*6.12,2,3.86,.143,4,silver)
    return
  }
  for(let i=-4;i<=4;i++){
    const u=i*1.4
    b(u,2.05,.674,1.37,3.68,.099,i%2?'#304357':'#466377')
    b(u-.686,2.05,.768,.083,3.71,.146,silver)
    b(u,2.926,.758,1.43,.092,.14,white)
    for(const h of [.41,1.31,1.398])b(u,h,.749,1.36,.05,.063,silver)
    if(Math.abs(i)<3)post(u+.48,1.45,.876,.033,1.08,white)
    b(u,4.22,2.24,.072,.114,4.33,rail)
    b(u,3.895,2.95,.71,.041,.096,'#fff2c3')
  }
  for(let m=0;m<4;m++)b(0,4.208,.76+m*1.13,13.96,.046,.075,rail)
  const [px,pz]=local(x,z,a,0,4.545)
  b(0,4.778,4.435,13.98,1.55,.175,ink)
  k.logo(label,px,4.804,pz,label.length>6?7.66:3.7,1.17,a,white)
  for(const e of [-1,1])for(let i=0;i<4;i++){
    const u=e*(7.75+i*1.328)
    post(u,.606,1.93,.115,.91,rail)
    post(u,.951,1.93,.119,.067,white)
  }
}

// Juana Manso is east of Dique 3. The paired light wells, dock arcade
// and the street lobby are all positioned in one local coordinate frame.
export function manso(k:StructureKit,near:boolean){
  const x=1638,z=645.2,a=.0344,W=55.28,D=123.52
  const at=(u:number,v:number,r=0)=>face(k,...local(x,z,a,u,v),a+r)
  const {block:b,post}=at(0,0)
  if(!near){
    b(0,2.47,0,W-2,4.93,D-1,'#273d46')
    b(0,5.13,0,W+.6,.42,D+.6,white)
    for(const [u,v,w,d] of [[17.3,0,20.68,D],[-10.34,-55,34.6,13.52],[-10.34,55,34.6,13.52],[-10.34,0,34.6,12.8],[-24.2,0,6.88,99]]){
      b(u,18.56,v,w,26.84,d,'#466f82')
      b(u,32.1,v,w+.82,.66,d+.82,white)
      b(u,32.48,v,w-.14,.143,d-.14,'#888e8a')
      const [px,pz]=local(x,z,a,u,v)
      k.solids.push({x:px,z:pz,w,d,h:32.6,rotation:a})
    }
    k.solids.push({x,z,w:W,d:D,h:5.4,rotation:a})
    b(16,33.64,0,11,2.76,76,'#a8b1b1')
    k.solids.push({x:x+16,z:z-.55,w:11,d:76,h:35.6,rotation:a})
  }
  for(let side=0;side<4;side++){
    const r=side*pi/2,len=side%2?D:W,d=(side%2?W:D)/2
    const wall=at(Math.sin(r)*d,Math.cos(r)*d,r)
    const {block:t,post:p}=wall
    curtain(wall,len,8,5.28,31.85,near)
    const n=side%2?12:5
    if(!near){
      t(0,32.02,.62,len+3.57,.466,3.31,white)
      for(let i=0;i<=n;i++)p((i/n-.5)*(len-.8),16,.732,.36,32,white)
      continue
    }
    t(0,31.722,.877,len+.71,.156,2.35,rail)
    t(0,32.315,2.1,len+4.24,.141,.293,silver)
    for(let i=0;i<=n*6;i++){
      const u=(i/(n*6)-.5)*(len-.8)
      if(i%6===0){
        for(const h of [.33,4.76,5.5,31.32])p(u,h,.732,.411,.19,silver)
        t(u,18.38,.978,.135,26.11,.365,white)
      }
      t(u,2.48,-.516,.112,4.86,.671,rail)
      t(u,2.528,-.69,1.86,4.73,.083,i%5?'#293f49':'#8e9e9b')
      t(u,31.75,1.544,.087,.194,2.13,white)
      t(u,33.01,-.086,.054,1.02,.058,rail)
    }
    for(const y of [1,3.36,4.69,32.93,33.54])t(0,y,y<10?-.291:-.086,len,.078,.134,silver)
  }
  for(const e of [-1,1]){
    const middle=e*27.32
    for(const s of [-1,1]){
      curtain(at(-6.94,middle+s*20.89,s<0?0:pi),27.51,8,5.28,31.85,near)
      curtain(at(-6.94+s*13.79,middle,-s*pi/2),41.77,8,5.28,31.85,near)
    }
    if(!near){
      b(-6.94,5.412,middle,26.95,.137,41.19,'#879a58')
      b(-6.94,5.56,middle,6.41,.17,41.4,'#bbad98')
      for(let i=0;i<6;i++)for(const s of [-1,1]){
        const u=-6.94+s*7,v=middle-16+i*6.4
        post(u,6.97,v,.204,3,'#6a5641')
        const [px,pz]=local(x,z,a,u,v)
        k.foliage(px,9.24,pz,2.11,2.31,2.28,i%2?'#60834b':'#829b51')
      }
    }
    if(near)for(let j=0;j<5;j++){
      const v=e*(4+j*7.22)
      for(const u of [13.62,18.42]){
        post(u,35.101,v,1.94,.231,rail)
        post(u,35.312,v,.42,.233,silver)
        for(let m=0;m<12;m++)b(u,35.25,v,3.81,.052,.068,silver,m*pi/12)
      }
      for(let i=0;i<10;i++)b(21.541,32.82+i*.221,v,.121,.086,7,rail)
    }
  }
  vestibule(k,...local(x,z,a,W/2,0),a+pi/2,near,'999')
  vestibule(k,...local(x,z,a,-W/2,0),a-pi/2,near,'Salesforce')
  if(near){
    const [px,pz]=local(x,z,a,W/2+1.32,-10.55)
    b(W/2+1.24,2.58,-10.55,.148,2.97,5.39,'#167cae')
    k.logo('Salesforce',px,2.61,pz,4.81,1.025,a+pi/2,white)
    for(const e of [-1,1])for(let m=0;m<5;m++){
      const v=e*(13.2+m*10.13)
      b(-31.7,.44,v,1.54,.57,6.41,'#b7b0a2')
      for(let i=0;i<9;i++){
        const [px,pz]=local(x,z,a,-31.71,v+(i-4)*.641)
        k.foliage(px,.954,pz,.65,.43,.557,i%2?'#69854d':'#536d40')
      }
      for(let l=0;l<4;l++)b(-32.65-l*.122,.742,v,.104,.092,5.85,'#a76a42')
    }
  }
}

// A continuous curved parapet over a faceted, surveyed perimeter. Compute
// height at shared vertices so successive crown panels meet on the slope.
export function macro(k:StructureKit,near:boolean,p:number[]){
  const wave=(x:number,z:number)=>128.1+2.13*Math.sin((x-950)*.092)+1.23*Math.cos((z+1018)*.16)
  if(!near){
    k.cap(p,123.97,'#768889')
    k.solids.push({x:951,z:-1017,w:56,d:38,h:131.4,rotation:0,outline:[263,9,...p.map(n=>n/2)]})
    k.box(952,125,-1017,21,2.14,10,rail,.19)
  }
  for(let j=0,i=p.length-2;j<p.length;i=j,j+=2){
    const x0=p[i]/4,z0=p[i+1]/4,x1=p[j]/4,z1=p[j+1]/4
    const len=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z0-z1,x1-x0)
    const x=(x0+x1)/2,z=(z0+z1)/2
    const wall=face(k,x,z,a),{block:b,post}=wall
    curtain(wall,len,29,7.66,123.8,near,true)
    const rise=wave(x1,z1)-wave(x0,z0),y=(wave(x0,z0)+wave(x1,z1))*.5
    if(!near){
      b(0,3.85,-.321,len+.65,7.7,.65,ink)
      b(0,7.693,.748,len+.96,.438,2.78,white)
      b(0,(y+123.67)*.5,-.073,len+.36,Math.max(.3,y-123.3),.276,'#547f93')
      post(-len/2,3.91,.378,.414,7.81,white)
      for(const h of [-.67,0])b(0,y+h,.276,Math.hypot(len,rise)+.34,.59,.654,white,0,0,Math.atan2(rise,len))
      if(len>17)vestibule(k,x,z,a,false,'Macro')
      if(len>17)k.logo('Macro',...location(x,z,a,0,118.78,.516),14.15,4.07,a,white)
      continue
    }
    const n=Math.ceil(len/.67)
    for(let m=0;m<n;m++){
      const u=len*((m+.5)/n-.5)
      const h=Math.max(.25,y+rise*u/len-123.35)
      b(u,123.3+h*.5,.219,.104,h,.212,silver)
      b(u,7.352,.924,.073,.162,2.44,rail)
      if(m%2===0)b(u,3.81,.094,.081,7.51,.194,silver)
      if(m%4===0)b(u,7.251,1.71,.492,.053,.217,'#fff4cf')
    }
    for(let i=0;i<11;i++)b(0,124.08+i*.194,.155+i*.001,len,.055,.176,silver,0,0,Math.atan2(rise*.39,len))
    for(const h of [.269,2.953,5.53])b(0,h,.12,len,.129,.197,white)
    if(len>17)vestibule(k,x,z,a,true,'Macro')
  }
}
function location(x:number,z:number,a:number,u:number,y:number,v:number):[number,number,number]{
  const [px,pz]=local(x,z,a,u,v)
  return [px,y,pz]
}
