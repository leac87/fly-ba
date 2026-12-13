import * as T from 'three'
import {Batch,paint,random} from './shapes.ts'
import {bays,edge,use} from './elevations.ts'
import {sprig} from './tree-art.ts'
import {yardLeaves} from './yard-leaves.ts'
import {inDevoto} from './devoto-planting.ts'

// Three-sided rails use an alpha-cut grille. Instance the same six triangles
// along each balcony instead of adding hundreds of vertical meshes per flat.
let railFinish:T.MeshLambertMaterial|undefined
const rails=new Map<number,T.BufferGeometry>()
function railing(width:number,kind:number){
  const pattern=Math.max(1,Math.min(16,Math.round(width/2.46)))
  const id=kind*32+pattern
  let g=rails.get(id)
  if(g)return g
  if(!railFinish){
    const map=paint(384,512,c=>{
      function rect(x:number,y:number,w:number,h:number,color:string){
        c.fillStyle=color;c.fillRect(x,y,w,h)
      }
      for(let j=0;j<4;j++){
        c.save();c.translate(0,128*j)
        const steel=j===2?'#2f383c':j===1?'#5a5b56':'#3b4041'
        if(j===1){ // tinted parapet panels
          rect(1,17,382,104,'#64828d')
          rect(2,19,378,38,'#88a1a8')
          rect(6,27,3,82,'#bdd3ce')
          rect(193,15,4,107,'#9cafb2')
        }else if(j===3){
          for(let i=0;i<6;i++)rect(0,23+i*17,384,7,steel)
        }else{
          const step=j===2?48:24
          for(let x=0;x<384;x+=step)rect(x,4,5,121,steel)
          if(j===2){
            for(let x=24;x<384;x+=48){
              c.strokeStyle=steel;c.lineWidth=4.9
              c.beginPath();c.ellipse(x,62,19,41,0,0,Math.PI*2);c.stroke()
              for(const y of [38,86]){
                c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.stroke()
              }
              rect(x-2,48,4,30,steel)
            }
            for(const y of [16,108])rect(0,y,384,4,steel)
          }
        }
        rect(0,0,9,128,steel);rect(0,0,384,8,steel)
        rect(0,119,384,7,steel);rect(0,1,384,2,j===2?'#ac976a':'#bbc1c2')
        c.restore()
      }
    })
    map.wrapS=T.RepeatWrapping
    railFinish=new T.MeshLambertMaterial({alphaTest:.36,map,side:T.DoubleSide})
  }
  const pos:number[]=[],uv:number[]=[],indices:number[]=[]
  const face=(x:number,z:number,u:number,v:number,repeats:number)=>{
    const i=pos.length/3,top=1-kind*.25-.004,bot=top-.242
    pos.push(x,0,z,u,0,v,u,1,v,x,1,z)
    uv.push(0,bot,repeats,bot,repeats,top,0,top)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  face(-.5,0,-.5,1,.48)
  face(-.5,1,.5,1,pattern)
  face(.5,1,.5,0,.48)
  g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  rails.set(id,g)
  return g
}
const canopy=['#935242','#31574a','#637854','#be855a','#c6b397','#354e64']
const stone='#f3e3c4',ash='#9d917d',iron='#373b3b'

export function balconies(b:Batch,x:number,z:number,a:number,length:number,height:number,levels:number,kind:number,role:number,surface:number,trim:string,residential=false,aerial=false){
  const dx=Math.cos(a),dz=-Math.sin(a)
  const rng=random(Math.round((x*183.37+z*97.13)*4))
  const span=bays(length,surface),bay=length/span,step=height/levels
  const heritage=kind===use.listed,home=kind===use.house
  const flat=kind===use.apartments,industrial=kind===use.industry
  const direct=role===edge.street
  function box(u:number,y:number,v:number,w:number,h:number,d:number,color:string,rx=0){
    b.box(x+dx*u-dz*v,y,z+dz*u+dx*v,w,h,d,color,a,rx)
  }
  function rail(u:number,y:number,width:number,depth:number,kind:number){
    if(aerial)return
    const model=railing(width,kind)
    b.add(model,x+u*dx,y,z+u*dz,width,.972,depth,'#ffffff',a,0,0,railFinish,false)
  }
  function shade(u:number,y:number,w:number,tint:string,stripes:boolean){
    const depth=.893
    box(u,y-.166,depth*.5,w,.066,.967,tint,.372)
    if(aerial)return
    box(u,y-.413,depth,w,.183,.054,tint)
    if(stripes){
      const n=Math.max(3,Math.round(w/.43))
      for(let j=0;j<n;j++){
        const s=u-w/2+(j+.5)*w/n
        box(s,y-.126,depth*.5,w/n*.41,.023,.967,'#f6e8c6',.372)
        box(s,y-.414,depth+.034,w/n*.41,.18,.025,'#f6e8c6')
      }
    }
  }
  function plant(u:number,y:number,v:number){
    const tint=rng()<.46?'#9b5439':'#af8765'
    if(!aerial){
      box(u,y+.166,v,.68,.319,.333,tint)
      box(u,y+.337,v,.748,.064,.394,'#c18f66')
    }
    for(const s of [-1,1]){
      const q=u+.169*s
      const t=.19+rng()*.396
      if(!aerial)yardLeaves(b,true,x+dx*q-dz*v,y+.448,z+dz*q+dx*v,.259,t,.211,s>0?'#527b3d':'#809643',a)
    }
  }
  // A planter fixed to the inside of the railing, with trailing foliage
  // on the outside. Size from a single bay, even on full-width balconies.
  function flowers(u:number,y:number,depth:number,w:number,l:number){
    const v=depth-.127
    const tint=['#c84f55','#f0b87a','#bb71a0','#e9dec3'][(phase+l)%4]
    box(u,y+.931,v,w,.219,.241,phase%2?'#b36d4c':'#e7d4b7')
    box(u,y+1.104,v,w*.97,.192,.313,'#517245')
    if(aerial)return
    box(u,y+1.018,v,w+.045,.062,.287,phase%2?'#cc865d':stone)
    for(let j=-1;j<=1;j++){
      const q=u+j*w*.308,drop=.16+.12*Math.sin(phase+l+j*2)
      sprig(b,x+dx*q-dz*(depth+.064),y+1.079-drop,z+dz*q+dx*(depth+.064),w*.184,drop+.142,.151,'#71904d',a)
      sprig(b,x+dx*q-dz*v,y+1.191,z+dz*q+dx*v,w*.169,.146,.154,tint,a)
    }
  }
  const phase=Math.abs(Math.round(x*227+z*593))
  if(heritage){
    // Capitals, horizontal string courses, stone pilasters and dentils.
    box(0,height-.22,.188,length+.08,.292,.56,trim)
    if(aerial)return
    box(0,height-.501,.146,length,.133,.425,ash)
    box(0,height+.042,.242,length+.104,.111,.686,stone)
    if(direct&&length<28){
      for(let u=.284;u<length-.15;u+=.585)box(u-length*.5,height-.396,.375,.181,.262,.134,stone)
    }
    for(let k=0;k<=span;k++){
      const u=(k/span-.5)*(length-.286)
      const y=Math.min(residential?step:3.96,height-.63)
      box(u,(height+y)*.5,.08,.246,height-y,.238,trim)
      box(u,height-.684,.157,.395,.252,.364,stone)
      if(direct&&k%2===0)box(u,height-.891,.229,.175,.229,.204,ash)
    }
  }else if(industrial||kind===use.garage){
    if(aerial)return
    box(0,height-.365,.086,length,.42,.4,'#ad9f8d')
    for(let j=0;j<=span;j++)box((j/span-.5)*(length-.25),height/2,.093,.219,height,.276,'#b6a897')
    return
  }else if(kind===use.office||kind===use.civic){
    if(aerial)return
    for(let j=0;j<=span;j+=2)box((j/span-.5)*(length-.215),height/2+1.91,.112,.137,height-3.82,.295,trim)
    if(height>9)box(0,4.034,.17,length,.148,.529,trim)
    return
  }
  if(levels<2||length<2.45)return
  const balconyKind=heritage?2:surface===20?0:rng()<.37?1:rng()<.34?3:0
  const inset=length*.083
  const cantilever=home?.61:direct?1.17:.742
  const fabric=canopy[Math.floor(rng()*canopy.length)]
  const room=step>=2.52
  const villa=direct&&residential&&height<14&&inDevoto(x,z)
  const recessed=!direct&&rng()<.58
  const continuous=flat&&!recessed&&length>3.45
  const color=surface===20?'#e5d5bf':rng()<.35?'#cbb99e':trim
  for(let l=1;l<levels;l++){
    const floor=step*l
    // Keep commercial signs clear. Housing instead follows the slab above
    // the entrance, even in a compact two-storey house with a 2.75 m pitch.
    const y=residential?floor:Math.max(floor,4.024)
    const available=step*(l+1)-y
    if(available<1.45||!room)continue
    if(heritage||home||!continuous){
      const partial=available<2.2
      if(!aerial)box(0,y,.091,length,.154,.369,trim)
      if(!direct&&!heritage)continue
      for(let j=0;j<span;j++){
        const u=((j+.5)/span-.5)*length
        if(heritage&&direct){
          const width=bay*.69
          box(u,floor+.85*step,.165,width,.15,.37,stone)
          box(u,floor+.818*step,.113,width*.92,.1,.238,ash)
          if(l<3&&width>1.2)box(u,floor+.843*step,.235,.309,.309,.247,stone)
        }
        if((heritage&&(l===1||l%3===0)||home&&l===1&&j===0||flat&&l%2===0)&&!partial){
          const depth=heritage?.646:.491,width=Math.min(2.3,bay*.764)
          box(u,y-.019,depth*.472,width,.153,depth+.167,stone)
          rail(u,y+.046,width-.078,depth,heritage?2:0)
          if(heritage)for(const sign of [-1,1])box(u+sign*width*.31,y-.167,.224,.17,.31,.432,trim,.257)
          if(width>1.35&&(phase+j*3+l)%5<2)flowers(u,y,depth,Math.min(1.51,width*.71),l)
          if(villa&&l===1&&width>1.24){
            const front=depth+.048
            const tone=fabric==='#31574a'?'#cc5b51':fabric==='#be855a'?'#c36c8f':'#e5c297'
            box(u,y+.689,front,width*.633,.191,.229,'#925639')
            for(let i=-1;i<=1;i++){
              const q=u+width*.214*i
              b.crown(x+dx*q-dz*front,y+.808,z+dz*q+dx*front,width*.137,.189,.157,i?'#4b693c':'#698947')
              if(i!==1)b.crown(x+dx*q-dz*(front+.146),y+.875,z+dz*q+dx*(front+.146),.101,.061,.064,tone)
            }
          }else if(!heritage&&rng()<.3)plant(u,y+.061,.27)
        }else if(home&&available>2&&rng()<.31)shade(u,floor+step*.89,bay*.79,fabric,true)
        else if(home&&!aerial&&bay>1.6){
          const w=bay*(surface===24?.61:surface===27?.86:.74)
          const sill=floor+step*(surface>=24&&surface!==24?.254:.113)
          box(u,sill,.087,w+.146,.116,.314,trim)
          if((phase+j)%3===1)for(const end of [-1,1])box(u+end*w*.456,sill-.136,.096,.084,.183,.18,ash)
        }
      }
      continue
    }
    const w=length-inset
    box(0,y-.041,cantilever*.473,w+.095,.188,cantilever+.158,color)
    rail(0,y+.032,w,cantilever,balconyKind)
    if(!direct||available<2.245)continue
    if(!aerial&&length>7.5&&l%3!==1)box(0,y+1.027,cantilever*.438,.069,1.952,cantilever*.828,trim)
    const side=(phase+l)%2?1:-1
    if((phase+3*l)%7<3)flowers(side*w*.258,y,cantilever,Math.min(1.76,w*.311),l)
    if(!aerial&&w>5.32&&phase%4===1&&l<levels-1){
      // Full-height timber screen on one end of a stack of loggias.
      const u=(phase%2?1:-1)*(w/2-.098)
      for(let k=0;k<5;k++)box(u,y+available*.5,.13+.181*k,.088,available-.08,.112,
        phase&8?'#895b40':'#b08b62')
    }
    if(rng()<.298){
      const j=Math.floor(rng()*span)
      const q=(j+.5)*bay-length*.5
      shade(q,floor+step*.862,bay*.885,fabric,rng()<.3)
    }
    if(rng()<(villa?.79:.34))plant((rng()<.5?-1:1)*(w*.5-.54),y+.078,cantilever-.287)
    if(rng()<.269){
      const side=rng()<.5?1:-1,q=side*(w/2-.545),t=y+1.827
      if(aerial)continue
      box(q,t,.178,.781,.52,.388,'#d5d3c9')
      box(q+.087,t,.384,.481,.403,.029,'#62685f')
      box(q-.281,t,.391,.062,.314,.035,iron)
    }
  }
}

// Use the signed distance to the actual roof perimeter. The centre of a
// bounding rectangle can be in a courtyard, across the street or mid-air.
export function roofSeat(p:number[],x:number,z:number,courts?:number[][]){
  let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity
  let length=0,a=0
  for(let i=2,j=p.length-2;i<p.length;j=i,i+=2){
    minX=Math.min(minX,p[i]*.5);maxX=Math.max(maxX,p[i]*.5)
    minZ=Math.min(minZ,p[i+1]*.5);maxZ=Math.max(maxZ,p[i+1]*.5)
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1],d=dx*dx+dz*dz
    if(d>length){length=d;a=Math.atan2(-dz,dx)}
  }
  function clearance(p:number[],x:number,z:number,invert=false){
    let distance=Infinity,inside=false
    for(let i=2,j=p.length-2;i<p.length;j=i,i+=2){
      const u=p[j]*.5,v=p[j+1]*.5,dx=p[i]*.5-u,dz=p[i+1]*.5-v
      if((v>z)!==(v+dz>z)&&x<u+dx*(z-v)/dz)inside=!inside
      const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
      distance=Math.min(distance,(x-u-t*dx)**2+(z-v-t*dz)**2)
    }
    return inside!==invert?Math.sqrt(distance):0
  }
  function radius(x:number,z:number){
    let r=clearance(p,x,z)
    if(courts)for(const ring of courts)r=Math.min(r,clearance(ring,x,z,true))
    return r
  }
  let r=radius(x,z)
  if(r<2.78){
    const samples=courts?[.08,.17,.25,.37,.5,.63,.75,.83,.92]:[.25,.5,.75]
    for(const i of samples)for(const j of samples){
      if(i===.5&&j===.5)continue
      const u=minX+(maxX-minX)*i,v=minZ+(maxZ-minZ)*j,d=radius(u,v)
      if(d>r){r=d;x=u;z=v}
    }
  }
  return {x,z,r,a}
}
// The flight and street passes traverse different walls. Seed each section
// separately so a tank stays on the same roof when changing speed.
export function roofEquipment(b:Batch,p:number[],h:number,cx:number,cz:number,kind:number,aerial=false,courts?:number[][]){
  const rng=random(Math.imul(Math.round(cx*8),783361)^Math.imul(Math.round(cz*8),311137))
  if(rng()>(kind===use.house?.46:kind===use.industry?.86:.679))return
  const {x,z,r,a}=roofSeat(p,cx,cz,courts)
  if(r<1.52)return
  const dx=Math.cos(a),dz=-Math.sin(a)
  function box(u:number,y:number,v:number,w:number,t:number,d:number,color:string,rx=0){
    b.box(x+u*dx-v*dz,h+y,z+u*dz+v*dx,w,t,d,color,a,rx)
  }
  const w=Math.min(5.78,r*1.294),d=w*.726
  const base=kind===use.house?.408:Math.min(1.427,w*.335)
  if(!aerial)b.ground(x,z,w+.21,d+.18,'#776c61',h+.024,a)
  if((kind===use.industry||kind===use.office)&&w>3.18){
    // Rooftop mechanical units on a dark service pad.
    box(0,.157,0,w,.237,d,'#837e74')
    for(const side of [-1,1]){
      const u=w*.243*side
      box(u,.676,0,w*.444,.818,d*.79,'#bcbab0')
      if(aerial)continue
      box(u,.71,d*.402,w*.31,.508,.063,'#606669')
      for(const k of [-1,1]){
        const v=d*.175*k
        b.column(x+u*dx-v*dz,h+1.12,z+u*dz+v*dx,w*.101,.118,'#555759')
      }
    }
    return
  }
  const tint=kind===use.listed?'#cdb897':rng()<.5?'#c3b09a':'#c0b9aa'
  box(0,base*.5,0,w,base,d,tint)
  box(0,base+.051,0,w+.11,.112,d+.104,'#d8cebd')
  if(rng()<.71&&w>2.21){
    const tank=rng()<.32?'#a78b6d':rng()<.43?'#4b616a':'#8f877d'
    const radius=Math.min(.908,d*.387),t=radius*1.67
    const u=kind===use.house?0:-w*.19
    const X=x+u*dx,Z=z+u*dz
    if(aerial){
      box(u,base+.121+t/2,0,2*radius,t+.151,2*radius,tank)
      return
    }
    b.column(X,h+base+.098+t/2,Z,radius,t,tank)
    b.column(X,h+base+.111+t,Z,radius*1.043,.115,iron)
    b.column(X,h+base+.186+t,Z,radius*.51,.111,tank)
    for(const j of [.24,.72])b.column(X,h+base+.11+t*j,Z,radius*1.021,.047,'#a9a89a')
    box(u+radius+.093,base+t*.51,.08,.078,t,.087,'#737371')
  }
  if(!aerial&&rng()<.211){
    const u=w*.341,v=-d*.238
    box(u,base+1.648,v,.05,3.32,.05,'#565e63')
    for(let i=0;i<3;i++)box(u,base+2.654+i*.257,v,1.11-i*.126,.034,.038,'#a1a5a3')
  }
}
