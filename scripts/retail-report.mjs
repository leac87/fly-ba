import {readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {spawnSync} from 'node:child_process'
import {directory,districtAt} from '../src/atlas.ts'

const root=process.env.FLY_OUTPUT||'public/metro'
const data=JSON.parse(gunzipSync(readFileSync(root+'/index.bin')))
const db=directory(data)
const stops=db.search('Vidrieras'),seen=new Set()
const records=stops.map(p=>{
  const name=districtAt(data,p.x,p.z)[0]
  if(seen.has(name))throw Error('Duplicate barrio '+name)
  seen.add(name)
  const [,,,label,address,source]=data.places[p.site]
  const n=db.search('Vidrieras '+name).filter(q=>q.site>=data.retailStart).length
  return '| '+[name,'P'+p.site,label,address,source===2?'OSM':source===3?'Overture':source===5?'Survey match':'City directory',n].join(' | ')+' |'
})
if(seen.size!==48)throw Error('Check Vidrieras stops')
const extra=data.places.slice(data.retailStart)
const bySource=[5,6,7,8].map(src=>extra.filter(p=>p[5]===src).length)
if(bySource.join('/')!=='1011/16/12/13')throw Error('Review source descriptions')
const report=[
  '# Vidrieras · Buenos Aires',
  '',
  'Press **F**, choose **All** and select **Vidrieras** to start in Agronomía. Each stop starts at 1.75 m. You can switch to **Rooftops**, **Skyline** or **City** before setting off. Reopen Explore to return to your stop.',
  '',
  'Try **Vidrieras Flores** for one barrio, **Vidrieras Cuenca** for a street or **Vidrieras El Celu** for a name. The route search covers 1,052 additional shopfronts and two earlier stops in Parque Chas and Villa Soldati. To search the full directory, type a name without the prefix.',
  '',
  '[Agronomía through Parque Chacabuco](Vidrieras-A-views.png) · [Parque Chas through Villa Urquiza](Vidrieras-B-views.png) · [Twelve shopping streets](Shopping-views.png)',
  '',
  'The final column counts new address matches in each barrio.',
  '',
  '| Barrio | Search | Shop | Address | Source | Added |',
  '|---|---|---|---|---|---:|',
  ...records,
  '',
  '## What the lettering means',
  '',
  'The [land-use survey](https://data.buenosaires.gob.ar/dataset/relevamiento-usos-suelo) describes the kind of business at an address. It cannot establish the current tenant.',
  '',
  'For **Survey match**, the name comes from [Overture Places](https://docs.overturemaps.org/guides/places/). Of 1,011 such matches, 702 have a source confidence below 0.65. We accepted these only with a matching trade, street and entrance number within 10 m or 15.5 m depending on the score. We excluded scores below 0.40. The distance limit for higher scores and city records is 20 m. Closely spaced records can represent different tenants from different years.',
  '',
  'The remaining 41 matches use municipal directories for [pharmacies](https://data.buenosaires.gob.ar/dataset/farmacias) (16), [restaurants](https://data.buenosaires.gob.ar/dataset/oferta-establecimientos-gastronomicos) (12) and [cultural spaces](https://data.buenosaires.gob.ar/dataset/espacios-culturales) (13). Their selection uses the same street, number and trade checks.',
  '',
  'Of 21,141 survey entries eligible for a descriptive sign, two share a storefront with a named café. One belongs to Tienda de Café at Directorio 2101 and the other to Café Martínez on Avenida Boedo. On 21,139 other fronts a trade such as **Mercería** or **Verdulería** describes the activity alone. The game draws the pictograms, lettering and merchandise. See [the sign audit](STOREFRONTS.md) for counts and [data credits](public/attribution.txt) for source information.',
  '',
  'The previews are software renders of game geometry. Lighting, moving vehicles, sky and trees can differ in the live WebGL game.',
  ''
]
writeFileSync('RETAIL.md',report.join('\n'))
if(process.argv.includes('--render')){
  const streets={
    "D0": [
      -8476.55,
      2126.89,
      -0.81958,
      0.101,
      1.75,
      "Av. Avellaneda al 2900"
    ],
    "D1": [
      -8756.9,
      2136.16,
      0.72342,
      0.101,
      1.75,
      "Cuenca al 400"
    ],
    "D2": [
      -195.58,
      237.72,
      -2.02,
      0.137,
      1.75,
      "Libertad al 200"
    ],
    "D3": [
      -1071.54,
      24.69,
      -0.49158,
      0.101,
      1.75,
      "Av. Corrientes al 1800"
    ],
    "D4": [
      -2736.33,
      -1943.73,
      0.22542,
      0.101,
      1.75,
      "Av. Santa Fe al 3300"
    ],
    "D5": [
      -5266.41,
      1432.95,
      -0.97858,
      0.101,
      1.75,
      "Av. Rivadavia al 5100"
    ],
    "D6": [
      -6712.63,
      -5047.49,
      -2.65858,
      0.101,
      1.75,
      "Av. Cabildo al 2100"
    ],
    "D7": [
      -4691.29,
      -447.46,
      -0.06158,
      0.101,
      1.75,
      "Av. Corrientes al 4700"
    ],
    "D8": [
      -5616.89,
      -547.36,
      0.34342,
      0.101,
      1.75,
      "Murillo al 600"
    ],
    "D9": [
      -5998.4,
      4078.24,
      -1.28658,
      0.101,
      1.75,
      "Castañares al 2100"
    ],
    "D10": [
      -7921.97,
      -587.92,
      -0.19858,
      0.101,
      1.75,
      "Av. San Martín al 3100"
    ],
    "D11": [
      -8420.01,
      2110.7,
      -0.115,
      0.105,
      1.75,
      "Av. Avellaneda"
    ]
  }
  for(const [group,ids,cameras,w,files] of [
    ['retailTour',stops.map(p=>'P'+p.site),{},412,['Vidrieras-A','Vidrieras-B']],
    ['retailStreet',[],streets,436,['Shopping']]
  ]){
    const {status}=spawnSync(process.execPath,['--expose-gc','scripts/inspect-scenery.mjs',...ids],{
      env:{...process.env,GROUP:group,SAMPLES:'2',VIEW_W:String(w),CAMERAS:JSON.stringify(cameras),TEXTURE_SCALE:'.76',RANGE:'106',VERIFY_VIEWS:'1'},stdio:'inherit'})
    if(status!==0)throw Error('Render failed for '+group)
    files.forEach((file,index)=>copyFileSync('.geo/views/'+group+'-1.75-'+(index+1)+'.png',file+'-views.png'))
  }
}
