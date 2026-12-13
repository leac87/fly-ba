import {readFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'

// Copy the survey samples, including a halo around the playable blocks.
// The city grid stores horizontal differences, so restart each cropped row.
function crop([x,z,step,w,h,encoded]){
  const bytes=Buffer.from(encoded,'base64')
  const left=Math.floor((-1600-x)/step),top=Math.floor((-1600-z)/step)
  const width=Math.ceil(3200/step)+1
  if(left<0||top<0||left+width>w||top+width>h)throw Error('Obelisco outside terrain grid')
  const rows=[]
  for(let j=top;j<top+width;j++){
    let first=0
    for(let i=0;i<=left;i++)first+=bytes.readInt16LE(2*(j*w+i))
    const row=bytes.subarray(2*(j*w+left),2*(j*w+left+width))
    row.writeInt16LE(first)
    rows.push(row)
  }
  return [x+left*step,z+top*step,step,width,width,Buffer.concat(rows).toString('base64')]
}

export function launchPack(){
  const read=id=>JSON.parse(gunzipSync(readFileSync(new URL('../public/metro/'+id+'.bin',import.meta.url))))
  const data=read('index')
  const cells=['-1_-1','0_-1','-1_0','0_0']
  const tiles=Object.fromEntries(cells.map(id=>{
    const [sections]=read(id)
    // The boulevard already includes its own hand-placed trees.
    return [id,[sections,[],[]]]
  }))
  const local=layer=>Object.fromEntries(cells.map(id=>[id,layer[id]]))
  const inside=(p,start=0,r=850)=>{
    // The guide continues south along 9 de Julio while the full city loads.
    for(let i=start;i<p.length;i+=2){
      const x=Math.abs(p[i]/2),z=p[i+1]/2
      if(x<r&&Math.abs(z)<r||x<370&&z>0&&z<1540)return true
    }
    return false
  }
  const roads=[],profiles=[],names=[]
  for(const [i,row] of data.roads.entries())if(inside(row,6)){
    roads.push(row)
    profiles.push(data.profiles[i])
    names[row[0]]=data.names[row[0]]
  }
  const atlas={
    roads,profiles,names,blocks:data.blocks.filter(p=>inside(p)),parks:data.parks.filter(p=>inside(p)),
    signals:data.signals.filter(p=>inside(p)),areas:[],ways:[],districts:data.districts.filter(p=>inside(p,3,1400)),
    civic:Object.fromEntries(Object.entries(data.civic).filter(([id])=>/^(0|-1)_/.test(id)).map(([id,rows])=>[id,rows.filter(p=>p[0]<=1)])),
    lightwells:local(data.lightwells),rooftops:local(read('rooftops')),
  }
  const far=read('sky').filter(([i,j])=>!tiles[i+'_'+j]&&Math.hypot(i+.5,j+.5)<4.5)
  for(const [i,j,rows] of far){
    const min=Math.hypot(i+.5,j+.5)>2.5?100:44
    for(let k=0;k<rows.length;k+=7)if(rows[k]<min){rows.length=k;break}
  }
  return gzipSync(JSON.stringify({atlas,tiles,far,heights:crop(read('terrain'))}),{level:9})
}
