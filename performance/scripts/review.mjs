import fs from 'node:fs'
import {base,directories,save,stamp,read} from './archive.mjs'
const [number,status,tests,visual,notes,viewId,comparedTo]=process.argv.slice(2)
const dir=base+'/'+directories().find(n=>+n.split('-')[3]===+number)
const record=read(dir+'/record.json')
if(!notes||!tests||!visual||!record.id||!['accepted','experimental','rejected'].includes(status))throw Error('id status tests visual notes [viewId] [comparedTo]')
if(status==='accepted'&&(record.errors.length||record.series!=='matrix'||record.individual.length<27))throw Error('Invalid comparison')
const next=fs.readdirSync(dir).filter(f=>/^review-\d+\.json$/.test(f)).length+1
save(dir+'/review-'+String(next).padStart(3,'0')+'.json',{date:stamp(),status,tests,visual,notes,
  viewId:viewId?Number(viewId):undefined,comparedTo:comparedTo?Number(comparedTo):undefined})
if(fs.existsSync('performance/scripts/dashboard.mjs'))await import('./dashboard.mjs')
