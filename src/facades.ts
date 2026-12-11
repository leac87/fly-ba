import * as T from 'three'
import {paint,random} from './shapes'

// Sixteen coordinated facades. Each 512px square contains 12 bays and 16 floors.
const masonry = [
  '#fff1cd','#f7d6b5','#f7f2df','#eedbc7',
  '#eee7de','#f1b996','#faf7ee','#ccdadd',
  '#87b6c5','#bbd4d8','#72a2b6','#fef8ec',
  '#de9672','#f8ddaf','#f9f1d5','#fefaf0'
]
const glass=['#32526b','#48687d','#63899b','#92acb3','#344b63','#728ca0','#a5b2b4','#4c697a']

function makeAtlas() {
  const rng=random(72)
  return paint(2048,2048,c=>{
    function rect(x:number,y:number,w:number,h:number,color:string){
      c.fillStyle=color
      c.fillRect(x,y,w,h)
    }
    masonry.forEach((wall,i)=>{
      c.save()
      c.translate(512*(i%4),512*Math.floor(i/4))
      rect(0,0,512,512,wall)
      for(let j=0;j<16;j++){
        c.save()
        c.translate(0,j*32)
        const old=i<4||i===13
        const tower=i>=8&&i<=10
        if(!tower){
          rect(0,0,512,2,'#4b3d4830')
          rect(0,31,512,1,'#ffffffc0')
        }
        if(old) for(let k=1;k<6;k++) rect(0,k*5,512,0.6,'#4d4e551b')
        for(let k=0;k<12;k++) {
          c.save()
          c.translate(k*512/12,0)
          const w=tower?42:old?16:i===6||i===11?39:31
          const h=tower?31:old?21:i===6?14:18
          const x=(512/12-w)/2,y=15-h/2
          if(!tower) {
            rect(x-2,y-1,w+4,h+3,'#ffffffa1')
            rect(x-1,y,w+2,h+1,'#514756')
          }
          const tint=glass[Math.floor(rng()*(tower?4:glass.length))]
          rect(x,y,w,h,tower?wall:tint)
          if(tower) {
            rect(x,y,w,h,i===9?'#233c5866':'#00335933')
            rect(x+1,y+1,w-2,h-3,rng()>0.65?'#e0ffff23':'#172f4b26')
            rect(x,y,w,3,'#203b5166')
          }else{
            if(rng()<0.3) rect(x,y,w,3+rng()*h*0.8,rng()<0.5?'#dad1bc':'#95a5ab')
            rect(x,y,w,3,'#14233859')
            rect(x,y,2,h,'#202f3e5e')
          }
          const piece=(old?1:2)
          for(let m=1;m<=piece;m++) rect(x+m*w/(piece+1)-0.5,y,1,h,tower?'#2a4367a8':'#e1dcc9')
          if(old) {
            rect(x,y+6,w,1,'#dfd2be')
            rect(x-4,y-3,w+8,2,'#fffaeb')
            rect(x-4,y+h+1,w+8,2,'#fff6df')
            rect(x-3,y+h+3,w+7,2,'#76544352')
            rect(2,2,3,27,'#624e3f25')
            rect(1,2,2,27,'#ffffec9b')
          }else if([4,5,12,14,15].includes(i)){
            rect(2,19,39,8,'#47536499')
            for(let l=3;l<41;l+=4) rect(l,19,1,8,'#2c4156')
            rect(2,18,39,1,'#ffffff')
            rect(0,26,43,3,'#fffbe7')
            rect(0,29,43,3,'#473a4250')
            if(rng()<0.19) rect(28,19,10,6,'#e6e2d3')
          }
          c.restore()
        }
        c.restore()
      }
      c.restore()
    })
  })
}

// Share wall geometry across an entire neighborhood. Give each wall its own bay count.
export class Walls {
  private positions:number[]=[]
  private colors:number[]=[]
  private indices:number[]=[]
  private uvs:number[]=[]
  building(x:number,z:number,w:number,d:number,h:number,style:number,r:number,tint:number) {
    const ca=Math.cos(r), sa=Math.sin(r)
    const corners=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]].map(([u,v])=>[x+u*ca+v*sa,z-u*sa+v*ca])
    const u=(style%4)/4+0.001,v=1-Math.floor(style/4)/4-0.001
    const endV=v-Math.min(16,Math.max(2,Math.round(h/3.35)))/64+0.002
    for(let i=0;i<4;i++){
      const [ax,az]=corners[i], [bx,bz]=corners[(i+1)%4]
      const base=this.positions.length/3
      this.positions.push(ax,h,az,ax,0,az,bx,0,bz,bx,h,bz)
      this.indices.push(base,base+1,base+2,base+2,base+3,base)
      const endU=u+Math.min(12,Math.max(2,Math.round((i%2===0?w:d)/3.5)))/48-0.002
      this.uvs.push(u,v,u,endV,endU,endV,endU,v)
      for(const bright of [1,0.63,0.63,1]) {
        const value=tint*bright
        this.colors.push(value,value,value)
      }
    }
  }
  mount(group:T.Group) {
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.uvs,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    geo.setIndex(this.indices)
    geo.computeVertexNormals()
    const mat=new T.MeshLambertMaterial({map:makeAtlas(),vertexColors:true})
    const mesh=new T.Mesh(geo,mat)
    mesh.castShadow=mesh.receiveShadow=true
    group.add(mesh)
  }
}

