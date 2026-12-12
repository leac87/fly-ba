import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {ElevationGrid} from '../src/terrain.ts'
const load=s=>JSON.parse(gunzipSync(readFileSync('public/metro/'+s+'.bin')))
const grid=new ElevationGrid(load('terrain'))
let n=0,m=0,worst=0,buried=0,out=0;let list=[]
for(const [x,z] of load('index').tiles){
 for(const p of load(x+'_'+z)[0]){
 let x0=1e7,z0=1e7,x1=-1e7,z1=-1e7,low=1e7,high=-1e7
 for(let i=3;i<p.length;i+=2){
 const a=p[i]/4,b=p[i+1]/4
 const h=grid.height(a,b)
 low=Math.min(low,h);high=Math.max(high,h)
 x0=Math.min(x0,a);x1=Math.max(x1,a);z0=Math.min(z0,b);z1=Math.max(z1,b)
 }
 const h=grid.height((x0+x1)*.5,(z0+z1)*.5)
 if(h-low>2.25)out++
 if(h+p[0]*.25<high+.28)buried++
 if(Math.abs(h-low)>1)m++
 if(h-low>worst){worst=h-low;list.push([x0,z0,p[0]/4,worst])}
 n++
 }
}
console.log({n,out,m,buried,worst,list:list.slice(-4)})
