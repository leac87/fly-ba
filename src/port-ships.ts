import * as T from 'three'
import {Batch,random} from './shapes.ts'
import {frame,ivory,steel,ink,rust,brass,both} from './port-kit.ts'
import type {Solid} from './flight'
import type {Port} from './estuary.ts'

// Individual waterline and sheer curves, normalized around the vessel's
// centre. Four longitudinal bands carry the paint and the timber deck.
const stations=[[-.5,.015],[-.455,.194],[-.372,.339],[-.267,.456],[-.12,.495],
  [.047,.5],[.194,.484],[.335,.422],[.451,.311],[.484,.257],[.5,.17]]
function hull(upper:number,lower:number,riverboat=false){
  const xyz:number[]=[],rgb:number[]=[],faces:number[]=[]
  const colors=[0x7f4032,lower,upper,0xbb905e].map(c=>new T.Color(c))
  function point(x:number,y:number,z:number,n:number){
    xyz.push(x,y,z)
    const c=colors[n];rgb.push(c.r,c.g,c.b)
  }
  function quad(a:number,b:number,c:number,d:number){faces.push(a,b,c,b,d,c)}
  for(const [z,half] of stations){
    const w=riverboat?Math.min(.5,half*1.36):half
    const flare=(Math.abs(z)*2)**3
    const heights=[0,.22,.75,1+flare*.118]
    for(const side of both)for(let k=0;k<3;k++){
      const p=k<2?.87+.065*k:1
      point(w*p*side,heights[k],z,k)
      point(w*(k<2?p+.065:1)*side,heights[k+1],z,k)
    }
    point(-w,heights[3],z,3);point(w,heights[3],z,3)
    const base=xyz.length/3-14
    if(!base)continue
    for(let n=0;n<14;n+=2){
      const i=base+n
      if(n<6||n===12)quad(i-14,i,i-13,i+1)
      else quad(i,i-14,i+1,i-13)
    }
  }
  for(const end of [0,xyz.length/3-14])for(let j=0;j<6;j+=2){
    const k=end+j
    if(end)quad(k,k+6,k+1,k+7)
    else quad(k+6,k,k+7,k+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(faces);g.computeVertexNormals()
  return g
}
const painted=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const whiteHull=hull(0xfff9e9,0xdbddcf),darkHull=hull(0xf2ead9,0x232f35)
const paddleHull=hull(0xf6f0dd,0x6b3931,true)
const yachtHull=hull(0xfffffb,0xdadedd,true)
const freighter=hull(0x2b4558,0x253942,true)
export function cargoHull(b:Batch,x:number,z:number,a:number,w:number,d:number){
  b.add(freighter,x,0,z,w,11.39,d,'#ffffff',a,0,0,painted)
}
const glass='#375961',pine='#b78b59',rope='#434244'

function museum(b:Batch,solids:Solid[],x:number,z:number,a:number,large:boolean){
  const {box,pole,beam,body,X,Z}=frame(b,solids,x,z,a)
  const length=large?85.5:46.36,width=large?13.32:7.63,height=large?5.51:3.58
  b.add(large?whiteHull:darkHull,x,0,z,width,height,length,'#ffffff',a,0,0,painted)
  body(0,0,width*.89,length*.91,height+1.05)
  const s=width/13.32
  const entry=.208*length
  for(const side of both){
    for(let j=1;j<stations.length;j++){
      const [v,p]=stations[j-1],[q,r]=stations[j]
      const u=width*p*side,t=width*r*side
      const y0=height*(1+Math.abs(2*v)**3*.118),y1=height*(1+Math.abs(2*q)**3*.118)
      beam([u,y0,v*length],[t,y1,q*length],.17,brass)
      const openings=side<0?[[v*length,Math.min(q*length,entry-1.16)],
        [Math.max(v*length,entry+1.16),q*length]]:[[v*length,q*length]]
      function rail(at:number,h:number):[number,number,number]{
        const f=(at/length-v)/(q-v)
        return [u+(t-u)*f,y0+(y1-y0)*f+h,at]
      }
      for(const [lo,hi] of openings)if(hi>lo)for(const h of [.39,.892])beam(rail(lo,h),rail(hi,h),.072,ivory)
      const n=Math.ceil((q-v)*length/2.89)
      for(let k=0;k<n;k++){
        const f=k/n,along=(v+f*(q-v))*length,at=u+f*(t-u),level=y0+(y1-y0)*f
        if(side>0||Math.abs(along-entry)>1.16)pole(at,level+.437,along,.041,.943,ivory)
        if(j>1&&j<stations.length-1){
          b.oval(X(at,along),height*.854,Z(at,along),.098,.172,.176,ink,a)
        }
      }
    }
  }
  const masts=large?[-.326,-.018,.309]:[-.27,.063,.342]
  for(const [i,f] of masts.entries()){
    const along=f*length
    const high=(large?43:28)*[.91,1,.768][i],base=height+1
    pole(0,(base+high)*.5,along,.19*s+.09,high-base+2,ivory)
    pole(0,(base+high*.608)*.5,along,.322*s+.088,high*.608-base+2,large?ivory:'#b7925c')
    pole(0,high*.534,along,1.13*s+.24,.424,brass)
    body(0,along,.84,.84,high,height)
    const count=large?5:i===2?2:3
    for(let j=0;j<count;j++){
      const y=high*(.439+.46*j/Math.max(count-1,1)),span=width*(1.9-.211*j)
      box(0,y,along,span,.204*s+.107,.214*s+.09,large?ivory:'#77523a')
      for(const side of both)beam([0,y+2.17*s,along],[side*span*.49,y,along],.041,rope)
    }
    for(const side of both)for(const shift of [-.057,.062]){
      beam([0,high*.707,along],[side*width*.418,height+.8,along+length*shift],.054,rope)
    }
    if(i>0)beam([0,high*.932,along],[0,(large?43:28)*(i===1?.838:.913),masts[i-1]*length],.053,ink)
    if(i===0){
      beam([0,high*.919,along],[0,height+2.36,-length*.61],.063,ink)
      beam([0,height+.36,-length*.425],[0,height+2.36,-length*.61],.296,ivory)
    }
  }
  // Companionways, cabins, paired boats, cap rails and brass funnel rims.
  box(0,height+.875,-length*.121,width*.535,1.75,length*.172,ivory)
  box(0,height+1.87,-length*.121,width*.593,.248,length*.183,pine)
  box(0,height+2.5,-length*.139,width*.412,1.19,length*.06,glass)
  box(0,height+3.164,-length*.139,width*.47,.198,length*.083,ivory)
  for(const f of large?[-.203,.121]:[-.067]){
    const v=f*length
    pole(0,height+4.11*s,v,1.19*s,8.22*s,brass)
    pole(0,height+8.29*s,v,1.203*s,1.07*s,ink)
    pole(0,height+8.863*s,v,.91*s,.17,'#161c1e')
  }
  for(const side of both)for(const f of large?[-.237,.063,.188]:[.182]){
    const u=width*.36*side,v=f*length
    for(const end of both)pole(u,height+1.472,v+end*2.2*s,.078,3.08,ivory)
    b.oval(X(u,v),height+2.08*s,Z(u,v),.897*s,.62*s,3.19*s,ivory,a)
    b.oval(X(u,v),height+2.465*s,Z(u,v),.683*s,.348*s,2.72*s,'#cdad7a',a)
  }
  // Reach the western coping at both moorings. Offset along the true
  // normal of the ramp so the handrails follow both edges of its deck.
  const gap=large?24.21:21.96,start=-.455*width,run=gap+start
  const hyp=Math.hypot(run,5)
  function ramp(f:number,d:number,h:number):[number,number,number]{
    return [start-run*f+d*5/hyp,height+.039+(.302-height-.039)*f+h,entry+5*f+d*run/hyp]
  }
  beam(ramp(0,0,0),ramp(1,0,0),1.83,pine,.24)
  for(const d of both){
    for(const y of [.61,1.057])beam(ramp(0,d*.893,y),ramp(1,d*.893,y),.086,ivory)
    for(let k=0;k<=9;k++)beam(ramp(k/9,d*.893,.065),ramp(k/9,d*.893,1.078),.068,ivory)
  }
  for(let k=1;k<38;k++)beam(ramp(k/38,-.863,.129),ramp(k/38,.863,.129),.047,'#8a653e',.024)
  pole(0,height+3.08,.476*length,.086,5.46,ivory)
  for(let i=0;i<3;i++)box(0,height+5.62-.45*i,.476*length+1.31,.055,.452,2.64,i===1?ivory:'#81bade')
}

function floatingHall(b:Batch,solids:Solid[],x:number,z:number,a:number,w:number,d:number,h:number){
  const {box,pole,body}=frame(b,solids,x,z,a)
  b.add(paddleHull,x,0,z,w,4.34,d,'#ffffff',a,0,0,painted)
  body(0,0,w*.946,d*.86,h)
  const levels=Math.round((h-4)/3.97),step=(h-4.12)/levels
  for(let i=0;i<levels;i++){
    const y=4.12+step*i,end=i===levels-1?.594:.758,length=d*end,span=w*(i===levels-1?.693:.827)
    box(0,y+step*.5,0,span,step,length,i===0?ivory:'#315257')
    box(0,y+.085,0,span+1.93,.35,length+2.6,rust)
    box(0,y+step-.24,0,span+1.71,.61,length+2.59,ivory)
    for(const side of both){
      for(let z=-length*.5;z<length*.5;z+=3.35)box(span*.5*side,y+step*.5,z,.637,step,.47,ivory)
      box((span*.5+.58)*side,y+1.117,0,.119,.11,length,brass)
      for(let j=-2;j<=2;j++)box(j*span*.198,y+step*.5,side*length*.5,.48,step,.28,ivory)
    }
  }
  for(const s of both)pole(s*.23*w,h+1.69,d*.176,1.49,3.38,rust)
}

// Berths line the two mapped floating pier axes of the sailing club.
// Hull colours, rig and individual occupancy are illustrative.
function marina(b:Batch,solids:Solid[]){
  const rng=random(9192)
  for(const [x,z,a,count,spacing] of [[1474.7,-385,.044,78,6.22],[1580,1789,.036,21,6.54]]){
    const {X,Z,box,pole}=frame(b,solids,x,z,a)
    for(let j=0;j<count;j++)for(const side of both){
      const along=j*spacing
      if(rng()<.228||count===78&&Math.abs(z+along+110)<11)continue
      const length=8.3+rng()*6.1,u=side*(length*.5+2.27)
      b.add(yachtHull,X(u,along),.242,Z(u,along),3.63,1.61,length,ivory,a+side*Math.PI*.5,0,0,painted)
      solids.push({x:X(u,along),z:Z(u,along),w:length*.892,d:3.39,h:2.6,rotation:a})
      box(u,2.24,along,length*.491,.851,2.64,ivory)
      box(u,2.37,along,length*.442,.318,2.67,glass)
      if(rng()<.821){
        const height=10.3+rng()*8.72
        pole(u,height*.5+2.16,along,.086,height,'#e1ded6')
        box(u+side*length*.162,4.13,along,length*.353,.353,.31,rng()<.69?'#3e576f':'#b96d4c')
      }
    }
  }
}

export function ships(b:Batch,solids:Solid[],port:Port){
  for(const [id,u,v,angle,length,width] of port.ships){
    const x=u*.1,z=v*.1,a=angle*.001
    if(id===173065616||id===173065810)museum(b,solids,x,z,a,id===173065810)
    else floatingHall(b,solids,x,z,id===294910341?a+Math.PI:a,width*.1,length*.1,id===294910340?19.7:16)
  }
  marina(b,solids)
}
