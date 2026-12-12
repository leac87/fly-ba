import type {Batch} from './shapes'
import type {Sheet} from './ground'
import type {Area} from './atlas'

type Ring=number[]
type Track=[number,number,number,Ring,Ring,Ring?]
type Course=[number[][],[number,Ring,...Ring[]][]]
export type PlayingFields={
  tracks:Track[]
  events:Record<number,[number,number]>
  golf:Record<number,Course>
  crowns:Record<string,number[][]>
  exclude:Record<string,number[][]>
}
const finishes=['#c95443','#b86050','#5bb8da','#397ea3','#c2a473','#639889','#b08b6f','#c7a375','#67853f','#c1a07b']
const chalk='#fff4dd'
type Point=[number,number]
function points(row:number[],scale=.25){
  const pts:Point[]=[]
  for(let i=0;i<row.length;i+=2)pts.push([row[i]*scale,row[i+1]*scale])
  return pts
}
function offsetLoop(ring:Ring){
  const p=points(ring)
  let area=0
  for(let j=0;j<p.length;j++){
    const [x,z]=p[j],[u,v]=p[(j+1)%p.length]
    area+=x*v-z*u
  }
  // Keep the infield to the left as the runner approaches the finish.
  if(area>0)p.reverse()
  const normals=p.map(([x,z],j)=>{
    const [u,v]=p[(j+1)%p.length]
    const len=Math.hypot(u-x,v-z)
    return [(z-v)/len,(u-x)/len]
  })
  return p.map(([x,z],j)=>{
    const [a,b]=normals[j],[c,d]=normals[(j+p.length-1)%p.length]
    const scale=1/Math.max(1+a*c+b*d,.35)
    return (dist:number):Point=>[x+(a+c)*scale*dist,z+(b+d)*scale*dist]
  })
}

function belt(s:Sheet,loop:ReturnType<typeof offsetLoop>,dist:number,w:number,h:number,tint:string){
  let prev=loop.at(-1)!(dist)
  for(const at of loop){
    const p=at(dist)
    s.strip(...prev,...p,w,h,tint)
    prev=p
  }
}

