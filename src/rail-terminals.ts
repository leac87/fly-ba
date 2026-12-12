import * as T from 'three'
import {Batch,panel,paint} from './shapes'
import {face} from './masonry'
import type {Solid} from './flight'
import type {railStops} from './track'

const pi=Math.PI
const pale='#ead9b8',mortar='#ae9270',dark='#343c40',brass='#c3934c',cream='#f4e6ce'
const green='#566c66',slate='#48505a',ridge='#8c8874'
const clockPlane=new T.PlaneGeometry()

// Plaza-facing architecture in the terminal's own frame. The original
// volumes remain behind the relief so the surveyed retail frontage stays
// active. Domes and mansards enclose the stepped survey roof sections.
export function terminalFront(stop:ReturnType<typeof railStops>[number],g:T.Group,b:Batch,near:Batch,clock:T.Material,solids:Solid[]){
  const {loc,name,route}=stop
  const roca=route.line==='Roca'
  if(!roca&&!(name==='Retiro'&&route.line==='Mitre'))return
  const along=roca?-124.24:-190.6,across=roca?-3.49:39.14
  const X=loc.x+along*loc.dx+across*loc.dz,Z=loc.z+along*loc.dz-across*loc.dx
  const a=loc.yaw+pi+(roca?-.002:.015),c=Math.cos(a),s=Math.sin(a)
  const pos=(u:number,v:number)=>[X+c*u+s*v,Z-s*u+c*v]
  const {block:box,post}=face(b,X,Z,a)
  const {block:f,arch,shaft,opening}=face(near,X,Z,a)
  const base=roca?'#c47b62':'#cfb798'
  const trim=roca?'#f0cda3':'#e5d1b1'
  const shade=roca?'#945543':'#92785f'
  const roof=roca?slate:green
  function solid(u:number,v:number,w:number,d:number,h:number,minY=0){
    const [x,z]=pos(u,v)
    solids.push({x,z,w,d,h,minY,rotation:a})
  }
  function band(u:number,y:number,v:number,w:number,scale=1){
    box(u,y,v,w,.362*scale,.817*scale,trim)
    box(u,y+.224*scale,v,w+.281*scale,.125*scale,1.042*scale,pale)
    f(u,y-.244*scale,v,w,.134*scale,.56*scale,shade)
    for(let i=.38;i<w-.29;i+=.618*scale)f(u-w*.5+i,y-.387*scale,v+.075*scale,.247*scale,.31*scale,.532*scale,trim)
  }
  function inscription(text:string,u:number,y:number,v:number,w:number,h:number){
    const map=paint(1024,112,ctx=>{
      ctx.fillStyle=trim;ctx.fillRect(0,0,1024,112)
      ctx.textAlign='center';ctx.font='bold 90px Georgia'
      ctx.fillStyle=cream;ctx.fillText(text,514,92,985)
      ctx.fillStyle='#674e3c';ctx.fillText(text,512,89,985)
    })
    const [x,z]=pos(u,v)
    panel(g,map,x,y,z,w,h,a).material.transparent=false
  }
  function lantern(u:number,v:number,bottom:number,r:number,H:number){
    const [x,z]=pos(u,v)
    post(u,bottom+.47,v,r*1.06,1.19,trim)
    post(u,bottom+1.1,v,r*1.017,.367,mortar)
    const sides=28,rows=11
    for(let i=0;i<rows;i++){
      const from=i*1.415/rows,to=(i+1)*1.415/rows
      const r0=r*Math.cos(from),r1=r*Math.cos(to)
      const y0=bottom+1.21+H*Math.sin(from),y1=bottom+1.21+H*Math.sin(to)
      const pitch=Math.atan2(r0-r1,y1-y0),len=Math.hypot(r0-r1,y1-y0)
      for(let j=0;j<sides;j++){
        const q=2*pi*j/sides,R=(r0+r1)/2
        const m=Math.sin(q),n=Math.cos(q)
        box(u+m*R,(y0+y1)/2,v+n*R,2*r0*Math.tan(pi/sides)+.035,len+.095,.173,j%3?roof:roca?'#515964':'#647b72',q,-pitch)
        if(j%2===0)box(u+m*(R+.105),(y0+y1)/2,v+n*(R+.105),.105,len+.112,.121,ridge,q,-pitch)
      }
    }
    const y=bottom+1.21+H
    post(u,y,v,r*.281,.686,brass)
    post(u,y+1.2,v,r*.214,1.826,dark)
    for(let i=0;i<10;i++)post(u+r*.227*Math.sin(i*pi/5),y+1.277,v+r*.227*Math.cos(i*pi/5),.068,1.88,trim)
    post(u,y+2.28,v,r*.291,.287,cream)
    b.spire(x,y+3.158,z,r*.311,1.852,roof)
    b.oval(x,y+4.145,z,.26,.315,.26,brass)
    post(u,y+5.261,v,.052,2.19,brass)
    solid(u,v,r*1.68,r*1.68,y,bottom)
  }
  function mansard(u:number,y:number,v:number,w:number,d:number,h:number){
    const [x,z]=pos(u,v)
    const shrink=Math.min(1.882,w*.214),rx=Math.atan2(shrink,h)
    box(u,y+h-.187,v,w-2*shrink+.19,.484,d-2*shrink+.13,roof)
    box(u,y+h*.5,v,w-2*shrink,h,d-2*shrink,roof)
    for(const k of [-1,1]){
      box(u,y+h*.5,v+(d-shrink)*.5*k,w,Math.hypot(shrink,h),.27,roof,0,-rx*k)
      box(u+k*(w-shrink)*.5,y+h*.5,v,.27,Math.hypot(shrink,h),d,roof,0,0,rx*k)
      for(let j=1;j<=3;j++){
        const U=u+w*(j-2)*.243,V=v+(d*.5-.378)*k
        box(U,y+h*.351,V,1.282,1.656,.957,trim)
        box(U,y+h*.353,V+k*.49,.872,1.272,.149,dark)
        box(U,y+h*.351,V+k*.584,.071,1.266,.106,pale)
        box(U,y+h*.356,V+k*.584,.931,.076,.103,pale)
        box(U,y+h*.351+.923,V,1.452,.183,1.18,pale)
      }
      for(let j=-4;j<=4;j++)f(u+j*w/9.3,y+h*.5,v+k*((d-shrink)*.5+.147),.055,Math.hypot(shrink,h),.094,ridge,0,-k*rx)
      for(const j of [-1,1])post(u+(w*.5-shrink)*j,y+h+.544,v+(d*.5-shrink)*k,.092,1.382,brass)
    }
    b.oval(x,y+h+.33,z,.36,.49,.36,brass)
    solid(u,v,w,d,y+h,y)
  }
  function balustrade(center:number,y:number,v:number,width:number){
    box(center,y+.954,v,width,.164,.453,cream)
    box(center,y+.116,v,width,.196,.436,trim)
    const count=Math.ceil(width/.444)
    for(let i=0;i<=count;i++){
      const u=center+(i/count-.5)*width
      f(u,y+.516,v,i%7?.161:.386,.842,i%7?.174:.414,trim)
      if(i%7)f(u,y+.528,v,.226,.263,.234,pale)
      else f(u,y+1.046,v,.479,.114,.547,cream)
    }
  }
  function dial(u:number,y:number,v:number,r:number){
    const [x,z]=pos(u,v)
    near.add(clockPlane,x,y,z,r*2,r*2,1,'#fff',a,0,0,clock,false)
    for(let j=0;j<32;j++){
      const t=pi*j/16
      f(u+(r+.062)*Math.cos(t),y+(r+.062)*Math.sin(t),v,r*.223,.209,.31,brass,0,0,t+pi*.5)
    }
  }
  if(roca){
    // Three projecting pavilions and the paired steep roofs on Av. Brasil.
    // The retail record is attached to the original concourse line. Keep
    // the lower arcade recessed so those shop doors remain visible.
    box(0,9.848,-3.113,120.55,9.843,5.948,base)
    box(0,2.456,-4.814,120.55,4.912,1.668,shade)
    for(let j=-14;j<=14;j++)opening(4.096*j,.356,-3.829,3.116,3.252,trim,.929,true)
    for(const k of [-1,1]){
      box(11.554*k,18.051,-3.019,8.202,9.159,3.446,base)
      for(const j of [9.651,13.352])opening(j*k,15.481,-1.041,2.193,4.161,trim,1.075)
      band(11.663*k,22.407,-1.132,8.464)
      balustrade(11.663*k,22.814,-1.246,8.321)
    }
    for(const k of [-1,1]){
      const u=22.539*k
      box(u,13.089,-3.296,15.22,16.316,7.232,base)
      box(u,20.763,-7.077,13.561,4.293,12.331,trim)
      box(43.167*k,11.211,-4.829,25.55,12.59,8.66,base)
      for(const j of [-1,0,1]){
        if(k>0)opening(u+3.804*j,.427,.56,2.93,4.152,trim,1.458,true)
        opening(u+3.804*j,7.33,.511,2.376,6.737,trim,1.142)
        opening(u+3.804*j,17.577,.547,2.056,2.062,trim,.66)
        f(u+3.804*j,16.707,.844,1.988,.611,.351,pale)
      }
      for(const j of [-1,1]){
        shaft(u+6.405*j,.269,.851,.544,15.847,pale)
        shaft(u+5.347*j,6.918,.837,.363,9.222,pale)
        box(u+6.437*j,18.877,.614,1.569,4.53,.827,trim)
        post(u+6.405*j,22.34,.72,.377,1.887,pale)
      }
      for(const y of [6.18,16.406,21.169])band(u,y,.846,15.729)
      balustrade(u,21.58,.553,15.211)
      mansard(u,22.577,-13.49,12.887,14.572,8.07)
      for(let j=0;j<6;j++){
        const t=k*(32.459+j*4.12)
        opening(t,7.172,.017,2.393,4.588,trim,1.193)
        opening(t,13.326,.021,1.913,2.769,trim)
        f(t-1.814*k,11.959,-.158,.487,10.212,.495,trim)
        if(j>=4||j===0&&k<0)opening(t,.45,.122,2.668,4.334,trim,1.21,true)
        if(j===1||j===4)shaft(t,.312,.363,.293,5.857,trim)
      }
      for(const y of [6.416,12.858,17.194])band(k*43.145,y,.08,25.679)
      balustrade(43.134*k,17.466,-.241,25.34)
      mansard(k*50.052,17.75,-12.841,11.594,15.36,4.44)
      for(const j of [9.611,13.14]){
        opening(j*k,.422,.026,2.718,4.532,trim,1.157,true)
        opening(j*k,7.216,.038,2.12,4.445,trim,1.061)
      }
    }
    box(0,10.691,-1.731,15.92,21.363,4.926,base)
    for(const j of [-1,0,1])opening(j*4.12,.334,.911,3.5,4.736,trim,1.68,true)
    for(const j of [-1,1]){
      for(const t of [6.615,7.525])shaft(j*t,.228,1.337,.431,17.953,trim)
      box(6.994*j,19.822,1.25,1.753,3.503,1.302,trim)
      post(6.994*j,22.327,1.25,.332,2.291,cream)
    }
    opening(0,8.337,.917,10.23,3.621,trim,5.115,false,'#435761')
    arch(0,11.996,1.268,5.613,.489,pale,29)
    arch(0,11.996,1.42,5.104,.172,mortar,29)
    for(const k of [-2,-1,1,2])f(k*1.832,10.33,1.216,.132,3.883,.214,pale)
    band(0,7.537,1.322,15.773)
    band(0,18.423,1.511,16.53)
    inscription('C O N S T I T U C I Ó N',0,19.571,1.638,13.508,1.267)
    box(0,19.55,1.076,13.577,1.578,1.081,trim)
    band(0,20.686,1.321,16.624)
    for(let j=0;j<17;j++)box(0,21.14+.142*j,.768,16.841-j*.851,.164,2.578,trim)
    for(const j of [-1,1])box(j*4.187,22.354,2.091,9.039,.295,.433,pale,0,0,-j*.301)
    dial(0,22.13,2.416,1.285)
    lantern(0,-11.581,22.11,6.772,12.984)
    solid(0,-2.472,119.875,4.428,15.02,4.91)
    solid(0,-.514,15.8,3.816,22.58)
  }else{
    // Broad Mitre front with a low stone arcade, clerestory, inscription
    // above the fanlight, taller end wings and a ribbed central cupola.
    box(0,6.053,-2.484,84.72,12.022,4.842,base)
    for(const k of [-1,1]){
      const u=64.51*k
      box(u,12.334,-6.915,45.07,24.615,12.682,base)
      for(let j=0;j<10;j++){
        const U=k*(44.473+j*4.423)
        opening(U,.47,-.413,2.783,4.889,pale,1.281,true)
        for(let i=0;i<3;i++)opening(U,8.437+4.836*i,-.439,2.078,3.337,trim,i===2?.499:0)
        if(j===0||j===9||j===4||j===5){
          f(U+1.728*k,15.718,-.259,.466,14.558,.65,pale)
          f(U+1.728*k,22.835,-.231,.79,.381,.78,cream)
        }
      }
      box(k*46.67,26.79,-16.327,12.221,4.534,16.611,base)
      for(let j=-1;j<=1;j++)opening(k*46.67+j*3.414,25.19,-7.919,2.011,2.535,pale,.806)
      band(k*46.67,29.128,-7.917,12.711)
      balustrade(k*46.67,29.534,-8.085,12.36)
      for(const y of [7.281,12.577,22.999,24.469])band(u,y,-.302,45.28)
      balustrade(u,24.783,-.418,44.964)
      for(let j=0;j<7;j++){
        const U=k*(12.334+4.54*j)
        opening(U,.41,.096,3.13,6.508,pale,1.558,true)
        shaft(k*(10.191+4.54*j),.343,.42,.334,9.247,trim)
      }
      for(const y of [9.612,11.779])band(k*26.134,y,.237,32.579)
      balustrade(k*26.111,12.014,.237,32.349)
      box(k*23.822,15.141,-17.24,28.338,7.885,3.244,base)
      for(let j=0;j<6;j++)opening(k*(12.319+j*4.364),12.114,-15.551,2.478,4.295,trim,1.203)
      band(k*23.811,18.595,-15.481,28.642)
      balustrade(k*23.829,19.038,-15.664,28.542)
    }
    box(0,8.374,-.961,20.552,16.7,3.919,base)
    for(const k of [-1,0,1])opening(4.201*k,.429,1.244,3.694,5.263,pale,0,true)
    box(0,6.305,1.243,14.27,.598,.788,trim)
    opening(0,6.821,1.248,12.391,.107,trim,6.195,false,'#425864')
    arch(0,6.942,1.649,6.285,.269,mortar,31)
    arch(0,6.94,1.544,6.62,.432,pale,31)
    for(const k of [-1,1])for(const q of [7.355,9.224]){
      shaft(k*q,.272,1.537,.649,13.522,trim)
      box(k*q,1.116,1.518,1.518,1.691,1.512,pale)
    }
    band(0,14.159,1.551,21.111,1.2)
    box(0,15.39,1.104,20.644,1.789,1.52,trim)
    inscription('F. C. G.  M I T R E',0,15.413,1.885,10.728,1.249)
    band(0,16.633,1.348,21.433,1.4)
    balustrade(0,17.038,1.511,20.501)
    box(0,21.68,-23.019,15.187,11.1,15.219,base)
    for(let j=-2;j<=2;j++)opening(j*2.77,18.777,-15.296,1.856,4.784,pale,.894)
    band(0,25.128,-15.168,15.681)
    box(0,26.739,-23.015,16.051,2.094,16.074,trim)
    lantern(0,-23.066,27.193,8.138,7.471)
    solid(0,-1.428,84.676,2.696,12.056)
    solid(0,-.453,20.451,4.239,17.332)
  }
}

