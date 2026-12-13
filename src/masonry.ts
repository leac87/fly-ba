import type {Block} from './stadium.ts'
import type {StructureKit} from './towers.ts'
const pi=Math.PI,stone='#dbcab1',plaster='#efdfbf',cream='#f2e5ce',ash='#ad9784',iron='#313f45',glass='#41535b',dark='#273137',brass='#b28c4e'
export function face(kit:Pick<StructureKit,'box'|'column'>,x:number,z:number,a:number,offset=0){
  const c=Math.cos(a),s=Math.sin(a)
  const block:Block=(u,y,v,w,h,d,col,r=0,rx=0,rz=0)=>kit.box(x+u*c+(v+offset)*s,y,z-u*s+(v+offset)*c,w,h,d,col,a+r,rx,rz)
  function post(u:number,y:number,v:number,r:number,h:number,col:string){
    kit.column(x+u*c+(v+offset)*s,y,z-u*s+(v+offset)*c,r,h,col)
  }
  function arch(u:number,y:number,v:number,r:number,thickness:number,tone:string,segments=17){
    for(let i=0;i<segments;i++){
      const angle=pi*(i+.5)/segments
      block(u+r*Math.cos(angle),y+r*Math.sin(angle),v,pi*(r+thickness*.42)/segments,thickness,i===(segments-1)*.5?.42:.28,tone,0,0,angle-pi/2)
    }
  }
  function railing(u:number,y:number,v:number,w:number,tone=iron){
    for(const h of [.08,.83,1.07])block(u,y+h,v,w,.062,.089,tone)
    const n=Math.ceil(w/.163)
    for(let i=0;i<=n;i++)block(u+(i/n-.5)*w,y+.54,v,.036,1.08,.043,tone)
  }
  function opening(u:number,bottom:number,v:number,w:number,h:number,trim:string,archHeight=0,door=false,material=glass){
    const rw=w*.5,y=bottom+h*.5,hh=bottom+h
    const frame=door?'#503828':iron
    block(u,y,v,w+.11,h+.09,.19,dark)
    for(const e of [-1,1]){
      block(u+e*w*.25,y,v+.095,w*.465,h-.052,.079,material)
      block(u+e*(rw+.094),y,v+.06,.193,h+.31,.371,trim)
      block(u+e*rw,y,v+.141,.072,h,.129,frame)
      if(door){
        block(u+e*w*.25,bottom+h*.249,v+.173,w*.42,h*.425,.129,frame)
        block(u+e*w*.25,bottom+h*.246,v+.25,w*.34,h*.348,.054,'#71513c')
        block(u+e*.112,bottom+1.34,v+.31,.052,.713,.067,brass)
      }
    }
    block(u,y,v+.168,.073,h,.1,frame)
    for(const h1 of [hh-h*.26,hh-h*.64])block(u,h1,v+.161,w,.071,.088,frame)
    if(archHeight){
      const R=(rw*rw+archHeight*archHeight)/(2*archHeight)
      const halfAngle=Math.asin(Math.min(1,rw/R))
      const n=15
      for(let j=0;j<n;j++){
        const xx=(j-7)*w/n
        const dy=Math.sqrt(Math.max(0,R*R-xx*xx))-R+archHeight
        block(u+xx,hh+dy*.5,v,w/n+.018,dy+.062,.192,material)
        const t=halfAngle*(j-7)/7.5
        block(u+(R+.086)*Math.sin(t),hh+archHeight-R+(R+.086)*Math.cos(t),v+.098,
          (R+.16)*2*halfAngle/n,.22,j===7?.44:.31,trim,0,0,-t)
      }
      block(u,hh,v+.14,w,.112,.109,frame)
      if(archHeight>w*.37)for(let i=-3;i<=3;i++){
        const t=i*pi*.125
        block(u+Math.sin(t)*archHeight*.49,hh+Math.cos(t)*archHeight*.49,v+.148,.057,archHeight,.073,frame,0,0,-t)
      }
    }else block(u,hh+.065,v+.118,w+.397,.19,.429,trim)
    if(!door){
      block(u,bottom-.126,v+.083,w+.43,.187,.49,trim)
      block(u,bottom-.227,v+.057,w+.264,.076,.354,ash)
    }
  }
  function shaft(u:number,y:number,v:number,r:number,h:number,tone:string){
    post(u,y+h/2,v,r,h,tone)
    for(const [height,width] of [[.19,1.36],[.53,1.18],[h-.73,1.13],[h-.44,1.27],[h-.19,1.39]]){
      post(u,y+height,v,r*width,.22,cream)
    }
    block(u,y+h+.043,v,3*r,.263,3*r,plaster)
    block(u,y+.049,v,2.88*r,.16,2.88*r,ash)
    for(const side of [-1,1])post(u+side*r*1.12,y+h-.51,v+r*.71,r*.28,.52,stone)
  }
  return {block,post,arch,railing,opening,shaft}
}