// Stencil numbers at the finish. The entire grid is oriented relative to a
// surveyed straight so the markings land on the actual tartan.
const segments=[[0,0,1,0],[1,0,1,1],[1,1,1,2],[0,2,1,2],[0,1,0,2],[0,0,0,1],[0,1,1,1]]
const digits=[0,6,91,79,102,109,125,7,127]
function finish(s:Sheet,inner:Ring,lanes:number,width:number){
  const loop=offsetLoop(inner)
  let best=0,len=0
  for(let i=0;i<loop.length;i++){
    const [x,z]=loop[i](0),[u,v]=loop[(i+1)%loop.length](0)
    const d=Math.hypot(x-u,z-v)
    if(d>len){len=d;best=i}
  }
  const [x,z]=loop[best](0),[u,v]=loop[(best+1)%loop.length](0)
  const dx=(u-x)/len,dz=(v-z)/len,lane=width/lanes
  const at=(d:number,l:number):Point=>[u-(3+d)*dx-l*dz,v-(3+d)*dz+l*dx]
  const line=(a:number,b:number,c:number,d:number,w=.074,tint=chalk)=>
    s.strip(...at(a,b),...at(c,d),w,.389,tint)
  line(0,0,0,width,.138)
  line(len-6,0,len-6,width,.099)
  for(let j=0;j<=lanes;j++){
    belt(s,loop,.095+(width-.15)*j/lanes,j===0||j===lanes?.117:.078,.369,chalk)
    if(j===lanes)continue
    const m=(j+.5)*lane
    segments.forEach(([a,b,c,d],i)=>{
      if((digits[j+1]>>i)&1)line(1.24+b*.66,m+(a-.5)*.47,1.24+d*.66,m+(c-.5)*.47,.096)
    })
    // Colored handover marks and staggered starting boxes.
    const stagger=4+j*2*Math.PI*lane
    if(stagger<len-7)line(stagger,j*lane,stagger,(j+1)*lane,.1)
    for(let t=11;t<len-5;t+=10){
      line(t,m-.15,t,m+.15,.115,t%20===1?'#ffe462':'#205375')
    }
  }
}
function rails(b:Batch,ring:Ring,inner:boolean){
  const p=points(ring)
  for(let i=0;i<p.length;i++){
    const [x,z]=p[i],[u,v]=p[(i+1)%p.length]
    const len=Math.hypot(u-x,v-z)
    if(len<.25)continue
    const a=Math.atan2(z-v,u-x)
    b.box((x+u)*.5,1.57,(z+v)*.5,len+.08,.154,.141,chalk,a)
    const n=Math.ceil(len/5.16)
    for(let j=0;j<n;j++)b.box(x+(u-x)*j/n,.95,z+(v-z)*j/n,.102,1.19,.117,inner?'#bfbfb1':chalk,a)
  }
}
function running(s:Sheet,b:Batch,[kind,lanes,cm,outer,inner,grass]:Track){
  const tint=finishes[kind]
  if(kind>=7){
    if(kind===7){
      s.polygon(outer,.212,'#849c59',.25)
      rails(b,inner,true)
      rails(b,outer,false)
    }
    s.polygon(outer,.294,tint,.25,kind===8?7:2,[inner])
    const loop=offsetLoop(inner)
    belt(s,loop,.38,.63,.317,kind===8?'#73934d':'#b19373')
    if(kind===7){
      belt(s,loop,5.3,1.7,.312,'#c19b71')
      belt(s,loop,12.9,2.04,.312,'#c59f76')
    }
    return
  }
  s.polygon(outer,.297,tint,.25,0,[inner])
  if(grass)s.polygon(inner,.283,tint,.25,0,[grass])
  s.polygon(grass??inner,.267,kind===3?'#a4a357':'#86a956',.25,7)
  if(lanes)finish(s,inner,lanes,cm*.01)
  else{
    belt(s,offsetLoop(inner),.24,.44,.318,kind===5?'#c8d9be':'#ae8f6c')
    belt(s,offsetLoop(outer),-.28,.5,.317,kind===5?'#8ec0ac':'#b59778')
  }
}
function event(s:Sheet,b:Batch,ring:number[],tone:number,kind:number){
  const c=finishes[tone]
  const surface=['#c8bca5',c,tone===2?'#3e8fc3':'#537d9c','#e9cc8e',c,'#829f54',c][kind]
  s.polygon(ring,[.345,.311,.347,.34,.302,.279,.304][kind],surface,.5,kind===5?2:0)
  if(kind===1||kind===3){
    const p=points(ring,.5)
    for(let i=0;i<p.length;i++)s.strip(...p[i],...p[(i+1)%p.length],kind===3?.23:.103,.357,kind===3?'#be9e74':chalk)
  }
  if(kind===6){
    const [[x,z],[u,v],[m,n],[a,c]]=points(ring,.5)
    for(let j=0;j<=8;j++){
      const t=j/8
      s.strip(x+(a-x)*t,z+(c-z)*t,u+(m-u)*t,v+(n-v)*t,.081,.352,chalk)
    }
    for(const t of [.106,.873])s.strip(x+(u-x)*t,z+(v-z)*t,a+(m-a)*t,c+(n-c)*t,.13,.354,chalk)
  }
  if(kind===2){
    const p=points(ring,.5)
    const x=p.reduce((sum,a)=>sum+a[0],0)/p.length,z=p.reduce((sum,a)=>sum+a[1],0)/p.length
    const [u,v]=p.reduce((edge,t,i)=>{
      const [x,z]=p[(i+1)%p.length]
      return Math.hypot(t[0]-x,t[1]-z)>Math.hypot(...edge)?[x-t[0],z-t[1]]:edge
    },[0,0])
    const a=Math.atan2(-v,u),co=Math.cos(a),sn=Math.sin(a)
    b.box(x,.631,z,6.61,.558,4.88,'#324c74',a)
    for(let i=-1;i<=1;i++)
      b.box(x+i*2.17*co,.985,z-i*2.17*sn,2.12,.172,4.76,tone===2?'#389bc7':'#4c7ca9',a)
    for(const e of [-1,1])b.column(x+e*2.57*sn,2.825,z+e*2.57*co,.049,5.1,'#afb5b1')
  }
}

