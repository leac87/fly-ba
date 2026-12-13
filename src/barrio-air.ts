import type {Atlas} from './atlas.ts'
import type {BlockStudy} from './barrio.ts'
import type {Batch} from './shapes.ts'
import type {Box} from './houses.ts'
import {porches} from './barrio-porches.ts'
import {bow,eaves,riverGate} from './barrio-trim.ts'

// Flight trim is streamed independently of the street displays. Keep the
// same openings and dominant masses without loading any shop textures.
export function flightRow(b:Batch,atlas:Atlas,p:BlockStudy){
  const {x,z,angle,width:w,height:h,profile}=p
  const {skin,wall,trim,joinery,street,up,balconies,details}=profile
  const a=angle*.001,c=Math.cos(a),s=Math.sin(a)
  b.foundation=atlas.elevation?.height(x,z)
  const box:Box=(u,y,v,width,height,depth,ink,rx=0,rz=0)=>
    b.box(x+c*u+s*v,y,z-s*u+c*v,width,height,depth,ink,a,rx,rz)
  if(details.includes('river'))return riverGate(box,w)
  porches(p,w,box)
  const levels=Math.max(1,Math.round(h/2.92)),step=h/levels
  box(0,h*.5,.086,w,h-.03,.218,skin==='brick'?'#98543e':wall)
  box(0,.328,.212,w,.442,.097,'#817868')
  box(0,h-.071,.252,w,.216,.447,trim)
  if(details.includes('terrace'))box(0,h+.463,.17,w,.137,.131,joinery)
  if(details.includes('brick'))box(0,.792,.213,w,1.168,.074,'#98543e')
  if(levels===1)eaves(p,w,step,box)
  else if(details.includes('mansard'))box(0,h-.714,.47,w,1.129,.156,'#484f56',-.218)
  else if(details.includes('tile'))box(0,step-.105,.657,w*.924,.177,1.091,'#aa5237',.271)
  if(details.includes('roof')){
    const span=w*.57,pitch=.407,rise=.5*span*Math.tan(pitch)
    for(let i=0;i<7;i++){
      const u=(i-3)/7*span,y=rise*(1-Math.abs(i-3)/3.5)
      box(w*.143+u,h+y*.5,.126,span/7,y,.228,trim)
    }
    for(const d of [-1,1])box(w*.143+d*span*.25,h+rise*.5,.05,span*.57,.139,1.12,'#a95438',0,-pitch*d)
  }
  for(let i=0;i<levels;i++){
    const base=step*i
    if(i)box(0,base,.255,w,.119,.297,trim)
    for(const [k,centre,size] of i?up:street){
      const grey=k==='blind'||k==='slats',wood=k==='wood'||k==='arch'||k==='garage'
      const tall=wood||k==='iron'||k==='porch'||k==='fold'||k==='slats'||k==='french'
      const low=tall?.16:step*(k==='vent'?.63:.301),high=step*.85
      const u=w*(centre*.01-.5),width=w*size*.01
      const ink=wood?'#64442e':grey?'#85796a':k==='shutter'?joinery:'#3a4448'
      box(u,base+(low+high)/2,.325,width,high-low,.143,ink)
      if(!tall&&width>.89)box(u,base+low,.363,width+.176,.106,.219,trim)
    }
    if(!i)continue
    for(const [centre,size,kind] of balconies){
      const x=w*(centre*.01-.5),span=w*size*.01
      if(kind==='bow'){bow(box,x,base,.32,span,trim,true);continue}
      const v=Math.min(.84,.2*span)
      box(x,base,.32+v*.5,span,.164,v+.1,trim)
      const solid=kind==='solid'||kind==='baluster'
      box(x,base+(solid?.443:.692),.32+v,span,solid?.78:.263,.122,solid?trim:'#474643')
      if(kind==='garden')box(x,base+.952,.491+v,span*.84,.264,.296,'#50633e')
    }
  }
}
