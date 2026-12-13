import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {launchComparison} from './launch-comparison.mjs'
import {unpackArchive} from './offline.mjs'
import {buildHistory} from './history.mjs'

const data=buildHistory()
const source=file=>fs.readFileSync('performance/scripts/'+file,'utf8')
const metrics=source('metrics.mjs').replaceAll('export ','')
const code=launchComparison.toString()+'\n'+unpackArchive.toString()+'\nasync function openArchive(){\n'+metrics+'\n'+source('viewer.js')+
  '\n}\nopenArchive().catch(error=>{document.getElementById("subtitle").textContent="Cannot read the local archive. Open in a current browser or regenerate the dashboard.";console.error(error)})'
new Function(code)
const html=source('template.html').replace('__CODE__',()=>code)
  .replace('__ARCHIVE__',()=>gzipSync(JSON.stringify(data),{level:4}).toString('base64'))
const temp='performance/dashboard.'+process.pid+'.tmp'
fs.writeFileSync(temp,html)
fs.renameSync(temp,'performance/dashboard.html')
console.log('Dashboard generated •',data.history.length,'captures •',data.views.length,'views')