// The bright runoff around Parque Olímpico's two water-based hockey pitches
// is particularly recognizable from the air.
function hockey(s:Sheet,b:Batch,ring:number[]){
  const p=points(ring,.5)
  const [x,z]=p[0],[u,v]=p[1],[a,c]=p[3]
  const w=Math.hypot(x-u,z-v),d=Math.hypot(x-a,z-c)
  const dx=(u-x)/w,dz=(v-z)/d,angle=Math.atan2(-dz,dx)
  const at=(h:number,l:number):Point=>[x+dx*(h+w/2)-dz*(l+d/2),z+dz*(h+w/2)+dx*(l+d/2)]
  const line=(h:number,l:number,H:number,L:number,wide=.193)=>
    s.strip(...at(h,l),...at(H,L),wide,.384,'#f1ecda')
  s.strip(...at(0,-d/2-4.6),...at(0,d/2+4.6),w+7,.306,'#cd3d84',0)
  s.strip(...at(0,-d/2),...at(0,d/2),w,.345,'#19518d',0)
  line(-w/2,0,w/2,0)
  for(const side of [-1,1]){
    const end=d/2*side
    line(-w/2,end,w/2,end)
    line(-w/2,end*.5,w/2,end*.5)
    line(-1.83,end-side*14.63,1.83,end-side*14.63)
    line(-.15,end-side*6.4,.15,end-side*6.4,.335)
    for(const e of [-1,1]){
      if(side===1)line(e*w/2,-d/2,e*w/2,d/2)
      for(const r of [14.63,19.63]){
        for(let i=0;i<32;i++){
          if(r>16&&i%2)continue
          const t=i*Math.PI/64,q=(i+1)*Math.PI/64
          line(e*(1.83+r*Math.sin(t)),end-side*r*Math.cos(t),e*(1.83+r*Math.sin(q)),end-side*r*Math.cos(q),.129)
        }
      }
      const [X,Z]=at(e*1.83,end)
      b.box(X,1.43,Z,.1,2.22,.13,chalk,angle)
      const [U,V]=at(e*1.83,end+side*.64)
      b.box(U,.611,V,.091,.55,1.27,'#202e45',angle)
    }
    const [X,Z]=at(0,end),[U,V]=at(0,end+side*1.27)
    b.box(X,2.54,Z,3.79,.126,.118,chalk,angle)
    b.box(U,.604,V,3.74,.556,.101,'#212d3c',angle)
    for(let h=.95;h<2.2;h+=.188)b.box(U,h,V,3.67,.034,.035,'#b3cad1',angle)
  }
}
function links(s:Sheet,b:Batch,[pins,surfaces]:Course){
  for(const [kind,ring,...holes] of surfaces){
    const height=[.234,.255,.257,.268][kind]
    s.polygon(ring,height,['#82ad55','#a5c769','#8fbc57','#e1c385'][kind],.25,kind===3?2:7,holes)
    if(!kind)continue
    const p=points(ring)
    for(let i=0;i<p.length;i++)s.strip(...p[i],...p[(i+1)%p.length],kind===2?.22:.62,height+.009,
      ['','#7c9e48','#78a032','#a6965c'][kind])
  }
  for(const [u,v] of pins){
    const x=u/4,z=v/4
    b.column(x,.294,z,.129,.052,'#493e31')
    b.column(x,1.438,z,.031,2.32,'#f2eece')
    for(let j=0;j<3;j++)b.column(x,.58+j*.5,z,.034,.25,'#343938')
    for(let j=0;j<7;j++)b.box(x+.057+j*.102,2.39+.023*Math.sin(j),z+Math.sin(j)*.044,.122,.417-.045*j,.036,
      j%2?'#ce372d':'#ea4b34',-.38*Math.cos(j))
  }
}

export function playfields(fields:PlayingFields,areas:Area[],batch:Batch,sheet:(x:number,z:number)=>Sheet){
  for(const r of fields.tracks)running(sheet(r[3][0]/4,r[3][1]/4),batch,r)
  for(const [idx,row] of Object.entries(fields.golf)){
    const [,,,x,z]=areas[+idx]
    links(sheet(x/2,z/2),batch,row)
  }
  for(const [idx,[tone,kind]] of Object.entries(fields.events)){
    const [,,,...p]=areas[+idx]
    event(sheet(p[0]/2,p[1]/2),batch,p,tone,kind)
  }
  for(const idx of [1431,1432]){
    const [,sport,,...p]=areas[idx]
    if(sport==='field_hockey'&&p.length===8)hockey(sheet(p[0]/2,p[1]/2),batch,p)
  }
}
