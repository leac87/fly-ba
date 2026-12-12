import type {Solid} from './flight'
import type {Batch} from './shapes'

// OSM building outlines in the Parque Olímpico de la Juventud. The two
// widths include the drip edges. Heights and cladding bays are estimates.
// Europa, África, Asia, Oceanía and América, followed by the west annex.
export const halls=[
  [-6107.8,7370.14,.1,43.28,68.86,13.2,1],
  [-6041.83,7448.38,.089,43.84,70.1,13.2,-1],
  [-5860,7609.34,.095,43.25,98.83,14.3,-1],
  [-5787.58,7761.63,.105,42.48,72.5,12.8,-1],
  [-5925,7853.52,1.674,65.96,136.36,16.8,1],
  [-6105.81,7552.56,.091,23,80,6.21,1]
]
const steel='#8b9ba6',rim='#d8e3e5',dark='#2e4755'
function pavilion(b:Batch,solids:Solid[],[x,z,angle,w,d,height,side]:number[],id:number){
  const c=Math.cos(angle),s=Math.sin(angle)
  const X=(u:number,v:number)=>x+u*c+v*s,Z=(u:number,v:number)=>z+v*c-u*s
  const box=(u:number,y:number,v:number,width:number,h:number,depth:number,color:string,tilt=0)=>
    b.box(X(u,v),y,Z(u,v),width,h,depth,color,angle,0,tilt)
  const light=id===5?'#ded6be':'#afc9d0'
  const roof=id===5?'#b1aba2':'#a5bdc7'
  const bays=Math.round(d/6.29),step=d/bays
  solids.push({x,z,rotation:angle,w,d,h:height+1.55})
  box(0,height*.5,0,w,height,d,light)
  box(0,2.27,0,w+.22,4.5,d+.22,'#426070')
  box(0,.43,0,w+.24,.77,d+.26,steel)
  if(id<5)box(0,4.74,0,w+.28,.56,d+.28,dark)
  const slope=id===5?.021:.048
  const rise=slope*w*.25
  for(const e of [-1,1]){
    box(w*.25*e,height+rise,0,w*.5+.54,.34,d+.84,roof,-e*slope)
    box(w*.5*e,height-.13,0,.62,.61,d+.8,steel)
    for(let i=0;i<=bays;i++){
      const v=step*i-d*.5
      box(e*w/2,height/2,v,.52,height,.25,rim)
      if(i===bays)continue
      box(w*.25*e,height+rise+.195,v,w*.5+.46,.083,.111,'#b8ccd1',-e*slope)
      if(id<5)box(e*w/2,2.46,v+step/2,.34,3.82,.093,'#89a1aa')
    }
    const count=Math.round(w/6)
    for(let i=0;i<=count;i++)box(w*(i/count-.5),height/2,e*d*.5,.28,height,.41,rim)
    if(id===5)continue
    for(const h of [7.23,10.1]){
      box(e*w*.5,h,0,.27,.121,d,rim)
      box(0,h,e*d*.5,w,.121,.26,rim)
    }
    for(let j=1;j<bays;j+=3){
      box(e*w*.071,height+rise*1.74+.24,step*j-d/2,1.77,.46,2.18,'#718c9a')
      box(e*w*.071,height+rise*1.74+.52,step*j-d/2,1.84,.105,2.27,rim)
    }
  }
  box(0,height+2*rise,0,.81,.37,d+.79,'#7b9ca9')
  const gate=side*w*.5
  box(gate+side*1.62,4.42,0,3.86,.28,15.33,rim)
  box(gate+side*.19,2.18,0,.52,4.26,12.12,dark)
  for(let j=-3;j<=3;j++){
    box(gate+side*.47,1.91,j*1.56,.08,3.34,1.47,'#678894')
    box(gate+side*.58,1.45,j*1.56+.56,.049,.67,.061,rim)
  }
  box(gate+side*1.82,.194,0,3.69,.154,15.65,'#c9c6b9')
}

// Paired roof edges reduced to a centreline for the open galleries.
const galleries=[
  [[-6052.44,7608],[-6031.77,7824.63],[-5809.26,7802.84],[-5853.79,7353.34]],
  [[-6066.01,7482.4],[-6079.85,7337.1],[-5857.19,7315.36],[-5856.09,7327.68]]
]
function arcade(b:Batch,solids:Solid[],x:number,z:number,u:number,v:number){
  const d=Math.hypot(u-x,v-z),c=(v-z)/d,s=(u-x)/d
  const rotation=Math.atan2(s,c)
  const n=Math.ceil(d/6.2),step=d/n
  for(let j=0;j<n;j++){
    const mid=step*(j+.5),X=x+s*mid,Z=z+c*mid
    b.box(X,4.41,Z,4.66,.236,step+.12,'#98aab0',rotation)
    b.box(X,.198,Z,4.77,.208,step+.09,'#c9c6bc',rotation)
    b.box(X,4.214,Z,.134,.12,step*.6,'#f9f1d9',rotation)
    for(const off of [-2.19,2.19]){
      b.box(X+c*off,4.21,Z-s*off,.145,.69,step+.09,rim,rotation)
      b.box(x+s*j*step+c*off,2.19,z+c*j*step-s*off,.184,4.28,.184,dark,rotation)
    }
  }
  solids.push({x:(x+u)/2,z:(z+v)/2,rotation,w:4.66,d,minY:3.93,h:4.57})
}
export function youthPark(b:Batch,solids:Solid[]){
  halls.forEach((row,i)=>pavilion(b,solids,row,i))
  for(const path of galleries)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    arcade(b,solids,x,z,u,v)
  }
}
