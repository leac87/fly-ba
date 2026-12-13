import type {Atlas} from './atlas.ts'

export const SIZE=384
export const key=(i:number,j:number)=>i+'_'+j
export const sector=(x:number,z:number)=>key(Math.floor(x/SIZE),Math.floor(z/SIZE))
export function decode(encoded:string){
  const bytes=atob(encoded)
  const result=new Uint8Array(bytes.length)
  for(let i=0;i<bytes.length;i++)result[i]=bytes.charCodeAt(i)
  return result
}
export async function unpack<T>(file:string,priority:RequestPriority='auto'):Promise<T>{
  const element=typeof document==='undefined'?null:document.getElementById('metro-'+file)
  const stream=element
    ?new Blob([decode(element.textContent!)]).stream()
    :await fetch('/metro/'+file+'.bin',{priority}).then(res=>{if(!res.ok||!res.body||res.headers.get('content-type')?.includes('text/html'))throw Error('Missing scenery file '+file);return res.body})
  return new Response(stream.pipeThrough(new DecompressionStream('gzip'))).json()
}
export function contains(p:(number|string)[],start:number,x:number,z:number){
  let odd=false
  x*=2;z*=2
  for(let i=start,j=p.length-2;i<p.length;j=i,i+=2){
    const ax=+p[i],az=+p[i+1],bx=+p[j],bz=+p[j+1]
    if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)odd=!odd
  }
  return odd
}
export function districtAt(data:Atlas,x:number,z:number){
  return data.districts.find(p=>contains(p,3,x,z))
}
export function cityDistance(data:Atlas,x:number,z:number){
  if(districtAt(data,x,z))return 0
  let best=Infinity
  for(const p of data.districts){
    for(let i=3,j=p.length-2;i<p.length;j=i,i+=2){
      const a=p[i] as number,b=p[i+1] as number,dx=(p[j] as number)-a,dz=(p[j+1] as number)-b
      const t=Math.min(1,Math.max(0,((2*x-a)*dx+(2*z-b)*dz)/(dx*dx+dz*dz||1)))
      best=Math.min(best,(2*x-a-dx*t)**2+(2*z-b-dz*t)**2)
    }
  }
  return Math.sqrt(best)*.5
}
