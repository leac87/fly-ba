import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {streetCorners,cornerId,atCorner} from './src/corners.ts'
import {districtAt,directory,simplify} from './src/atlas.ts'
const unpack=k=>JSON.parse(gunzipSync(fs.readFileSync('public/metro/'+k+'.bin')))
const data=unpack('index')
data.corners=unpack('corners')
const {all}=streetCorners(data)
const map=JSON.parse(fs.readFileSync('src/corner-views.json'))
for(const i of [11080,8124]){
 const p=all[i-1],barrio=districtAt(data,p.x,p.z)[0]
 console.log(barrio,p.u,p.v)
 map[barrio]=[p.u,p.v]
}
fs.writeFileSync('src/corner-views.json',JSON.stringify(map).replaceAll('],','],\n  ').replace('{','{\n  ').replace('}','\n}')+'\n')
