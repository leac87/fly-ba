import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {simplify,activeListing,districtAt} from './src/atlas.ts'
import {shopStyle} from './src/shops.ts'
const load=k=>JSON.parse(gunzipSync(readFileSync('public/metro/'+k+'.bin')))
const a=load('index')
import {atSite,streetURL} from './src/atlas.ts'
import {streetView} from './src/navigation.ts'
function street(id){const dest=atSite(a,id)
 const {x,z,yaw,pitch}=streetView(dest,a)
 console.log([id,dest.label,dest.note,dest.x,dest.z,x,z,yaw,pitch],streetURL(x,z,yaw,pitch))
}
const id='-9_5',b=load(id),rx=-3305.75,rz=1960.75
const rows=b[1].filter(r=>Math.abs(r[0]/4-rx)<10&&Math.abs(r[1]/4-rz)<28)
import {writeFileSync,copyFileSync,existsSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {boedoFronts} from './src/boedo.ts'
boedoFronts(a,b[1])
for(const [key,v] of [['index',a],[id,b]]){
 const path='public/metro/'+key+'.bin'
 if(!existsSync('.geo/before-boedo-'+key+'.bin'))copyFileSync(path,'.geo/before-boedo-'+key+'.bin')
 writeFileSync(path,gzipSync(JSON.stringify(v),{level:9}))
}
for(const i of [14486,20540,20551])street(i)
