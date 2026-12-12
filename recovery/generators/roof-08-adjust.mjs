import fs from 'node:fs'; import {gunzipSync} from 'node:zlib';import {archiveKey} from './src/parcel-view.ts'; import {roofViews,sector,title} from './src/atlas.ts'
const get=k=>JSON.parse(gunzipSync(fs.readFileSync('public/metro/'+k+'.bin'))),atlas=get('index'),list=JSON.parse(fs.readFileSync('.geo/roof-parcels.json'))

const stops=JSON.parse(fs.readFileSync('src/roof-views.json','utf8'))
const tweak={3:[4.1,8.39,.134,.097],8:[-3.44,11.069,.134,.267],13:[6.921,7.553,.273,.09]}
for(const [key,[u,v,aim,pitch]] of Object.entries(tweak)){
 const i=+key-1,[x,z,t]=list[i].p,c=Math.cos(t*.001),s=Math.sin(t*.001)
 stops[i][3]=[x/4+c*u+s*v,z/4-s*u+c*v,Math.atan2(aim-u,v)-t*.001,pitch,1.75].map(q=>+q.toFixed(4))
}
fs.writeFileSync("src/roof-views.json","[\n  "+stops.map(g=>JSON.stringify(g)).join(",\n  ")+"\n]\n")
