import {defineConfig} from 'vite'
import {launchPack} from './scripts/launch-pack.mjs'

const fileName='metro/obelisco.bin'

// Keep GIS inputs private. Ignore large generated previews so writing a
// contact sheet on Windows cannot lock the development server's watcher.
export default defineConfig({
  plugins:[{
    name:'obelisco',
    generateBundle(){this.emitFile({type:'asset',fileName,source:launchPack()})},
    configureServer(server){
      let bytes:Buffer
      server.middlewares.use('/'+fileName,(_req,res)=>{
        res.setHeader('Content-Type','application/octet-stream')
        res.end(bytes??=launchPack())
      })
    },
    transformIndexHtml(){
      return [{tag:'script',attrs:{defer:true,src:'/preflight.js'},injectTo:'head-prepend'}]
    }
  }],
  server:{watch:{ignored:['**/.geo/**','**/public/metro/*_*.bin','**/*-views.png','**/public/metro/overview/*.webp']},fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.geo/**']}},
  build:{chunkSizeWarningLimit:800}
})
