import * as T from 'three'
import {paint} from './shapes'
import {back,crossStart,front,marketPoint,outer,spans,spring,stride,vaultHeight} from './abasto'

// One draw for the whole roof. The long barrel is trimmed diagonally by
// Corrientes. Quarter circles in the two directions meet along the diagonal
// of each crossing, so the valleys have no overlapping cylinder interiors.
export function marketVaults(parent:T.Group){
  const pos:number[]=[],uv:number[]=[],colors:number[]=[],idx:number[]=[]
  const ink=new T.Color()
  const edge=(k:number,n:number)=>.5-.5*Math.cos(Math.PI*k/n)
  const vertex=(u:number,t:number,h:number,tone:string,tx:number,ty:number)=>{
    const [x,z]=marketPoint(u,t)
    pos.push(x,h,z)
    ink.set(tone)
    colors.push(ink.r,ink.g,ink.b)
    uv.push(tx,ty)
    return pos.length/3-1
  }
  // Constant coordinates sample a solid patch of the coffer texture.
  const panel=(a:number[],b:number[],tone:string)=>{
    const [u,t,h,l]=a,[v,s,j,m]=b
    const start=vertex(u,t,l,tone,0,0)
    vertex(v,s,m,tone,0,0)
    vertex(v,s,j,tone,0,0)
    vertex(u,t,h,tone,0,0)
    idx.push(start,start+1,start+2,start,start+2,start+3)
  }
  function patch(xn:number,yn:number,point:(i:number,j:number)=>number){
    const start=pos.length/3
    for(let j=0;j<=yn;j++)for(let i=0;i<=xn;i++){
      point(i,j)
      if(i&&j){
        const a=start+(xn+1)*(j-1)+i-1
        idx.push(a,a+1,a+xn+2,a,a+xn+2,a+xn+1)
      }
    }
  }
  const wall='#cfb798',shadow='#987e5c'
  const arch=(u:number,central:boolean)=>central?22.4+11.85*Math.sqrt(Math.max(0,1-(u/11.9)**2)):
    spring+7.65*Math.sqrt(Math.max(0,1-((Math.abs(u)-(Math.abs(u)<27.5?19.7:35.3))/7.8)**2))
  for(let n=0;n<5;n++){
    const start=spans[n],end=spans[n+1],central=n===2,N=central?28:16
    const across=(i:number)=>start+(end-start)*edge(i,N)
    const finish=central?back:crossStart
    const color=['#d7c49e','#c9b894','#d8c6a6','#cbb995','#dfc599'][n]
    const repeat=central?60:39
    // Narrow solid ribs occur between coffered stretches of the roof.
    const strips=central?8:5
    for(let k=0;k<strips;k++){
      for(const border of [false,true])patch(N,1,(i,j)=>{
        const u=across(i)
        const t0=front(u),d=(finish-t0)/strips
        const t=t0+d*k+(border?d-.86+j*.86:j*(d-.86))
        return vertex(u,t,arch(u,central),color,border?0:i*repeat/N,border?0:j*20)
      })
    }
    for(let i=0;i<N;i++){
      const cap=(u:number,t:number,bottom:number)=>[u,t,arch(u,central),bottom]
      const u=across(i),v=across(i+1)
      // On the front elevation only the narrow space between the stone
      // surround and the oblique shell has to be closed.
      panel(cap(u,front(u),spring-.1),cap(v,front(v),spring-.1),wall)
      if(central)panel(cap(v,back,0),cap(u,back,0),wall)
    }
    if(central)for(const u of [-11.9,11.9]){
      panel([u,front(u),22.41,spring-.1],[u,back,22.41,spring-.1],shadow)
    }
  }
  for(const e of [-1,1]){
    const u=e*43.1
    panel([u,front(u),spring,0],[u,crossStart,spring,0],wall)
    panel([u,crossStart,spring,0],[outer(e,crossStart),crossStart,spring,0],wall)
    panel([outer(e,back),back,spring,0],[e*11.9,back,spring,0],wall)
    for(let row=0;row<3;row++){
      const t0=crossStart+row*stride,N=16
      for(let col=0;col<3;col++){
        const lo=11.9+col*15.6
        const coord=(i:number,j:number)=>{
          const t=t0+stride*edge(j,N)
          const far=col===2?Math.abs(outer(e,t)):lo+15.6
          const v=lo+(far-lo)*edge(i,N)
          return [e*v,t,vaultHeight(e*v,t)]
        }
        const tone=col===2?'#d7bf98':(col+row)%2?'#d7c6a6':'#d2bd99'
        patch(N,N,(i,j)=>{
          const [v,t,h]=coord(e<0?N-i:i,j)
          return vertex(v,t,h,tone,i*34/N,j*34/N)
        })
        if(row===2)for(let i=0;i<N;i++){
          panel([...coord(i,N),spring],[...coord(i+1,N),spring],wall)
        }
        if(col===2)for(let j=0;j<N;j++){
          panel([...coord(N,j),spring-.1],[...coord(N,j+1),spring-.1],wall)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const map=paint(96,96,c=>{
    c.fillStyle='#ffffff';c.fillRect(0,0,96,96)
    c.fillStyle='#766d5c';c.fillRect(16,15,64,66)
    c.fillStyle='#9e9d8b';c.fillRect(22,23,58,58)
    c.fillStyle='#c7c8b8';c.fillRect(22,23,58,9)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true}))
  mesh.castShadow=mesh.receiveShadow=mesh.userData.unique=true
  mesh.name='Abasto · Bóvedas'
  parent.add(mesh)
}
