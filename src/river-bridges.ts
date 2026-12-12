import * as T from 'three'
import {Batch} from './shapes'
import {driveAt,type Link} from './motor'
import type {Solid} from './flight'

type Point=[number,number,number]
type Register=(body:Solid)=>void
const ivory='#fff1d4',ochre='#e4b253',white='#e0ded1',stone='#aa9f8c',dark='#3b494e'
const oxblood='#8d382a',rust='#a94c3a',slate='#516469',steel='#6a8389'
const sides=[-1,1]

// Local X is across the road, Y above the deck and Z along the crossing.
function frame(batch:Batch,register:Register,x:number,y:number,z:number,a:number){
  const c=Math.cos(a),s=Math.sin(a)
  const X=(u:number,v:number)=>x+u*c+v*s,Z=(u:number,v:number)=>z-u*s+v*c
  function box(u:number,h:number,v:number,w:number,t:number,d:number,color:string,body=false){
    batch.box(X(u,v),y+h,Z(u,v),w,t,d,color,a)
    if(body)register({x:X(u,v),z:Z(u,v),w,d,h:y+h+t/2,minY:y+h-t/2,rotation:a})
  }
  function beam([u,h,v]:Point,[p,k,q]:Point,w:number,t:number,color:string){
    const dx=p-u,dz=q-v,dy=k-h
    batch.box(X((u+p)/2,(v+q)/2),y+(h+k)/2,Z((u+p)/2,(v+q)/2),
      w,t,Math.hypot(dx,dy,dz)+.041,color,a+Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)))
  }
  function pillar(u:number,h:number,v:number,r:number,height:number,color:string){
    batch.column(X(u,v),y+h,Z(u,v),r,height,color)
  }
  function finial(u:number,h:number,v:number,r:number){
    pillar(u,h+.32,v,r*.603,.78,ivory)
    batch.oval(X(u,v),y+h+.84,Z(u,v),r,r*1.28,r,ivory)
    batch.spire(X(u,v),y+h+1.417,Z(u,v),r*.53,.867,ivory)
  }
  return {box,beam,pillar,finial}
}

// OSM 1143823898 outlines the moving part of the 1940 bridge. The nearby
// 1914 transporter has its own outline, carriage and trusses in monuments.ts.
function avellaneda(b:Batch,r:Link,register:Register){
  const q=driveAt(r,514.7)
  const {box,beam,pillar}=frame(b,register,q.x,q.y,q.z,q.yaw)
  const half=42.7
  for(const s of sides){
    const u=s*7.11
    box(s*8.021,-.133,0,2.43,.633,85.3,stone,true)
    box(s*9.14,1.09,0,.103,.134,85.3,slate)
    box(s*9.14,.526,0,.092,.084,85.3,steel)
    for(let j=0;j<=44;j++)box(s*9.14,.596,-42.54+j*1.935,.081,1.19,.093,slate)
    for(const h of [-1.069,7.93])box(u,h,0,.668,.63,half*2,slate)
    for(let j=0;j<=14;j++){
      const v=-half+half*2*j/14,d=half/7
      box(u,3.425,v,.451,8.71,.469,steel,true)
      box(u,7.49,v,.943,.821,.22,slate)
      if(j===14)continue
      const dir=j%2?1:-1
      beam([u,3.45+dir*4.28,v],[u,3.45-dir*4.28,v+d],.401,.383,slate)
      beam([u,8.2,v],[-u,8.2,v+d],.212,.203,steel)
      if(s<0){
        box(0,7.91,v,14.67,.518,.421,slate,true)
        box(0,-1.35,v,16.32,.644,.451,steel)
      }
    }
    const v=s*(half+2.99)
    const depth=q.y-1.11
    // Paired concrete foundations, vertical guides and braced lift portals.
    box(0,-depth-.022,v,22.14,3.36,9.4,stone,true)
    box(0,-1.987,v,21.92,1.882,8.91,'#b9b3a5',true)
    for(const side of sides){
      const p=side*8.023
      box(p,-depth*.51,v,4.915,depth,7.944,'#bab6a7',true)
      box(p,-3.88,v,5.45,1.456,8.362,white)
      for(const f of sides){
        const k=v+f*3.13
        box(p,10.927,k,1.39,24.23,1.32,slate,true)
        box(p+side*.711,10.7,k,.118,22.47,.847,steel)
        box(p,-depth*.5,k,5.071,depth*.9,.562,white)
        for(let j=0;j<4;j++){
          const h=.181+j*5.37
          beam([p,h,k],[p,h+5.37,v-f*3.13],.339,.388,steel)
          box(p,h,v,1.07,.548,6.14,slate)
        }
        // Cables, sheaves and suspended counterweights inside the towers.
        for(let j=0;j<4;j++)pillar(p+(j-1.5)*.25,11.38,v+f*2.319,.061,22.56,dark)
        b.add(wheel,q.x+Math.cos(q.yaw)*p+Math.sin(q.yaw)*(v+f*1.73),q.y+22.63,
          q.z-Math.sin(q.yaw)*p+Math.cos(q.yaw)*(v+f*1.73),1.24,1.2,1.24,dark,q.yaw,0,Math.PI/2)
      }
      box(p,17.41,v+s*1.966,1.92,5.018,1.61,stone,true)
      box(p,22.675,v,3.991,2.173,8.094,steel,true)
      box(p,23.91,v,4.237,.36,8.517,white)
    }
    for(const h of [19.045,21.94])box(0,h,v,16.9,.684,5.812,slate,true)
    for(let j=0;j<8;j++)for(const t of sides){
      const u=-8+2*j
      beam([u,19.05,v+t*2.652],[u+2,21.963,v+t*2.652],.231,.268,steel)
    }
    box(0,23.359,v,11.8,2.891,5.67,'#b8b5aa',true)
    box(0,24.915,v,12.271,.269,6.068,white)
    for(let j=-4;j<=4;j++)for(const side of sides)box(j*1.22,23.443,v+side*2.848,.885,1.321,.101,dark)
  }
}
const wheel=new T.CylinderGeometry(1,1,1,16)

