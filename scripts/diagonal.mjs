// Reviewed with Street View at 766, 788 and 781 Av. Roque Sáenz Peña
// (Oct 2025) and the city guide to Diagonal Norte. Keep stable place IDs.
import {gunzipSync,gzipSync} from 'node:zlib'
import {readFileSync,writeFileSync,renameSync} from 'node:fs'
import {onDiagonal} from '../src/diagonal.ts'
const base=process.env.FLY_OUTPUT||'public/metro'
const read=name=>JSON.parse(gunzipSync(readFileSync(base+'/'+name+'.bin')))
const data=read('index'),tile=read('0_0')
for(const [id,before,category,name,address,u,v,rotation,width] of [
  [15577,'Paloma','cafe','Café Martínez','Av. Presidente Roque Sáenz Peña y Tte. Gral. Perón',7.43,.17,2527,59],
  [41774,'Shell Argentina HQ','office','Edificio Shell','Av. Presidente Roque Sáenz Peña 788',25.61,-2.19,3142,32],
  [37361,'Edificio YPF','office','Edificio YPF','Av. Presidente Roque Sáenz Peña 777',24,30.24,-612,48],
  [11485,'BBVA','bank','BBVA','Av. Presidente Roque Sáenz Peña y Esmeralda',19.8,.18,2527,20]
]){
  const p=data.places[id],f=tile[1].find(t=>t[6]===id)
  if(!f||![before,name].includes(p[3]))throw Error('Check Diagonal Norte listing '+id)
  const {x,z}=onDiagonal(u,v)
  data.places[id]=[Math.round(x),Math.round(z),category,name,address,p[5],Math.round(4*x),Math.round(4*z),rotation,width]
  f.splice(0,4,...data.places[id].slice(6,10))
  if(id===11485)f[7]=843
  // Keep the cross-street aliases for searches in either street's name.
  if(id===15577)data.hints[id]=[843,0,875]
  if(id===11485)data.hints[id]=[875,0,663]
}
if(process.argv.includes('--apply')){
  writeFileSync(base+'/0_0.bin.diagonal',gzipSync(JSON.stringify(tile),{level:6}))
  renameSync(base+'/0_0.bin.diagonal',base+'/0_0.bin')
  const filename=base+'/index.bin'
  writeFileSync(filename+'.diagonal',gzipSync(JSON.stringify(data),{level:6}))
  renameSync(filename+'.diagonal',filename)
}
