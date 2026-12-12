// Small street-side spatial index per sector. Compare the two permissible
// layouts against the actual rendered tree trunks, then keep parked cars
// and generated lamp posts clear of the projected driveway.
type Point={x:number;z:number}
type Exit=Point&{dx:number;dz:number;half:number}
const cell=(x:number,z:number)=>Math.floor(x/12)*8192+Math.floor(z/12)
function index<P extends Point>(){
  const bins=new Map<number,P[]>()
  function add(p:P){
    const k=cell(p.x,p.z)
    const bucket=bins.get(k)
    if(bucket)bucket.push(p)
    else bins.set(k,[p])
  }
  function near(x:number,z:number,visit:(p:P)=>boolean){
    const k=cell(x,z)
    for(let i=k-8192;i<=k+8192;i+=8192)for(let j=i-1;j<=i+1;j++){
      const rows=bins.get(j)
      if(rows)for(const p of rows)if(visit(p))return true
    }
    return false
  }
  return {near,add}
}

export function curbAccess(trees:number[][]=[]){
  const trunks=index<Point>(),exits=index<Exit>(),yards=index<Exit&{depth:number}>()
  let gardens=0
  for(const [u,v] of trees)trunks.add({x:u/2,z:v/2})
  function along(x:number,z:number,dx:number,dz:number,entry:number,gate:number,width:number,preferred:number){
    if(!trees.length)return preferred
    const penalty=(side:number)=>{
      let cost=0
      // Centre the query between the pedestrian door and the garage.
      const p=width?side*(entry+gate)*.5:side*entry
      function weigh(tree:Point){
        const u=(tree.x-x)*dx+(tree.z-z)*dz
        const v=(tree.z-z)*dx-(tree.x-x)*dz
        if(v>.25&&v<5.85){
          const d=Math.abs(u-side*entry)
          cost+=Math.max(0,.91-d)
          if(width)cost+=4*Math.max(0,width*.5+.41-Math.abs(u-side*gate))
        }
        return false
      }
      trunks.near(x+p*dx,z+p*dz,weigh)
      return cost
    }
    return penalty(preferred)<=penalty(-preferred)?preferred:-preferred
  }
  function reserve(x:number,z:number,dx:number,dz:number,width:number){
    exits.add({x,z,dx,dz,half:width*.5})
  }
  function garden(x:number,z:number,dx:number,dz:number,width:number,depth:number){
    gardens++
    yards.add({x:x-dz*depth*.5,z:z+dx*depth*.5,dx,dz,half:width*.5,depth:depth*.5})
  }
  function blocks(x:number,z:number,car:boolean){
    if(gardens&&yards.near(x,z,p=>Math.abs((z-p.z)*p.dx-(x-p.x)*p.dz)<p.depth+(car?.93:.14)&&
      Math.abs((x-p.x)*p.dx+(z-p.z)*p.dz)<p.half+(car?2.1:.12)))return true
    return exits.near(x,z,p=>{
      const depth=(z-p.z)*p.dx-(x-p.x)*p.dz
      return depth>0&&depth<(car?8.7:6.3)&&
        Math.abs((x-p.x)*p.dx+(z-p.z)*p.dz)<p.half+(car?2.22:.17)
    })
  }
  return {along,reserve,blocks,garden,get gardens(){return gardens}}
}
export type Access=ReturnType<typeof curbAccess>

