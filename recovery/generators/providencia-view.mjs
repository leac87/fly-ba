import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const load=id=>JSON.parse(gunzipSync(readFileSync('public/metro/'+id+'.bin')))
const key='-2_5',d=load('index'),tile=load(key)
import {writeFileSync} from 'node:fs';import {gzipSync} from 'node:zlib';import {detailView} from './src/close-views.ts'
const site=detailView('D10'), f=tile[1].find(r=>r[6]===867);
if(f[10]!=='14-028-000A'||d.places[867][4]!=='Cochabamba 1414')throw Error('Unexpected parcel')
f[0]=d.places[867][6]=site.x*4;f[1]=d.places[867][7]=site.z*4;f[5]=1414;d.schoolViews[867]=site.view;
for(const [name,src,level] of [[key,tile,9],['index',d,6]])writeFileSync('public/metro/'+name+'.bin',gzipSync(JSON.stringify(src),{level}))
