import type {Batch} from './shapes.ts'
import type {Displays} from './displays.ts'
import {marketWalls} from './mercados.ts'
import type {Box,Panel} from './houses.ts'
import type {Market} from './mercados.ts'

const soot='#302f2c',stucco='#e1dace',steel='#625852'
function balcony(b:Box,u:number,y:number,w:number,v:number,low:boolean){
  b(u,y,v*.42,w,.129,v*1.24,stucco)
  b(u,y+.838,v,w,.049,.057,soot)
  b(u,y+.138,v,w,.043,.057,soot)
  const n=Math.round(w/(low?.975:.146))
  for(let i=0;i<=n;i++)b(u+w*(i/n-.5),y+.488,v,.026,.711,.032,soot)
  for(const s of [-1,1]){
    b(u+s*w*.5,y+.833,v*.546,.047,.055,v*.89,soot)
    b(u+s*w*.5,y+.469,v*.118,.042,.733,.043,soot)
  }
}
function pane(b:Box,face:Panel,u:number,y:number,w:number,h:number,blinds:number,low:boolean){
  b(u,y,.222,w+.139,h+.134,.113,'#796d5f')
  face(u,y,.286,w,h,'window')
  b(u,y,.301,.052,h,.064,'#d0c9b8')
  if(blinds){
    const t=blinds*h
    b(u,y+h/2-t/2,.341,w+.066,t,.091,'#c9c4ba')
    if(!low)for(let j=.064;j<t;j+=.071)b(u,y+h/2-j,.389,w+.058,.013,.013,'#948b81')
  }
  b(u,y-h/2,.284,w+.202,.065,.298,stucco)
}
// Three surveyed edges on the 4900–5100 blocks of Beiró. Side walls and
// all contiguous portions of the same slabs retain their normal treatment.
export function beiroMarket(p:Market,w:number,b:Box,f:Panel,low:boolean){
  if(p.art==='perales'){
    const stone='#99886e'
    b(0,5.968,.025,w+.136,5.01,.274,'#b2a18b')
    for(let j=0;j<2;j++){
      const y=3.538+2.424*j
      for(let i=0;i<3;i++){
        const q=w*((i+.5)/3-.5)
        b(q,y+1.214,.127,w/3-.648,2.257,.132,'#665f53')
        pane(b,f,q-.67,y+1.087,1.54,1.979,[[.54,.31,.69],[.35,.72,.37]][j][i],low)
        pane(b,f,q+1.019,y+1.376,1.41,1.386,i===2?.79:.24,low)
        b(q-w/6+.173,y+1.163,.236,.359,2.453,.572,stone)
        b(q+.913,y+.404,.883,1.953,.91,.18,stone)
        if(!low){
          for(let k=-3;k<=3;k++)b(q+.92+k*.269,y+.395,.984,.024,.88,.023,'#796954')
          if(i===1){
            b(q+.953,y+1.885,.535,.783,.458,.425,'#ded9cb')
            for(let k=-2;k<=2;k++)b(q+.862,y+1.885+k*.062,.755,.473,.031,.018,'#746e65')
          }
        }
      }
      balcony(b,0,y,w+.054,.867,low)
    }
    b(0,8.473,.232,w+.197,.191,.876,'#d1c6b1')
  }else if(p.art==='vision'){
    const center=-7.745,sea='#8ca9a2'
    b(center,4.647,.013,7.209,2.577,.335,sea)
    b(center,6.025,.186,7.255,.326,.622,sea)
    b(center+1.121,4.643,.171,4.831,2.034,.107,'#577270')
    pane(b,f,center-2.192,4.661,1.263,1.25,.53,low)
    pane(b,f,center+1.464,4.527,1.722,1.473,.165,low)
    pane(b,f,center-.471,4.524,1.003,1.828,.052,low)
    b(center,3.694,.423,7.273,.424,.964,sea)
    balcony(b,center+1.129,3.624,4.756,.871,low)
    b(center+.964,5.968,.617,5.232,.173,1.386,sea)
    if(!low)for(const x of [center+2.392,center+2.893]){
      b(x,4.133,.618,.435,.316,.335,'#8b4c32')
      b(x,4.397,.618,.473,.273,.361,'#445e35')
    }
    b(0,4.622,.02,w+.113,2.451,.261,'#e5dfd6')
    b(0,5.858,.305,w+.224,.224,1.006,stucco)
    b(0,6.094,.055,w+.152,.374,.162,'#cec7bc')
    for(const d of [-1,1]){
      pane(b,f,d*2.37,4.653,1.888,1.358,.21,low)
      if(!low)for(let k=-4;k<=4;k++)b(d*2.37+k*.205,4.613,.439,.023,1.478,.031,soot)
    }
    pane(b,f,0,4.434,1.136,1.951,.16,low)
    balcony(b,0,3.541,w-.17,.817,low)
    if(!low)for(let i=0;i<=8;i++){
      const u=w*(i/8-.5)
      b(u,6.441,.187,.043,.747,.045,steel)
    }
    b(0,6.8,.185,w,.04,.055,steel)
  }else if(p.art==='tropa'){
    b(0,4.593,.03,w+.173,2.415,.352,stucco)
    pane(b,f,-1.273,4.419,2.606,1.88,.326,low)
    pane(b,f,1.641,4.648,1.64,1.492,.616,low)
    balcony(b,-.588,3.547,5.604,.937,low)
    b(0,5.844,.252,w+.229,.287,1.063,'#fff8e6')
    b(0,6.21,-.076,w+.151,.588,.279,'#e6dfcc')
    if(!low)for(const x of [-2.92,-1.205,2.81]){
      b(x,5.449,.521,.661,.388,.519,'#d3cdc2')
      for(let k=-2;k<=2;k++)b(x,5.439+k*.058,.787,.42,.025,.019,'#646260')
    }
  }
}

