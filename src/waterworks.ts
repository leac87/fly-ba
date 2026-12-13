import type {StructureKit} from './towers.ts'
import {face} from './masonry.ts'

// The two depósitos have the same three-level tank arrangement, but the
// tower on the entrance axis, the gate and the lot lines are different.
// Local +Z points to José Pedro Varela and Pedro Goyena respectively.
export const devotoWater={x:-11718.68,z:-434.56,a:.594,front:2,edge:47.58,ridge:47.75}
export const caballitoWater={x:-4889.9,z:2140.56,a:.068,front:0,edge:47.32,ridge:43}
const pi=Math.PI
const cream='#e4d8bf',ash='#b7a793',stone='#cdbda5',sill='#f2e5c9',sand='#d9c8ae',
  dark='#393938',iron='#30363a',slate='#485461',zinc='#849391',black='#222e34',bronze='#80684b'
type Depot=typeof devotoWater
export function relative(p:{x:number;z:number;a:number},u:number,v:number,r=0){
  const ca=Math.cos(p.a),sa=Math.sin(p.a)
  return {x:p.x+u*ca+v*sa,z:p.z-u*sa+v*ca,a:p.a+r}
}
// Match the surveyed vertical slices of just the two monumental volumes.
// At Caballito the caretaker buildings are on the Valle side of this lot.
export function waterSection(x:number,z:number,h:number){
  if(h<28)return false
  const p=x< -11000?devotoWater:caballitoWater
  const dx=x-p.x,dz=z-p.z
  if(Math.abs(dx)>74||Math.abs(dz)>74)return false
  const c=Math.cos(p.a),s=Math.sin(p.a)
  return Math.max(Math.abs(dx*c-dz*s),Math.abs(dx*s+dz*c))<51.1
}
function extent(k:StructureKit,p:Depot,u:number,v:number,w:number,d:number,h:number){
  const center=relative(p,u,v)
  k.solids.push({x:center.x,z:center.z,w,d,h,rotation:p.a})
}

function cap(k:StructureKit,p:Depot,u:number,v:number,size:number,height:number,near:boolean){
  const {x,z}=relative(p,u,v)
  const {block:b,post}=face(k,x,z,p.a)
  const y=height-size*.86
  if(!near){
    b(0,(y-1.7)/2,0,size*.93,y+1.7,size*.93,stone)
    b(0,y-.32,0,size+.32,.71,size+.32,cream)
    b(0,y+.074,0,size,.23,size,iron)
    // Narrow square crest and a convex slate skirt, pitched on all faces.
    const widths=[1,.921,.811,.62,.484]
    for(let i=0;i<4;i++){
      const edge=(widths[i]+widths[i+1])*.25*size
      const dy=size*.186,dx=(widths[i]-widths[i+1])*size*.5
      const len=Math.hypot(dy,dx),angle=Math.atan2(dx,dy)
      for(const e of [-1,1]){
        b(0,y+dy*(i+.5),e*edge,size*widths[i],len+.034,.21,slate,0,-e*angle)
        b(e*edge,y+dy*(i+.5),0,.207,len+.034,size*widths[i],slate,0,0,e*angle)
      }
    }
    b(0,y+size*.759,0,size*.554,.279,size*.554,zinc)
    b(0,y+size*.798,0,size*.501,.16,size*.501,iron)
    for(const e of [-1,1])for(const f of [-1,1])
      post(size*.237*e,height-.145,size*.237*f,.078,1.237,iron)
    extent(k,p,u,v,size*.92,size*.92,height)
  }else{
    for(const e of [-1,1]){
      for(const i of [-2,-1,0,1,2]){
        const r=i*size*.102
        post(r,height-.342,e*size*.243,.039,.79,iron)
        post(e*size*.243,height-.342,r,.039,.79,iron)
      }
      for(const j of [-1,1]){
        b(e*size*.462,y+.585,j*size*.463,.162,1.42,.16,ash)
        post(e*size*.462,y+1.315,j*size*.463,.12,.122,cream)
      }
    }
    for(let j=0;j<4;j++){
      const a=p.a+pi*j*.5
      const {block,arch}=face(k,x,z,a)
      block(0,y+size*.308,size*.457,size*.17,size*.17,.22,iron)
      arch(0,y+size*.387,size*.479,size*.111,.138,zinc,7)
      for(const e of [-1,1])block(e*size*.093,y+size*.288,size*.468,.116,size*.189,.229,zinc)
    }
  }
}

