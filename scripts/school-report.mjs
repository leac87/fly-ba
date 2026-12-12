import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {districtAt,atSite,schoolNames,title} from '../src/atlas.ts'
import {reviewed,districtSchools,campusLabels} from '../src/education.ts'

const atlas=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
const archive=JSON.parse(readFileSync(new URL('./school-records.json',import.meta.url)))
const guide=[
  '# Escuelas por barrio',
  '',
  'Open **Explore** with **F**, choose **All** and select **Escuelas por barrio**. Choose **Street view** to start at eye level or **Fly here** for an aerial approach. Reopen the map to continue through the list. To visit a school by itself, search for its P number or name and choose **Street view**.',
  '',
  '[Street and low flight views](School-streets.png) · [First 24 stops](Schools-A-views.png) · [Next 24 stops](Schools-B-views.png)',
  '',
  '## Two corners to explore',
  '',
  'At **P562**, look for the name on the brick ochava of [Nazca and Pedro Morán](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.592740,-58.496371&heading=20&pitch=5&fov=75). Turn onto [Morán](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.592655,-58.496125&heading=318&pitch=3&fov=75) for the recessed entrance, plaque and planter. Both Street View references are from July 2025.',
  '',
  'At **P356**, start at the blue entrance on [Cuba](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.561600,-58.454180&heading=55&pitch=15&fov=86). Follow the painted base around the corner, past the newsstand to the shutters on [Echeverría](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-34.561680,-58.453653&heading=325&pitch=10&fov=86). Both Street View references are from June 2024. Google Maps may show newer views.',
  '',
  'The two corners use original illustrations. The murals, plaque wording and lettering are interpretations. For these sites the table describes the updated model, while the linked city photos show earlier façades.',
  '',
  '## How the schools are modeled',
  '',
  'Across 47 barrios, '+Object.keys(atlas.schoolProperties).length+' plots have school finishes on '+Object.values(atlas.schoolWings).reduce((sum,v)=>sum+v.length/2,0).toLocaleString('en-US')+' measured building sections. Those matches use municipal land use, parcel IDs and the building survey. The matching process excludes mixed uses and homes on neighboring lots. On these plots the window count, shutters and trim are estimated from building height and architectural style. Puerto Madero has a school stop in the guide and no qualifying plot for the additional wings.',
  '',
  'The guide lists the visual cues from the reference photographs. The game interprets them using the available wall and street measurements. Where the original photograph shows several buildings, a different entrance or a street corner, details can belong to another part of the property. Signs use the [school register](https://data.buenosaires.gob.ar/es/dataset/establecimientos-educativos). Lettering, ornament, colors and classroom views are illustrated.',
  '',
  'The date links open parcel photographs from the [Buenos Aires municipal archive](https://servicios.usig.buenosaires.gob.ar/). The dates describe the reference images at the time of review. Follow the links online to compare the original photographs. The game runs offline without them.',
  '',
  '## One school in each barrio',
  ''
]
function header(){
  guide.push('| Map | Barrio | School | Registry address | Reference details | Source |','|---|---|---|---|---|---|')
}
header()
for(const [index,[id,,,,,,,,note]] of reviewed.entries()){
  if(index===districtSchools.length){guide.push('','## Five more entrances','');header()}
  const dest=atSite(atlas,id),district=districtAt(atlas,dest.x,dest.z)[0]
  const school=atlas.schools[id],[,,,name,address]=atlas.places[id]
  const display=title(campusLabels(id,schoolNames(name,school),'').label)
  let credit
  if(id===134)credit='[UTE](https://ute.org.ar/sin-clases-en-el-otto-krause-por-falta-de-luz/)'
  else{
    const [smp,date,provider]=archive[id]
    const short=provider.startsWith('Dirección')?'DGPU':provider.startsWith('Catrelsa')?'Catrelsa':'GCBA'
    credit='['+date+'](https://fotos.usig.buenosaires.gob.ar/getFoto?smp='+encodeURIComponent(smp)+'&i=0&w=800&h=650) · '+short
  }
  guide.push('| P'+id+' | '+district+' | '+display+' | '+address+' | '+note+' | '+credit+' |')
}
guide.push('','## Credits','',
  'The archive identifies the providers as Gobierno de la Ciudad de Buenos Aires (GCBA), Dirección General de Planeamiento Urbano, Ministerio de Desarrollo Urbano (DGPU) and Catastros y Relevamientos S.A. (Catrelsa).',
  '',
  'See also the city’s [history of the Presidente Roca building](https://buenosaires.gob.ar/gcaba_historico/noticias/edificio-de-la-escuela-presidente-roca-un-templo-grecorromano-para-el) and [planning record for Otto Krause](https://documentosboletinoficial.buenosaires.gob.ar/publico/PE-DIS-MJGGC-DGIUR-1424-25-ANX.pdf).','')
writeFileSync('SCHOOLS.md',guide.join('\n'))

