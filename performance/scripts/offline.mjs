// Keep the complete measurements in one offline file without checking
// another uncompressed copy of every frame into Git on each regeneration.
export async function unpackArchive(encoded){
  let bytes
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(encoded)
  else{
    const binary=atob(encoded)
    bytes=new Uint8Array(binary.length)
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i)
  }
  const data=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(data).json()
}
