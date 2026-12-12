import * as T from 'three'
import type {Solid} from './flight'
import {paint,random,Batch} from './shapes.ts'
import {cargoHull} from './port-ships.ts'
import {both,frame,ivory,ink,steel} from './port-kit.ts'
import type {Port} from './estuary.ts'

const rot=.045,c=Math.cos(rot),s=Math.sin(rot)
const colours=['#948c79','#bb553a','#803e34','#31556e','#387568','#cc9845','#dbdacf','#68747c']
function ribbed(){
  // One shared sheet for the corrugated roof, sides and locking bars.
  const map=paint(768,512,ctx=>{
    function box(x:number,y:number,w:number,h:number,t:string){
      ctx.fillStyle=t;ctx.fillRect(x,y,w,h)
    }
    const rng=random(3781)
    box(0,0,768,512,'#dddcd6')
    for(const y of [0,160]){
      for(let x=15;x<755;x+=16){
        box(x,y+6,8,143,'#bcbcb9');box(x,y+6,2.5,143,'#979893')
        box(x+8,y+6,3,143,'#fbfbf7')
      }
      for(const h of [y,y+149]){
        box(0,h,768,11,'#99999a');box(0,h,768,4,'#ebece9')
        for(const v of [1,754])box(v,h,12,10,'#797976')
      }
      if(!y){
        box(32,21,63,10,'#f6f7f3')
        for(let k=0;k<4;k++)box(32,37+6*k,24+rng()*22,3,'#eeeeeb')
        for(let k=0;k<8;k++)box(706,17+k*6,34*rng(),3.41,'#fafcf6')
        box(711,101,19,21,'#e9e0bb')
      }
    }
    for(let x=0;x<192;x+=96){
      box(x,320,95,192,'#8e8b8a');box(x+6,328,84,178,'#d4d3cd')
      for(let y=334;y<502;y+=24){
        box(x+8,y,80,13,'#b1afac');box(x+8,y+13,80,3,'#f7f7f2')
      }
      for(const u of [x+15,x+74]){
        box(u,326,8,183,'#797978');box(u+3,327,3,181,'#faf9f6')
        for(const v of [349,409,463])box(u-5,v,18,7,'#929793')
        box(u-7,443,23,5,'#fcfcf5')
      }
    }
    for(let i=0;i<3400;i++)box(rng()*768,rng()*512,1+rng()*7,rng()*2,'#302c291a')
  })
  map.anisotropy=4
  const material=new T.MeshLambertMaterial({map})
  const box=new T.BoxGeometry()
  const uv=box.attributes.uv
  for(let i=0;i<24;i++){
    const [x,y,w,h]=i<8?[2,322,188,188]:i<16?[2,162,764,156]:[2,2,764,156]
    uv.setXY(i,(x+uv.getX(i)*w)/768,1-(y+(1-uv.getY(i))*h)/512)
  }
  return {box,material}
}

// Centres of three long berths visible on the 2017 orthophoto. Vessel
// outlines, tier counts, cargo and superstructures are illustrative.
export const berths=[
  [1849,-2343,273,33],[1088,-2833,248,28],[1955,-2002,204,31]
]
export function freight(group:T.Group,solids:Solid[],port:Port){
  const {box:crate,material}=ribbed()
  const b=new Batch(),rng=random(4631)
  const X=(u:number,v:number)=>u*c+v*s,Z=(u:number,v:number)=>v*c-u*s
  function stack(u:number,v:number,y:number,n:number,colour:number){
    for(let i=0;i<n;i++){
      const tint=i===n-1?colour:1+Math.floor(rng()*7)
      b.add(crate,X(u,v),y+i*2.56+1.29,Z(u,v),12.13,2.54,2.42,colours[tint],rot,0,0,material)
    }
  }
  const obstacles=new Map<number,number[][]>()
  for(let j=0;j<port.yards.length;j+=3){
    const u=port.yards[j]*.1,v=port.yards[j+1]*.1,n=port.yards[j+2]&7
    stack(u,v,.167,n,port.yards[j+2]>>3)
    const key=port.yards[j]*8+n
    if(!obstacles.has(key))obstacles.set(key,[])
    obstacles.get(key)!.push([u,v,n])
  }
  // Merge equal-height neighbours only. Leave the service alleys clear.
  for(const entries of obstacles.values()){
    entries.sort((a,b)=>a[1]-b[1])
    for(let i=0;i<entries.length;i++){
      const [u,v,n]=entries[i]
      while(i+1<entries.length&&entries[i+1][1]-entries[i][1]<2.78)i++
      const centre=(v+entries[i][1])*.5
      solids.push({x:X(u,centre),z:Z(u,centre),w:12.13,d:2.42+entries[i][1]-v,h:n*2.56+.167,rotation:rot})
    }
  }
  for(const [u,v,length,width] of berths){
    const x=X(u,v),z=Z(u,v)
    cargoHull(b,x,z,rot-Math.PI*.5,width,length)
    const {box,pole,beam,body}=frame(b,solids,x,z,rot)
    body(0,0,length*.867,width*.949,12)
    const rows=Math.floor(length*.699/12.55)
    const high=length>250?5:4
    for(let j=0;j<rows;j++){
      const at=j*12.55-length*.306
      const count=Math.floor((width-(at>length*.21?7:2))/2.6)
      const base=high-Math.floor(rng()*3)
      for(let k=0;k<count;k++){
        const across=2.578*(k+.5-count*.5)
        stack(u+at,v+across,11.4,base+(rng()<.5?1:0),1+Math.floor(rng()*7))
      }
      body(at,0,12.13,count*2.57,11.4+(base+1)*2.56)
    }
    const aft=-length*.388
    for(let j=0;j<6;j++){
      box(aft,13+j*3.13,0,17.11,3.12,width*.71,ivory)
      for(const side of both)for(let k=0;k<5;k++)box(aft-6.48+k*3.15,13.52+j*3.13,side*width*.358,1.441,1.21,.21,ink)
    }
    box(aft+2,32.13,0,14,2.62,width*.97,'#315164')
    box(aft+2,33.761,0,14.86,.737,width,ivory)
    box(aft-5,33.69,0,6.48,7.54,7.1,'#8b3c30')
    box(aft-5,37.74,0,6.54,1.48,7.19,ink)
    pole(aft+3,39,0,.413,10.67,ivory)
    box(aft+3,42,0,.416,.51,9,steel)
    body(aft,0,17,width*.92,35)
    for(const side of both){
      const f=width*.406*side
      beam([length*.43,12,f*.34],[length*.494,12.97,0],.36,ivory)
      box(aft,24.16,f,8.43,2.63,2.29,'#db6736')
    }
  }
  b.mount(group,true,true,896,320)
}
