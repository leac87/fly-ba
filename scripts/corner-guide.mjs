import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {districtAt} from '../src/atlas.ts'
import {streetCorners,cornerId} from '../src/corners.ts'
const base=process.env.FLY_OUTPUT||'public/metro'
const unpack=name=>JSON.parse(gunzipSync(readFileSync(base+'/'+name+'.bin')))
const data=unpack('index')
data.corners=unpack('corners')
const {tour,all,nodes}=streetCorners(data)
const code=(x,z)=>cornerId(nodes.get(x+'/'+z))
const arms=all.flatMap(p=>[p.first,p.second])
const count=n=>n.toLocaleString('en-US')
if(tour.length!==48||tour.some(({p,barrio})=>districtAt(data,p.x,p.z)?.[0]!==barrio))throw Error('Check the selected barrios')
const lines=[
  '# Esquinas de Buenos Aires',
  '',
  'Press **F**, choose **All**, then select **Esquinas**. Pick a corner and choose **Open view**. Reopen **F** to return to the list. Select **Rooftops**, **Skyline** or **City** to approach by air.',
  '',
  'Try **'+code(54.5,-4.5)+'** for McDonald’s and the Subte beside the Obelisco, **'+code(-984,163)+'** for Callao y Sarmiento or **Esquinas Caballito Acoyte** for a street within a barrio. Filtered lists show up to 48 results. You can also enter an intersection directly, such as **Defensa y Estados Unidos**. The original **Cabildo y Juramento** view faces the shops. Its E code faces the signs.',
  '',
  '[Agronomía through Parque Chacabuco](Esquinas-A.png) · [Parque Chas through Vélez Sarsfield](Esquinas-B.png)',
  '',
  'The game places '+count(all.length)+' pairs of double-sided signs across all 15 comunas. The '+count(arms.length)+' boards cover '+count(new Set(arms.map(p=>p.road)).size)+' street entries, with '+count(arms.filter(a=>a.direction===2).length)+' pedestrian boards. The 48 stops below each represent one barrio. Codes refer to the current survey build.',
  '',
  '| Code | Barrio | Street | Block | Cross street | Block |',
  '| --- | --- | --- | --- | --- | --- |',
  ...tour.map(({p,barrio})=>{
    const {first:a,second:b}=p
    return '| '+[cornerId(p),barrio,a.name,a.low+'–'+a.high,b.name,b.low+'–'+b.high].join(' | ')+' |'
  }),
  '',
  '## How to read the scene',
  '',
  'The [municipal street register](https://data.buenosaires.gob.ar/dataset/calles/resource/juqdkmgo-302-resource) supplies street segments, traffic direction, comuna and door numbers. A block with addresses 901 through 1000 reads 900–1000. Its limits swap sides when seen from behind. Arrows follow the mapped travel direction. Short sections at divided avenues and diagonal streets can have partial ranges.',
  '',
  'The illustration draws on [Buenos Aires street furniture](https://buenosaires.gob.ar/gcaba_historico/noticias/la-ciudad-renovo-casi-el-80-de-su-mobiliario-ubano). The post positions are estimates fitted to [sidewalk outlines](https://data.buenosaires.gob.ar/dataset/veredas), building footprints, trees and other fixtures. Exact sign locations and current conditions have not been surveyed individually. [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supplied matching spellings and accents. The preview images are offline renders of static game geometry. Live lighting, shadows and traffic can change the view.',
  ''
]
writeFileSync('ESQUINAS.md',lines.join('\n'))