// Ornament for the two surveyed civic entrances. Work in wall coordinates
// to keep the relief, fanlights, stepped surrounds and doors on the same plane.
function civicEntry(b:Block,center:number,y:number,v:number,width:number,high:number,postal:boolean){
  const base=v+.312
  const wood=postal?'#314047':'#614230',rim=postal?'#546168':'#906344'
  const ironwork=postal?'#232e31':'#3e3025',highlight=postal?'#989374':'#ce9c51'
  const depth=postal?4.69:5.24
  const top=y+depth
  const surround=postal?'#e3ddca':'#d1b58c'
  function loop(u:number,h:number,r:number,front:number,thick:number,tone:string,n=21){
    for(let k=0;k<n;k++){
      const t=2*pi*(k+.5)/n
      b(u+r*Math.cos(t),h+r*Math.sin(t),front,2*r*Math.tan(pi/n)+.009,thick,thick,tone,0,0,t+pi/2)
    }
  }
  for(let i=0;i<(postal?2:3);i++){
    const h=(y-.191)/(postal?2:3)
    b(center,.191+(i+.5)*h,base+.439-i*.153,width+1.02-i*.141,h+.003,1.43-i*.246,ash)
    b(center,.191+(i+.989)*h,base+1.148-i*.276,width+.998-i*.141,.022,.056,cream)
  }
  b(center,y+depth/2,base,width,depth,.118,ironwork)
  for(const e of [-1,1]){
    const w=width*.478,u=center+e*width*.25
    b(u,y+depth/2,base+.061,w,depth-.098,.083,wood)
    for(const q of [-1,1]){
      b(u+q*w*.468,y+depth/2,base+.11,.106,depth,.094,rim)
      b(u+q*w*.415,y+depth/2,base+.12,.053,depth,.067,ironwork)
      b(u,y+depth/2+q*(depth*.5-.102),base+.132,w,.146,.103,rim)
    }
    b(u,y+.179,base+.196,w-.152,.194,.043,postal?ironwork:'#98743f')
    const panels=postal?1:3
    for(let j=0;j<panels;j++){
      const h=(postal?1.08:depth-.541)/panels,cy=y+.317+(j+.5)*h
      for(const side of [-1,1]){
        const t=u+side*w*.201
        b(t,cy,base+.094,w*.366,h-.093,.057,ironwork)
        b(t,cy,base+.153,w*.309,h-.227,.073,wood)
        for(const q of [-1,1]){
          b(t,cy+q*(h*.5-.089),base+.162,w*.378,.053,.057,rim)
          b(t+q*w*.165,cy,base+.159,.044,h-.148,.057,rim)
        }
        if(!postal&&j!==1){
          b(t,cy,base+.191,.356,.356,.05,rim,0,0,pi*.25)
          b(t,cy,base+.225,.252,.252,.04,wood,0,0,pi*.25)
          loop(t,cy,.083,base+.247,.022,brass,12)
        }
      }
    }
    if(!postal){
      // Bronze lion-shaped knockers on the carved wooden leaves.
      const cy=y+2.363
      loop(u,cy,.244,base+.241,.098,ironwork)
      for(let i=0;i<15;i++){
        const t=i*2*pi/15
        b(u+.21*Math.cos(t),cy+.21*Math.sin(t),base+.311,.066,.151,.087,i%3?brass:highlight,0,0,t-pi/2)
      }
      b(u,cy+.023,base+.346,.298,.293,.098,brass)
      for(const q of [-1,1]){
        b(u+q*.101,cy+.046,base+.411,.091,.039,.066,ironwork,0,0,-q*.18)
        b(u+q*.074,cy-.093,base+.414,.12,.087,.106,highlight,0,0,q*.111)
      }
      b(u,cy-.044,base+.447,.096,.062,.046,ironwork)
      loop(u,cy-.256,.142,base+.464,.037,highlight)
    }else{
      const mid=y+3.018
      b(u,mid,base+.144,w*.806,3.083,.075,'#45606a')
      for(const side of [-1,1])b(u+side*w*.18,mid+.509,base+.186,w*.345,1.77,.018,'#607881')
      for(let j=-5;j<=5;j++){
        const t=u+w*.071*j
        b(t,mid,base+.223,.042,3.137,.047,ironwork)
        for(const h of [-1.163,-.037,1.18])b(t,mid+h,base+.265,.091,.092,.043,highlight,0,0,.785)
      }
      for(const h of [-1.46,-1.163,-.037,1.18,1.46])b(u,mid+h,base+.241,w*.832,.047,.053,ironwork)
      for(const h of [-.618,.571])for(const j of [-.429,.429]){
        loop(u+j,mid+h,.353,base+.278,.042,ironwork)
        loop(u+j,mid+h,.273,base+.278,.023,ironwork)
        loop(u+j,mid+h,.072,base+.281,.034,highlight,12)
      }
    }
    b(u-e*w*.398,y+1.345,base+.183,.134,.73,.064,ironwork)
    b(u-e*w*.398,y+1.353,base+.273,.047,.513,.059,brass)
    const pier=center+e*(width*.5+.226)
    for(let j=0;j<11;j++){
      b(pier,y+(j+.5)*high/11,v+.199,.436,high/11-.021,.579,surround)
      b(pier,y+j*high/11+.03,v+.484,.434,.024,.036,cream)
    }
    for(const h of [.21,.439,high-.177,high])b(pier,y+h,v+.261,.658,.125,.738,cream)
    b(pier-e*.194,y+high*.5,v+.542,.077,high,.084,ash)
  }
  for(const h of [top,top+.094,y+high])b(center,h,base+.191,width+.284,.097,.158,rim)
  if(postal){
    for(const r of [.582,1.06,1.82,2.24,2.518,2.667]){
      const masonry=r>2.4
      for(let i=0;i<33;i++){
        const t=pi*(i+.5)/33
        b(center+r*Math.cos(t),y+high+r*Math.sin(t),v+(masonry?.294:.246),
          r*pi/33+.003,masonry?.162:.053,masonry?.399:.042,masonry?surround:ironwork,0,0,t-pi/2)
      }
    }
    for(let i=-8;i<=8;i++){
      const t=i*pi/18
      b(center+1.167*Math.sin(t),y+high+1.167*Math.cos(t),v+.264,.046,2.334,.056,wood,0,0,-t)
      b(center+1.834*Math.sin(t),y+high+1.834*Math.cos(t),v+.302,.087,.103,.056,brass,0,0,-t)
    }
    b(center,y+high+2.584,v+.389,.486,.551,.523,cream)
  }else{
    for(let j=-8;j<=8;j++)b(center+j*.236,top+.226,base+.216,.043,.361,.054,ironwork)
    for(const e of [-1,1])for(let j=0;j<5;j++)b(center+e*(2.56-j*.047),6.869+.115*j,.615+j*.097,.618+j*.05,.133,.886+j*.148,surround)
  }
}

