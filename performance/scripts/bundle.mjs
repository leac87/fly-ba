import {createHash} from 'node:crypto'

// Vite may finish asynchronous font assets in different orders. Keep the
// original delivery-order fingerprint for existing traces and also hash a
// sorted, length-independent manifest for comparing repeat builds.
const hash=()=>createHash('sha256')
export function manifestDigest(files){
  const manifest=[...files].map(([name,bytes])=>[name,hash().update(bytes).digest('hex')])
  manifest.sort(([a],[b])=>a===b?0:a<b?-1:1)
  return hash().update(JSON.stringify(manifest)).digest('hex')
}

export function checkFontOrder(files,digests){
  const entries=[...files]
  const font=name=>/\.woff2?$/.test(name)
  const fonts=entries.filter(([k])=>font(k))
  if(fonts.length>7)throw Error('Inspect this build manually, too many font assets')
  const remaining=new Set(digests),found=[]
  function visit(index,state,available,order){
    if(!remaining.size)return
    if(index===entries.length){
      const digest=state.digest('hex')
      if(remaining.delete(digest))found.push({digest,order})
      return
    }
    const [name,content]=entries[index]
    if(!font(name)){
      visit(index+1,state.update(name).update(content),available,order)
      return
    }
    for(const [path,bytes] of available){
      visit(index+1,state.copy().update(path).update(bytes),available.filter(([k])=>k!==path),[...order,path])
    }
  }
  visit(0,hash(),fonts,[])
  return {found,unmatched:[...remaining]}
}
