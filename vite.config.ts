import {defineConfig} from 'vite'

// Local GIS tools and their cached raw data are not web assets.
export default defineConfig({
  server:{watch:{ignored:['**/.geo/**']},fs:{deny:['.env','.env.*','*.{crt,pem}','**/.git/**','**/.geo/**']}},
  build:{chunkSizeWarningLimit:800}
})
