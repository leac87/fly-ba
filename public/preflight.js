// Overlap the GPU process and archive decode with the main module download.
// The renderer reuses this canvas's WebGL2 context.
if(!location.hash){
  const canvas=document.getElementById('game')
  canvas.neighborhood=fetch('/metro/obelisco.bin').then(res=>{
    if(!res.ok||!res.body)throw Error('Missing Obelisco archive')
    return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()
  }).catch(error=>{
    console.warn('Opening the full city instead',error)
  })
  canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance'})
}
