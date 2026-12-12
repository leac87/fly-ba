// One line per carriageway in source direction. The binary header carries
// OSM way, road name, lane count, width in cm, flags and speed in km/h.
// Nodes use decimetres in plan and centimetres vertically.
export const RAMP=1,BRIDGE=2,TUNNEL=4,CUT=8,BANK=16,BAJO=32,URBAN=64,BOTH=128
export type MotorData={
  names:string[]
  water:number[][]
  links:number[][]
  skip:number[]
  covers:number[]
  local:[number,number,number][]
  minor:number[]
  piers:[number,number][]
  boards:[number,number,number,string][]
  gates:[number,number][]
  crossings:[number,number,number,number][]
}
export type RoadPoint={x:number;z:number;y:number;d:number;nx:number;nz:number;junction?:boolean}
export type Link={
  osm:number;id:number;name:string;flags:number;lanes:number;width:number;speed:number
  p:RoadPoint[];length:number;before:number;after:number;branch:number
}
const clamp=(v:number,l:number,h:number)=>Math.max(l,Math.min(h,v))
const key=(p:RoadPoint)=>p.x+'/'+p.z
function axis(a:RoadPoint,b:RoadPoint){
  const d=Math.hypot(b.x-a.x,b.z-a.z)
  return {x:(b.x-a.x)/d,z:(b.z-a.z)/d}
}
export function bakeLinks(data:MotorData){
  const starts=new Map<string,number[]>(),ends=new Map<string,number[]>()
  const add=(map:Map<string,number[]>,point:RoadPoint,id:number)=>{
    const k=key(point)
    if(!map.has(k))map.set(k,[])
    map.get(k)!.push(id)
  }
  const roads:Link[]=data.links.map((row,id)=>{
    const [osm,name,lanes,width,flags,speed]=row
    const p:RoadPoint[]=[]
    let d=0
    for(let j=6;j<row.length;j+=3){
      const x=row[j]/10,z=row[j+1]/10
      if(j>6)d+=Math.hypot(x-row[j-3]/10,z-row[j-2]/10)
      p.push({x,z,y:row[j+2]*.01,d,nx:0,nz:0})
    }
    add(starts,p[0],id);add(ends,p[p.length-1],id)
    return {osm,name:data.names[name],id,lanes,width:width*.01,flags,speed,p,length:d,before:-1,after:-1,branch:0}
  })
  for(const r of roads){
    // Follow the straightest continuous route through a merge or split.
    // Ignore reverse runs at the end of a dual carriageway.
    const {p}=r,n=p.length
    for(const end of [false,true]){
      const k=key(end?p[n-1]:p[0])
      const possible=(end?starts:ends).get(k)||[]
      const dir=end?axis(p[n-2],p[n-1]):axis(p[0],p[1])
      let score=-Infinity,idx=-1
      for(const i of possible){
        const q=roads[i],m=q.p.length
        const u=end?axis(q.p[0],q.p[1]):axis(q.p[m-2],q.p[m-1])
        const dot=u.x*dir.x+u.z*dir.z
        if(dot<-.15)continue
        const rank=dot+(q.name&&q.name===r.name?.5:0)-((q.flags^r.flags)&RAMP)*.26
        if(rank>score){score=rank;idx=i}
      }
      if(end)r.after=idx
      else r.before=idx
      if((starts.get(k)?.length||0)+(ends.get(k)?.length||0)>2)r.branch|=end?2:1
    }
    // Mitre both ends of each strip so curved decks do not have open wedges.
    const prev=roads[r.before]?.p,next=roads[r.after]?.p
    for(let j=0;j<n;j++){
      const a=p[j-1]||prev?.[prev.length-2],b=p[j],c=p[j+1]||next?.[1]
      if(j>0&&j<n-1&&(starts.has(key(b))||ends.has(key(b))))b.junction=true
      const u=a?axis(a,b):axis(b,c),v=c?axis(b,c):u
      const den=Math.max(1.2,1+u.x*v.x+u.z*v.z)
      b.nx=-(u.z+v.z)/den;b.nz=(u.x+v.x)/den
    }
  }
  return roads
}

export function driveAt(r:Link,metres:number,offset=0){
  const p=r.p,d=clamp(metres,0,r.length)
  let i=0,k=p.length-1
  while(k-i>1){
    const j=(i+k)>>>1
    if(p[j].d>d)k=j
    else i=j
  }
  const a=p[i],b=p[k],t=(d-a.d)/(b.d-a.d)
  const nx=a.nx+(b.nx-a.nx)*t,nz=a.nz+(b.nz-a.nz)*t
  const len=Math.hypot(nx,nz)
  const x=a.x+(b.x-a.x)*t+nx*offset,z=a.z+(b.z-a.z)*t+nz*offset
  const dx=nz/len,dz=-nx/len
  return {x,z,y:a.y+(b.y-a.y)*t,dx,dz,yaw:Math.atan2(dx,dz),slope:-Math.atan2(b.y-a.y,b.d-a.d)}
}

export function laneAt(r:Link,n:number){
  const margin=r.flags&URBAN?.42:r.flags&RAMP?.655:.84
  return ((clamp(n,0,r.lanes-1)+.5)/r.lanes-.5)*(r.width-margin*2)
}

