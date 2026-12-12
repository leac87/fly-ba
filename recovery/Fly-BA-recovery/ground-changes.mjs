// Read a previously saved ground.ts and write a proposed revision to
// a new file beside this script. Never write to the source project.
import {readFileSync,writeFileSync} from 'node:fs'
const edits=[
  [
    "import {roadProfile,type Profile} from './roadProfile'",
    "import {roadProfile,type Profile} from './roadProfile'\nimport {joinedProfiles,junctionTrim,type Arm} from './road-joins'"
  ],
  [
    "  strip(x:number,z:number,u:number,v:number,w:number,height:number,color:string,finish?:number){",
    "  strip(x:number,z:number,u:number,v:number,w:number,height:number,color:string,finish?:number,\n    near?:number[],far?:number[]){"
  ],
  [
    "    this.vertex(x-a,z-b,height);this.vertex(x+a,z+b,height)",
    "    // The road centre line extends 85 cm beyond each survey endpoint.\n    // At a slant the two edges reach the avenue at different distances.\n    const t0=near?near[0]+.85:0,t1=near?near[1]+.85:0\n    const t2=far?far[1]+.85:0,t3=far?far[0]+.85:0\n    this.vertex(x-a+t0*this.dx,z-b+t0*this.dz,height)\n    this.vertex(x+a+t1*this.dx,z+b+t1*this.dz,height)"
  ],
  [
    "      this.vertex(cx-a,cz-b,height);this.vertex(cx+a,cz+b,height)",
    "      const l=t0-(t0+t2)*i/n,r=t1-(t1+t3)*i/n\n      this.vertex(cx-a+l*this.dx,cz-b+l*this.dz,height)\n      this.vertex(cx+a+r*this.dx,cz+b+r*this.dz,height)"
  ],
  [
    "  const junctions=new Map<string,{id:number;dx:number;dz:number;width:number}[]>()",
    "  const profiles=joinedProfiles(data.roads,data.profiles||[])\n  const junctions=new Map<string,Arm[]>()"
  ],
  [
    "      const profile=roadProfile(type,data.profiles?.[ri],index===0?0:2*(index-2))\n      junctions.get(place)!.push({id,dx:dx/d,dz:dz/d,width:profile.width/2})",
    "      const profile=roadProfile(type,profiles[ri],index===0?0:2*(index-2))\n      junctions.get(place)!.push({id,type,dx:dx/d,dz:dz/d,width:profile.width/2,length:d/2,\n        center:index===0?profile.center:-profile.center})"
  ],
  [
    "      const profile=roadProfile(type,data.profiles?.[ri],(j-2)*2)",
    "      const profile=roadProfile(type,profiles[ri],(j-2)*2)"
  ],
  [
    "      const h=raised?.72:.129",
    "      const h=raised?.72:type===2?.142:type===1?.122:.114"
  ],
  [
    "      s.strip(ax-dx*.85,az-dz*.85,bx+dx*.85,bz+dz*.85,w+.18,h+type*.001,color,material)",
    "      const trim=type<2&&length>6\n      const near=trim&&j===2?junctionTrim(junctions.get(2*x+'/'+2*z),id,dx,dz,center,w*.5+.09):undefined\n      const far=trim&&j===p.length-2?junctionTrim(junctions.get(2*u+'/'+2*v),id,-dx,-dz,-center,w*.5+.09):undefined\n      // Keep the original backing for a very short connector that is\n      // contained partly or entirely within the two intersections.\n      const head=near?Math.max(...near):0,tail=far?Math.max(...far):0\n      const fits=head+tail<length-1\n      s.strip(ax-dx*.85,az-dz*.85,bx+dx*.85,bz+dz*.85,w+.18,h,color,material,\n        fits?near:undefined,fits?far:undefined)"
  ],
  [
    "        crossStart:cross(x,z),crossEnd:cross(u,v),",
    "        crossStart:Math.max(cross(x,z),head),crossEnd:Math.max(cross(u,v),tail),"
  ]
]
export function repair(input){
  let code=input.replaceAll('\r\n','\n')
  for(const [old,next] of edits){
    if(code.includes(next))continue
    if(code.split(old).length!==2)throw Error('Review this part of ground.ts manually: '+old)
    code=code.replace(old,next)
  }
  return code
}
if(process.argv[2]){
  const original=readFileSync(process.argv[2],'utf8')
  const updated=repair(original)
  if(updated===original.replaceAll('\r\n','\n'))console.log('All road changes present')
  else writeFileSync(new URL('proposed-ground.ts',import.meta.url),updated,{flag:'wx'})
}else{
  const test=edits.map(row=>row[0]).join('\n')
  const expected=edits.map(row=>row[1]).join('\n')
  if(repair(test)!==expected||repair(expected)!==expected)throw Error('Failed patch validation')
  console.log(edits.length,'changes tested')
}
