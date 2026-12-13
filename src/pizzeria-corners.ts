import type {Batch} from './shapes.ts'
import type {Displays,Finish} from './displays.ts'

// The shop survey stores one principal sign per listing. Wrap the shop onto
// these adjoining parcel edges without inventing a second door or address.
// x, z, outward heading, fitted span. Same origin as the tile front rows.
export const pizzaCorners:Record<number,number[][]>={
  32675:[[-11739.118,471.517,2.968,5.68]],
  8847:[[-13073.993,373.999,1.477,5.782],[-13076.73,367.911,2.341,8.468]],
  41439:[[-10966.5,-30.25,2.936,3.031]]
}
export function pizzaReturn(lot:string,x:number,z:number){
  return lot==='87-090A-009B'&&x===-11739&&z===471.5||
    lot==='89-043A-001'&&x===-13076.75&&z===368||
    lot==='81-071-001D'&&x===-10966.5&&z===-30.25
}


// Join offset edges on the chamfer. The cladding and canopy project by
// different amounts, so connecting just the cadastral endpoints leaves
// slivers of sky between the two boards when seen along Beiró.
function turn(b:Batch,from:number[],to:number[]){
  const [x,z,a,w]=from,[u,v,t,span]=to
  return (y:number,h:number,reach:number,depth:number,mat:string)=>{
    const f=reach-depth/2
    const left=x+Math.cos(a)*w/2+Math.sin(a)*f,front=z-Math.sin(a)*w/2+Math.cos(a)*f
    const right=u-Math.cos(t)*span/2+Math.sin(t)*f,back=v+Math.sin(t)*span/2+Math.cos(t)*f
    b.box((left+right)*.5,y,(front+back)*.5,Math.hypot(left-right,front-back)+.118,h,depth,mat,
      Math.atan2(front-back,right-left))
  }
}
export function pizzaCornersAt(site:number,b:Batch,panes?:Displays,low=false){
  const parts=pizzaCorners[site]
  if(!parts)return
  const plaza=site===8847,orange=site===41439
  const wall=plaza?'#63544c':orange?'#e14e2c':'#e1b7a3',frame=plaza?'#473830':orange?'#2a2625':'#61382e'
  for(const [index,[x,z,a,w]] of parts.entries()){
    const dx=Math.cos(a),dz=-Math.sin(a)
    const box=(u:number,y:number,v:number,W:number,h:number,d:number,t:string,rx=0)=>
      b.box(x+u*dx-v*dz,y,z+u*dz+v*dx,W,h,d,t,a,rx)
    function glass(u:number,y:number,v:number,W:number,h:number,k:Finish){
      panes?.add(x+u*dx-v*dz,y,z+u*dz+v*dx,a,W,h,low?'comedor':k)
    }
    const n=orange?1:plaza?index?4:2:2,bay=w/n
    const levels=plaza?2:1
    box(0,1.47*levels,.073,w+.112,levels*2.9,.259,wall)
    for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
      const u=bay*(i+.5)-w*.5,y=j?4.04:1.53
      const span=bay-(orange?.58:.178),h=j?2.49:2.13
      box(u,y,.272,span+.099,h+.108,.196,frame)
      glass(u,y,.382,span,h,(['pizza-copas','pizza-puerta','pizza-salon','pizza-verde'] as const)[(i+2*j+index)%4])
      box(u,y+.463,.43,span,.06,.101,frame)
      if(!low)box(u,y,.423,.052,h,.115,frame)
      box(u,y-h*.5,.416,span+.152,.102,.266,plaza?'#b5a696':frame)
      if(orange){
        for(const dir of [-1,1])for(let brick=0;brick<11;brick++){
          box(u+dir*(span*.5+.087),.472+brick*.198,.341,brick%2?.201:.342,.094,.143,frame)
        }
      }
    }
    if(plaza){
      const join=turn(b,index?parts[index-1]:[-13078,379.5,.573,9.02],parts[index])
      join(2.738,5.238,.501,.493,frame)
      join(2.821,.376,.943,.593,'#564d49')
      join(2.879,.053,.989,.127,'#c7bab3')
      join(5.409,.192,1.272,.724,'#a38b79')
      join(5.942,.983,.546,.568,'#c0252b')
      for(const h of [5.47,6.42])join(h,.076,.564,.311,'#e6d8c7')
      box(0,2.819,.486,w+.094,.386,.804,'#564d49')
      box(0,2.873,.916,w+.107,.048,.084,'#c7bab3')
      box(0,5.944,.121,w+.116,1.001,.755,'#c0252b')
      for(const h of [5.47,6.42])box(0,h,.476,w+.124,.069,.157,'#e6d8c7')
      box(0,5.403,.652,w+.219,.185,1.19,'#a38b79')
    }else if(orange){
      box(0,2.983,.226,w,.731,.413,wall)
      box(0,3.31,.464,w,.098,.181,frame)
      box(0,.289,.347,w,.308,.278,frame)
      box(0,3.537,.391,w,.143,.839,'#e9e2cd')
    }else{
      const join=turn(b,parts[0],[-11745.25,473,-2.59,7.52])
      join(1.424,2.609,.411,.35,'#ddae9c')
      join(2.714,.109,1.909,1.541,'#bc7b59')
      join(2.609,.255,1.976,.184,'#bd7856')
      join(3.248,1.133,.307,.311,'#e2c8b6')
      join(3.845,.126,.477,.327,'#fbefdb')
      box(0,3.219,.103,w+.118,1.182,.361,'#e2c8b6')
      box(0,3.846,.237,w+.127,.117,.461,'#fbefdb')
      box(0,2.721,1.124,w+.566,.1,1.576,'#bc7b59',.023)
      box(0,2.594,1.915,w+.582,.247,.07,'#bd7856')
      box(-w*.471,1.392,1.817,.059,2.52,.063,'#373736')
    }
  }
}
