import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {entrances} from '../src/atlas.ts'

const data=JSON.parse(gunzipSync(readFileSync((process.env.FLY_OUTPUT||'public/metro')+'/index.bin')))
const views=entrances(data)
const lines=[...new Set(views.map(v=>v.p.lines[0]))]
const guide=[
  '# Bocas de Subte',
  '',
  'Press **F**, select **All** and search by shortcut, for example **U105** for Carlos Pellegrini near McDonald’s or **U068** for Acoyte near Mostaza. Choose **Stairs** or add **S** to a stairway shortcut to look down the steps. Use **Rooftops** to fly over the same corner.',
  '',
  '[Compare twelve views](Bocas-Subte.png) · '+lines.map(l=>'[Línea '+l+'](#línea-'+l.toLowerCase()+')').join(' · '),
  '',
  'The game models '+views.length+' entrances from the [city register](https://data.buenosaires.gob.ar/dataset/bocas-subte). Street addresses refer to that survey. The destination column shows the text used in the scene. The guide describes the game, and current routes or accessibility may differ.',
  ''
]
for(const line of lines){
  const rows=views.filter(t=>t.p.lines[0]===line)
  const stations=new Set(rows.map(t=>t.p.station))
  guide.push('## Línea '+line,'',
    stations.size+' stations · '+rows.length+' entrances · Search **Bocas '+line+'**',
    '','| Search | Station | Boca | Address | Model | Direction |','| --- | --- | ---: | --- | --- | --- |')
  for(const {p} of rows){
    const type=p.lift?'Elevator':p.mixed?'Stairs and escalator':p.mechanical?'Escalator':p.flags&1?'Stairs':'Stairs (inferred)'
    guide.push('| '+[p.id,p.station,p.number,p.address,type,p.to].join(' | ')+' |')
  }
  guide.push('')
}
writeFileSync('SUBTE.md',guide.join('\n'))