function carvedBay(b:Block,u:number,y:number,v:number,w:number,h:number,arch:number,tone:string){
  // Paired inner sashes, reflections, lower drip course and small stone ears.
  for(const e of [-1,1]){
    const t=u+e*w*.25
    const gloss=e<0?'#516975':'#4e646b'
    b(t,y+h*.831,v+.143,w*.426,h*.214,.014,gloss)
    b(t,y+h*.546,v+.143,w*.426,h*.289,.014,'#455e69')
    b(t+e*w*.154,y+h*.495,v+.151,.028,h*.904,.023,'#6e8189')
    b(t+e*w*.221,y+h*.496,v+.179,.043,h,.044,iron)
    b(t,y+h*.987,v+.18,w*.445,.038,.048,iron)
    b(u+e*(w*.5+.231),y+h*.51,v+.284,.073,h+.151,.182,tone)
    b(u+e*(w*.5+.142),y-.339,v+.147,.217,.356,.317,ash)
    for(const j of [0,1])b(u+e*(w*.5+.151),y-.216-j*.085,v+.227-j*.063,.244,.101,.334,tone)
  }
  b(u,y-.046,v+.268,w+.554,.069,.364,tone)
  if(arch<.05){
    b(u,y+h+.194,v+.206,w+.711,.109,.453,tone)
    b(u,y+h+.294,v+.243,w+.769,.078,.543,tone)
  }else{
    b(u,y+h+arch+.164,v+.271,.346,.443,.294,tone)
    b(u,y+h+arch+.277,v+.412,.292,.132,.105,cream)
  }
}

