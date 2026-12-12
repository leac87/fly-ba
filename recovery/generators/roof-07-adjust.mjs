import fs from 'node:fs'; import {gunzipSync} from 'node:zlib';import {archiveKey} from './src/parcel-view.ts'; import {roofViews,sector,title} from './src/atlas.ts'
const get=k=>JSON.parse(gunzipSync(fs.readFileSync('public/metro/'+k+'.bin'))),atlas=get('index'),list=JSON.parse(fs.readFileSync('.geo/roof-parcels.json'))

const stops=JSON.parse(fs.readFileSync('src/roof-views.json','utf8'))
const tweak={1:[2.97,10,-1.071,.182],3:[-4.672,9.168,.14,.099],4:[6.628,10.113,-.609,.127],5:[-4.462,10.479,.089,.105],6:[3.588,13.12,.079,.117],13:[6.56,8.602,.093,.104]}
for(const [key,[u,v,aim,pitch]] of Object.entries(tweak)){
 const i=+key-1,[x,z,t]=list[i].p,c=Math.cos(t*.001),s=Math.sin(t*.001)
 stops[i][3]=[x/4+c*u+s*v,z/4-s*u+c*v,Math.atan2(aim-u,v)-t*.001,pitch,1.75].map(q=>+q.toFixed(4))
}
fs.writeFileSync("src/roof-views.json","[\n  "+stops.map(g=>JSON.stringify(g)).join(",\n  ")+"\n]\n")
