import * as T from 'three'
import {Batch,paint,random} from './shapes.ts'
import {frame,steel} from './port-kit.ts'

// Parallel service yards, fitted just inside the reclaimed dock aprons.
// Axis X runs along the edge of the basin.
const pads=[
  [1714,2186,-1976,-1781],[1391,2057,-2319,-2120],
  [924,1638,-2700,-2465],[174,1184,-3066,-2856]
]
export function terminals(group:T.Group){
  const rng=random(8822)
  const texture=paint(1024,512,c=>{
    const rect=(x:number,y:number,w:number,h:number,t:string)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
    rect(0,0,1024,512,'#928c80')
    for(let i=0;i<16;i++)for(let j=0;j<8;j++){
      const x=i*64,y=j*64
      rect(x,y,63.4,63.3,rng()<.52?'#a8a19665':'#bfbcaf7b')
      rect(x+1.2,y+.7,62,.86,'#efebd326')
    }
    for(let i=0;i<14000;i++)rect(rng()*1024,rng()*512,rng()*3+1,2,rng()<.51?'#372e2e15':'#fffad614')
    for(const y of [64,318]){
      rect(0,y,1024,73,'#484a4b33')
      for(const k of [9,13,34,52,55])rect(0,y+k,1024,2,'#302d2819')
      for(const k of [-1,72])rect(0,y+k,1024,2,'#f4cc79')
      for(let j=0;j<16;j++)rect(j*64,y+35,26,1.96,'#e8dfc9')
      for(let j=0;j<8;j++)for(const s of [-1,1]){
        rect(j*128,y+(s>0?82:-22),2,12,'#e9d2a2')
        rect(j*128,y+(s>0?82:-10),14,2,'#e9d2a2')
      }
    }
  })
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.anisotropy=4
  const mat=new T.MeshLambertMaterial({map:texture})
  const b=new Batch(),a=.045,c=Math.cos(a),s=Math.sin(a)
  for(const [left,right,top,bottom] of pads){
    const u=(left+right)*.5,v=(top+bottom)*.5,w=right-left,d=bottom-top
    const x=u*c+v*s,z=v*c-u*s
    const apron=new T.PlaneGeometry(w,d)
    const uv=apron.attributes.uv
    for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*w/103.5,uv.getY(k)*d/51.75)
    const floor=new T.Mesh(apron,mat)
    floor.rotation.set(-Math.PI/2,a,0,'YXZ')
    floor.position.set(x,.107,z)
    floor.receiveShadow=true
    group.add(floor)
    const {box}=frame(b,[],x,z,a)
    // Rail strips and warning paint at the active edge only.
    const edge=top< -2800?1:-1
    for(const q of [4,31]){
      const y=edge*(d*.5-q)
      box(0,.158,y,w-.52,.108,.544,'#575758')
      box(0,.235,y,w-.52,.052,.122,steel)
      for(let j=-w*.5+1;j<w*.5-1;j+=5.33)box(j,.18,y+.62,3.14,.084,.32,'#e6b449')
    }
  }
  b.mount(group,true,true,896,320)
}
