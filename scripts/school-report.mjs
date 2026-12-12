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
  '[First 24 stops](Schools-A-views.png) · [Next 24 stops](Schools-B-views.png) · [Selected entrances](School-views.png)',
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

