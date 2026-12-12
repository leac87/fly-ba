import * as T from 'three'
import {paint,random} from './shapes.ts'

// One cutout sheet for the perforated surfaces and fine finishes at 668.
// All the artwork is drawn locally, including the irregular leafy screens.
const tiles={
  lime:[0,0,1024,288], leaves:[0,300,512,256], wire:[528,300,480,256],
  shutter:[0,572,500,440], fan:[528,572,216,216], blind:[760,572,256,432],
  grille:[528,800,216,204]
}
type Tile=keyof typeof tiles

function artwork(){
  const rng=random(668)
  return paint(1024,1024,c=>{
    function tile(key:Tile,draw:(w:number,h:number)=>void){
      const [x,y,w,h]=tiles[key]
      c.save()
      c.translate(x,y)
      c.beginPath();c.rect(0,0,w,h);c.clip()
      draw(w,h)
      c.restore()
    }
    function fill(col:string,x:number,y:number,w:number,h:number){
      c.fillStyle=col;c.fillRect(x,y,w,h)
    }
    function line(col:string,width:number,x:number,y:number,u:number,v:number){
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v)
      c.lineWidth=width;c.strokeStyle=col;c.stroke()
    }
    tile('lime',(w,h)=>{
      const shade=c.createLinearGradient(0,0,0,h)
      for(const [stop,color] of [[0,'#b8a58e'],[.18,'#e4d6c3'],[.58,'#f0e6d7'],[1,'#cbbba6']] as const)
        shade.addColorStop(stop,color)
      c.fillStyle=shade;c.fillRect(0,0,w,h)
      for(let j=0;j<3500;j++)fill(j%2?'#573d3010':'#fffdf41e',w*rng(),h*rng(),1+6*rng(),2*rng()+1)
      for(let j=0;j<230;j++)fill('#53372509',w*rng(),0,2+8*rng(),h*rng()**4*.61)
    })
    tile('leaves',(w,h)=>{
      const tones=['#193e31','#295440','#417157','#517f52','#1f503d','#315f49','#709356']
      for(let i=0;i<5200;i++){
        const x=rng()*w,y=rng()*h
        if(y<rng()*11||y>h-rng()*7||x<5*rng()||x>w-rng()*6)continue
        const r=3+rng()*5
        c.beginPath();c.ellipse(x,y,r*.58,r,rng()*2-1,0,Math.PI*2)
        c.fillStyle=tones[Math.floor(tones.length*rng())];c.fill()
      }
    })
    tile('wire',(w,h)=>{
      for(let i=0;i<=40;i++)line('#758b6b',1.62,i*w/40,0,i*w/40,h)
      for(let i=0;i<=22;i++)line('#627d58',1.74,0,i*h/22,w,i*h/22)
    })
    tile('shutter',(w,h)=>{
      fill('#75685f',0,0,w,h)
      // Layered red throw-up with a chalk outline over the roller ribs.
      const tag=new Path2D('M35 88L128 116Q162 59 211 117L246 83L294 127Q335 49 371 108L451 87L392 172L463 229L347 240L319 188L298 234L258 221L282 296L440 275L352 334L386 368L238 390L202 365L84 406L144 352Q17 349 55 265L154 241L198 291L157 218L65 231L112 157Z M165 157L211 172L189 132Z')
      c.lineJoin='round'
      for(const [t,w] of [['#29232a',65],['#f6ecdd',30],['#4e2928',12]] as const){
        c.strokeStyle=t;c.lineWidth=w;c.stroke(tag)
      }
      c.fillStyle='#b9432a';c.fill(tag,'evenodd')
      for(let y=0;y<h;y+=12){
        fill('#18161775',0,y,w,2);fill('#fff5db55',0,y+2,w,1.5)
        fill('#31292232',0,y+8,w,4)
      }
    })
    tile('fan',()=>{
      c.translate(108,108)
      c.beginPath();c.arc(0,0,106,0,Math.PI*2);c.fillStyle='#525350';c.fill()
      for(let i=0;i<3;i++){
        c.rotate(Math.PI*2/3)
        c.beginPath();c.ellipse(0,-52,29,51,.41,0,Math.PI*2);c.fillStyle='#292e31';c.fill()
      }
      for(let r=22;r<108;r+=8){
        c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=3;c.strokeStyle='#a09d91';c.stroke()
      }
      for(let i=0;i<6;i++){c.rotate(Math.PI/3);line('#bbb8ab',3,0,0,0,106)}
      c.beginPath();c.arc(0,0,20,0,Math.PI*2);c.fillStyle='#dddacc';c.fill()
    })
    tile('blind',(w,h)=>{
      fill('#dad2c4',0,0,w,h)
      for(let y=0;y<h;y+=9){
        fill('#968d80',0,y,w,1.7);fill('#fff3df',0,y+2,w,1.3)
        for(let i=0;i<w;i+=10)fill('#696256',i,y,4,1.35)
      }
    })
    tile('grille',(w,h)=>{
      for(let i=-8;i<16;i++){
        line('#282321',2,i*w/8,0,(i+8)*w/8,h)
        line('#282321',2,i*w/8,h,(i+8)*w/8,0)
      }
    })
  })
}

let material:T.MeshLambertMaterial|undefined
export function saltaPanels(){
  const points:number[]=[],uv:number[]=[],indices:number[]=[]
  // Adjacent quads share UVs along the curved balcony edge.
  function panel(key:Tile,l:number,r:number,b:number,t:number,v:number,end=v,s=0,e=1){
    const [x,y,w,h]=tiles[key],i=points.length/3
    points.push(l,b,v,r,b,end,r,t,end,l,t,v)
    for(const [u,a] of [[s,1],[e,1],[e,0],[s,0]])
      uv.push((x+1+(w-2)*u)/1024,1-(y+1+(h-2)*a)/1024)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function mount(parent:T.Group,x:number,y:number,z:number,a:number){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    g.computeVertexNormals()
    material??=new T.MeshLambertMaterial({map:artwork(),side:T.DoubleSide,alphaTest:.32})
    const mesh=new T.Mesh(g,material)
    mesh.name='Salta 668 · Rejas, persianas y mallas'
    mesh.position.set(x,y,z);mesh.rotation.y=a
    mesh.userData.founded=true;mesh.userData.unique=true
    mesh.receiveShadow=true
    parent.add(mesh)
  }
  return {panel,mount}
}
