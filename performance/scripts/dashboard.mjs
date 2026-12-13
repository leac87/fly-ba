import fs from 'node:fs'
import {buildHistory} from './history.mjs'

const data=buildHistory()
const source=file=>fs.readFileSync('performance/scripts/'+file,'utf8')
const metrics=source('metrics.mjs').replaceAll('export ','')
const code=metrics+'\n'+source('viewer.js')
new Function(code)
const html=source('template.html').replace('__CODE__',()=>code)
  .replace('__ARCHIVE__',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
const temp='performance/dashboard.'+process.pid+'.tmp'
fs.writeFileSync(temp,html)
fs.renameSync(temp,'performance/dashboard.html')
console.log('Dashboard generated •',data.history.length,'captures •',data.views.length,'views')
