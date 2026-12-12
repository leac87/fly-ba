import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {districtAt} from '../src/atlas.ts'
const unpack=name=>JSON.parse(gunzipSync(readFileSync('public/metro/'+name+'.bin')))
const data=unpack('index')
const rows=new Map(data.districts.map(([name])=>[name,[0,0,0,0,0]]))
rows.set('Outside simplified boundary',[0,0,0,0,0])
function count(column,x,z){
  const name=districtAt(data,x,z)?.[0]??'Outside simplified boundary'
  rows.get(name)[column]++
}
for(const p of data.places)count(0,p[0],p[1])
for(const items of Object.values(unpack('doors')))for(let i=0;i<items.length;i+=5)count(1,items[i+1]/4,items[i+2]/4)
for(const [i,j] of data.tiles){
  for(const [x,z,,,kind,,id,,h] of unpack(i+'_'+j)[1]){
    if(id<0)continue
    count(2,x/4,z/4)
    if(data.places[id][5]===1)count(3,x/4,z/4)
    if(h===0)count(4,x/4,z/4)
  }
}
const total=Array.from(rows.values()).reduce((a,b)=>a.map((v,i)=>v+b[i]))
const table=Array.from(rows).sort(([a],[b])=>a.localeCompare(b,'es'))
const line=([name,counts])=>'| '+[name,...counts.map(n=>n.toLocaleString('en-US'))].join(' | ')+' |'
const notes=[
  '# Fly BA · Survey coverage',
  '',
  'Counts describe the included game data. The game locates places by their source coordinates and assigns door numbers and signs to the district of the street frontage. A site near a boundary can appear in two different rows across these columns.',
  '',
  '| Barrio | Searchable places | Street numbers | Named placements | School campuses | Gate placements |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
  ...table.map(line),
  line(['**Total**',total]),
  '',
  'School campuses and gate placements are subsets of named placements. A gate represents a likely entrance where the survey could not establish a building face. A shared campus can have more than one school. A street number resolves to its associated parcel and can share a door with other numbers.',
  '',
  'Named placements count data records, including records in hand-modeled areas where custom geometry supersedes the default sign. This count does not establish whether a business is open, its sign is current, or its lettering can be read from a particular camera angle. The building sightline test samples the ray between the virtual camera and each named placement. It excludes trees, vehicles, street furniture, and hand-built geometry.',
  '',
  'The boundary uses the simplified city polygons. The surrounding buffer also includes some points from adjacent districts. See [the project notes](README.md) for provenance and controls.',
  ''
]
writeFileSync('COVERAGE.md',notes.join('\n'))
console.log(total,rows.get('Outside simplified boundary'))

