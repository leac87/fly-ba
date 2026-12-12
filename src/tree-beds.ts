import {inPark,bedLevel,trunkRadius,treeFamily} from './tree-forms.ts'

// Fit an opening to the tree's final position, after the bank, shop and
// street-sign clearance passes. Only the street census is eligible.
export type TreeBed={x:number;z:number;dx:number;dz:number;w:number;d:number;variant:number;level:number}
type Patch={ring:number[];dx:number;dz:number}

function contains(p:number[],x:number,z:number){
  let odd=false
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[j+1]>z)!==(p[i+1]>z)&&x<(p[i]-p[j])*(z-p[j+1])/(p[i+1]-p[j+1])+p[j])odd=!odd
  }
  return odd
}

export function fitTreeBeds(walks:number[][],trees:number[][],emit:(bed:TreeBed)=>void,drains:import('./inlets.ts').Inlet[]=[]){
  if(!trees.length||!walks.length)return
  const buckets=new Map<number,Patch[]>()
  // Coordinates stay in survey decimetres until the four corners fit.
  const bucket=(x:number,z:number)=>Math.floor(x/100)*8192+Math.floor(z/100)
  for(const ring of walks){
    let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
    let dx=0,dz=0,longest=0
    for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
      const x=ring[i],z=ring[i+1]
      x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z,z0);z1=Math.max(z,z1)
      const a=x-ring[j],b=z-ring[j+1],l=a*a+b*b
      if(l>longest){longest=l;dx=a;dz=b}
    }
    if(longest<100)continue
    const len=Math.sqrt(longest)
    const patch={ring,dx:dx/len,dz:dz/len}
    for(let i=Math.floor(x0/100);i<=Math.floor(x1/100);i++)for(let j=Math.floor(z0/100);j<=Math.floor(z1/100);j++){
      const key=8192*i+j,row=buckets.get(key)
      if(row)row.push(patch)
      else buckets.set(key,[patch])
    }
  }
  const fitted=new Map<number,TreeBed[]>()
  for(const [u,v,height,type,,profile=0] of trees){
    if(inPark(profile))continue
    const sx=u*5,sz=v*5
    const nearby=buckets.get(bucket(sx,sz))
    if(!nearby)continue
    const patch=nearby.find(q=>contains(q.ring,sx,sz))
    if(!patch)continue
    const {dx,dz,ring}=patch
    const seed=Math.abs(Math.round(u*31+v*71))
    const radius=(treeFamily(type,profile)===12?12.5:10)*trunkRadius(height,type,profile)
    const half=Math.min(10.2,4.86+radius*.91)
    const level=bedLevel(profile)
    const variant=type===1?4:seed%13===2&&radius<1.73&&level<2?5:seed%4
    // Reduce the cross-street dimension first. A tree closer to the
    // kerb than to the wall may need an asymmetric opening.
    for(const scale of [1,.81,.67]){
      const a=Math.max(radius+1.11,half*Math.max(.8,scale)),b=Math.max(radius+1.11,half*scale*.898)
      let cx=sx,cz=sz
      const fits=()=>{
        for(const t of [-a,0,a])for(const s of [-b,b])
          if(!contains(ring,cx+dx*t-dz*s,cz+dz*t+dx*s))return false
        return true
      }
      if(!fits()){
        const shift=b-radius-1.07
        if(shift<=0||variant===5)continue
        cx=sx-dz*shift;cz=sz+dx*shift
        if(!fits()){
          cx=sx+dz*shift;cz=sz-dx*shift
          if(!fits())continue
        }
      }
      // Keep two close stems from receiving overlapping border stones.
      const i=Math.floor(cx/20),j=Math.floor(cz/20)
      const x=cx*.1,z=cz*.1,w=a*.2,d=b*.2
      let overlaps=false
      for(let m=i-1;m<=i+1;m++)for(let n=j-1;n<=j+1;n++){
        const others=fitted.get(m*32768+n)
        if(others?.some(p=>Math.abs(dx*(x-p.x)+dz*(z-p.z))<(w+p.w)*.5+.05&&
          Math.abs(dz*(x-p.x)-dx*(z-p.z))<(d+p.d)*.5+.05))overlaps=true
      }
      if(overlaps)continue
      if(drains.some(([a,b,yaw])=>{
        const rx=x-a*.01,rz=z-b*.01
        if(Math.abs(rx)+Math.abs(rz)>3.25)return false
        const co=Math.cos(yaw*.001),si=Math.sin(yaw*.001)
        return Math.abs(rx*co-rz*si)<.88+w*.55&&Math.abs(rx*si+rz*co)<.57+d*.55
      }))continue
      const bed={x,z,dx,dz,w,d,variant,level}
      const key=i*32768+j,group=fitted.get(key)
      if(group)group.push(bed)
      else fitted.set(key,[bed])
      emit(bed)
      break
    }
  }
}

