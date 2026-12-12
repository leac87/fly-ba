import type {ElevationGrid} from './terrain.ts'

interface Sheet {
  points:number[]
  faces:number[]
  uv:number[]
  colors:number[]
  finish:number[]
}

// The vertex shader samples terrain at the corners of each triangle. A long
// chord can cut through a sidewalk on a convex street, or cover a stream
// underneath a bridge. Split only where needed, after the tunnel cut pass.
// Decide per edge so both adjacent triangles acquire the same boundary.
export function refineGrade(sheet:Sheet,grid:ElevationGrid,backing=false){
  const {points:p,faces:old,colors,uv,finish}=sheet
  const midpoints=new Map<number,number>()
  const out:number[]=[]
  const h:number[]=[]
  for(let i=0;i<p.length;i+=3)h.push(grid.height(p[i],p[i+2]))
  const tolerance=backing?.175:.014
  const min=backing?36*36:8*8,max=backing?172*172:62*62
  function score(i:number,j:number){
    const a=3*i,b=3*j,x=p[a],z=p[a+2],dx=p[b]-x,dz=p[b+2]-z
    const d=dx*dx+dz*dz
    if(d<=min)return 0
    if(d>max)return d
    if(Math.abs(grid.height(x+dx*.5,z+dz*.5)-.5*(h[i]+h[j]))>tolerance)return d
    if(d>min*8&&(
      Math.abs(grid.height(x+dx*.25,z+dz*.25)-(.75*h[i]+.25*h[j]))>tolerance||
      Math.abs(grid.height(x+dx*.75,z+dz*.75)-(.25*h[i]+.75*h[j]))>tolerance))return d
    return 0
  }
  function split(a:number,b:number,c:number,depth:number){
    const key=Math.min(a,b)*67108864+Math.max(a,b)
    let m=midpoints.get(key)
    if(m===undefined){
      m=finish.length
      midpoints.set(key,m)
      for(let i=0;i<3;i++){
        p.push((p[3*a+i]+p[3*b+i])*.5)
        colors.push((colors[3*a+i]+colors[3*b+i])*.5)
      }
      uv.push((uv[2*a]+uv[2*b])*.5,(uv[2*a+1]+uv[2*b+1])*.5)
      finish.push(finish[a])
      h.push(grid.height(p[3*m],p[3*m+2]))
    }
    visit(a,m,c,depth+1)
    visit(m,b,c,depth+1)
  }
  function visit(a:number,b:number,c:number,depth:number){
    const ab=score(a,b),bc=score(b,c),ca=score(c,a)
    if(depth>=24||!(ab||bc||ca)){out.push(a,b,c);return}
    if(ab>=bc&&ab>=ca)split(a,b,c,depth)
    else if(bc>=ca)split(b,c,a,depth)
    else split(c,a,b,depth)
  }
  const right=grid.x0+(grid.nx-1)*grid.step,bottom=grid.z0+(grid.nz-1)*grid.step
  for(let i=0;i<old.length;i+=3){
    const a=old[i],b=old[i+1],c=old[i+2]
    if(backing&&(Math.max(p[a*3],p[b*3],p[c*3])<=grid.x0||Math.min(p[a*3],p[b*3],p[c*3])>=right||
        Math.max(p[a*3+2],p[b*3+2],p[c*3+2])<=grid.z0||Math.min(p[a*3+2],p[b*3+2],p[c*3+2])>=bottom)){
      out.push(a,b,c)
    }else visit(a,b,c,0)
  }
  sheet.faces=out
}
