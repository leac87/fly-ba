import fs from 'node:fs'
const file='src/roof-views.json',stops=JSON.parse(fs.readFileSync(file,'utf8')),options=JSON.parse(fs.readFileSync('.geo/roofAlternates.json','utf8'))
for(const [k,no] of [[3,0],[13,1]]){
 const fix=k=>options[k].slice(0,5).map(n=>+n.toFixed(4))
 stops[k-1].splice(2,2,fix('A'+k+'-'+no),fix('P'+k+'-2'))
}
fs.writeFileSync(file,'[\n'+stops.map(s=>'  '+JSON.stringify(s)).join(',\n')+'\n]\n')