// Six variations share one texture. Keep a plaster rim, a darker inner
// bevel and small-scale soil grain at walking height. No imported imagery.
export function treeBedArt(c:CanvasRenderingContext2D,rng:()=>number){
  const stone=['#aba293','#a0998d','#aba596','#a19887','#a99a87','#686459']
  const soil=['#695340','#64523e','#795b42','#64593c','#604b3d','#393631']
  for(let i=0;i<6;i++){
    c.save()
    c.translate(i%3*256,Math.floor(i/3)*256)
    function box(x:number,y:number,w:number,h:number,co:string){c.fillStyle=co;c.fillRect(x,y,w,h)}
    box(0,0,256,256,'#675f52')
    box(4,4,248,248,stone[i])
    box(5,4,247,2,'#fff5d05f')
    box(4,4,2,248,'#fff9da6f')
    for(const x of [15,240])for(const y of [0,238])box(x,y,2,18,'#3c342c89')
    box(16,17,224,222,'#514434')
    box(17,20,221,218,soil[i])
    if(i===5){
      // A slatted cover around a younger trunk.
      for(let k=17;k<238;k+=9){
        box(17,k,222,5,'#706e65');box(17,k,222,1,'#a79d89')
        box(k,17,1,222,'#8a8270')
      }
      for(const x of [71,126,186])box(x,17,4,221,'#797364')
      for(const [r,t] of [[65,'#938776'],[58,'#3b352c']] as const){
        c.fillStyle=t;c.beginPath();c.arc(128,128,r,0,Math.PI*2);c.fill()
      }
    }else{
      for(let j=0;j<960;j++){
        const x=22+209*rng(),y=22+rng()*209,w=1+rng()*6
        box(x,y,w,w*.58,rng()<.43?'#29181158':'#cfaa772f')
      }
      for(let j=0;j<7;j++){
        c.save();c.translate(128,128);c.rotate(j*.897+.43*rng())
        c.beginPath();c.moveTo(0,-12);c.lineTo(66,-5);c.lineTo(78+27*rng(),3)
        c.lineTo(66,0);c.lineTo(0,10);c.closePath()
        c.fillStyle='#3729197d';c.fill();c.restore()
      }
      const leaves=['#af9945','#8d8539','#797339','#8b5729','#a58041','#605f28']
      for(let j=0;j<(i===3?359:i===4?175:73);j++){
        const x=25+206*rng(),y=25+206*rng(),size=2+rng()*4
        c.fillStyle=i===4&&rng()<.67?'#9771b2':leaves[Math.floor(rng()*6)]
        c.beginPath();c.ellipse(x,y,size,size*.44,rng()*3.14,0,Math.PI*2);c.fill()
      }
      const g=c.createRadialGradient(128,128,17,128,128,116)
      g.addColorStop(0,'#180e09d4');g.addColorStop(.85,'#190e0624');g.addColorStop(1,'#190f0a47')
      c.fillStyle=g;c.fillRect(17,19,221,218)
    }
    for(let k=0;k<1600;k++)box(2+rng()*251,2+rng()*251,1.5,1.5,rng()<.5?'#22161040':'#fcecd442')
    c.restore()
  }
}