function gate(b:Batch,register:Register,x:number,z:number,a:number,floor:number,front:number){
  const {box,beam,finial,pillar}=frame(b,register,x,floor,z,a)
  // The two openings stay clear for traffic. The shallow segmental
  // arches have a filled spandrel and a separate cream archivolt.
  for(const s of sides){
    const mid=s*5.828,r=4.823
    for(let j=0;j<36;j++){
      const t0=Math.PI*j/36,t1=t0+Math.PI/36
      const u=mid+r*Math.cos(t0),p=mid+r*Math.cos(t1)
      const y=4.591+2.55*Math.sin(t0),h=4.591+2.55*Math.sin(t1)
      const low=Math.min(y,h)
      box((u+p)/2,(low+8.19)*.5,0,u-p+.009,8.19-low,7.655,ochre)
      for(const face of sides)beam([u,y,face*3.899],[p,h,face*3.899],.322,.409,ivory)
    }
    box(mid,7.903,0,9.64,1.26,7.76,ochre,true)
    for(const f of sides){
      const v=f*4.076
      box(mid,7.293,v,.751,.981,.321,ivory)
      box(mid,8.371,v,10.73,.356,.342,ivory)
      for(const e of sides){
        const u=mid+e*r
        pillar(u,2.639,v,.253,4.057,ivory)
        box(u,.483,v,.839,.974,.863,stone)
        box(u,4.559,v,.94,.375,.87,ivory)
        box(u,4.181,v,.711,.347,.711,ivory)
      }
      // Small curved pediments, shuttered doors and iron balcony grilles.
      box(mid,9.682,0,5.28,2.951,6.35,ochre)
      box(mid,9.87,f*3.207,2.233,2.601,.31,ivory)
      box(mid,9.651,f*3.398,1.671,2.237,.174,dark)
      box(mid,9.582,f*3.507,.112,2.188,.093,stone)
      box(mid,8.604,f*3.839,3.973,.319,1.644,ivory)
      box(mid,9.552,f*4.573,3.785,.092,.103,dark)
      for(let i=-7;i<=7;i++)box(mid+i*.256,9.113,f*4.563,.048,.866,.061,dark)
      for(let i=-14;i<14;i++){
        const u=i*.331,p=u+.331
        const h=(k:number)=>8.54+1.52*Math.exp(-k*k*.141)+1.94*Math.exp(-k*k*.73)
        const top=h(u+.165)
        box(mid+u+.165,(8.462+top)/2,f*3.076,.336,top-8.462,.454,ochre)
        beam([mid+u,h(u),f*3.22],[mid+p,h(p),f*3.22],.662,.243,ivory)
      }
      finial(mid,11.98,3.079*f,.28)
    }
    // Outer pavilions, promenades and small windows in the side returns.
    const u=13.233*s
    box(u,4.017,0,5.39,8.987,8.719,ochre,true)
    box(u,.558,0,5.68,1.52,8.95,stone)
    box(u,8.501,0,5.934,.391,9.29,ivory)
    box(u,8.907,0,5.68,.518,8.88,'#b96239')
    for(const f of sides){
      const v=f*4.396
      for(const dx of [-1.763,1.763]){
        box(u+dx,4.105,v,.449,8.251,.573,ivory)
        finial(u+dx,9.069,v,.305)
      }
      for(const y of [2.75,6.28]){
        box(u,y,v,2.186,2.85,.279,ivory)
        box(u,y,v+f*.171,1.762,2.463,.134,dark)
        for(let i=-2;i<=2;i++)box(u+i*.327,y,v+f*.26,.061,2.473,.061,stone)
        box(u,y+1.462,v,2.673,.243,.603,ivory)
      }
      for(const dz of [-2.321,0,2.321]){
        box(s*15.981,5.512,dz,.165,3.19,1.708,ivory)
        box(s*16.101,5.512,dz,.146,2.816,1.278,dark)
      }
    }
  }
  box(0,4.119,0,2.029,8.982,7.87,ochre,true)
  box(0,1.115,0,2.411,2.536,8.614,stone)
  box(0,8.979,0,2.127,1.169,7.851,ivory)
  for(const v of [-3.41,3.41])finial(0,9.58,v,.437)
  for(const s of sides){
    box(s*.47,4.663,front*4.39,.19,4.146,.252,ivory)
    box(s*.464,6.833,front*4.662,.421,.623,.447,dark)
    box(s*.464,6.82,front*4.681,.429,.407,.476,'#ffe6a5')
  }
}