// The angled faces continue the same businesses. They have glazing and
// masonry instead of a second name, pin, street number or invented tenant.
export function marketCorner(site:number,b:Batch,glass?:Displays,low=false){
  const p=marketWalls.find(q=>q.side===site)
  if(!p)return
  const {x,z,width:w}=p,a=p.angle*.001,c=Math.cos(a),s=Math.sin(a)
  const vision=site===16721,paint=vision?'#e5dfd6':'#e1dace'
  const box:Box=(u,y,v,w,h,d,col)=>b.box(x+u*c+v*s,y,z-u*s+v*c,w,h,d,col,a)
  const face:Panel=(u,y,v,w,h,k)=>glass?.add(x+u*c+v*s,y,z-u*s+v*c,a,w,h,k)
  box(0,2.884,.056,w+.043,5.8,.263,paint)
  box(0,3.188,.26,w+.53,1.073,.398,vision?'#372929':'#cfbda2')
  box(0,3.732,.284,w+.54,.132,.601,paint)
  box(0,5.85,.324,w+.688,.237,.98,paint)
  box(0,6.133,.027,w+.096,.427,.184,paint)
  box(0,1.392,.218,w+.035,2.531,.192,vision?soot:'#c6b69e')
  if(vision){
    box(0,3.17,.48,w+.47,.865,.132,'#d49832')
    box(0,3.014,.568,w+.5,.051,.029,'#662925')
    for(let i=-1;i<=1;i++){
      const u=i*1.778
      face(u,1.661,.336,1.69,1.742,i===0?'grocer':low?'market':'feria-greens')
      box(u-.874,1.671,.351,.072,1.852,.096,soot)
      if(!low)for(const dir of [-1,1])face(u+.312*dir,1.684,.369,.498,.337,'feria-poster')
    }
    box(0,.758,.35,w,.067,.19,'#735542')
    pane(box,face,0,4.756,2.307,1.322,.158,low)
    if(!low)for(let i=-5;i<=5;i++)box(.213*i,4.746,.441,.025,1.439,.032,soot)
    box(0,4.028,.373,2.552,.078,.232,steel)
  }else{
    box(1.232,1.373,.351,2.636,2.478,.129,soot)
    face(1.232,1.386,.429,2.471,2.389,'entry')
    box(1.233,1.392,.46,.066,2.474,.075,steel)
    box(-.871,2.213,.37,1.021,.628,.097,steel)
    if(!low){
      face(-.871,2.213,.425,.937,.537,'feria-poster')
      for(let i=0;i<6;i++)box(-1.454,.364+.391*i,.314,3.08,.016,.012,'#97876f')
    }
    pane(box,face,.538,4.683,1.412,1.253,.72,low)
  }
}
