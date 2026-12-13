import {face} from './masonry.ts'
import {relative} from './waterworks.ts'
import type {Parish} from './patrimonio.ts'
import type {StructureKit} from './towers.ts'

const pi=Math.PI,iron='#333738',dark='#25292d',bronze='#958457',glass='#35494f',pearl='#eee4d3'
// Field, projecting trim, recessed stone or brick, roof.
const masonry:Record<string,string[]>={
  red:['#b45f42','#f1e5ce','#98442e','#719687'],
  brick:['#904c39','#e1cfaf','#763926','#5c5f60'],
  terra:['#cf7b58','#f1e8d9','#a95038','#815849'],
  russet:['#965e47','#c8b79f','#734433','#575c61'],
  honey:['#cb9d76','#ecd5b5','#95664e','#6f7777'],
  marble:['#e2dcd0','#faf2e3','#ad9e8e','#6a706d'],
  stone:['#c6b6a1','#e5d9c1','#9f8f79','#60564e'],
  sienna:['#e3d7bf','#93513f','#713d31','#80594b'],
  sand:['#cbbba0','#e7dac0','#96816b','#665d56'],
  wheat:['#e0cca5','#f0dfbd','#b7a182','#735547'],
  ivory:['#e5ddc9','#fff3d8','#b8ab93','#777168'],
  striped:['#d5b493','#ecdbb4','#ac654d','#655450'],
  ash:['#aeaa99','#d7d1b7','#868579','#648974']
}
export function church(k:StructureKit,p:Parish,near:boolean){
  const {w,h,d,style:s,tower,dome}=p
  const [wall,trim,shade,roof]=masonry[p.tone]
  const {block:b,opening,shaft,arch,post}=face(k,p.x,p.z,p.a)
  const at=(u:number,v:number)=>relative(p,u,v)
  const double=s==='classical'||s==='rosario'||s==='gothic'||s==='byzantine'||s==='felicitas'||s==='italian'
  const pointed=s==='methodist'||s==='pompeya'||s==='patrick'||s==='gothic'
  const classical=s==='doric'||s==='classical'||s==='carmen'||s==='versalles'
  const ledge=s==='doric'?2.93:s==='carmen'?4.45:s==='classical'?1.9:0
  const rise=classical?w*.184:pointed?w*.316:w*.224
  const depth=ledge?d-ledge:d
  const main=s==='rosario'||s==='byzantine'||s==='pompeya'||s==='gothic'||s==='patrick'||s==='classical'
  const span=main?w*.61:w
  const bays=Math.max(4,Math.round(depth/5.81))
  function oval(u:number,y:number,v:number,r:number,ry:number,rz:number,tone:string){
    const q=at(u,v);k.oval(q.x,y,q.z,r,ry,rz,tone,p.a)
  }
  function cone(u:number,y:number,v:number,r:number,ht:number,tone:string){
    const q=at(u,v);k.spire(q.x,y,q.z,r,ht,tone)
  }
  function mass(u:number,v:number,width:number,length:number,ht:number,tone:string){
    const q=at(u,v)
    b(u,ht/2-.19,v,width,ht+.38,length,tone)
    k.solids.push({x:q.x,z:q.z,w:width,d:length,h:ht,rotation:p.a})
  }
  function cross(u:number,y:number,v:number,length:number){
    b(u,y+length*.5,v,.088*length,length,.083*length,iron)
    b(u,y+length*.67,v,.64*length,.091*length,.09*length,iron)
  }
  // Pitch both sides of the nave and close the ends beneath the outriggers.
  function gable(u:number,y:number,v:number,width:number,dy:number,length:number,tone:string){
    const angle=Math.atan2(dy,width*.5),len=Math.hypot(width*.5,dy)
    for(const e of [-1,1]){
      const x=u+e*width*.25
      b(x,y+dy*.5,v-length*.5,len+.37,.29,length+.29,tone,0,0,-e*angle)
      b(x,y+dy*.5,v+.209,len+.42,.361,.381,trim,0,0,-e*angle)
      b(x,y+dy*.5,v-length-.12,len+.38,.27,.28,shade,0,0,-e*angle)
    }
    const n=Math.ceil(dy/.263)
    for(let j=0;j<n;j++)b(u,y+(j+.42)*dy/n,v-length*.5,width*(1-(j+.34)/n),dy/n+.056,length,wall)
    b(u,y,v+.19,width+.57,.347,.57,trim)
    b(u,y+dy,v-length*.5,.33,.34,length+.53,shade)
  }
  function rose(u:number,y:number,v:number,r:number,count=12){
    if(!near){
      oval(u,y,v+.023,r*1.17,r*1.17,.127,shade)
      oval(u,y,v+.133,r*1.1,r*1.1,.105,trim)
      oval(u,y,v+.211,r,r,.09,glass)
      for(let j=0;j<count/2;j++)b(u,y,v+.31,.093,r*1.98,.087,trim,0,0,j*2*pi/count)
      oval(u,y,v+.358,r*.255,r*.255,.09,trim)
    }else{
      oval(u,y,v+.402,r*.182,r*.182,.094,'#a67b52')
      for(let j=0;j<count;j++){
        const a=j*2*pi/count,dx=Math.sin(a),dy=Math.cos(a)
        const x=u+r*.681*dx,z=y+r*.681*dy
        oval(x,z,v+.291,r*.155,r*.155,.072,trim)
        oval(x,z,v+.341,r*.113,r*.113,.062,j%2?'#5c878b':'#a66950')
        b(u+r*1.166*dx,y+r*1.166*dy,v+.122,r*.187,.186,.25,trim,0,0,-a)
      }
    }
  }
  function lancet(u:number,y:number,v:number,width:number,ht:number){
    const dy=width*.784,t=Math.atan2(dy,width*.5)
    if(!near){
      b(u,y+ht*.5,v,width,ht,.16,glass)
      for(let j=0;j<6;j++)b(u,y+ht+dy*(j+.5)/6,v,width*(1-j/6),dy/6+.021,.159,glass)
      for(const e of [-1,1]){
        b(u+e*width*.536,y+ht/2,v+.05,.19,ht+.23,.29,trim)
        b(u+e*width*.27,y+ht+dy*.5,v+.123,Math.hypot(width*.54,dy)+.128,.19,.27,trim,0,0,-e*t)
      }
    }else{
      for(const j of [-1,0,1])b(u+j*width*.24,y+ht*.5,v+.138,.065,ht,.098,shade)
      for(let j=1;j<=4;j++)b(u,y+ht*j/4,v+.148,width,.056,.076,iron)
      oval(u,y+ht+.236*width,v+.117,width*.127,width*.127,.04,'#8b6954')
    }
  }
  if(!near){
    mass(0,-d+depth*.5,span,depth,h,wall)
    gable(0,h,-ledge,span,rise,depth,roof)
    if(!tower||tower[0]!==0)cross(0,h+rise,-ledge-.22,1.56)
    for(const e of [-1,1]){
      const side=w*.5*e
      if(main){
        const out=(w-span)*.5
        mass(e*(w+span)*.25,-d+depth*.5,out,depth,h*.659,wall)
        b(e*(w+span)*.25,h*.725,-d+depth*.5,Math.hypot(out,h*.132)+.22,.31,depth+.29,roof,0,0,-e*Math.atan2(h*.132,out))
      }
      const top=(main?.66:1)*h
      for(const y of [.91,top-.42])b(side,y,-d+depth*.5,.35,.326,depth+.21,trim)
      for(let j=0;j<bays;j++){
        const v=-ledge-depth*(j+.5)/bays
        b(side,top*.57,v,.173,top*.367,1.66,glass)
        b(side,top*.48,v+depth*.453/bays,.544,top*.96,.49,shade)
        if(main)b(span*.5*e,h*.889,v,.17,h*.139,1.613,glass)
        if(pointed){
          const edge=v+depth*.453/bays
          b(side,top*.768,edge,.366,top*.69,.383,trim)
          cone(side,top*1.159,edge,.327,1.38,roof)
        }
      }
    }
    b(0,1.26,-d,w,.383,.26,shade)
    b(0,h*.64,-d,span,.52,.38,trim)
    for(const e of [-1,0,1])b(e*span*.26,h*.54,-d,.99,h*.34,.164,dark)
  }else{
    for(const e of [-1,1]){
      const q=at(w*.5*e,-ledge)
      const f=face(k,q.x,q.z,p.a+e*pi/2)
      const top=(main?.66:1)*h
      for(let j=0;j<bays;j++){
        const u=e*depth*(j+.5)/bays
        f.opening(u,top*.386,.131,1.61,top*.367,trim,.792)
        f.block(u,top*.4,.114,2.178,.23,.53,shade)
        if(main)f.arch(u,h*.957,.1-(w-span)*.5,.845,.145,trim,9)
        for(const sign of [-1,1])f.block(u+sign*.42,top*.562,.28,.041,top*.356,.098,trim)
      }
      const slope=Math.atan2(rise,span*.5)
      for(let j=0;j<=depth/.87;j++)
        b(e*span*.25,h+rise*.5+.149,-ledge-.87*j,Math.hypot(span*.5,rise)+.17,.068,.051,shade,0,0,-e*slope)
    }
  }
  // The drum carries the roof and remains visible beyond the detail radius.
  if(dome){
    const [v,r,top]=dome,drum=top-r*1.13-2.42
    if(!near){
      post(0,drum*.5,v,r,drum,wall)
      const center=at(0,v)
      k.solids.push({x:center.x,z:center.z,w:r*1.77,d:r*1.77,h:top-1.67,rotation:p.a})
      for(const y of [drum-r*.62,drum-.58,drum])post(0,y,v,r*1.052,.393,trim)
      oval(0,drum,v,r*1.028,r*1.132,r*1.028,roof)
      for(let i=0;i<20;i++){
        const t=i*pi/10,x=r*Math.sin(t),z=r*Math.cos(t)
        b(x,drum-r*.311,v+z,.166*r,r*.432,.268,dark,t)
        const a=t+pi/20
        post(r*Math.sin(a),drum-r*.308,v+r*Math.cos(a),r*.041,r*.58,trim)
      }
      post(0,top-2.32,v,r*.146,2.01,wall)
      post(0,top-1.39,v,r*.194,.21,trim)
      oval(0,top-1.296,v,r*.177,.811,r*.177,bronze)
      cross(0,top-.63,v,1.1)
    }else for(let i=0;i<20;i++){
      const theta=i*pi/10,dx=Math.sin(theta),dz=Math.cos(theta)
      const pos=at(dx*r*1.022,v+dz*r*1.022)
      const g=face(k,pos.x,pos.z,p.a+theta)
      g.arch(0,drum-r*.098,.047,.088*r,.121,trim,9)
      g.block(0,drum-r*.294,.061,.083,r*.431,.161,trim)
      for(let j=0;j<9;j++){
        const a=pi*.5*(j+.5)/9
        b(dx*r*1.031*Math.cos(a),drum+r*1.14*Math.sin(a),v+dz*r*1.031*Math.cos(a),
          .112,r*.202,.121,'#556c66',theta,-a)
      }
    }
  }
  function belfry(u:number,v:number,wid:number,top:number,cap:string){
    const taper=cap==='needle'?top*.258:cap==='square'?.9:cap==='lantern'?wid*.94:wid*.88
    const base=top-taper-.9,storey=Math.min(wid*1.235,base*.28)
    const skin=s==='byzantine'?trim:wall
    if(!near){
      mass(u,v,wid,wid,base,skin)
      for(const y of [base,base-.62,base-storey-.64,base-storey-1.02])
        b(u,y,v,wid*1.112,.286,wid*1.112,trim)
      if(cap==='needle'){
        cone(u,base+taper*.5,v,wid*.688,taper,roof)
        for(const i of [-1,1])for(const j of [-1,1])
          cone(u+i*wid*.468,base+.834,v+j*wid*.468,.415,2.41,shade)
      }else if(cap==='square'){
        b(u,base+.25,v,wid*1.052,.62,wid*1.052,shade)
        b(u,base+.643,v,wid*.936,.317,wid*.936,skin)
      }else{
        post(u,base+taper*.193,v,wid*.439,taper*.417,skin)
        post(u,base+taper*.405,v,wid*.481,.274,trim)
        oval(u,base+taper*.41,v,wid*.469,taper*.521,wid*.469,cap==='onion'?roof:'#736755')
        if(cap==='lantern'){
          post(u,base+taper*.848,v,wid*.184,.92,shade)
          cone(u,base+taper*.982,v,wid*.234,.872,roof)
        }
      }
      cross(u,top-.97,v,1.39)
    }
    for(let i=0;i<4;i++){
      const angle=i*pi/2,pos=at(u+Math.sin(angle)*wid*.502,v+Math.cos(angle)*wid*.502)
      const f=face(k,pos.x,pos.z,p.a+angle)
      const slots=s==='pompeya'||s==='trinity'?3:s==='michael'||s==='patrick'||s==='ivy'?1:2
      const rw=wid*.541/slots
      for(let j=0;j<slots;j++){
        const x=(j-(slots-1)*.5)*wid*.721/slots
        const height=storey*.756-rw*.36,sill=base-storey-.24
        if(!near){
          f.block(x,sill+height*.5,.027,rw,height,.142,dark)
          f.block(x,sill+height+.116,.044,rw*.737,.327,.185,dark)
          if(i===0||slots===1)f.arch(x,sill+height,.078,rw*.527,.184,trim,7)
        }else{
          if(i>0&&slots!==1)f.arch(x,sill+height,.078,rw*.527,.184,trim,9)
          for(let n=0;n<8;n++)f.block(x,sill+height*(n+.42)/8,.13,rw,.081,.078,'#6c6051',0,.2)
          for(const e of [-1,1])f.block(x+e*rw*.55,sill+height*.5,.115,.127,height,.191,trim)
        }
      }
      if(!near){
        for(const e of [-1,1])f.block(e*wid*.435,base*.49,.044,wid*.098,base*.98,.312,trim)
        for(const y of [base*.54,base*.31])f.block(0,y,.042,wid*.82,.256,.43,trim)
        if(i!==0||Math.abs(u)>w*.197)f.block(0,base*.437,.038,wid*.176,base*.138,.17,dark)
        if(s==='pompeya'||s==='carmen'||s==='belfry'&&p.id==='PA022'){
          const y=base-storey-wid*.563
          f.block(0,y,.047,wid*.678,wid*.684,.16,shade)
          const dial=at(u+Math.sin(angle)*(wid*.5+.167),v+Math.cos(angle)*(wid*.5+.167))
          k.oval(dial.x,y,dial.z,wid*.301,wid*.301,.13,pearl,p.a+angle)
          f.block(-wid*.084,y+wid*.046,.316,.078,wid*.196,.068,iron,0,0,1.041)
          f.block(wid*.092,y+wid*.071,.317,.068,wid*.254,.07,iron,0,0,-.902)
        }
      }
    }
  }
  if(tower){
    belfry(...tower)
    if(double)belfry(-tower[0],tower[1],tower[2],tower[3]-(s==='rosario'?1.86:0),tower[4])
  }
  // A second order and four corner cupolas at Belgrano and Pasco.
  if(s==='byzantine'&&!near){
    for(const e of [-1,1]){
      post(e*12.14,17.66,-23.6,2.44,6.62,trim)
      oval(e*12.14,21.09,-23.6,2.46,3.6,2.46,roof)
      cross(e*12.14,24.584,-23.6,1.4)
      for(let j=0;j<6;j++){
        const v=-j*4.57-2.05
        b(e*15.04,9.3,v,.317,15.9,.542,trim)
        b(e*14.9,15.21,v,.547,1.06,1.13,pearl)
      }
      b(e*12.02,12.197,-14.97,5.66,5.12,29.45,wall)
      b(e*12.03,14.929,-14.97,6.02,.34,30.14,trim)
    }
  }
  // Entrances are tied to the outer wall except for the three porticoes.
  const central=tower&&Math.abs(tower[0])<1.21
  const front=central?Math.max(-ledge,tower![1]+tower![2]*.5):-ledge
  const entry=s==='methodist'?[-3.46,3.46]:s==='byzantine'||s==='classical'||s==='gothic'?
    [-w*.218,0,w*.218]:p.id==='PA007'?[-1.41,1.41]:[0]
  const width=s==='versalles'?3.36:entry.length>1?1.94:s==='ivy'?4.41:s==='pompeya'?3.18:Math.min(3.63,w*.22)
  const height=s==='versalles'?5.92:s==='ivy'?6.39:Math.min(h*.33,4.56)
  for(const u of entry){
    const v=front+.142,ht=height*(u?.89:1)
    if(!near){
      b(u,ht*.5+.331,v,width,ht,.217,'#432e23')
      if(!classical)oval(u,ht+.241,v,width*.5,width*.519,.095,glass)
    }else{
      const oak=s==='methodist'||s==='rosario'||s==='ivy'?'#443029':s==='trinity'||s==='felicitas'?'#7e4728':'#6d4833'
      opening(u,.336,v+.139,width-.04,ht,trim,classical?0:width*.471,true,oak)
      for(const e of [-1,1]){
        const x=u+width*.246*e
        for(let j=0;j<3;j++){
          const y=.36+ht*(.492+j*.173)
          b(x,y,v+.338,width*.312,ht*.122,.139,oak)
          b(x,y,v+.412,width*.261,ht*.086,.024,'#523223')
        }
        b(u+e*.086,1.483,v+.476,.129,.162,.086,bronze)
      }
      if(!classical)arch(u,ht+.336,v+.135,width*.5+.327,.217,shade)
    }
    for(const e of [-1,1]){
      const x=u+e*(width*.5+.326)
      if(!near)b(x,ht*.5+.196,front+.174,.296,ht+.431,.483,trim)
      else if(entry.length===1)shaft(x+e*.32,.18,front+.28,.179,ht+.218,shade)
    }
    if(!near)for(let j=0;j<3;j++)b(u,.069+j*.107,front+.786-.297*j,width+1.638-.246*j,.151,.36,shade)
  }
  if(ledge){
    const cols=s==='carmen'?4:6
    if(!near){
      gable(0,h,0,w,rise,ledge+.17,roof)
      for(const y of [h-.21,h-1.48])b(0,y,-ledge*.5,w+.316,.382,ledge+.57,trim)
      b(0,h-.89,-ledge*.5,w,1.37,ledge,wall)
    }
    for(let j=0;j<cols;j++){
      const x=(j/(cols-1)-.5)*w*.864,r=w/(cols*6.62)
      if(!near)post(x,(h-1.44)*.5,-.51,r,h-1.44,trim)
      else{
        for(const y of [.303,.577,h-2.046,h-1.794])post(x,y,-.51,r*1.31,.211,shade)
        for(let i=0;i<12;i++){
          const a=i*pi/6
          b(x+r*Math.sin(a),h*.448,-.51+r*Math.cos(a),r*.236,h-2.812,.098,pearl,a)
        }
        b(x,h-1.692,-.51,r*2.82,.253,r*2.82,trim)
      }
    }
    if(!near)for(let i=0;i<4;i++)b(0,.052+i*.089,.67-i*.276,w+.81-i*.17,.144,.372,shade)
  }else if(!near){
    for(const e of [-1,1]){
      const x=e*span*.478
      b(x,h*.5,.104,.566,h,.529,trim)
      for(const y of [.73,1.14,h-.84,h-.42])b(x,y,.15,.889,.246,.612,shade)
    }
    b(0,.783,.069,w,.18,.156,shade)
  }
  if(s==='rose'||s==='rosette'||s==='gothic'||s==='byzantine'||s==='striped'){
    const r=s==='rosette'?w*.145:Math.min(span*.139,2.112)
    rose(0,h*.752,.093,r,s==='rosette'?16:12)
    if(near&&s==='rosette')for(const e of [-1,1])arch(0,height+.339,.161,width*.5+.735+e*.127,.173,trim)
  }
  if(s==='methodist'||s==='pompeya'||s==='patrick'||s==='gothic'){
    const cols=s==='methodist'?3:4
    for(let i=0;i<cols;i++){
      const x=(i-(cols-1)*.5)*(s==='methodist'?1.352:span*.184)
      if(!central||Math.abs(x)>tower![2]*.5)lancet(x,h*.382,.1,s==='methodist'?1.044:1.153,h*(s==='patrick'?.182:.392))
    }
    if(s==='methodist'){
      for(const u of entry){
        if(!near)gable(u,height+1.6,.723,3.83,2.261,1.44,roof)
        else lancet(u,height+.713,.765,.458,.632)
      }
      rose(0,h+.331,.143,.695,8)
    }
  }
  if(s==='ivy'){
    if(!near){
      for(let j=0;j<12;j++){
        const x=(j-5.5)*1.282,low=Math.abs(x)<3.48?12.94:.17
        b(x,(h+low)*.5,.192,1.35,h-low,.358,j%3?'#435939':'#394b33')
      }
      arch(0,8.544,.336,3.67,.555,pearl)
      for(const e of [-1,1])b(e*3.662,4.308,.243,.444,8.676,.519,trim)
    }else{
      for(let j=0;j<193;j++){
        const x=Math.sin(j*11.26)*w*.49,y=.34+(j*.617%1)*(h-.31)
        if(Math.abs(x)<3.99&&y<12.57)continue
        oval(x,y,.383,.452,.643,.181,j%3?'#526538':'#304729')
      }
    }
  }
  if(s==='versalles'){
    if(!near){
      b(0,h*.608,.073,3.64,h*.617,.15,glass)
      for(const e of [-1,1])b(e*1.928,h*.49,.161,.37,h*.964,.344,pearl)
      b(0,h*.65,.196,3.51,.396,.286,pearl)
      b(0,h*.772,.224,.376,h*.308,.289,pearl)
    }
  }
  if(s==='striped'&&!near){
    for(let j=0;j<23;j++)b(0,1.27+j*.686,.038,span-.62,.184,.072,shade)
    for(const e of [-1,1])b(e*span*.35,h*.521,.162,.811,h*.993,.429,trim)
    arch(0,height+.3,.21,width*.5+1.01,.252,trim)
  }
  if(s==='felicitas'||s==='italian'||s==='michael'||s==='niche'||s==='trinity'||s==='rosario'){
    const y=h*.611
    for(const e of [-1,1]){
      const x=e*span*.34
      if(!near){
        b(x,h*.499,.198,.624,h,.574,trim)
        for(const k of [.35,.586,.811])b(x,h*k,.294,.875,.236,.813,shade)
      }else{
        shaft(x-.438*e,.274,.314,.24,h*.542,trim)
        shaft(x-.438*e,y+.372,.293,.21,h*.32,trim)
      }
    }
    if(!near){
      for(const level of [h*.577,h*.939])b(0,level,.179,span,.288,.679,trim)
      if(s==='italian'||s==='michael'||s==='niche'){
        const wide=span*.502
        b(0,h*.925,.181,wide,h*.573,.563,wall)
        gable(0,h*1.206,.745,wide,1.318,1.95,shade)
        cross(0,h*1.206+1.19,.318,1.085)
      }
    }
    const niches=s==='michael'||s==='niche'||s==='rosario'?1:3
    for(let j=0;j<niches;j++){
      const u=(j-(niches-1)*.5)*span*.142,v=s==='italian'||s==='michael'||s==='niche'?.582:.252
      if(!near){
        b(u,y+h*.108,v,1.065,h*.201,.176,dark)
        oval(u,y+h*.204,v,.534,.534,.089,dark)
      }else{
        arch(u,y+h*.204,v+.113,.589,.141,trim,11)
        if(j===Math.floor(niches*.5)&&s!=='trinity'){
          cone(u,y+.983,v+.199,.363,1.743,pearl)
          oval(u,y+1.813,v+.189,.201,.247,.219,trim)
          b(u,y+1.296,v+.207,.526,.574,.358,trim)
          b(u,y+.118,v+.24,1.061,.156,.661,shade)
        }
      }
    }
    if(s==='felicitas'){
      if(!near){
        const roofY=h+rise
        b(0,roofY+.91,-1.03,3.786,4.23,3.63,wall)
        b(0,roofY+1.01,.83,1.282,1.95,.138,dark)
        b(0,roofY+2.84,-1.04,4.134,.31,4.294,trim)
        cone(0,roofY+4.736,-1.03,2.64,3.57,roof)
        cross(0,roofY+6.247,-1.03,1.074)
        for(const e of [-1,1]){
          b(e*5.91,h*.44,-2.31,2.18,h*.879,3.636,wall)
          cone(e*5.86,h*.889+1.46,-2.41,1.45,3.095,roof)
        }
      }
      rose(0,h+.095,.165,.893,8)
    }
  }
  if(s==='pompeya'||s==='belfry'||s==='campanile'){
    for(const e of [-1,1]){
      const x=e*w*.327
      if(!near){
        b(x,h*.302,.1,1.428,h*.392,.169,glass)
        oval(x,h*.498,.081,.713,.749,.086,glass)
      }else opening(x,h*.106,.221,1.372,h*.39,trim,.676)
    }
    if(s==='pompeya')rose(0,h*.766,front+.089,1.729)
  }
  if(s==='felicitas'){
    // The transept and the Pinzón return share a single footprint with
    // both towers. Keep those arms after removing the old L-shaped shell.
    if(!near){
      mass(0,-25.13,18.6,9.47,9.95,wall)
      mass(1.23,-42.91,7.05,14.96,8.49,wall)
      mass(11.11,-53.13,46.14,4.07,8.48,shade)
      b(11.11,8.56,-53.13,46.46,.213,4.37,roof)
      for(let j=0;j<13;j++){
        const x=3.76*j-11.5
        b(x,4.623,-55.19,1.78,4.536,.155,glass)
        b(x,4.623,-51.042,1.78,4.536,.155,glass)
      }
      for(const e of [-1,1]){
        b(0,10.777,-25.13+e*2.41,19.04,.292,5.277,roof,0,e*.343)
        for(let j=0;j<3;j++)b(e*9.326,5.04,-27.49+j*2.34,.152,4.603,1.204,glass)
      }
    }
    for(const e of [-1,1]){
      const x=e*8.5
      if(!near){
        for(const y of [3.11,7.38,10.12])b(x,y,-2.69,4.104,.342,3.951,trim)
        b(x,4.322,-.976,1.47,3.17,.217,shade)
      }else{
        for(const y of [3.413,7.846,11.18]){
          arch(x,y+1.404,-.673,.609,.167,trim)
          b(x,y+.729,-.777,1.066,1.622,.176,dark)
          cone(x,y+.586,-.612,.327,1.052,pearl)
          oval(x,y+1.163,-.583,.164,.197,.156,trim)
        }
        for(const i of [-1,1])shaft(x+i*1.158,.409,-.624,.183,6.778,trim)
      }
    }
  }
  if(s==='patrick'){
    for(const i of [-1,1]){
      if(!near){
        b(i*3.06,h*.476,.161,.571,h*.952,.544,shade)
        b(i*3.06,1.09,.432,.78,2.17,.342,trim)
      }
    }
    rose(0,h+.587,.147,.897,8)
  }
  if(s==='byzantine'){
    // White masonry belts, radial brickwork and projecting street bays.
    for(const e of [-1,1]){
      const x=e*11.81
      if(!near){
        for(const y of [1.249,6.139,9.759,13.723])b(x,y,.053,5.797,.296,.482,trim)
        b(x,3.636,.063,2.312,3.664,.205,glass)
        b(x,8.523,.088,1.43,1.98,.17,dark)
        for(const k of [-1,1])b(x+k*1.953,7.147,.074,.489,14.284,.741,trim)
      }else{
        opening(x,1.814,.234,2.23,3.58,trim,1.097)
        opening(x,7.509,.248,1.394,2.034,trim,.689)
        for(let i=0;i<6;i++)b(e*(8.9+i*1.086),13.419,.313,.596,.399,.514,trim)
      }
    }
    if(!near){
      b(0,7.036,.052,18.81,.285,.521,trim)
      b(0,13.717,.033,18.736,.252,.467,trim)
      for(const e of [-1,1])b(e*3.504,6.883,.154,.594,13.742,.574,trim)
    }else for(const x of [-6.54,0,6.54]){
      arch(x,4.439,.256,1.99,.313,trim)
      for(const e of [-1,1])shaft(x+e*1.981,.248,.358,.227,4.201,trim)
    }
  }
  if(s==='carmen'||s==='doric'||s==='classical'){
    if(!near){
      b(0,h-1.219,.074,w+.34,.251,.43,trim)
      b(0,h-.722,.092,w,.144,.341,shade)
    }else{
      for(let j=0;j<18;j++)b(w*((j+.5)/18-.5),h-.445,.186,.243,.188,.341,trim)
      for(const e of [-1,1])opening(e*w*.301,1.239,-ledge+.145,1.598,h*.454,trim,s==='doric'?0:.737)
    }
  }
  if(s==='rosario'){
    if(!near){
      b(0,h-.69,.259,14.85,.296,.721,trim)
      b(0,h*.638,.267,4.325,6.135,.397,wall)
      b(0,h*.623,.438,1.476,3.847,.21,glass)
      for(const e of [-1,1])b(e*4.761,h*.379,.198,1.639,1.89,.146,glass)
    }else{
      for(const e of [-1,1]){
        arch(e*4.761,7.612,.359,.886,.132,trim)
        for(const x of [2.219,3.14,5.98,6.63])shaft(e*x,.142,.432,.233,9.784,trim)
      }
    }
  }
  if(p.id==='PA031'){
    if(!near){
      b(0,10.776,.229,w+.34,.37,.648,trim)
      b(0,11.268,.207,w+.27,.128,.587,trim)
      for(const e of [-1,1])b(e*4.416,5.548,.23,.677,10.254,.567,trim)
    }else{
      for(const e of [-1,1]){
        shaft(e*2.783,.288,.461,.253,6.222,trim)
        arch(0,5.072,.423,2.268+e*.17,.228,trim)
        for(let j=0;j<9;j++)b(e*4.436,1.42+j*.986,.532,.714,.224,.204,shade)
      }
    }
  }
  if(!near)return
  // Carved leaves, returns, a pair of lanterns and an entrance plinth.
  for(const e of [-1,1]){
    const x=e*(entry.at(-1)!+width*.5+.594)
    b(x,3.071,front+.568,.13,.127,.631,iron)
    b(x,2.815,front+.841,.217,.416,.198,'#ead29d')
    for(const y of [2.586,3.044])b(x,y,front+.841,.292,.091,.287,iron)
    cone(x,3.144,front+.841,.198,.148,iron)
    for(let j=0;j<7;j++){
      b(e*span*.465,.176+j*.316,.165,.719,.265,.312,j%2?wall:shade)
    }
  }
}
