import fs from 'node:fs'; import {gunzipSync} from 'node:zlib';import {archiveKey} from './src/parcel-view.ts'; import {roofViews,sector,title} from './src/atlas.ts'
const get=k=>JSON.parse(gunzipSync(fs.readFileSync('public/metro/'+k+'.bin'))),atlas=get('index'),list=JSON.parse(fs.readFileSync('.geo/roof-parcels.json'))

const stops=JSON.parse(fs.readFileSync('src/roof-views.json','utf8'))
const tweak={
 1:[-3.51,11.6,-1.02,.181],2:[-7.3,9.65,0,.239],3:[4.95,9.2,.08,.088],4:[6.5,11.2,-.682,.129],
 5:[-6.02,12.8,.03,.079],6:[-7.261,15.64,.09,.088],7:[-3.79,11.617,0,.123],
 9:[2.471,14.7,.1,.217],10:[-10.761,10.854,-3.219,.229],
 11:[-2.14,10.116,0,.165],12:[-1.703,10.444,0,.157],
 13:[5.101,8.92,0,.12],15:[3.618,10.228,0,.211],16:[-5.143,14.955,-2.955,.108]
}
for(const [key,[u,v,aim,pitch]] of Object.entries(tweak)){
 const i=+key-1,[x,z,t]=list[i].p,c=Math.cos(t*.001),s=Math.sin(t*.001)
 stops[i][3]=[x/4+c*u+s*v,z/4-s*u+c*v,Math.atan2(aim-u,v)-t*.001,pitch,1.75].map(q=>+q.toFixed(4))
}
fs.writeFileSync("src/roof-views.json","[\n  "+stops.map(g=>JSON.stringify(g)).join(",\n  ")+"\n]\n")