function alsina(b:Batch,left:Link,right:Link,register:Register){
  // North and south gates are mapped by OSM 1339371433 and 1339371434.
  // Sample both carriageways for each bent, keeping the sidewalks and rails
  // parallel with the gradual curve of the river crossing.
  const span=199.29
  function section(m:number){
    const p=driveAt(left,2.42+m),q=driveAt(right,287.1-m)
    const a=Math.atan2(p.z-q.z,q.x-p.x)
    return {x:(p.x+q.x)/2,z:(p.z+q.z)/2,y:(p.y+q.y)/2,a}
  }
  for(const s of sides){
    const o=section(s<0?0:span)
    gate(b,register,o.x,o.z,o.a,o.y,s)
  }
  const step=span/32
  for(let j=0;j<32;j++){
    const m=(j+.5)*step
    const start=section(m-step*.5),end=section(m+step*.5),o=section(m)
    const {box,beam}=frame(b,register,o.x,o.y,o.z,o.a)
    const t=step*.5,dy=(end.y-start.y)*.5
    const truss=j>=7&&j<=24
    const h=(i:number)=>5.63+2.41*Math.sin(Math.PI*(i-7)/18)
    beam([0,-.716-dy,-t],[0,-.716+dy,t],26.18,.883,stone)
    beam([0,-dy,-t],[0,dy,t],4.77,.238,'#aba594')
    for(const s of sides){
      beam([s*11.53,.011-dy,-t],[s*11.53,.011+dy,t],4.039,.311,'#bab0a2')
      for(const y of [.461,1.149])beam([s*13.32,y-dy,-t],[s*13.32,y+dy,t],.136,.109,oxblood)
      for(let k=-1;k<=1;k++)box(s*13.32,.637+dy*k*.666,k*step/3,.114,1.06,.147,oxblood)
      if(!truss)continue
      const u=s*10.09,low=-.646,top=h(j)-dy,far=h(j+1)+dy
      beam([u,low-dy,-t],[u,low+dy,t],.58,.651,oxblood)
      beam([u,top,-t],[u,far,t],.551,.582,oxblood)
      beam([u,low-dy,-t],[u,top,-t],.399,.44,rust)
      const up=j%2===0
      beam([u,up?top:low-dy,-t],[u,up?low+dy:far,t],.395,.352,rust)
      beam([u,top,-t],[-u,far,t],.143,.172,oxblood)
      box(u,top-.249,-t,.638,.768,.876,oxblood)
      if(j===24)beam([u,low+dy,t],[u,far,t],.399,.44,rust)
      register({x:o.x+u*Math.cos(o.a),z:o.z-u*Math.sin(o.a),w:.52,d:step,h:o.y+top,minY:o.y-1,rotation:o.a})
    }
    if(truss){
      box(0,h(j)-dy,-t,20.39,.376,.362,oxblood,true)
      box(0,-1.179,-t,25.72,.514,.526,oxblood)
      if(j===24)box(0,h(j+1)+dy,t,20.39,.376,.362,oxblood,true)
    }
  }
  for(const index of [3,7,13,19,25,29]){
    const q=section(index*step)
    const {box,pillar}=frame(b,register,q.x,q.y,q.z,q.a)
    const d=q.y-1
    if(d<.62)continue
    box(0,-1.53,0,26.307,.91,2.8,stone,true)
    box(0,-d*.5-1,0,22.981,d,2.536,'#867a69',true)
    for(const s of sides)pillar(s*11.421,-d*.5-1,0,1.317,d,stone)
  }
}

export function riverBridges(roads:Link[],register:Register){
  const group=new T.Group()
  const deck=roads.find(r=>r.osm===28739006)
  const left=roads.find(r=>r.osm===262962972),right=roads.find(r=>r.osm===262962977)
  if(deck){
    const batch=new Batch()
    avellaneda(batch,deck,register)
    const bridge=new T.Group()
    bridge.name=deck.name
    batch.mount(bridge);group.add(bridge)
  }
  if(left&&right){
    const batch=new Batch()
    alsina(batch,left,right,register)
    const bridge=new T.Group()
    bridge.name=left.name
    batch.mount(bridge);group.add(bridge)
  }
  return group
}

