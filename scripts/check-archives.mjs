import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {atSite,SIZE} from '../src/atlas.ts'
import {streetView} from '../src/navigation.ts'
import {parcelPicker,archiveKey} from '../src/parcel-view.ts'
const source=process.env.FLY_OUTPUT||'public/metro'
const unpack=id=>JSON.parse(gunzipSync(readFileSync(source+'/'+id+'.bin')))
const archive=JSON.parse(readFileSync(new URL('./school-records.json',import.meta.url)))
const data=unpack('index'),cells=new Map()
for(const [i,j] of data.tiles){
  const key=i+'_'+j
  cells.set(key,unpack(key)[1])
}
let total=0,linked=0,floating=0,schools=0,referenceMatches=0
const missed=[]
for(const rows of cells.values())for(const f of rows){
  const id=f[6]
  if(id<0||data.redirects[id]!==undefined)continue
  const destination=atSite(data,id)
  const eye=streetView(destination,data)
  const picker=parcelPicker(eye,id,data)
  for(let i=Math.floor((eye.x-84)/SIZE);i<=Math.floor((eye.x+84)/SIZE);i++){
    for(let j=Math.floor((eye.z-84)/SIZE);j<=Math.floor((eye.z+84)/SIZE);j++){
      const group=cells.get(i+'_'+j)
      if(group)picker.consider(group)
    }
  }
  total++
  const chosen=picker.selected()
  if(id===25265||id===25266){
    // Require the actual gangway view and no association with the old
    // parcel. The museum's hull is the subject of the directory entry.
    const ship=data.port.ships.find(([n])=>n===(id===25265?173065616:173065810))
    const dx=ship[1]/10-eye.x,dz=ship[2]/10-eye.z
    if(chosen?.[6]===id||destination.lookout!==(id===25265?'V27':'V29')||
        (Math.sin(eye.yaw)*dx-Math.cos(eye.yaw)*dz)/Math.hypot(dx,dz)<.94)missed.push([id,'mooring'])
    else floating++
    continue
  }
  if(!chosen||chosen[6]!==id){
    missed.push([id,chosen?.[6]])
    continue
  }
  if(data.schools[id])schools++
  if(chosen[10])linked++
  if(archive[id]&&archive[id][0]===archiveKey(chosen))referenceMatches++
}
console.log({total,linked,floating,schools,referenceMatches,missed})
if(total!==43582||linked!==43553||floating!==2||schools!==1814||referenceMatches!==52||missed.length)
  throw Error('Archive selection changed. Check the entrance and parcel references.')

