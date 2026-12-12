import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {streetCorners,cornerId,atCorner} from './src/corners.ts'
import {districtAt,directory,simplify} from './src/atlas.ts'
const unpack=k=>JSON.parse(gunzipSync(fs.readFileSync('public/metro/'+k+'.bin')))
const data=unpack('index')
data.corners=unpack('corners')
const {all}=streetCorners(data)
const chosen=[2901,10949,11887,13293,8092,11194,9692,8766,6745,9167,12951,7695,3495,13885,6743,87,1734,13109,2254,11059,7007,10380,4786,8353,5325,12168,13837,12535,13378,6939,12055,13118,13481,488,9329,1337,7240,4527,1537,7343,2468,373,6497,5542,8024,4945,3279,4507].map(i=>all[i-1])
const m=Object.fromEntries(chosen.map(p=>[districtAt(data,p.x,p.z)[0],[p.u,p.v]]))
fs.writeFileSync('src/corner-views.json',JSON.stringify(m).replaceAll('],','],\n  ').replace('{','{\n  ').replace('}','\n}')+'\n')
console.log('coded',chosen.length,'pedestrian',chosen.filter(p=>p.first.direction===2||p.second.direction===2).map(p=>p.key))
console.log('callao',all[12569]);console.log('Dups',all.length-streetCorners(data).nodes.size)