function colonnade(b:Block,u:number,bottom:number,v:number,r:number,h:number){
  for(let i=-7;i<=7;i++){
    const t=i*.187
    b(u+r*Math.sin(t),bottom+h*.492,v+r*Math.cos(t),.071,h-1.289,.06,i%2?ash:stone,t)
    for(let j=0;j<3;j++){
      const s=t+(j%2?.09:0),radius=r*(1.021+.064*j)
      b(u+radius*Math.sin(s),bottom+h-.933+.331*j,v+radius*Math.cos(s),r*.203,.431,.133,j%2?plaster:cream,s,.204)
    }
  }
  for(const e of [-1,1]){
    const x=u+r*e*1.021,y=bottom+h-.372
    for(let j=0;j<24;j++){
      const t=j*.342
      b(x+.219*Math.cos(t)*(1-j/28),y+.219*Math.sin(t)*(1-j/28),v+r,.137-j*.003,.056,.197,cream,0,0,t+pi/2)
    }
  }
}

export function postal(kit:StructureKit,near:boolean){
  const {block:b,opening,shaft,railing}=face(kit,1068.15,41.83,-86.566*pi/180,3.02)
  const facade='#ded9ca'
  if(!near){
    for(const y of [9.32,10,21.65,34.89,39.79])b(-1,y,0,110.6,.36,1.19,facade)
    b(-4,43.88,-.21,21.87,.77,1.88,cream)
    // Continuous frieze across the low-confidence edge of the scan.
    b(-4,41.73,-.044,21.16,3.87,.548,facade)
    b(-1,44.74,-6.1,108,8.87,5.78,'#69767a')
    b(-1,49.35,-5.84,108,.43,6.97,steelBlue)
    b(-4,51.77,-7,19,5.1,8.91,'#89999c')
    b(-4,54.25,-7,20,.71,9.57,facade)
    return
  }
  const bays=[-50.4,-45.4,-40.5,-35.5,-30.7,-25.6,-20.5,-15.46,-9.38,-4,1.51,7.53,12.74,17.87,23.21,28.46,33.9,39.45,44.97,50.16]
  for(const u of bays){
    const center=Math.abs(u+4)<9
    if(u===-4){
      opening(u,.29,.128,4.72,4.93,cream,2.36,true,dark)
      civicEntry(b,u,.29,.128,4.72,4.93,true)
      b(u,8.27,.252,5.31,.51,.69,cream)
    }else{
      opening(u,1.53,.1,1.47,3.07,facade,.19)
      opening(u,6.16,.1,1.43,1.86,facade)
      carvedBay(b,u,1.53,.1,1.47,3.07,.19,facade)
      carvedBay(b,u,6.16,.1,1.43,1.86,0,facade)
    }
    for(const h of [11.47,16.64,23.84,30.61]){
      opening(u,h,.055,center?2.28:1.84,h<22?3.25:3.55,facade,h===16.64?.48:0)
      carvedBay(b,u,h,.055,center?2.28:1.84,h<22?3.25:3.55,h===16.64?.48:0,facade)
    }
    if(center){
      shaft(u-2.57,21.93,.36,.669,18.11,facade)
      colonnade(b,u-2.57,21.93,.36,.669,18.11)
    }
    else{
      b(u-2.19,28.39,.04,.51,12.73,.61,facade)
      opening(u,35.94,.046,1.64,2.12,facade)
    }
    b(u,46.11,-3.06,1.78,3.68,.17,iron)
    for(const v of [-1,1])b(u+v*.98,46.11,-2.96,.21,3.86,.31,facade)
    b(u,48.1,-2.96,2.32,.254,.41,facade)
    if(!center)railing(u,39.99,.13,4.9,'#837f73')
  }
  for(const [y,h,v] of [[40.189,.174,.733],[40.49,.364,.511],[40.742,.121,.616],[42.83,.094,.371],[43.27,.35,.717],[43.567,.174,.829]])
    b(-4,y,v*.5,21.59,h,v+.399,cream)
  for(let j=-17;j<=17;j++){
    b(-4+j*.602,43.008,.572,.29,.245,.568,stone)
    b(-4+j*.602,43.139,.631,.337,.087,.628,cream)
  }
  for(let j=-3;j<=3;j++){
    const x=-4+j*2.886
    b(x,41.771,.257,2.696,1.591,.167,stone)
    b(x,41.771,.333,2.511,1.412,.122,facade)
    for(let k=0;k<16;k++){
      const a=k*.392699
      b(x+.377*Math.cos(a),41.773+.377*Math.sin(a),.484,.163,.159,.16,cream,0,0,a)
      b(x+.192*Math.cos(a),41.773+.192*Math.sin(a),.472,.174,.062,.096,ash,0,0,a)
    }
    b(x,41.771,.557,.248,.248,.164,cream,0,0,.785)
  }
  shaft(4.31,21.93,.36,.669,18.11,facade)
  colonnade(b,4.31,21.93,.36,.669,18.11)
  for(let i=-52;i<51;i++)b(i,34.59,.44,.34,.42,.53,cream)
}
const steelBlue='#a5b0b1'

