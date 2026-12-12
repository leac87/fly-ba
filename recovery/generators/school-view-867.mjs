import fs from 'node:fs'; import {gunzipSync} from 'node:zlib';import {simplify,districtAt,streetURL,atSite} from './src/atlas.ts';import {merchandise,shopStyle} from './src/shops.ts';
const load=k=>JSON.parse(gunzipSync(fs.readFileSync('public/metro/'+k+'.bin'))),data=load("index");
import {gzipSync} from 'node:zlib';import {closeViews} from './src/close-views.ts'
const v=closeViews.find(d=>d.id==='D10').item.view;
if(data.schoolViews[867][0]===-532.37){data.schoolViews[867]=v;fs.writeFileSync('public/metro/index.bin',gzipSync(JSON.stringify(data),{level:9}))}
console.log(data.schoolViews[867],Object.keys(data.branchWalls).length);
