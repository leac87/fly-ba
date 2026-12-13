// Half-metre coordinates from the same barrio boundary as the flight map.
// Both tile workers and the street renderer need this test without decoding
// the directory. The fast bounds reject every tree outside the northwest.
const outline=[-24114,-6089,-22159,-3183,-22244,-3172,-21104,-2590,-22813,-1440,-22397,-815,
  -21793,110,-22753,732,-23605,1270,-24232,1678,-24986,2414,-26064,1315,-26402,955,
  -26412,963,-26500,883,-27015,378,-27083,324,-27176,235,-24295,-6203,-24192,-6187]

export function inDevoto(x:number,z:number){
  if(x> -10552||x< -13588||z>1207||z< -3101.5)return false
  x*=2;z*=2
  let inside=false
  for(let i=0,j=outline.length-2;i<outline.length;j=i,i+=2){
    const a=outline[i+1],b=outline[j+1]
    if(a>z!==b>z&&x<outline[i]+(outline[j]-outline[i])*(z-a)/(b-a))inside=!inside
  }
  return inside
}

// Site-specific spread estimates. Keep the measured stem, top, species,
// under-crown clearance and the position of each tree in the street census.
// The mature planes and lindens make nearly continuous roofs on the avenues.
export function canopySpread(x:number,z:number,group:number,h:number){
  if(h<5||!inDevoto(x,z))return 1
  const size=group===3?.38:group===7?.32:group===5?.294:group===2?.236:
    group===1||group===6||group===8||group===10?.204:0
  return 1+size*Math.min(1,(h-4)/5)
}