function roof(k:StructureKit,p:Depot){
  const {block:b}=face(k,p.x,p.z,p.a)
  // Four masonry wings around a surveyed 18 m open square, with visible
  // return walls. Let the height test use the same hollow footprint.
  b(0,5.415,0,18.12,10.83,18.12,ash)
  for(const e of [-1,1]){
    for(const [u,v,w,d] of [[0,e*27.235,90.72,36.33],[27.235*e,0,36.33,18.14]]){
      b(u,15.68,v,w,33.56,d,'#b4a893')
      extent(k,p,u,v,w,d,36.23)
    }
    b(0,34.14,e*9.065,18.21,2.026,.224,stone)
    b(e*9.06,34.14,0,.259,2.026,18.41,stone)
    for(const y of [15,21,27,32.93]){
      b(0,y,e*8.97,18.1,.2,.4,dark)
      b(e*8.97,y,0,.41,.2,18.1,dark)
    }
    b(0,33.87,e*45.568,88.1,5.07,.32,slate,0,-.557*e)
    b(e*45.568,33.87,0,.315,5.07,88.1,slate,0,0,.557*e)
    b(0,31.81,e*46.996,91.1,.273,.542,zinc)
    b(e*46.996,31.81,0,.542,.273,91.1,zinc)
  }
  extent(k,p,0,0,18.1,18.1,10.83)
  // Long ridges stop at the four walls of the light court.
  const east=p===devotoWater
  const tones=east?['#c4ac93','#d2bd9e','#c5b195','#bfa88b']:['#a79e93','#bdb6a8','#aca59d','#b3aaa1']
  for(let j=-7;j<=7;j++){
    const mid=Math.abs(j)<2
    for(const e of mid?[-1,1]:[0]){
      const center=mid?26.83*e:0,len=mid?35.43:89.09
      for(const side of [-1,1]){
        const tone=tones[(j+7+(side===1?1:0))%4]
        b(center,35.745,j*5.95+side*1.489,len,.23,3.145,tone,0,side*.291)
      }
      b(center,36.223,j*5.95,len+.094,.123,.19,'#dfd1b9')
      b(center,34.238,j*5.95,len,1.594,5.955,'#a69683')
    }
  }
  for(const e of [-1,1])for(const f of [-1,1]){
    for(let j=1;j<=5;j++)b(e*44.49,33.716,f*(j*6+.9),.311,4.402,.19,zinc)
  }
}