export function legislature(kit:StructureKit,near:boolean){
  const {block:b,opening,arch,shaft,post}=face(kit,638.96,677.56,44.9*pi/180,3.43)
  const center=-16.64,marble='#d4bd9b'
  if(!near){
    for(const h of [7.88,23.68,27.13,32])b(-18,h,-.37,63.67,.52,1.43,stone)
    for(const e of [-1,1])b(center+e*3.64,33.99,.17,8.12,.51,1.45,cream,0,0,-e*.365)
    // Profile of the upper clock stage above the Diagonal Sur elevation.
    b(center,56,-13,10.79,41.5,10.4,marble)
    for(const level of [38,45,52,68,71,76.73])b(center,level,-13,11.44,.76,11.14,cream)
    return
  }
  function balcony(u:number,y:number,v:number,w:number){
    b(u,y+1.067,v,w+.124,.137,.373,cream)
    b(u,y+.957,v,w,.094,.298,ash)
    b(u,y+.069,v,w,.128,.338,marble)
    const n=Math.ceil(w/.33)
    for(let i=0;i<n;i++){
      const x=u+w*((i+.5)/n-.5)
      if(i===0||i===n-1)b(x,y+.529,v,.312,.939,.298,stone)
      else{
        post(x,y+.53,v,.064,.857,stone)
        for(const [h,r,s] of [[.216,.124,.149],[.371,.11,.163],[.491,.091,.126],[.837,.109,.118]])post(x,y+h,v,r,s,cream)
      }
    }
  }
  for(let j=-5;j<=4;j++){
    const u=center+j*5.93
    if(j===0){
      opening(u,.54,.17,4.23,5.57,marble,.26,true,dark)
      civicEntry(b,u,.54,.17,4.23,5.57,false)
      b(u,7.4,.62,8.71,.58,2.78,stone)
      balcony(u,7.73,1.91,8.57)
      opening(u,8.54,.15,4.38,7.94,cream,2.19)
      arch(u,16.47,.428,2.73,.51,marble)
      const patina='#556861'
      for(let i=0;i<36;i++){
        const t=2*pi*i/36,x=Math.sin(t),y=Math.cos(t)
        b(u+x*1.127,20.92+y*1.274,.592,.284,.267,.372,stone,0,0,-t)
        b(u+x*.919,20.92+y*1.061,.792,.216,.124,.241,patina,0,0,-t)
        b(u+x*.47,20.92+y*.535,.641,.192,1.21,.12,iron,0,0,-t)
        if(i%2===0)b(u+x*.511,20.926+y*.563,.747,.057,.414,.044,patina,0,0,-t)
      }
      for(const e of [-1,1])for(let k=0;k<14;k++){
        const t=k*.137
        b(u+e*(1.029+.412*Math.sin(t)),20.929-1.649*Math.cos(t),.707,.184,.473,.241,patina,0,0,e*(.969-t*.699))
      }
      carvedBay(b,u,8.54,.15,4.38,7.94,2.19,cream)
      for(const e of [-1,1]){
        shaft(u+e*4.56,8.15,.61,.73,15.02,stone)
        colonnade(b,u+e*4.56,8.15,.61,.73,15.02)
      }
    }else{
      opening(u,1.04,.12,2.09,4.2,stone,.7)
      carvedBay(b,u,1.04,.12,2.09,4.2,.7,marble)
      for(const y of [9.24,15.82,24.56]){
        opening(u,y,.18,2.52,y<22?4.57:1.53,stone,y===15.82?.555:0)
        carvedBay(b,u,y,.18,2.52,y<22?4.57:1.53,y===15.82?.555:0,marble)
      }
      if(Math.abs(j)>1){
        shaft(u-2.79,8.28,.25,.62,14.83,marble)
        colonnade(b,u-2.79,8.28,.25,.62,14.83)
      }
      b(u,8.14,.53,3.42,.28,1.67,stone)
      balcony(u,8.29,1.32,3.36)
    }
  }
  for(let j=0;j<53;j++)b(-49.5+j*1.164,26.89,.174,.44,.47,.664,plaster)
  for(let i=0;i<48;i++){
    const q=i*pi/24
    b(center+3.3*Math.cos(q),62.7+3.3*Math.sin(q),-7.52,.47,.327,.5,brass,0,0,q+pi/2)
    b(center+1.61*Math.cos(q),62.7+1.61*Math.sin(q),-7.54,3.42,.483,.36,cream,0,0,q)
    if(i%4===0)b(center+2.76*Math.cos(q),62.7+2.76*Math.sin(q),-7.24,.51,.102,.084,iron,0,0,q)
  }
  b(center+.74,63.66,-7.16,.152,2.46,.124,iron,0,0,-.651)
  b(center-.61,63.28,-7.17,.216,1.86,.151,iron,0,0,.86)
  for(let j=-1;j<=1;j++)opening(center+j*2.79,39.2,-7.49,1.58,4.1,cream,.79)
}

