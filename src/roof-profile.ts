// One byte per section in the same order as walls.bin. The first point of
// each outline is the origin for the packed ridge vertices, in millimetres.
export type PackedHip=[number[],number[][]]
export type RoofAtlas=Record<string,[string,Record<number,PackedHip>]>
export type RoofShape={points:number[][];faces:number[][];rise:number;addition?:RoofShape;ridgeColor?:string
  // A curved surface built in the scene can share its analytic height with flight.
  heightAt?:(x:number,z:number)=>number}

// Lightness follows the aerial samples. Compress the range so that an
// overcast terrace and a sunlit one can share the same moving light.
export const roofPaint=[
  '',
  '#934e3e','#ad5942','#c16a4c','#ce805c','#df9a79',
  '#677b86','#8197a3','#9bafb6','#b4c6c8','#d3e0dc',
  '#917363','#ac8972','#be9c80','#d2b498','#e6cdb3',
  '#8f8073','#a49384','#bda995','#cfbfac','#e3d7c2',
  '#757981','#909399','#a5aab0','#bec2c4','#d9dddc',
  '#827d79','#99948e','#b2ada5','#cbc5ba','#e5e1d6'
]

export function roofShape(row:number[],[nodes,faces]:PackedHip):RoofShape{
  const points:number[][]=[]
  for(let j=3;j<row.length;j+=2)points.push([row[j]*.25,0,row[j+1]*.25])
  const [x,,z]=points[0]
  let rise=0
  for(let j=0;j<nodes.length;j+=3){
    const y=nodes[j+2]*.001
    points.push([x+nodes[j]*.001,y,z+nodes[j+1]*.001])
    rise=Math.max(rise,y)
  }
  return {points,faces,rise}
}

// Each facet starts at an eave. The line through its first two vertices
// is level. Use its actual slope, including valleys in a recessed corner.
export function heightOnRoof({points,faces,addition,heightAt}:RoofShape,x:number,z:number):number{
  const extra=addition?heightOnRoof(addition,x,z):0
  if(heightAt)return Math.max(extra,heightAt(x,z))
  for(const face of faces){
    let inside=false
    for(let i=0,j=face.length-1;i<face.length;j=i++){
      const [ax,,az]=points[face[i]],[bx,,bz]=points[face[j]]
      if((az>z)!==(bz>z)&&x<ax+(bx-ax)*(z-az)/(bz-az))inside=!inside
    }
    if(!inside)continue
    const [ax,,az]=points[face[0]],[bx,,bz]=points[face[1]]
    const cross=(u:number,v:number)=>(u-ax)*(bz-az)-(v-az)*(bx-ax)
    let run=0,height=0
    for(let i=2;i<face.length;i++){
      const [u,y,v]=points[face[i]]
      if(y>height){height=y;run=cross(u,v)}
    }
    if(run>0)return Math.max(extra,Math.min(height,Math.max(0,cross(x,z)*height/run)))
  }
  return extra
}