function elevation(k:StructureKit,p:Depot,index:number,near:boolean){
  const a=p.a+pi*index/2,es=p===devotoWater
  const {block:b,arch,railing}=face(k,p.x,p.z,a,p.edge)
  const main=index===p.front
  const tint=es?'#cabda7':'#d6c2a4'
  const stonework=(u:number,y:number,v:number,r:number,h:number,color:string)=>{
    k.oval(p.x+Math.cos(a)*u+Math.sin(a)*(p.edge+v),y,p.z-Math.sin(a)*u+Math.cos(a)*(p.edge+v),r,h,.144,color,a)
  }
  // The two long stretches beside the risalit have five lower arches.
  // Above, the narrow lights alternate with high circular openings.
  function light(u:number,y:number,w:number,h:number,depth:number,outer=false){
    const r=w*.5,top=y+h-r
    if(!near){
      b(u,(y+top)*.5,depth,w,h-r,.192,black)
      stonework(u,top,depth,r,r,black)
      b(u,y-.113,depth,w+.641,.212,.4,cream)
      for(const s of [-1,1])b(u+s*(r+.244),(y+top)*.5,depth-.06,.336,h-r+.287,.377,ash)
      arch(u,top,depth,r+.211,.352,lightTrim,9)
    }else{
      // Louvered ironwork sits behind the limestone molding.
      for(let j=-1;j<=1;j++)b(u+j*w*.242,(top+y)*.5,depth+.125,.064,h-r,.064,'#7d7264')
      for(let j=1;j<=7;j++)b(u,y+(h-r)*j/8,depth+.131,w,.046,.058,'#675d51')
      for(const e of [-1,1]){
        b(u+e*(r+.036),(y+top)*.5,depth+.125,.095,h-r,.169,cream)
        b(u+e*(r+.182),top,depth+.148,.557,.205,.29,cream)
        if(outer)b(u+e*(r+.417),top+.378,depth+.111,.114,1.135,.158,cream,0,0,e*.275)
      }
      arch(u,top,depth+.112,r+.063,.146,sill,11)
      b(u,top+r+.4,depth+.157,.429,.691,.372,sill)
    }
  }
  const lightTrim=es?'#daccae':'#eddfc7'
  const core=main?1.046:.786
  if(!near){
    b(0,14.642,-1.448,94.783,32.449,2.9,tint)
    b(0,1.171,.012,94.8,3.518,.549,baseStone)
    b(0,8.374,.085,94.89,.146,.082,ash)
    b(0,13.909,.072,94.93,.174,.303,cream)
    for(const [y,h,d] of [[3.44,.341,.643],[15.481,.24,.477],[16.167,.637,.819],[29.31,.343,.727],[29.92,.41,1.02],[30.454,.373,1.371]]){
      b(0,y,.072,95.6,h,d,y===29.92?baseStone:cream)
    }
    for(const e of [-1,1]){
      const u=e*44.038
      b(u,14.868,-2.24,9.991,31.91,7.947,tint)
      for(const [y,h] of [[3.45,.443],[15.392,.196],[16.161,.578],[29.89,.54],[30.77,.514]])b(u,y,1.774,10.324,h,1.022,cream)
      for(const f of [-1,1])b(u+f*4.14,16.296,1.81,.61,26.82,.301,shadow)
      b(u,1.342,1.744,9.988,3.417,.314,baseStone)
      b(e*9.864,15.336,.223,.62,30.67,.752,stone)
    }
    b(0,14.985,.217,19.216,32.95,core*1.61,tint)
    b(0,1.31,core+.261,19.201,3.531,.394,baseStone)
    for(const e of [-1,1]){
      b(e*7.449,16.404,core+.34,1.33,32.809,.938,cream)
      b(e*8.574,15.44,core+.243,.89,30.89,.502,ash)
      b(e*7.447,1.74,core+.703,1.778,3.659,.678,baseStone)
    }
    for(const [y,w] of [[15.78,14.69],[30.84,18.7],[31.48,18.992],[32.128,19.553]])b(0,y,core+.138,w,.417,1.427,cream)
    b(0,32.946,.294,17.944,1.615,1.738,stone)
    b(0,33.957,.32,10.341,.581,1.842,cream)
    // Central gable and the deep round-headed door below the balcony.
    for(let j=-6;j<=6;j++){
      const h=(7-Math.abs(j))*.195
      b(j*.958,34.197+.5*h,.32,.963,h,1.807,stone)
    }
    for(const e of [-1,1])b(e*3.356,34.919,.412,6.982,.239,1.959,cream,0,0,-e*.194)
    b(0,14.93,core+.866,8.164,.467,1.868,cream)
    b(0,5.26,core+.337,5.4,9.302,.413,main?dark:ash)
    stonework(0,9.77,core+.489,2.7,2.7,main?dark:ash)
    for(const s of [-1,1])b(s*3.079,5.185,core+.411,.61,9.339,.684,cream)
    arch(0,9.759,core+.397,3.211,.69,cream,17)
    arch(0,9.759,core+.482,3.938,.34,ash,19)
    b(0,19.899,core+.424,5.718,7.63,.4,black)
    stonework(0,23.697,core+.551,2.863,2.864,black)
    arch(0,23.697,core+.644,3.418,.612,cream,17)
    arch(0,23.697,core+.499,4.043,.248,shadow,19)
    for(const s of [-1,1]){
      b(s*3.386,19.858,core+.6,.641,7.77,.457,cream)
      b(s*1.115,20.27,core+.684,.179,8.555,.196,stone)
    }
    b(0,23.597,core+.698,5.846,.168,.211,stone)
  }else{
    railing(0,15.226,core+1.613,7.689,iron)
    for(const e of [-1,1]){
      b(e*2.873,14.336,core+.761,.529,1.393,.689,shadow,0,.388)
      for(let i=0;i<13;i++)b(e*(.096+i*.204),5.136,core+.571,.051,9.024,.113,iron)
      for(const y of [2.705,5.436,8.165,9.615])b(e*1.339,y,core+.611,2.641,.142,.11,bronze)
      for(const v of [17.559,19.53,21.496])b(e*1.401,v,core+.672,2.78,.091,.099,zinc)
    }
    for(const y of [13.044,27.376,33.735])stonework(0,y,core+.747,.854,.903,lightTrim)
    for(let i=0;i<19;i++)b((i-9)*.893,31.787,core+.822,.36,.239,.27,ash)
    for(let i=-42;i<=42;i++)b(i*1.106,30.061,.463,.523,.242,.482,cream)
    for(let j=0;j<8;j++)b(0,.07+.097*j,core+1.139-j*.116,6.851,.15,2.31-j*.252,baseStone)
  }
  for(const e of [-1,1]){
    const u=e*44.038
    light(u,4,1.59,7.156,1.87)
    stonework(u,24.546,1.91,1.353,1.353,cream)
    stonework(u,24.546,2.006,.872,.877,black)
    for(let i=0;i<5;i++){
      const offset=e*(12.791+i*5.84)
      light(offset,4.648,1.53,6.472,.114)
      if(i%2===0)light(offset,18.824,1.339,7.94,.122,true)
      else{
        stonework(offset,24.77,.189,1.262,1.282,lightTrim)
        stonework(offset,24.77,.284,.802,.822,dark)
      }
      if(near){
        for(let j=-1;j<=1;j++){
          const x=offset+j*.796
          b(x,13.924,.151,.567,1.808,.264,ash)
          b(x,13.935,.328,.299,1.46,.102,dark)
          stonework(x,14.62,.342,.152,.151,dark)
        }
        b(offset,17.652,.089,5.77,.103,.23,cream)
        b(offset,27.142,.089,5.77,.128,.239,cream)
        b(offset+2.87*e,22.502,.174,.23,12.528,.343,stone)
        b(offset+2.87*e,11.219,.166,.187,7.35,.161,shadow)
      }
    }
  }
}
const shadow='#ae9e89',baseStone='#938574'

