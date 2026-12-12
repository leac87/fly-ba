import * as T from 'three'
import {Batch} from './shapes'

const tyre='#25282c',glass='#203447',aluminium='#bac3c9',porcelain='#f2f3ed'
const engine=new T.CylinderGeometry(1,1,1,22),wheel=new T.CylinderGeometry(1,1,1,12)
// Reusable contours in aircraft axes. The forward tip is the origin in
// plan, the landing gear rests on y=0 and the tail is toward +Z.
function fuselage(){
  const shape:T.Vector2[]=[]
  const profile=[[0,0,-.52],[.19,.63,-.5],[.55,1.016,-.421],[1.14,1.379,-.277],
    [1.96,1.677,-.157],[2.61,1.797,-.055],[3.68,1.872,0],[5.14,1.912,0],[29.36,1.912,0],
    [31,1.806,.097],[33.075,1.528,.284],[34.71,1.187,.538],[36.63,.576,.973],[37.44,.251,1.131],[37.72,.027,1.16]]
  for(const [z,r] of profile)shape.push(new T.Vector2(r,z))
  const g=new T.LatheGeometry(shape,28)
  g.rotateX(Math.PI/2)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+profile[i%profile.length][2])
  g.computeVertexNormals()
  return g
}
const hull=fuselage()
type V=[number,number,number]
function skin(points:V[],axis:number,thick:number){
  const vertices:number[]=[]
  const vertex=(i:number,face:number)=>{
    const p=points[i]
    for(let k=0;k<3;k++)vertices.push(p[k]+(k===axis?thick*face:0))
  }
  for(let i=1;i+1<points.length;i++)for(const side of [-1,1]){
    vertex(0,side);vertex(side===1?i:i+1,side);vertex(side===1?i+1:i,side)
  }
  for(let i=0;i<points.length;i++){
    const j=(i+1)%points.length
    vertex(i,-1);vertex(i,1);vertex(j,1)
    vertex(j,1);vertex(j,-1);vertex(i,-1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.computeVertexNormals()
  return g
}
const skins=new T.MeshLambertMaterial({side:T.DoubleSide})
const wings=[-1,1].map(s=>({
  main:skin([[s*1.33,2.819,12.7],[s*16.97,4.229,21.08],[s*16.96,4.275,22.808],
    [s*6.551,3.085,21.1],[s*1.166,2.74,21.321]],1,.162),
  tip:skin([[s*16.831,4.06,20.998],[s*17.603,6.515,22.942],[s*17.573,6.556,23.72],[s*16.884,4.19,22.853]],0,.084),
  stabilizer:skin([[s*.47,4.748,31.788],[s*6.82,5.354,35.072],[s*6.803,5.369,36.398],[s*.34,4.792,35.573]],1,.114),
  flap:skin([[s*1.548,2.853,20.316],[s*13.511,4.095,21.459],[s*13.47,4.129,22.41],[s*1.51,2.884,21.321]],1,.091),
  windshield:skin([[s*.019,4.311,.979],[s*1.244,4.296,1.871],[s*1.66,4.196,2.983],
    [s*1.396,4.708,2.717],[s*1.016,4.825,2.168],[s*.019,4.969,1.648]],2,.04)
}))
const tail=skin([[0,4.972,27.505],[0,6.03,30.622],[0,12.347,34.25],[0,12.432,36.314],
  [0,9.009,36.459],[0,4.936,36.51]],0,.211)
const stripe=skin([[0,7.15,31.381],[0,9.441,32.682],[0,10.452,36.425],[0,9.926,36.47]],0,.229)
const marks=['#159bd1','#2559a9','#af2e69','#ffcb2d','#c54e3b']

export function airliner(b:Batch,x:number,y:number,z:number,angle:number,index:number){
  const c=Math.cos(angle),s=Math.sin(angle),color=marks[index%marks.length]
  const X=(u:number,v:number)=>x+c*u+s*v,Z=(u:number,v:number)=>z-s*u+c*v
  const box=(u:number,h:number,v:number,w:number,t:number,d:number,k:string,offset=0)=>
    b.box(X(u,v),y+h,Z(u,v),w,t,d,k,angle+offset)
  const plane=(g:T.BufferGeometry,k:string)=>b.add(g,x,y,z,1,1,1,k,angle,0,0,skins)
  b.add(hull,x,y+3.776,z,1,1,1,porcelain,angle)
  plane(tail,color)
  plane(stripe,index===3?'#292b30':'#b2dff1')
  box(0,3.109,15.91,3.735,1.03,23.75,porcelain)
  box(0,2.012,16.73,1.91,.353,18.34,color)
  for(let k=0;k<2;k++){
    const side=k?1:-1,wing=wings[k]
    plane(wing.main,'#d9deda');plane(wing.stabilizer,porcelain)
    plane(wing.flap,'#a7b0b2');plane(wing.tip,color);plane(wing.windshield,glass)
    for(let j=0;j<39;j++){
      if(j===16||j===17||j===19)continue
      const v=5.93+j*.602
      box(side*1.889,4.172,v,.062,.368,.254,glass)
    }
    for(const v of [4.61,15.79,17.317,29.939]){
      box(side*1.886,3.924,v,.059,1.724,.831,'#8e9a9e')
      box(side*1.922,3.924,v,.048,1.62,.731,porcelain)
      box(side*1.949,4.164,v,.024,.28,.23,glass)
    }
    for(let j=0;j<3;j++)box(side*(6+j*3),2.95+j*.29,20.487+j*.524,.29,.331,3.03,aluminium)
    const u=side*5.736
    box(u,2.93,14.793,.602,1.017,4.417,aluminium)
    for(const [r,d,v,k] of [[1.13,3.663,14.075,color],[1.166,.347,12.25,aluminium],
      [.993,.097,12.044,tyre],[.239,.122,11.968,aluminium],[.876,.754,16.03,darkMetal]] as const){
      b.add(engine,X(u,v),y+1.916,Z(u,v),r,d,r,k,angle,Math.PI/2)
    }
    for(const [uu,v,r] of [[2.951,18.743,.563],[.281,4.76,.373]]){
      const m=side*uu
      box(m,1.443,v,.164,2.061,.179,aluminium)
      b.add(wheel,X(m,v),y+r,Z(m,v),r,.36,r,tyre,angle,0,Math.PI/2)
      b.add(wheel,X(m,v),y+r,Z(m,v),r*.498,.381,r*.498,aluminium,angle,0,Math.PI/2)
    }
  }
}
const darkMetal='#747b7e'

