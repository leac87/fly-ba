// Package a portable file after Vite builds the regular web version.
import {readFileSync, writeFileSync, appendFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {build} from 'vite'
const text=path=>readFileSync(path,'utf8')
const asset=(path,mime)=>'data:'+mime+';base64,'+readFileSync('dist'+path).toString('base64')
const notices=['three','@fontsource/barlow','@fontsource-variable/dm-sans']
  .map(name=>name+'\n\n'+text('node_modules/'+name+'/LICENSE')).join('\n\n')+'\n\n'+['attribution','CDLA-Permissive-2.0','Apache-2.0','ODbL-1.0'].map(n=>text('public/'+n+'.txt')).join('\n\n')
writeFileSync('dist/third-party.txt',notices)
// file:// cannot import the deferred city chunk. Keep code in a single
// module for the portable edition and use the same embedded survey reader.
const bundle=await build({configFile:false,logLevel:'error',publicDir:false,build:{
  write:false,rollupOptions:{input:'src/main.ts',output:{inlineDynamicImports:true}}
}})
const script=bundle.output.find(item=>item.type==='chunk'&&item.isEntry)
const html=text('dist/index.html')
  .replace(/<script defer src="\/preflight.js"><\/script>/,'')
  .replaceAll('/wing.svg',asset('/wing.svg','image/svg+xml'))
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/,(_,path)=>{
    const css=text('dist'+path).replace(/url\((\/assets\/[^)]+\.woff2?)\)/g,(_,font)=>
      'url('+asset(font,'font/'+font.split('.').at(-1))+')')
    return '<style>'+css+'</style>'
  })
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/,()=>{
    const js=script.code
    return '<script type="module">'+js.replaceAll('</script','<\\/script')+'</script>'
  })
  .replace('</body>',()=>'<script type="text/plain" id="licenses">'+notices.replaceAll('</script','<\\/script')+'</script>\n')
if(/["'(]\/assets\//.test(html))throw Error('An asset was not inlined')
const file='dist/Fly-BA.html'
const index=JSON.parse(gunzipSync(readFileSync('dist/metro/index.bin')))
const sources=['index','sky','doors','heritage','surface-cck','surface-legislatura','surface-casa','surface-congreso','surface-colon','motor','fringe','colectivos','busways','plazas','walls','rooftops','patios','horizon','terrain','corners',...index.tiles.map(([x,y])=>x+'_'+y)]
const overviews=readdirSync('dist/metro/overview').filter(f=>f.endsWith('.webp'))
// Stream the portable game to disk. Tags are inert binary payloads. The game
// only decodes the tiles within sight of the current camera.
writeFileSync(file,html.slice(0,html.lastIndexOf('</html>')))
function payload(id,path){
  const bytes=readFileSync(path).toString('base64')
  appendFileSync(file,'<script type="application/octet-stream" id="'+id+'">'+bytes+'</script>\n')
}
for(const name of ['obelisco',...sources])payload('metro-'+name,'dist/metro/'+name+'.bin')
for(const image of overviews)payload('overview-'+image.slice(0,-5),'dist/metro/overview/'+image)
appendFileSync(file,'</body></html>')
console.log('Portable game',file,sources.length,'archives',overviews.length,'aerial layers')

