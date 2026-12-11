// Package a portable file after Vite builds the regular web version.
import {readFileSync, writeFileSync} from 'node:fs'
const text=path=>readFileSync(path,'utf8')
const asset=(path,mime)=>'data:'+mime+';base64,'+readFileSync('dist'+path).toString('base64')
const notices=['three','@fontsource/barlow','@fontsource-variable/dm-sans']
  .map(name=>name+'\n\n'+text('node_modules/'+name+'/LICENSE')).join('\n\n')
writeFileSync('dist/third-party.txt',notices)
const html=text('dist/index.html')
  .replaceAll('/wing.svg',asset('/wing.svg','image/svg+xml'))
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/,(_,path)=>{
    const css=text('dist'+path).replace(/url\((\/assets\/[^)]+\.woff2?)\)/g,(_,font)=>
      'url('+asset(font,'font/'+font.split('.').at(-1))+')')
    return '<style>'+css+'</style>'
  })
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/,(_,path)=>{
    const js=text('dist'+path).replaceAll('/city.bin',asset('/city.bin','application/octet-stream'))
    return '<script type="module">'+js.replaceAll('</script','<\\/script')+'</script>'
  })
  .replace('</body>',()=>'<script type="text/plain" id="licenses">'+notices+'</script>\n</body>')
if(!html.includes('data:application/octet-stream;base64,')||/["'(]\/assets\//.test(html)){
  throw Error('An asset was not inlined')
}
writeFileSync('dist/Fly-BA.html',html)
console.log('Offline game: dist/Fly-BA.html')