// Perimeter wall and tree belts. The utility's architecturally dominant
// corner piers face a chamfer. Leave a break on each entrance axis.
function parkEdge(k:StructureKit,p:Depot,side:number,near:boolean){
  const dev=p===devotoWater
  if(!dev&&side===2)return // Valle includes separate buildings.
  const a=p.a+side*pi/2
  const offset=(dev?[50.61,62.61,48.47,64.47]:[53.46,55.68,0,53.99])[side]
  const width=dev?side%2?95:121:side%2?96:100
  const {block:b,post}=face(k,p.x,p.z,a,offset)
  const axis=side===p.front,gate=axis?4.97:2.86
  const green='#294136',ashlar='#c2b39e'
  const last=width/2
  for(const e of [-1,1]){
    const length=last-gate,middle=e*(last+gate)*.5
    if(!near){
      b(middle,.16,0,length,1.29,.51,ashlar)
      b(middle,.811,0,length+.015,.122,.63,cream)
      for(const y of [1.125,2.066])b(middle,y,0,length,.092,.059,green)
      b(e*gate,1.037,0,.585,2.35,.586,stone)
      b(e*gate,2.349,0,.761,.36,.762,cream)
    }else{
      const n=Math.round(length/2.445)
      for(let j=0;j<=n;j++){
        const x=e*(gate+j*length/n)
        b(x,1.456,0,.099,1.328,.117,green)
        b(x,2.158,0,.144,.139,.143,green,0,0,pi/4)
        if(j===n)continue
        const u=x+e*.5*length/n
        b(u,1.467,0,.046,1.238,.063,green)
        b(u,.406,.263,.061,.764,.076,stone)
        // Raised cast-iron ring with an offset vertical on either side.
        for(let f=0;f<8;f++){
          const angle=pi*f/4
          b(u+Math.cos(angle)*.344,1.599+Math.sin(angle)*.344,.034,.302,.059,.057,green,0,0,angle+pi/2)
        }
      }
      b(middle,.453,.265,length,.032,.023,shadow)
      b(middle,1.94,.018,length,.044,.068,green)
    }
    if(dev&&side%2===1){
      for(let j=0;j<4;j++){
        const u=e*(10.5+j*9.56),v=-6.993+j%2*.835
        const {x,z}=relative({x:p.x,z:p.z,a},u,offset+v)
        if(!near){
          k.column(x,2.53,z,.201,5.06,'#786150')
          k.foliage(x,5.55,z,3.17,3.765,3.06,j%2?'#728148':'#657e38')
          for(const edge of [-1,1])k.foliage(x+1.44*edge,5.42+j*.238,z+edge,2.375,2.752,2.344,edge===1?'#869348':'#59743c')
        }else{
          b(u,3.71,v,.171,2.763,.18,'#69503b',0,0,.473*e)
          for(let i=-2;i<=2;i++)b(u+i*1.53,.571,v+4.563,1.49,.869,1.088,i%2?'#687939':'#546637')
        }
      }
    }
  }

}
export function reservoir(k:StructureKit,p:Depot,near:boolean){
  if(!near)roof(k,p)
  const sign=p.front===2?-1:1
  for(let i=0;i<4;i++){
    elevation(k,p,i,near)
    parkEdge(k,p,i,near)
  }
  for(const e of [-1,1])for(const f of [-1,1])cap(k,p,e*44.71,f*44.71,7.452,37.5,near)
  cap(k,p,0,sign*39.61,p===devotoWater?12.181:10.648,p.ridge,near)
}
export const waterworks=[devotoWater,caballitoWater].map(p=>({...p,reach:58,
  draw:(k:StructureKit,near:boolean)=>reservoir(k,p,near)}))
