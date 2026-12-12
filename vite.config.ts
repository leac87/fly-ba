import {defineConfig} from 'vite'

// Keep GIS inputs private. Ignore large generated previews so writing a
// contact sheet on Windows cannot lock the development server's watcher.
export default defineConfig({
  server:{watch:{ignored:['**/.geo/**','**/public/metro/*_*.bin','**/*-views.png','**/public/metro/overview/*.webp']},fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.geo/**']}},
  build:{chunkSizeWarningLimit:800}
})
