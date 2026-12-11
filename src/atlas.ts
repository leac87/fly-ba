// Positions in the world are metres from the Obelisco. Survey polygons use
// half metres, detailed rooflines and shop fronts use quarter metres.
export const SIZE=384
export type Place=[number,number,string,string,string,number,...number[]]
export type District=[string,number,number,...number[]]
export type Way=[string,...number[]]
export type Area=[string,string,string,...number[]]
export type Front=[number,number,number,number,number,number,number,number,number,number,string]
export type Tile=[number[][],Front[],number[][]]
export type Skyline=[number,number,number[]][]
export interface Atlas{
  names:string[];kinds:string[];places:Place[];districts:District[]
  roads:number[][];blocks:number[][];parks:number[][];tiles:number[][]
  ways:Way[];areas:Area[];grounds:[string,number,number,number,number][]
}
export const key=(i:number,j:number)=>i+'_'+j
export const sector=(x:number,z:number)=>key(Math.floor(x/SIZE),Math.floor(z/SIZE))
export async function unpack<T>(file:string):Promise<T>{
  const element=typeof document==='undefined'?null:document.getElementById('metro-'+file)
  const stream=element
    ?new Blob([Uint8Array.from(atob(element.textContent!),c=>c.charCodeAt(0))]).stream()
    :await fetch('/metro/'+file+'.bin').then(res=>{if(!res.ok||!res.body)throw Error('Missing city sector '+file);return res.body})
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
export function simplify(s:string){
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\b(avenida|av|calle)\b\.?/g,'').replace(/[^a-z0-9]+/g,' ').trim()
}
export function title(str:string){
  return str===str.toLocaleUpperCase('es')?str.toLocaleLowerCase('es').replace(/(^|[\s-])\p{L}/gu,s=>s.toLocaleUpperCase('es')).replace(/ (De|Del|La|Los|En|Y) /g,s=>s.toLowerCase()):str
}
export interface Destination{x:number;z:number;label:string;note:string;yaw?:number;site?:number;road?:number}
export function atSite(data:Atlas,id:number):Destination{
  const p=data.places[id]
  const [x,z,kind,name,address,,ax,az,heading]=p
  const note=address||kind.replaceAll('_',' ')
  return {x:ax===undefined?x:ax/4,z:az===undefined?z:az/4,label:title(name.split(' / ')[0]),note,site:id,yaw:heading===undefined?undefined:-heading/1000}
}
export function streetPoint(data:Atlas,p:number[],n?:number):Destination{
  const [id,,low,high]=p
  const t=n===undefined||low===high?.5:(n-low)/(high-low)
  let length=0
  for(let i=8;i<p.length;i+=2)length+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])
  let remaining=t*length
  for(let i=8;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
    const d=Math.hypot(dx,dz)||1
    if(remaining<=d||i+2===p.length)return {
      x:(x+dx*remaining/d)/2,z:(z+dz*remaining/d)/2,yaw:Math.atan2(dx,-dz),
      label:title(data.names[id])+(n!==undefined?' '+n:''),note:n===undefined&&low?low+' – '+high:'Street',road:id}
    remaining-=d
  }
  throw new Error('Invalid street geometry')
}
export function directory(data:Atlas){
  const sites=data.places.map(p=>simplify(p[3]+' '+p[4]))
  const names=data.names.map(simplify)
  const special:Destination[]=[
    {x:0,z:0,label:'Obelisco',note:'Av. 9 de Julio y Corrientes',yaw:Math.PI},
    {x:1641,z:644,label:'Salesforce',note:'Juana Manso 999',yaw:1.57},
    {x:1485,z:546,label:'Puente de la Mujer',note:'Puerto Madero',yaw:1.57},
    {x:833,z:561,label:'Plaza de Mayo',note:'Casa Rosada',yaw:1.57},
  ]
  const barrios=data.districts.map(([label,x,z])=>({label,x,z,note:'Barrio'}))
  return {barrios,special,search(text:string){
    const q=simplify(text)
    if(!q)return special
    const results:[number,Destination][]=[]
    for(const item of [...special,...barrios]){
      const k=simplify(item.label)
      if(k.includes(q))results.push([k===q?-10:-3,item])
    }
    const address=q.match(/^(.+?) (\d{1,5})$/)
    const streets=names.map((s,i)=>s.includes(address?address[1]:q)?i:-1).filter(n=>n>=0)
    const matches=new Set(streets)
    if(matches.size){
      const unique=new Set<number>()
      for(const r of data.roads){
        if(!matches.has(r[0])||unique.has(r[0]))continue
        if(address&&(+address[2]<r[2]||+address[2]>r[3]))continue
        const item=streetPoint(data,r,address?+address[2]:undefined)
        results.push([address?-5:names[r[0]]===q?-2:4,item])
        unique.add(r[0])
        if(unique.size>=15)break
      }
    }
    const words=q.split(' ')
    for(let i=0;i<sites.length;i++){
      const s=sites[i]
      if(!words.every(w=>s.includes(w)))continue
      const p=data.places[i]
      const weight=s===q||simplify(p[3])===q?-4:s.startsWith(q)?0:s.includes(q)?1:3
      results.push([weight+Math.min(.99,s.length/250),atSite(data,i)])
      if(results.length>1400&&q.length<3)break
    }
    return results.sort((a,b)=>a[0]-b[0]).slice(0,45).map(r=>r[1])
  }}
}

