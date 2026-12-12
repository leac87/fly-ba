import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const bundle=await build({entryPoints:['study.ts'],platform:'browser',format:'iife',bundle:true,minify:true,write:false})
const html=readFileSync('study.html','utf8').replace('/*bundle*/',()=>bundle.outputFiles[0].text.replaceAll('</script','<\\/script'))
writeFileSync('Salta-668.html',html)