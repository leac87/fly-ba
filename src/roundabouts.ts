import rows from './calesitas.json' with {type:'json'}

type Style='classic'|'gallop'|'double'|'pavilion'|'simple'|'quiet'
// OSM feature ID (or gcba + fid), centre, radius, palette, mechanism, local name,
// additional search terms, barrio and direction of the opening in the railing.
type Survey=[string,number,number,number,number,Style,string,string,string,number]
export const rides=(rows as Survey[]).map(([source,x,z,r,scheme,style,name,aliases,barrio,angle],i)=>{
  const id='C'+String(i+1).padStart(2,'0')
  const tall=style==='double',quiet=style==='quiet',open=style==='simple'||source==='795862994'
  const yaw=angle*Math.PI/180
  const distance=r*1.78+1.15+(tall?1.65:0)
  const eaves=(tall?5.43:style==='pavilion'?3.78:2.98)+.058*r
  const rise=style==='pavilion'?.85:r*.285
  const height=open?2.93:eaves+rise+.4
  const label=/^Carr/.test(name)?name:'Calesita '+name
  const seed=i*371+169
  return {source,id,x,z,r,scheme,style,name,label,aliases,barrio,yaw,distance,eaves,rise,height,tall,quiet,open,seed}
})
export type Ride=typeof rides[number]

export function movement(ride:Ride,time:number){
  const spin=ride.quiet?0:time*2*Math.PI/(16+ride.seed%6)
  const lift=ride.style==='gallop'||ride.tall ? .106*Math.sin(spin*5):0
  return {spin,lift}
}

export function rideRoof(x:number,z:number,h:number){
  // Surveyed round pavilion at Parque General Paz is the calesita itself.
  return x===-11301.875&&z===-4709.375&&h===5.75
}

export function rideOutline(ride:Ride){
  const {x,z,height:h,r}=ride
  const outline=[h*2,0]
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12
    outline.push(2*(x+Math.sin(a)*r),2*(z+Math.cos(a)*r))
  }
  return {x,z,w:r*2,d:r*2,h,rotation:0,outline}
}

