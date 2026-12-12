// Reuse the game's measured and inferred curb widths at junctions.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {roadProfile} from '../src/roadProfile.ts'
const data=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
const bands=[]
for(const [i,[,k,,,,,...p]] of data.roads.entries()){
  if(k!==1&&k!==2)continue
  for(let j=2;j<p.length;j+=2){
    const x=p[j-2]/2,z=p[j-1]/2,u=p[j]/2,v=p[j+1]/2
    const len=Math.hypot(x-u,z-v)
    if(len<.5||Math.abs((x+u)/2)<64&&Math.abs((z+v)/2)<1150)continue
    const {width,center}=roadProfile(k,data.profiles[i],(j-2)*2)
    const a=Math.atan2(z-v,u-x)
    bands.push([(x+u)*.5+Math.sin(a)*center,(z+v)*.5+Math.cos(a)*center,a,len,width])
  }
}
writeFileSync('.geo/road-bands.json',JSON.stringify(bands))
const stands=Object.values(data.civic).flat().filter(r=>r[0]===3||r[0]===4)
if(process.argv.includes('--snapshot'))writeFileSync('scripts/stand-pins.json',JSON.stringify(stands))
console.log(bands.length,'road sections and',stands.length,'stands')
