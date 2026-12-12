import fs from 'node:fs'; import {gunzipSync} from 'node:zlib';import {archiveKey} from './src/parcel-view.ts'; import {roofViews,sector,title} from './src/atlas.ts'
const get=k=>JSON.parse(gunzipSync(fs.readFileSync('public/metro/'+k+'.bin'))),atlas=get('index'),list=[]
for(const {id,item,barrio} of roofViews.filter(s=>s.street)){
 const [x,z,,,,]=item.view;let best
 for(const [i,j] of atlas.tiles){
 if(Math.abs((i+.5)*384-x)>225||Math.abs((j+.5)*384-z)>225)continue
 const key=i+'_'+j,r=get(key)[1]
 for(const [k,p] of r.entries()){
 const [u,v,a,w,kind,n,site,road,h,corner,smp,flags]=p
 if(!n||!smp||Math.hypot(u/4-x,v/4-z)>23||!item.label.endsWith(' '+n))continue
 const d=Math.hypot(u/4-x,v/4-z)
 if(!best||d<best.d)best={id:id.slice(0,-1),d,barrio,name:title(atlas.names[road])+' '+n,smp:archiveKey(p),area:key,k,hint:atlas.homeHints[key]?.[k],p}
 }
 }
 list.push(best)
}for(const o of list)console.log(o.id,o.name,o.smp,o.hint,o.p.slice(3,12).join(','));fs.writeFileSync('.geo/roof-parcels.json',JSON.stringify(list))
