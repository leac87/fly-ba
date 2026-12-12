// Survey units remain separate from aircraft / walker height above ground.
// The .bin is gzipped JSON with a row of signed little-endian differences
// per latitude. Each unit is 1/64 m. Keep the CPU grid and GPU texels identical.
export type TerrainData=[number,number,number,number,number,string]
export interface GroundLevel {height(x:number,z:number):number}

// Maximum drop from the footprint centre to its downhill corner, allowing
// for a 7% grade and a quarter metre below the pavement. Avoid large exposed
// foundations inside open road cuts.
export function foundationDepth(w:number,d:number){
  return Math.min(4.5,.25+.035*Math.hypot(w,d))
}

export class ElevationGrid implements GroundLevel {
  x0:number
  z0:number
  step:number
  nx:number
  nz:number
  units:Uint16Array
  constructor([x0,z0,step,nx,nz,encoded]:TerrainData){
    const bytes=atob(encoded)
    if(step<=0||nx<2||nz<2||bytes.length!==nx*nz*2)throw Error('Invalid elevation survey')
    this.x0=x0;this.z0=z0;this.step=step;this.nx=nx;this.nz=nz
    this.units=new Uint16Array(nx*nz)
    for(let i=0,k=0;i<nz;i++){
      let q=0
      for(let j=0;j<nx;j++,k++){
        const delta=bytes.charCodeAt(2*k)|(bytes.charCodeAt(2*k+1)<<8)
        q+=(delta<<16)>>16
        if(q<0||q>2048)throw Error('Elevation outside the Buenos Aires range')
        this.units[k]=q
      }
    }
  }
  height(x:number,z:number){
    const fx=Math.min(this.nx-1,Math.max(0,(x-this.x0)/this.step))
    const fz=Math.min(this.nz-1,Math.max(0,(z-this.z0)/this.step))
    const col=Math.min(fx|0,this.nx-2),row=Math.min(fz|0,this.nz-2)
    const a=fx-col,b=fz-row,p=row*this.nx+col,q=p+this.nx,v=this.units
    return ((v[p]*(1-a)+v[p+1]*a)*(1-b)+(v[q]*(1-a)+v[q+1]*a)*b)/64
  }
}