export function dockside(kit:StructureKit,near:boolean){
  const {block:b,opening,railing}=face(kit,1358.9,493.3,-87.48*pi/180,.992)
  const brick='#a4583f',terra='#ba7458'
  if(!near){
    for(let j=-6;j<=6;j++)b(j*7.1+1.775,7.9,0,.45,15.8,.54,brick)
    b(0,15.69,-.43,94,.53,1.57,'#915540')
    return
  }
  for(let j=-12;j<=12;j++){
    const u=j*3.55
    const balcony=j%6===-3||j%6===3||j%6===0
    for(let k=0;k<3;k++){
      const y=4.14+3.58*k
      opening(u,balcony?y:y+.46,.145,balcony?2.1:1.49,balcony?2.81:2.19,terra,.25)
      if(balcony){
        b(u,y-.195,.53,2.41,.208,1.36,iron)
        railing(u,y-.14,1.18,2.41)
      }
    }
    b(u,15.2,.128,3.63,.174,.43,terra)
    // Américo occupies three ground-floor bays of the warehouse. Keep
    // the upper openings and balconies over the fitted shopfront.
    if(j>=7&&j<=9)continue
    if(j%2===0)b(u,1.81,.04,2.94,3.56,.25,glass)
    else opening(u,.46,.18,2.26,2.75,brick,.21,true)
  }
}
