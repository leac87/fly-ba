import type {Block} from './stadium.ts'
import type {StructureKit} from './towers.ts'
const pi=Math.PI,stone='#dbcab1',plaster='#efdfbf',cream='#f2e5ce',ash='#ad9784',iron='#313f45',glass='#41535b',dark='#273137',brass='#b28c4e'
export function face(kit:StructureKit,x:number,z:number,a:number,offset=0){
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

export function postal(kit:StructureKit,near:boolean){
  const {block:b,opening,shaft,railing}=face(kit,1068.15,41.83,-86.566*pi/180,3.02)
  const facade='#ded9ca'
  if(!near){
    for(const y of [9.32,10,21.65,34.89,39.79])b(-1,y,0,110.6,.36,1.19,facade)
    b(-4,43.88,-.21,21.87,.77,1.88,cream)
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
      b(u,8.27,.252,5.31,.51,.69,cream)
    }else{
      opening(u,1.53,.1,1.47,3.07,facade,.19)
      opening(u,6.16,.1,1.43,1.86,facade)
    }
    for(const h of [11.47,16.64,23.84,30.61])
      opening(u,h,.055,center?2.28:1.84,h<22?3.25:3.55,facade,h===16.64?.48:0)
    if(center)shaft(u-2.57,21.93,.36,.669,18.11,facade)
    else{
      b(u-2.19,28.39,.04,.51,12.73,.61,facade)
      opening(u,35.94,.046,1.64,2.12,facade)
    }
    b(u,46.11,-3.06,1.78,3.68,.17,iron)
    for(const v of [-1,1])b(u+v*.98,46.11,-2.96,.21,3.86,.31,facade)
    b(u,48.1,-2.96,2.32,.254,.41,facade)
    if(!center)railing(u,39.99,.13,4.9,'#837f73')
  }
  shaft(4.31,21.93,.36,.669,18.11,facade)
  for(let i=-52;i<51;i++)b(i,34.59,.44,.34,.42,.53,cream)
}
const steelBlue='#a5b0b1'

export function legislature(kit:StructureKit,near:boolean){
  const {block:b,opening,arch,shaft,railing}=face(kit,638.96,677.56,44.9*pi/180,3.43)
  const center=-16.64,marble='#d4bd9b'
  if(!near){
    for(const h of [7.88,23.68,27.13,32])b(-18,h,-.37,63.67,.52,1.43,stone)
    for(const e of [-1,1])b(center+e*3.64,33.99,.17,8.12,.51,1.45,cream,0,0,-e*.365)
    // Profile of the upper clock stage above the Diagonal Sur elevation.
    b(center,56,-13,10.79,41.5,10.4,marble)
    for(const level of [38,45,52,68,71,76.73])b(center,level,-13,11.44,.76,11.14,cream)
    return
  }
  for(let j=-5;j<=4;j++){
    const u=center+j*5.93
    if(j===0){
      opening(u,.54,.17,4.23,5.57,marble,.26,true,dark)
      b(u,7.4,.62,8.71,.58,2.78,stone)
      railing(u,7.73,1.91,8.57)
      opening(u,8.54,.15,4.38,7.94,cream,2.19)
      arch(u,16.47,.428,2.73,.51,marble)
      for(const e of [-1,1])shaft(u+e*4.56,8.15,.61,.73,15.02,stone)
    }else{
      opening(u,1.04,.12,2.09,4.2,stone,.7)
      for(const y of [9.24,15.82,24.56])opening(u,y,.18,2.52,y<22?4.57:1.53,stone,y===15.82?.555:0)
      if(Math.abs(j)>1)shaft(u-2.79,8.28,.25,.62,14.83,marble)
      b(u,8.14,.53,3.42,.28,1.67,stone)
      railing(u,8.29,1.32,3.36,'#564937')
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
    if(j%2===0)b(u,1.81,.04,2.94,3.56,.25,glass)
    else opening(u,.46,.18,2.26,2.75,brick,.21,true)
  }
}
